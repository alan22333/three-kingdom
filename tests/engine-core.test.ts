import {
  applyAIPlan,
  canSnap,
  computeLocationScores,
  createGame,
  playCard,
  resolveTurn,
  retreat,
  snap,
} from '../src/game/engine';
import {
  canPlayAt,
  getCardCost,
  getCardPower,
  getLocationCapacity,
} from '../src/game/power';
import { getCardDef } from '../src/game/cards';
import type { AIPlan, GameState } from '../src/game/types';
import {
  TEST_DECK,
  addBoardCard,
  makeTestState,
  setDeck,
  setHand,
} from './helpers';

function handUid(state: GameState, owner: 'player' | 'enemy', defId: string): string {
  const card = state.players[owner].hand.find((c) => c.defId === defId);
  if (!card) throw new Error('card not in hand: ' + defId);
  return card.uid;
}

function boardUid(state: GameState, location: number, defId: string, owner: 'player' | 'enemy' = 'player'): string {
  const card = state.locations[location].cards.find((c) => c.defId === defId && c.owner === owner);
  if (!card) throw new Error('card not on board: ' + defId);
  return card.uid;
}

describe('createGame', () => {
  it('sets up hands, decks, energy, locations and opening turn', () => {
    const state = createGame({ playerDeck: TEST_DECK, enemyDeck: TEST_DECK, seed: 42 });
    expect(state.turn).toBe(1);
    expect(state.phase).toBe('planning');
    expect(state.stakeMultiplier).toBe(1);
    expect(state.players.player.hand).toHaveLength(4);
    expect(state.players.enemy.hand).toHaveLength(4);
    expect(state.players.player.deck).toHaveLength(8);
    expect(state.players.enemy.deck).toHaveLength(8);
    expect(state.players.player.energy).toBe(1);
    expect(state.players.enemy.energy).toBe(1);
    expect(state.locations[0].revealed).toBe(true);
    expect(state.locations[1].revealed).toBe(false);
    expect(state.locations[2].revealed).toBe(false);
    expect(new Set(state.locations.map((l) => l.defId)).size).toBe(3);
    expect(['player', 'enemy']).toContain(state.priority);
    expect(state.log.length).toBeGreaterThan(0);
  });

  it('is fully deterministic for a given seed', () => {
    const a = createGame({ playerDeck: TEST_DECK, enemyDeck: TEST_DECK, seed: 777 });
    const b = createGame({ playerDeck: TEST_DECK, enemyDeck: TEST_DECK, seed: 777 });
    expect(a.locations.map((l) => l.defId)).toEqual(b.locations.map((l) => l.defId));
    expect(a.players.player.hand.map((c) => c.defId)).toEqual(b.players.player.hand.map((c) => c.defId));
    expect(a.players.player.hand.map((c) => c.uid)).toEqual(b.players.player.hand.map((c) => c.uid));
  });

  it('rejects invalid decks', () => {
    expect(() => createGame({ playerDeck: TEST_DECK.slice(1), enemyDeck: TEST_DECK })).toThrow();
    expect(() =>
      createGame({ playerDeck: [...TEST_DECK.slice(0, 11), TEST_DECK[0]], enemyDeck: TEST_DECK }),
    ).toThrow();
    expect(() =>
      createGame({ playerDeck: [...TEST_DECK.slice(0, 11), 'token_garrison'], enemyDeck: TEST_DECK }),
    ).toThrow();
  });
});

describe('playing cards, costs and capacities', () => {
  it('spends energy and moves a card face-down to the chosen location', () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    setHand(state, 'player', ['ganning', 'caocao']);
    state.players.player.energy = 3;
    const r1 = playCard(state, 'player', handUid(state, 'player', 'ganning'), 0);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    expect(r1.state.players.player.energy).toBe(2);
    expect(r1.state.locations[0].cards).toHaveLength(1);
    expect(r1.state.locations[0].cards[0].revealed).toBe(false);
    expect(r1.state.locations[0].cards[0].playOrder).toBe(0);
    expect(state.locations[0].cards).toHaveLength(0);
  });

  it('applies location cost modifiers and clamps at zero', () => {
    const state = makeTestState({ locations: ['xuchang', 'chibi', 'wuzhang'] });
    setHand(state, 'player', ['ganning', 'caocao', 'lvbu']);
    state.players.player.energy = 6;
    const ganning = state.players.player.hand.find((c) => c.defId === 'ganning')!;
    const caocao = state.players.player.hand.find((c) => c.defId === 'caocao')!;
    const lvbu = state.players.player.hand.find((c) => c.defId === 'lvbu')!;
    expect(getCardCost(state, ganning, 0)).toBe(0);
    expect(getCardCost(state, caocao, 0)).toBe(3);
    expect(getCardCost(state, caocao, 1)).toBe(5);
    expect(getCardCost(state, lvbu, 1)).toBe(7);

    const blocked = playCard(state, 'player', lvbu.uid, 1);
    expect(blocked.ok).toBe(false);
    const ok = playCard(state, 'player', lvbu.uid, 2);
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.state.players.player.energy).toBe(0);
  });

  it('rejects unrevealed locations, insufficient energy and missing cards', () => {
    const state = makeTestState({ revealed: [true, false, false] });
    setHand(state, 'player', ['dongzhuo', 'ganning']);
    state.players.player.energy = 1;
    expect(playCard(state, 'player', handUid(state, 'player', 'dongzhuo'), 0).ok).toBe(false);
    expect(playCard(state, 'player', handUid(state, 'player', 'ganning'), 1).ok).toBe(false);
    expect(playCard(state, 'player', 'missing-uid', 0).ok).toBe(false);
    expect(canPlayAt(state, 'player', handUid(state, 'player', 'ganning'), 0).ok).toBe(true);
  });

  it('enforces the four-card slot cap and the Hulao Pass one-card rule', () => {
    let state = makeTestState({ locations: ['xuchang', 'hulao', 'wuzhang'] });
    setHand(state, 'player', ['ganning', 'ganning', 'ganning', 'ganning', 'ganning', 'ganning']);
    state.players.player.energy = 6;
    const ids = state.players.player.hand.map((c) => c.uid);
    expect(getLocationCapacity(state, 0)).toBe(4);
    expect(getLocationCapacity(state, 1)).toBe(1);
    for (let i = 0; i < 4; i++) {
      const r = playCard(state, 'player', ids[i], 0);
      expect(r.ok).toBe(true);
      if (!r.ok) throw new Error(r.reason);
      state = r.state;
    }
    expect(canPlayAt(state, 'player', ids[4], 0).ok).toBe(false);
    const atHulao = playCard(state, 'player', ids[4], 1);
    expect(atHulao.ok).toBe(true);
    if (!atHulao.ok) throw new Error(atHulao.reason);
    expect(playCard(atHulao.state, 'player', ids[5], 1).ok).toBe(false);
  });
});

