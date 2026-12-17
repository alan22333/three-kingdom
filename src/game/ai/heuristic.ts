import { getCardDef } from '../cards';
import { computeLocationScores, playCard, resolveTurn } from '../engine';
import { canPlayAt } from '../power';
import { random } from '../rng';
import { cloneState } from '../state';
import type { AIPlan, AIPlay, Difficulty, GameState, Owner } from '../types';

const OWNER: Owner = 'enemy';
const ENEMY = 'enemy';
const PLAYER = 'player';

function resolveWithPlays(
  state: GameState,
  plays: AIPlay[],
): { played: AIPlay[]; resolved: GameState } {
  let sim = cloneState(state);
  const played: AIPlay[] = [];
  for (const play of plays) {
    const res = playCard(sim, ENEMY, play.cardUid, play.location);
    if (!res.ok) continue;
    sim = res.state;
    played.push(play);
  }
  return { played, resolved: resolveTurn(sim).state };
}

function scoreFor(loc: { playerScorePower: number; enemyScorePower: number }, owner: Owner): number {
  return owner === PLAYER ? loc.playerScorePower : loc.enemyScorePower;
}

function opponentScoreFor(
  loc: { playerScorePower: number; enemyScorePower: number },
  owner: Owner,
): number {
  return owner === PLAYER ? loc.enemyScorePower : loc.playerScorePower;
}

export function estimateWinProbability(state: GameState, owner: Owner = OWNER): number {
  if (state.result) {
    if (state.result.winner === owner) return 0.97;
    if (state.result.winner === 'draw') return 0.45;
    return 0.03;
  }
  const scores = computeLocationScores(state);
  const probs = scores.locations.map((loc) => {
    const diff = scoreFor(loc, owner) - opponentScoreFor(loc, owner);
    return 1 / (1 + Math.exp(-diff / 2.5));
  });
  const [p0, p1, p2] = probs;
  return p0 * p1 + p0 * p2 + p1 * p2 - 2 * p0 * p1 * p2;
}

export function evaluateState(state: GameState, owner: Owner = OWNER): number {
  if (state.result) {
    if (state.result.winner === owner) return 10000 + state.result.cubes * 10;
    if (state.result.winner === 'draw') return 0;
    return -10000 - state.result.cubes * 10;
  }
  const scores = computeLocationScores(state);
  let score = 0;
  for (const loc of scores.locations) {
    const diff = scoreFor(loc, owner) - opponentScoreFor(loc, owner);
    score += Math.tanh(diff / 4) * 12;
    if (loc.winner === owner) score += 3;
    else if (loc.winner !== 'tie') score -= 3;
  }
  const opp: Owner = owner === PLAYER ? ENEMY : PLAYER;
  score += (scores.totals[owner] - scores.totals[opp]) * 0.25;
  if (scores.locationWins[owner] >= 2) score += 40;
  if (scores.locationWins[opp] >= 2) score -= 40;
  return score;
}

function planEasy(state: GameState): AIPlay[] {
  const rng = {
    rngState: (Math.imul(state.seed ^ (state.turn * 2654435761), 2654435761) >>> 0) || 1,
  };
  if (random(rng) < 0.25) return [];
  let sim = cloneState(state);
  const plays: AIPlay[] = [];
  const maxCards = 1 + (random(rng) < 0.5 ? 1 : 0);
  const hand = [...sim.players.enemy.hand];
  for (let i = hand.length - 1; i > 0; i--) {
    const j = Math.floor(random(rng) * (i + 1));
    [hand[i], hand[j]] = [hand[j], hand[i]];
  }
  for (const card of hand) {
    if (plays.length >= maxCards) break;
    const locations: number[] = [];
    for (let i = 0; i < 3; i++) {
      if (canPlayAt(sim, ENEMY, card.uid, i).ok) locations.push(i);
    }
    if (locations.length === 0) continue;
    const location = locations[Math.floor(random(rng) * locations.length)];
    const res = playCard(sim, ENEMY, card.uid, location);
    if (!res.ok) continue;
    sim = res.state;
    plays.push({ cardUid: card.uid, location });
  }
  return plays;
}

