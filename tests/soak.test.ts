import { applyAIPlan, createGame, playCard, resolveTurn } from '../src/game/engine';
import { planHeuristic } from '../src/game/ai/heuristic';
import { getLocationCapacity, getPlayableLocations } from '../src/game/power';
import { PRESET_DECKS } from '../src/game/decks';
import { getLocationDef } from '../src/game/locations';
import { randInt } from '../src/game/rng';
import type { Difficulty, GameState, Owner } from '../src/game/types';
import { addBoardCard, makeTestState } from './helpers';

function allUids(state: GameState): string[] {
  const uids: string[] = [];
  for (const owner of ['player', 'enemy'] as Owner[]) {
    uids.push(...state.players[owner].hand.map((c) => c.uid));
    uids.push(...state.players[owner].deck.map((c) => c.uid));
    uids.push(...state.players[owner].destroyed.map((c) => c.uid));
  }
  for (const loc of state.locations) uids.push(...loc.cards.map((c) => c.uid));
  return uids;
}

function checkInvariants(state: GameState): void {
  for (const owner of ['player', 'enemy'] as Owner[]) {
    if (state.players[owner].energy < 0) throw new Error('negative energy');
  }
  for (let i = 0; i < state.locations.length; i++) {
    const cap = getLocationCapacity(state, i);
    const playerCount = state.locations[i].cards.filter((c) => c.owner === 'player').length;
    const enemyCount = state.locations[i].cards.filter((c) => c.owner === 'enemy').length;
    if (playerCount > cap || enemyCount > cap) throw new Error('location over capacity');
  }
  const uids = allUids(state);
  if (new Set(uids).size !== uids.length) throw new Error('duplicate card uid');
  if (state.turn < 1 || state.turn > 6) throw new Error('turn out of range: ' + state.turn);
}

function randomTurn(state: GameState, owner: Owner, rng: { rngState: number }): GameState {
  let current = state;
  let guard = 0;
  while (guard < 30) {
    guard += 1;
    const legal: { uid: string; loc: number }[] = [];
    for (const card of current.players[owner].hand) {
      for (const loc of getPlayableLocations(current, owner, card.uid)) {
        legal.push({ uid: card.uid, loc });
      }
    }
    if (legal.length === 0) break;
    const pick = legal[randInt(rng, legal.length)];
    const res = playCard(current, owner, pick.uid, pick.loc);
    if (!res.ok) break;
    current = res.state;
  }
  return current;
}

function simulate(difficulty: Difficulty, seed: number, deckIndex: number): GameState {
  let state = createGame({
    playerDeck: PRESET_DECKS[deckIndex % PRESET_DECKS.length].cards,
    enemyDeck: PRESET_DECKS[(deckIndex + 3) % PRESET_DECKS.length].cards,
    seed,
  });
  const rng = { rngState: (seed * 2654435761) >>> 0 || 1 };
  let guard = 0;
  while (state.phase === 'planning' && guard < 10) {
    guard += 1;
    checkInvariants(state);
    const plan = planHeuristic(state, difficulty);
    const applied = applyAIPlan(state, plan, state.turn);
    if (!applied.ok) throw new Error(applied.reason);
    state = applied.state;
    checkInvariants(state);
    if (state.phase === 'gameOver') break;
    state = randomTurn(state, 'player', rng);
    state = resolveTurn(state).state;
    checkInvariants(state);
  }
  return state;
}

describe('game soak & invariants', () => {
  it('finishes 36 varied matches without violating invariants', () => {
    const difficulties: Difficulty[] = ['easy', 'normal', 'hard'];
    for (let i = 0; i < 36; i++) {
      const state = simulate(difficulties[i % 3], 5000 + i * 97, i);
      expect(state.phase).toBe('gameOver');
      expect(state.result).toBeDefined();
      expect(state.turn).toBe(6);
      expect(state.log.length).toBeGreaterThan(10);
    }
  }, 60000);

  it('gives priority at the next turn to the side with higher total power', () => {
    const playerAhead = makeTestState({ priority: 'enemy' });
    addBoardCard(playerAhead, 'player', 0, 'dongzhuo');
    const afterPlayer = resolveTurn(playerAhead).state;
    expect(afterPlayer.turn).toBe(2);
    expect(afterPlayer.priority).toBe('player');

    const enemyAhead = makeTestState({ priority: 'player' });
    addBoardCard(enemyAhead, 'enemy', 0, 'dongzhuo');
    const afterEnemy = resolveTurn(enemyAhead).state;
    expect(afterEnemy.turn).toBe(2);
    expect(afterEnemy.priority).toBe('enemy');
  });
});

describe('opening location reveal effects', () => {
  function firstSeedWithOpeningLocation(locationId: string): number {
    for (let seed = 1; seed < 800; seed++) {
      const state = createGame({ playerDeck: PRESET_DECKS[0].cards, enemyDeck: PRESET_DECKS[1].cards, seed });
      if (state.locations[0].defId === locationId) return seed;
    }
    throw new Error('No seed found for opening location ' + locationId);
  }

  it('Hefei as the opening location gives both sides a 0/1 garrison before turn 1', () => {
    const seed = firstSeedWithOpeningLocation('hefei');
    const state = createGame({ playerDeck: PRESET_DECKS[0].cards, enemyDeck: PRESET_DECKS[1].cards, seed });
    expect(getLocationDef('hefei').region).toBe('合肥');
    const guards = state.locations[0].cards.filter((c) => c.defId === 'token_garrison');
    expect(guards).toHaveLength(2);
    expect(guards.every((g) => g.revealed && g.basePower === 1)).toBe(true);
    expect(state.players.player.hand).toHaveLength(4);
    expect(state.players.enemy.hand).toHaveLength(4);
    expect(state.locations[0].defId).toBe('hefei');
  });

  it('Wuzhangyuan as the opening location gives both sides an extra card on turn 1', () => {
    const seed = firstSeedWithOpeningLocation('wuzhang');
    const state = createGame({ playerDeck: PRESET_DECKS[0].cards, enemyDeck: PRESET_DECKS[1].cards, seed });
    expect(state.players.player.hand).toHaveLength(5);
    expect(state.players.enemy.hand).toHaveLength(5);
    expect(state.players.player.deck).toHaveLength(7);
    expect(state.players.player.energy).toBe(1);
  });
});
