import { CARD_MAP, getCardDef } from './cards';
import { LOCATION_LIST, getLocationDef, locationFullName } from './locations';
import {
  canPlayAt,
  getCardCost,
  getLocationEffectAt,
  getLocationName,
  getLocationRawPower,
} from './power';
import { addTokenToBoard, applyRevealOps, drawCard } from './effects';
import { normalizeSeed, random, shuffle } from './rng';
import {
  addLog,
  cloneState,
  createCardInstance,
  findBoardCard,
  other,
  ownerLabel,
} from './state';
import type {
  AIPlan,
  EngineResult,
  GameResult,
  GameState,
  LocationScore,
  Owner,
  PlayerState,
  RevealStep,
} from './types';

const OWNERS: Owner[] = ['player', 'enemy'];

export interface CreateGameOptions {
  playerDeck: string[];
  enemyDeck: string[];
  seed?: number;
  playerDeckName?: string;
  enemyDeckName?: string;
}

function validateDeck(deck: string[], label: string): void {
  if (deck.length !== 12) throw new Error(label + ' must contain exactly 12 cards');
  const seen = new Set<string>();
  for (const id of deck) {
    const def = CARD_MAP[id];
    if (!def || def.token) throw new Error(label + ' has invalid card: ' + id);
    if (seen.has(id)) throw new Error(label + ' has duplicate card: ' + id);
    seen.add(id);
  }
}

function makePlayer(owner: Owner): PlayerState {
  return {
    owner,
    deck: [],
    hand: [],
    destroyed: [],
    energy: 0,
    snapped: false,
    retreated: false,
  };
}

function computeBoardRawTotals(state: GameState): { player: number; enemy: number } {
  let player = 0;
  let enemy = 0;
  for (let i = 0; i < state.locations.length; i++) {
    player += getLocationRawPower(state, i, 'player');
    enemy += getLocationRawPower(state, i, 'enemy');
  }
  return { player, enemy };
}

function revealLocation(state: GameState, index: number): void {
  const loc = state.locations[index];
  if (loc.revealed) return;
  loc.revealed = true;
  const def = getLocationDef(loc.defId);
  addLog(state, 'system', `揭示战场：${locationFullName(def)}。${def.text}`, { location: index });
  const effect = def.effect;
  if (effect.kind === 'revealDraw') {
    for (const owner of OWNERS) {
      for (let i = 0; i < effect.count; i++) drawCard(state, owner);
    }
  } else if (effect.kind === 'revealGarrison') {
    for (const owner of OWNERS) addTokenToBoard(state, owner, index, effect.token);
  }
}

function beginTurn(state: GameState, isFirst: boolean): void {
  if (!isFirst) {
    state.turn += 1;
    state.nextPlayOrder = 0;
    state.aiPlanAppliedTurn = null;
  }
  state.phase = 'planning';
  state.active = 'player';
  state.players.player.energy = state.turn;
  state.players.enemy.energy = state.turn;
  addLog(state, 'turn', `第 ${state.turn} 回合开始，军令 ${state.turn}。`);

  // Location 0 opens before turn 1; locations 1 and 2 open at the start of turns 2 and 3.
  if (isFirst) {
    revealLocation(state, 0);
  } else if (state.turn === 2 || state.turn === 3) {
    revealLocation(state, state.turn - 1);
  }

  drawCard(state, 'player', 1);
  drawCard(state, 'enemy', 1);

  const totals = computeBoardRawTotals(state);
  if (totals.player > totals.enemy) state.priority = 'player';
  else if (totals.enemy > totals.player) state.priority = 'enemy';
  else state.priority = random(state) < 0.5 ? 'player' : 'enemy';
  addLog(state, 'system', `本回合优先权：${ownerLabel(state.priority)}。`);
}