describe('turn flow', () => {
  it('draws, reveals locations on turns 2 and 3, and ends after turn 6', () => {
    let state = makeTestState({
      locations: ['wuzhang', 'jingzhou', 'hulao'],
      revealed: [true, false, false],
    });
    state.players.player.hand = [];
    state.players.enemy.hand = [];
    expect(state.players.player.deck).toHaveLength(8);
    expect(state.turn).toBe(1);

    let result = resolveTurn(state);
    state = result.state;
    expect(state.turn).toBe(2);
    expect(state.phase).toBe('planning');
    expect(state.locations[1].revealed).toBe(true);
    expect(state.locations[2].revealed).toBe(false);
    expect(state.players.player.energy).toBe(2);
    expect(state.players.player.hand).toHaveLength(1);
    expect(state.players.enemy.hand).toHaveLength(1);

    state = resolveTurn(state).state;
    expect(state.turn).toBe(3);
    expect(state.locations[2].revealed).toBe(true);
    expect(state.players.player.hand).toHaveLength(2);

    state = resolveTurn(state).state;
    state = resolveTurn(state).state;
    state = resolveTurn(state).state;
    expect(state.turn).toBe(6);
    expect(state.players.player.energy).toBe(6);
    expect(state.players.player.hand).toHaveLength(5);
    expect(state.players.player.deck).toHaveLength(3);
    expect(state.phase).toBe('planning');

    result = resolveTurn(state);
    state = result.state;
    expect(state.phase).toBe('gameOver');
    expect(state.result).toBeDefined();
    expect(state.result!.winner).toBe('draw');
    expect(state.result!.reason).toBe('draw');
    expect(state.result!.cubes).toBe(0);
    expect(state.result!.locationWins).toEqual({ player: 0, enemy: 0 });
    expect(result.steps[result.steps.length - 1].kind).toBe('end');
  });

  it('reveals cards by location, priority owner first, then play order', () => {
    let state = makeTestState({ priority: 'enemy' });
    state.players.player.energy = 12;
    state.players.enemy.energy = 12;
    setHand(state, 'player', ['panfeng', 'yuanshao']);
    setHand(state, 'enemy', ['jiling', 'dongzhuo']);

    const p1 = playCard(state, 'player', handUid(state, 'player', 'panfeng'), 0);
    if (!p1.ok) throw new Error(p1.reason);
    state = p1.state;
    const p2 = playCard(state, 'player', handUid(state, 'player', 'yuanshao'), 0);
    if (!p2.ok) throw new Error(p2.reason);
    state = p2.state;
    const e1 = playCard(state, 'enemy', handUid(state, 'enemy', 'jiling'), 0);
    if (!e1.ok) throw new Error(e1.reason);
    state = e1.state;
    const e2 = playCard(state, 'enemy', handUid(state, 'enemy', 'dongzhuo'), 2);
    if (!e2.ok) throw new Error(e2.reason);
    state = e2.state;

    const result = resolveTurn(state);
    const reveals = result.steps.filter((s) => s.kind === 'reveal');
    expect(reveals.map((s) => s.cardDefId)).toEqual(['jiling', 'panfeng', 'yuanshao', 'dongzhuo']);
    expect(reveals.map((s) => s.owner)).toEqual(['enemy', 'player', 'player', 'enemy']);
    expect(reveals.map((s) => s.location)).toEqual([0, 0, 0, 2]);
    expect(reveals.every((s) => s.state.phase === 'resolving')).toBe(true);
    expect(result.state.turn).toBe(2);
    expect(result.state.phase).toBe('planning');
    const remaining = result.state.locations[0].cards;
    expect(remaining).toHaveLength(3);
    expect(remaining.every((c) => c.revealed)).toBe(true);
  });
});

