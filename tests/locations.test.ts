import { getCardDef } from '../src/game/cards';
import { getLocationCapacity, getCardCost, getCardPower } from '../src/game/power';
import { applyAIPlan, playCard, resolveTurn } from '../src/game/engine';
import type { AIPlan, GameState } from '../src/game/types';
import {
  addBoardCard,
  makeTestState,
  revealNewCard,
  setDeck,
  setHand,
} from './helpers';

function powerAt(state: GameState, loc: number, uid: string): number {
  const card = state.locations[loc].cards.find((c) => c.uid === uid)!;
  return getCardPower(state, card, loc);
}

describe('location static effects', () => {
  it('Guandu grants +1 power to every card there', () => {
    const state = makeTestState({ locations: ['guandu', 'wuzhang', 'hefei'] });
    const ours = addBoardCard(state, 'player', 0, 'panfeng');
    const theirs = addBoardCard(state, 'enemy', 0, 'panfeng');
    const elsewhere = addBoardCard(state, 'player', 1, 'panfeng');
    expect(powerAt(state, 0, ours.uid)).toBe(3);
    expect(powerAt(state, 0, theirs.uid)).toBe(3);
    expect(powerAt(state, 1, elsewhere.uid)).toBe(2);
  });

  it('Chibi raises costs by 1 and power by 2', () => {
    const state = makeTestState({ locations: ['chibi', 'wuzhang', 'hefei'] });
    const [ganning] = setHand(state, 'player', ['ganning']);
    expect(getCardCost(state, ganning, 0)).toBe(2);
    expect(getCardCost(state, ganning, 1)).toBe(1);
    const card = addBoardCard(state, 'player', 0, 'panfeng');
    expect(powerAt(state, 0, card.uid)).toBe(4);
  });

  it('Hulao Pass limits each side to one card', () => {
    const state = makeTestState({ locations: ['hulao', 'wuzhang', 'hefei'] });
    expect(getLocationCapacity(state, 0)).toBe(1);
    expect(getLocationCapacity(state, 1)).toBe(4);
  });

  it('Changbanpo grants +3 to a side with exactly one card here', () => {
    const state = makeTestState({ locations: ['changban', 'wuzhang', 'hefei'] });
    const ours = addBoardCard(state, 'player', 0, 'panfeng');
    const theirs = addBoardCard(state, 'enemy', 0, 'panfeng');
    expect(powerAt(state, 0, ours.uid)).toBe(5);
    expect(powerAt(state, 0, theirs.uid)).toBe(5);
    const ours2 = addBoardCard(state, 'player', 0, 'yuanshao');
    expect(powerAt(state, 0, ours.uid)).toBe(2);
    expect(powerAt(state, 0, ours2.uid)).toBe(3);
    expect(powerAt(state, 0, theirs.uid)).toBe(5);
  });

  it('Xuchang lowers costs by 1 and floors at zero', () => {
    const state = makeTestState({ locations: ['xuchang', 'wuzhang', 'hefei'] });
    const [ganning, dongzhuo] = setHand(state, 'player', ['ganning', 'dongzhuo']);
    expect(getCardCost(state, ganning, 0)).toBe(0);
    expect(getCardCost(state, dongzhuo, 0)).toBe(4);
    expect(getCardCost(state, ganning, 1)).toBe(1);
  });

  it('Jianye protects all cards there from destruction', () => {
    const state = makeTestState({ locations: ['jianye', 'wuzhang', 'hefei'] });
    const target = addBoardCard(state, 'enemy', 0, 'dongzhuo');
    revealNewCard(state, 'player', 0, 'lvbu');
    expect(state.locations[0].cards.some((c) => c.uid === target.uid)).toBe(true);
    expect(state.players.enemy.destroyed).toHaveLength(0);
    expect(state.log.some((e) => e.text.includes('建业'))).toBe(true);
  });

  it('Yiling grants +1 per distinct faction you control there', () => {
    const state = makeTestState({ locations: ['yiling', 'wuzhang', 'hefei'] });
    const p1 = addBoardCard(state, 'player', 0, 'panfeng');
    const p2 = addBoardCard(state, 'player', 0, 'yuanshao');
    expect(powerAt(state, 0, p1.uid)).toBe(3);
    expect(powerAt(state, 0, p2.uid)).toBe(4);
    const p3 = addBoardCard(state, 'player', 0, 'ganning');
    expect(powerAt(state, 0, p1.uid)).toBe(4);
    expect(powerAt(state, 0, p2.uid)).toBe(5);
    expect(powerAt(state, 0, p3.uid)).toBe(4);

    const e1 = addBoardCard(state, 'enemy', 0, 'panfeng');
    expect(powerAt(state, 0, e1.uid)).toBe(3);
    const e2 = addBoardCard(state, 'enemy', 0, 'ganning');
    expect(powerAt(state, 0, e1.uid)).toBe(4);
    expect(powerAt(state, 0, e2.uid)).toBe(4);
  });

  it('Jieting reduces all cards there by 1', () => {
    const state = makeTestState({ locations: ['jieting', 'wuzhang', 'hefei'] });
    const card = addBoardCard(state, 'player', 0, 'panfeng');
    expect(powerAt(state, 0, card.uid)).toBe(1);
  });

  it('Hanzhong grants +1 only from turn 4 onward', () => {
    const early = makeTestState({ locations: ['hanzhong', 'wuzhang', 'hefei'], turn: 3 });
    const c1 = addBoardCard(early, 'player', 0, 'panfeng');
    expect(powerAt(early, 0, c1.uid)).toBe(2);

    const late = makeTestState({ locations: ['hanzhong', 'wuzhang', 'hefei'], turn: 4 });
    const c2 = addBoardCard(late, 'player', 0, 'panfeng');
    expect(powerAt(late, 0, c2.uid)).toBe(3);
  });
});