export function createGame(options: CreateGameOptions): GameState {
  validateDeck(options.playerDeck, '玩家牌组');
  validateDeck(options.enemyDeck, '敌方牌组');
  const seed = normalizeSeed(options.seed);
  const state: GameState = {
    seed,
    rngState: seed,
    turn: 1,
    phase: 'planning',
    locations: [
      { defId: '', revealed: false, cards: [] },
      { defId: '', revealed: false, cards: [] },
      { defId: '', revealed: false, cards: [] },
    ],
    players: {
      player: makePlayer('player'),
      enemy: makePlayer('enemy'),
    },
    priority: 'player',
    active: 'player',
    stakeMultiplier: 1,
    finalDoubled: false,
    nextUid: 1,
    nextPlayOrder: 0,
    nextLogId: 1,
    aiPlanAppliedTurn: null,
    log: [],
    deckNames: {
      player: options.playerDeckName ?? '自定义牌组',
      enemy: options.enemyDeckName ?? '敌方牌组',
    },
  };

  for (const owner of OWNERS) {
    const deckIds = owner === 'player' ? options.playerDeck : options.enemyDeck;
    const cards = deckIds.map((id) => createCardInstance(state, id, owner));
    state.players[owner].deck = shuffle(state, cards);
  }

  const locationIds = shuffle(
    state,
    LOCATION_LIST.map((l) => l.id),
  ).slice(0, 3);
  for (let i = 0; i < 3; i++) {
    state.locations[i] = { defId: locationIds[i], revealed: false, cards: [] };
  }

  for (const owner of OWNERS) {
    const player = state.players[owner];
    player.hand = player.deck.splice(0, 3);
  }

  addLog(state, 'system', `两军对垒。${state.deckNames.player} 对阵 ${state.deckNames.enemy}。`);
  beginTurn(state, true);
  return state;
}

function playCardInPlace(
  state: GameState,
  owner: Owner,
  cardUid: string,
  location: number,
): boolean {
  const player = state.players[owner];
  const handIndex = player.hand.findIndex((c) => c.uid === cardUid);
  if (handIndex < 0) return false;
  const card = player.hand[handIndex];
  const cost = getCardCost(state, card, location);
  player.energy -= cost;
  player.hand.splice(handIndex, 1);
  card.revealed = false;
  card.playedTurn = state.turn;
  card.playOrder = state.nextPlayOrder;
  state.nextPlayOrder += 1;
  state.locations[location].cards.push(card);
  addLog(state, 'play', `${ownerLabel(owner)}在「${getLocationName(state, location)}」暗置一将。`, {
    owner,
    location,
  });
  return true;
}

export function playCard(
  state: GameState,
  owner: Owner,
  cardUid: string,
  location: number,
): EngineResult {
  if (state.phase !== 'planning') return { ok: false, reason: '此时无法出牌' };
  const check = canPlayAt(state, owner, cardUid, location);
  if (!check.ok) return { ok: false, reason: check.reason ?? '无法出牌' };
  const next = cloneState(state);
  playCardInPlace(next, owner, cardUid, location);
  return { ok: true, state: next };
}

export function canSnap(state: GameState, owner: Owner): { ok: boolean; reason?: string } {
  if (state.phase !== 'planning') return { ok: false, reason: '此时无法加注' };
  if (state.players[owner].snapped) return { ok: false, reason: '本局已加注' };
  if (state.stakeMultiplier >= 4) return { ok: false, reason: '彩头已达上限' };
  return { ok: true };
}

function applySnapInPlace(state: GameState, owner: Owner): void {
  state.players[owner].snapped = true;
  state.stakeMultiplier = Math.min(4, state.stakeMultiplier * 2);
  addLog(
    state,
    'snap',
    `${owner === 'player' ? '你' : '敌方'}加注！本局彩头升至 ×${state.stakeMultiplier}。`,
    { owner },
  );
}

export function snap(state: GameState, owner: Owner): EngineResult {
  const check = canSnap(state, owner);
  if (!check.ok) return { ok: false, reason: check.reason ?? '无法加注' };
  const next = cloneState(state);
  applySnapInPlace(next, owner);
  return { ok: true, state: next };
}

