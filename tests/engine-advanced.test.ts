import {
  applyAIPlan,
  canSnap,
  computeLocationScores,
  resolveTurn,
  retreat,
  snap,
} from '../src/game/engine';
import type { AIPlan, GameState } from '../src/game/types';
import { addBoardCard, makeTestState, setHand } from './helpers';

function handUid(state: GameState, owner: 'player' | 'enemy', defId: string): string {
  const card = state.players[owner].hand.find((c) => c.defId === defId);
  if (!card) throw new Error('card not in hand: ' + defId);
  return card.uid;
}

describe('snap and retreat', () => {
  it('doubles stakes up to x4 and lets each player snap once', () => {
    let state = makeTestState();
    const s1 = snap(state, 'player');
    expect(s1.ok).toBe(true);
    if (!s1.ok) return;
    state = s1.state;
    expect(state.stakeMultiplier).toBe(2);
    expect(canSnap(state, 'player').ok).toBe(false);

    const s2 = snap(state, 'enemy');
    expect(s2.ok).toBe(true);
    if (!s2.ok) return;
    state = s2.state;
    expect(state.stakeMultiplier).toBe(4);
    expect(canSnap(state, 'enemy').ok).toBe(false);
    expect(snap(state, 'player').ok).toBe(false);
  });

  it('doubles to x8 after both players snapped when turn 6 ends', () => {
    const state = makeTestState({ turn: 6, priority: 'player' });
    addBoardCard(state, 'player', 0, 'dongzhuo', { revealed: true });
    state.players.player.snapped = true;
    state.players.enemy.snapped = true;
    state.stakeMultiplier = 4;
    const res = resolveTurn(state).state;
    expect(res.phase).toBe('gameOver');
    expect(res.result!.winner).toBe('player');
    expect(res.result!.reason).toBe('totalPower');
    expect(res.stakeMultiplier).toBe(8);
    expect(res.result!.cubes).toBe(8);
    expect(res.finalDoubled).toBe(true);
  });

  it('does not double when only one player snapped', () => {
    const state = makeTestState({ turn: 6 });
    addBoardCard(state, 'player', 0, 'dongzhuo', { revealed: true });
    state.players.player.snapped = true;
    state.stakeMultiplier = 2;
    const res = resolveTurn(state).state;
    expect(res.result!.winner).toBe('player');
    expect(res.result!.cubes).toBe(2);
    expect(res.finalDoubled).toBe(false);
  });

  it('retreat awards current stakes to the opponent and ends the game', () => {
    const base = makeTestState();
    const snapped = snap(base, 'player');
    if (!snapped.ok) throw new Error(snapped.reason);
    const r = retreat(snapped.state, 'player');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.phase).toBe('gameOver');
    expect(r.state.result!.winner).toBe('enemy');
    expect(r.state.result!.reason).toBe('retreat');
    expect(r.state.result!.cubes).toBe(2);
    expect(r.state.result!.retreatedBy).toBe('player');
    expect(r.state.players.player.retreated).toBe(true);

    const enemyRetreat = retreat(makeTestState(), 'enemy');
    expect(enemyRetreat.ok).toBe(true);
    if (!enemyRetreat.ok) return;
    expect(enemyRetreat.state.result!.winner).toBe('player');
    expect(enemyRetreat.state.result!.cubes).toBe(1);
    expect(retreat(r.state, 'enemy').ok).toBe(false);
  });
});