describe('location reveal effects', () => {
  it('Wuzhangyuan makes both players draw one extra card when revealed', () => {
    const state = makeTestState({
      locations: ['wuzhang', 'wuzhang', 'hulao'],
      revealed: [true, false, false],
    });
    setDeck(state, 'player', ['ganning', 'huatuo']);
    setDeck(state, 'enemy', ['panfeng', 'yuanshao']);
    const result = resolveTurn(state).state;
    expect(result.turn).toBe(2);
    expect(result.locations[1].revealed).toBe(true);
    expect(result.players.player.hand).toHaveLength(2);
    expect(result.players.enemy.hand).toHaveLength(2);
    expect(result.players.player.deck).toHaveLength(0);
  });

  it('Hefei adds a 0/1 garrison token for each player when revealed', () => {
    const state = makeTestState({
      locations: ['wuzhang', 'hefei', 'hulao'],
      revealed: [true, false, false],
    });
    setDeck(state, 'player', []);
    setDeck(state, 'enemy', []);
    const result = resolveTurn(state).state;
    expect(result.turn).toBe(2);
    expect(result.locations[1].revealed).toBe(true);
    const guards = result.locations[1].cards.filter((c) => c.defId === 'token_garrison');
    expect(guards).toHaveLength(2);
    expect(new Set(guards.map((g) => g.owner))).toEqual(new Set(['player', 'enemy']));
    expect(guards.every((g) => g.revealed && g.basePower === 1 && g.baseCost === 0)).toBe(true);
    expect(getCardDef('token_garrison').power).toBe(1);
  });
});

describe('end-to-end turn resolution interactions', () => {
  it('resolves both players plays with priority and continues to the next turn', () => {
    let state = makeTestState({
      locations: ['wuzhang', 'jingzhou', 'hefei'],
      priority: 'enemy',
    });
    state.players.player.energy = 1;
    state.players.enemy.energy = 1;
    setHand(state, 'player', ['ganning']);
    setHand(state, 'enemy', ['ganning']);
    const playerCard = state.players.player.hand[0];
    const enemyCard = state.players.enemy.hand[0];
    const plan: AIPlan = {
      plays: [{ cardUid: enemyCard.uid, location: 0 }],
      snap: false,
      retreat: false,
      quote: '',
      source: 'heuristic',
    };
    const ai = applyAIPlan(state, plan, state.turn);
    if (!ai.ok) throw new Error(ai.reason);
    state = ai.state;
    const played = playCard(state, 'player', playerCard.uid, 0);
    if (!played.ok) throw new Error(played.reason);
    state = played.state;
    const result = resolveTurn(state);
    expect(result.steps.filter((s) => s.kind === 'reveal')).toHaveLength(2);
    expect(result.state.turn).toBe(2);
    expect(result.state.locations[0].cards).toHaveLength(2);
    expect(result.state.locations[0].cards.every((c) => c.revealed)).toBe(true);
    const playerAfter = result.state.locations[0].cards.find((c) => c.owner === 'player')!;
    const enemyAfter = result.state.locations[0].cards.find((c) => c.owner === 'enemy')!;
    expect(getCardPower(result.state, playerAfter, 0)).toBe(4);
    expect(getCardPower(result.state, enemyAfter, 0)).toBe(4);
  });

  it('a card destroyed before its reveal never flips', () => {
    let state = makeTestState({ priority: 'enemy' });
    state.players.player.energy = 6;
    state.players.enemy.energy = 6;
    setHand(state, 'player', ['dongzhuo']);
    setHand(state, 'enemy', ['lvbu']);
    const playerCard = state.players.player.hand[0];
    const enemyCard = state.players.enemy.hand[0];
    const ePlay = playCard(state, 'enemy', enemyCard.uid, 0);
    if (!ePlay.ok) throw new Error(ePlay.reason);
    state = ePlay.state;
    const pPlay = playCard(state, 'player', playerCard.uid, 0);
    if (!pPlay.ok) throw new Error(pPlay.reason);
    state = pPlay.state;
    const result = resolveTurn(state);
    const reveals = result.steps.filter((s) => s.kind === 'reveal');
    expect(reveals).toHaveLength(1);
    expect(reveals[0].cardDefId).toBe('lvbu');
    expect(result.state.locations[0].cards.map((c) => c.defId)).toEqual(['lvbu']);
    expect(result.state.players.player.destroyed.map((c) => c.defId)).toEqual(['dongzhuo']);
  });
});