function finalizeRetreat(state: GameState, retreater: Owner): void {
  const scores = computeLocationScores(state);
  state.players[retreater].retreated = true;
  const winner = other(retreater);
  state.result = {
    winner,
    reason: 'retreat',
    cubes: state.stakeMultiplier,
    locationWins: scores.locationWins,
    locations: scores.locations,
    totals: scores.totals,
    stakesCapped: state.stakeMultiplier === 8,
    retreatedBy: retreater,
  };
  state.phase = 'gameOver';
  addLog(
    state,
    'result',
    retreater === 'player'
      ? `你撤军了。敌方按当前彩头 ×${state.stakeMultiplier} 获胜。`
      : `敌方撤军。你按当前彩头 ×${state.stakeMultiplier} 获胜。`,
    { owner: retreater },
  );
}

export function retreat(state: GameState, owner: Owner): EngineResult {
  if (state.phase !== 'planning') return { ok: false, reason: '此时无法撤军' };
  const next = cloneState(state);
  finalizeRetreat(next, owner);
  return { ok: true, state: next };
}

export function applyAIPlan(state: GameState, plan: AIPlan, expectedTurn: number): EngineResult {
  if (state.phase !== 'planning') return { ok: false, reason: '当前无法执行敌方计划' };
  if (state.turn !== expectedTurn) return { ok: false, reason: '回合已变化' };
  if (state.aiPlanAppliedTurn === state.turn) return { ok: true, state };
  const next = cloneState(state);
  next.aiPlanAppliedTurn = next.turn;
  if (plan.retreat) {
    finalizeRetreat(next, 'enemy');
    return { ok: true, state: next };
  }
  if (plan.snap && !next.players.enemy.snapped && next.stakeMultiplier < 4) {
    applySnapInPlace(next, 'enemy');
  }
  for (const play of plan.plays) {
    const check = canPlayAt(next, 'enemy', play.cardUid, play.location);
    if (!check.ok) continue;
    playCardInPlace(next, 'enemy', play.cardUid, play.location);
  }
  return { ok: true, state: next };
}

export function computeLocationScores(state: GameState): {
  locations: LocationScore[];
  locationWins: { player: number; enemy: number };
  totals: { player: number; enemy: number };
} {
  const locations: LocationScore[] = state.locations.map((loc, index) => {
    const playerPower = getLocationRawPower(state, index, 'player');
    const enemyPower = getLocationRawPower(state, index, 'enemy');
    let playerScorePower = playerPower;
    let enemyScorePower = enemyPower;
    if (loc.revealed) {
      const effect = getLocationEffectAt(state, index);
      if (effect.kind === 'leaderBonus') {
        if (playerPower > enemyPower) playerScorePower += effect.amount;
        else if (enemyPower > playerPower) enemyScorePower += effect.amount;
      }
    }
    const winner: Owner | 'tie' =
      playerScorePower > enemyScorePower
        ? 'player'
        : enemyScorePower > playerScorePower
          ? 'enemy'
          : 'tie';
    return { index, playerPower, enemyPower, playerScorePower, enemyScorePower, winner };
  });
  const locationWins = { player: 0, enemy: 0 };
  const totals = { player: 0, enemy: 0 };
  for (const loc of locations) {
    if (loc.winner === 'player') locationWins.player += 1;
    if (loc.winner === 'enemy') locationWins.enemy += 1;
    totals.player += loc.playerScorePower;
    totals.enemy += loc.enemyScorePower;
  }
  return { locations, locationWins, totals };
}