describe('applying AI plans', () => {
  it('applies snap and face-down plays legally, skipping invalid entries', () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    setHand(state, 'enemy', ['ganning', 'panfeng', 'lvbu']);
    state.players.enemy.energy = 2;
    const ganning = handUid(state, 'enemy', 'ganning');
    const panfeng = handUid(state, 'enemy', 'panfeng');
    const lvbu = handUid(state, 'enemy', 'lvbu');
    const plan: AIPlan = {
      plays: [
        { cardUid: ganning, location: 0 },
        { cardUid: panfeng, location: 1 },
        { cardUid: lvbu, location: 0 },
      ],
      snap: true,
      retreat: false,
      quote: 'test',
      source: 'heuristic',
    };
    const r = applyAIPlan(state, plan, state.turn);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.stakeMultiplier).toBe(2);
    expect(r.state.players.enemy.snapped).toBe(true);
    const handIds = r.state.players.enemy.hand.map((c) => c.uid);
    expect(handIds).not.toContain(ganning);
    expect(handIds).not.toContain(panfeng);
    expect(handIds).toContain(lvbu);
    expect(r.state.locations[0].cards.some((c) => c.uid === ganning)).toBe(true);
    expect(r.state.locations[0].cards.find((c) => c.uid === ganning)!.revealed).toBe(false);
    expect(r.state.locations[1].cards.some((c) => c.uid === panfeng)).toBe(true);
    expect(r.state.aiPlanAppliedTurn).toBe(state.turn);

    const again = applyAIPlan(r.state, plan, r.state.turn);
    expect(again.ok).toBe(true);
    if (again.ok) expect(again.state.players.enemy.hand).toHaveLength(r.state.players.enemy.hand.length);
    expect(applyAIPlan(r.state, plan, 99).ok).toBe(false);
  });

  it('retreat plan ends the game immediately', () => {
    const state = makeTestState();
    const plan: AIPlan = {
      plays: [],
      snap: false,
      retreat: true,
      quote: '退',
      source: 'heuristic',
    };
    const r = applyAIPlan(state, plan, state.turn);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.phase).toBe('gameOver');
    expect(r.state.result!.winner).toBe('player');
    expect(r.state.result!.reason).toBe('retreat');
    expect(r.state.result!.cubes).toBe(1);
  });
});

describe('scoring', () => {
  it('wins two locations outright', () => {
    const state = makeTestState({ turn: 6, locations: ['wuzhang', 'jingzhou', 'hefei'] });
    addBoardCard(state, 'player', 0, 'dongzhuo');
    addBoardCard(state, 'enemy', 0, 'panfeng');
    addBoardCard(state, 'player', 1, 'yuanshao');
    addBoardCard(state, 'enemy', 1, 'panfeng');
    addBoardCard(state, 'enemy', 2, 'dongzhuo');
    const res = resolveTurn(state).state;
    expect(res.result!.winner).toBe('player');
    expect(res.result!.reason).toBe('locations');
    expect(res.result!.locationWins).toEqual({ player: 2, enemy: 1 });
    expect(res.result!.cubes).toBe(1);
  });

  it('uses total power including Jingzhou bonus after one win each', () => {
    const state = makeTestState({ turn: 6, locations: ['jingzhou', 'wuzhang', 'hefei'] });
    addBoardCard(state, 'player', 0, 'dongzhuo');
    addBoardCard(state, 'enemy', 0, 'panfeng');
    addBoardCard (state, 'player', 1, 'panfeng');
    addBoardCard(state, 'enemy', 1, 'dongzhuo');
    const scores = computeLocationScores(state);
    expect(scores.locations[0].playerScorePower).toBe(8);
    expect(scores.locations[0].enemyScorePower).toBe(2);
    expect(scores.locationWins).toEqual({ player: 1, enemy: 1 });
    expect(scores.totals.player).toBe(10);
    expect(scores.totals.enemy).toBe(8);
    const res = resolveTurn(state).state;
    expect(res.result!.winner).toBe('player');
    expect(res.result!.reason).toBe('totalPower');
  });

  it('declares a draw when location wins and total power are equal', () => {
    const state = makeTestState({ turn: 6, locations: ['wuzhang', 'hefei', 'wuzhang'] });
    addBoardCard(state, 'player', 0, 'dongzhuo');
    addBoardCard(state, 'enemy', 0, 'panfeng');
    addBoardCard(state, 'player', 1, 'panfeng');
    addBoardCard(state, 'enemy', 1, 'dongzhuo');
    addBoardCard(state, 'player', 2, 'yuanshao');
    addBoardCard(state, 'enemy', 2, 'yuanshao');
    const res = resolveTurn(state).state;
    expect(res.result!.locationWins).toEqual({ player: 1, enemy: 1 });
    expect(res.result!.totals.player).toBe(11);
    expect(res.result!.totals.enemy).toBe(11);
    expect(res.result!.winner).toBe('draw');
    expect(res.result!.reason).toBe('draw');
    expect(res.result!.cubes).toBe(0);
  });

  it('gives no Jingzhou bonus when the location is tied', () => {
    const state = makeTestState({ locations: ['jingzhou', 'wuzhang', 'hefei'] });
    addBoardCard(state, 'player', 0, 'panfeng');
    addBoardCard(state, 'enemy', 0, 'panfeng');
    const scores = computeLocationScores(state);
    expect(scores.locations[0].playerScorePower).toBe(2);
    expect(scores.locations[0].enemyScorePower).toBe(2);
    expect(scores.locations[0].winner).toBe('tie');
  });
});