interface SearchNode {
  plays: AIPlay[];
  sim: GameState;
  resolved: GameState;
  score: number;
}

interface SearchResult {
  plays: AIPlay[];
  resolved: GameState;
  score: number;
}

function expandNode(node: SearchNode): SearchNode[] {
  const out: SearchNode[] = [];
  const used = new Set(node.plays.map((p) => p.cardUid));
  for (const card of node.sim.players.enemy.hand) {
    if (used.has(card.uid)) continue;
    for (let loc = 0; loc < 3; loc++) {
      if (!canPlayAt(node.sim, ENEMY, card.uid, loc).ok) continue;
      const res = playCard(node.sim, ENEMY, card.uid, loc);
      if (!res.ok) continue;
      const resolved = resolveTurn(res.state).state;
      out.push({
        plays: [...node.plays, { cardUid: card.uid, location: loc }],
        sim: res.state,
        resolved,
        score: evaluateState(resolved),
      });
    }
  }
  return out;
}

function searchPlans(state: GameState, difficulty: Difficulty): SearchResult {
  const width = difficulty === 'hard' ? 6 : 1;
  const maxDepth = 4;
  const base = resolveWithPlays(state, []).resolved;
  let best: SearchResult = { plays: [], resolved: base, score: evaluateState(base) };
  let beam: SearchNode[] = [
    { plays: [], sim: cloneState(state), resolved: base, score: best.score },
  ];
  for (let depth = 0; depth < maxDepth; depth++) {
    const candidates: SearchNode[] = [];
    for (const node of beam) candidates.push(...expandNode(node));
    if (candidates.length === 0) break;
    candidates.sort((a, b) => b.score - a.score || b.plays.length - a.plays.length);
    beam = candidates.slice(0, width);
    if (beam[0].score > best.score + 0.001) {
      best = { plays: beam[0].plays, resolved: beam[0].resolved, score: beam[0].score };
    }
  }
  return best;
}

function describePlays(state: GameState, plays: AIPlay[]): string {
  if (plays.length === 0) return '暂且按兵不动，静观其变。';
  const names = plays.map((play) => {
    const card = state.players.enemy.hand.find((c) => c.uid === play.cardUid);
    return card ? `「${getCardDef(card.defId).name}」` : '一将';
  });
  return `先遣${names.join('')}，相机而动。`;
}

export function planHeuristic(state: GameState, difficulty: Difficulty): AIPlan {
  if (state.phase !== 'planning') {
    return { plays: [], snap: false, retreat: false, quote: '战局已定。', source: 'heuristic' };
  }
  if (difficulty === 'easy') {
    const plays = planEasy(state);
    const quote = plays.length > 0 ? describePlays(state, plays) : '且战且看，胜负在天。';
    return { plays, snap: false, retreat: false, quote, source: 'heuristic' };
  }

  const best = searchPlans(state, difficulty);
  const pWin = estimateWinProbability(best.resolved, OWNER);
  const enemy = state.players.enemy;
  const snapThreshold = difficulty === 'hard' ? 0.66 : 0.72;
  const retreatThreshold = difficulty === 'hard' ? 0.16 : 0.12;
  let snap = false;
  let retreat = false;
  if (state.turn >= 4 && state.turn < 6 && pWin <= retreatThreshold) {
    retreat = true;
  } else if (
    !enemy.snapped &&
    state.stakeMultiplier < 4 &&
    state.turn >= 2 &&
    pWin >= snapThreshold
  ) {
    snap = true;
  }

  const plays = retreat ? [] : best.plays;
  let quote = describePlays(state, plays);
  if (retreat) quote = '大势已去，鸣金收兵。来日方长，再决高下。';
  else if (snap) quote = `战机已至，加注！${plays.length > 0 ? describePlays(state, plays) : ''}`;

  return {
    plays,
    snap,
    retreat,
    quote,
    source: 'heuristic',
    reasoning: `胜算 ${Math.round(pWin * 100)}%`,
  };
}