function finishNormalGame(state: GameState): void {
  if (state.players.player.snapped && state.players.enemy.snapped && !state.finalDoubled) {
    state.stakeMultiplier = Math.min(8, state.stakeMultiplier * 2);
    state.finalDoubled = true;
    addLog(state, 'snap', `双方均已加注，终局彩头翻倍至 ×${state.stakeMultiplier}。`);
  }
  const scores = computeLocationScores(state);
  let winner: Owner | 'draw';
  let reason: GameResult['reason'];
  if (scores.locationWins.player >= 2) {
    winner = 'player';
    reason = 'locations';
  } else if (scores.locationWins.enemy >= 2) {
    winner = 'enemy';
    reason = 'locations';
  } else if (scores.totals.player > scores.totals.enemy) {
    winner = 'player';
    reason = 'totalPower';
  } else if (scores.totals.enemy > scores.totals.player) {
    winner = 'enemy';
    reason = 'totalPower';
  } else {
    winner = 'draw';
    reason = 'draw';
  }
  const finalStake = state.stakeMultiplier;
  state.result = {
    winner,
    reason,
    cubes: winner === 'draw' ? 0 : finalStake,
    locationWins: scores.locationWins,
    locations: scores.locations,
    totals: scores.totals,
    stakesCapped: finalStake === 8,
  };
  state.phase = 'gameOver';
  if (winner === 'player') {
    const extra = reason === 'totalPower' ? '（总战力加赛胜出）' : '';
    addLog(state, 'result', `对局结束：你获胜！${extra}军功 +${finalStake}。`, { owner: 'player' });
  } else if (winner === 'enemy') {
    const extra = reason === 'totalPower' ? '（总战力加赛胜出）' : '';
    addLog(state, 'result', `对局结束：敌方获胜。${extra}你失去 ${finalStake} 军功。`, { owner: 'enemy' });
  } else {
    addLog(state, 'result', '对局结束：双方战平，军功不变。');
  }
}

export function resolveTurn(state: GameState): { steps: RevealStep[]; state: GameState } {
  if (state.phase !== 'planning') throw new Error('Cannot resolve turn outside planning phase');
  const work = cloneState(state);
  work.phase = 'resolving';
  work.aiPlanAppliedTurn = work.turn;
  const steps: RevealStep[] = [];
  const ownersInOrder: Owner[] = [work.priority, other(work.priority)];
  const title = `第 ${work.turn} 回合 · 翻牌`;

  for (let locIndex = 0; locIndex < work.locations.length; locIndex++) {
    for (const owner of ownersInOrder) {
      const queued = work.locations[locIndex].cards
        .filter((c) => c.owner === owner && c.playedTurn === work.turn && !c.revealed)
        .sort((a, b) => a.playOrder - b.playOrder)
        .map((c) => c.uid);
      for (const uid of queued) {
        const found = findBoardCard(work, uid);
        if (!found || found.location !== locIndex) continue;
        const card = found.card;
        if (card.revealed) continue;
        const def = getCardDef(card.defId);
        const startLogId = work.nextLogId;
        card.revealed = true;
        addLog(
          work,
          'reveal',
          `${ownerLabel(owner)}的「${def.name}」在「${getLocationName(work, locIndex)}」揭示。`,
          { owner, location: locIndex, cardUid: uid },
        );
        if (def.ability.kind === 'onReveal') {
          applyRevealOps(work, locIndex, uid, def.ability.ops);
        }
        const notes = work.log.filter((e) => e.id >= startLogId).map((e) => e.text);
        steps.push({
          kind: 'reveal',
          title,
          owner,
          location: locIndex,
          cardUid: uid,
          cardDefId: card.defId,
          notes,
          state: cloneState(work),
        });
      }
    }
  }

  const startLogId = work.nextLogId;
  if (work.turn >= 6) {
    finishNormalGame(work);
  } else {
    beginTurn(work, false);
  }
  const finalNotes = work.log.filter((e) => e.id >= startLogId).map((e) => e.text);
  const finalState = cloneState(work);
  steps.push({
    kind: 'end',
    title: work.turn >= 6 ? '天下已定' : `第 ${work.turn} 回合`,
    notes: finalNotes,
    state: finalState,
  });
  return { steps, state: finalState };
}
