import { getCardCost, getCardPower } from '../src/game/power';
import type { GameState } from '../src/game/types';
import {
  addBoardCard,
  makeTestState,
  revealNewCard,
  setDeck,
  setHand,
  triggerReveal,
} from './helpers';

function powerAt(state: GameState, loc: number, uid: string): number {
  const card = state.locations[loc].cards.find((c) => c.uid === uid)!;
  return getCardPower(state, card, loc);
}

describe('three-cost generals', () => {
  it('huangzhong afflicts the strongest affectable enemy here by 3', () => {
    const state = makeTestState();
    const small = addBoardCard(state, 'enemy', 0, 'panfeng');
    const big = addBoardCard(state, 'enemy', 0, 'jiling');
    const farCard = addBoardCard(state, 'enemy', 1, 'jiling');
    revealNewCard(state, 'player', 0, 'huangzhong');
    expect(big.powerDelta).toBe(-3);
    expect(small.powerDelta).toBe(0);
    expect(farCard.powerDelta).toBe(0);
  });

  it('huangzhong skips an immune Zhoutai and hits the next strongest', () => {
    const state = makeTestState();
    const zhoutai = addBoardCard(state, 'enemy', 0, 'zhoutai');
    const panfeng = addBoardCard(state, 'enemy', 0, 'panfeng');
    revealNewCard(state, 'player', 0, 'huangzhong');
    expect(zhoutai.powerDelta).toBe(0);
    expect(panfeng.powerDelta).toBe(-3);
  });

  it('machao summons a 0/1 Xiliang cavalry token here', () => {
    const state = makeTestState();
    const machao = revealNewCard(state, 'player', 0, 'machao');
    const token = state.locations[0].cards.find((c) => c.defId === 'token_xiliang');
    expect(token).toBeDefined();
    expect(token!.revealed).toBe(true);
    expect(powerAt(state, 0, token!.uid)).toBe(1);
    expect(powerAt(state, 0, machao.uid)).toBe(3);
    expect(state.locations[0].cards.filter((c) => c.owner === 'player')).toHaveLength(2);
  });

  it('pangtong afflicts all enemies by 1, or by 2 when there are three or more', () => {
    const two = makeTestState();
    const a = addBoardCard(two, 'enemy', 0, 'panfeng');
    const b = addBoardCard(two, 'enemy', 0, 'jiling');
    revealNewCard(two, 'player', 0, 'pangtong');
    expect(a.powerDelta).toBe(-1);
    expect(b.powerDelta).toBe(-1);

    const three = makeTestState();
    const c = addBoardCard(three, 'enemy', 0, 'panfeng');
    const d = addBoardCard(three, 'enemy', 0, 'panfeng');
    const e = addBoardCard(three, 'enemy', 0, 'panfeng');
    revealNewCard(three, 'player', 0, 'pangtong');
    expect(c.powerDelta).toBe(-2);
    expect(d.powerDelta).toBe(-2);
    expect(e.powerDelta).toBe(-2);
  });

  it('guojia discounts and buffs the highest-cost card in hand', () => {
    const state = makeTestState();
    const [ganning, dongzhuo, huatuo] = setHand(state, 'player', ['ganning', 'dongzhuo', 'huatuo']);
    revealNewCard(state, 'player', 0, 'guojia');
    expect(dongzhuo.costDelta).toBe(-1);
    expect(dongzhuo.powerDelta).toBe(2);
    expect(getCardCost(state, dongzhuo)).toBe(4);
    expect(ganning.costDelta).toBe(0);
    expect(huatuo.powerDelta).toBe(0);
  });

  it('zhoutai is immune to enemy power reduction', () => {
    const state = makeTestState();
    const zhoutai = addBoardCard(state, 'player', 0, 'zhoutai', { revealed: false });
    const ally = addBoardCard(state, 'player', 0, 'panfeng');
    const liru = addBoardCard(state, 'enemy', 0, 'liru', { revealed: false });
    triggerReveal(state, 0, zhoutai.uid);
    triggerReveal(state, 0, liru.uid);
    expect(zhoutai.powerDelta).toBe(0);
    expect(ally.powerDelta).toBe(-2);
    expect(powerAt(state, 0, zhoutai.uid)).toBe(3);
  });

  it('huanggai gains +2 for each other friendly card here', () => {
    const state = makeTestState();
    addBoardCard(state, 'player', 0, 'panfeng');
    addBoardCard(state, 'player', 0, 'yuanshao');
    addBoardCard(state, 'enemy', 0, 'panfeng');
    const card = revealNewCard(state, 'player', 0, 'huanggai');
    expect(powerAt(state, 0, card.uid)).toBe(6);

    const alone = makeTestState();
    const solo = revealNewCard(alone, 'player', 0, 'huanggai');
    expect(powerAt(alone, 0, solo.uid)).toBe(2);
  });

  it('yuejin gains +1 for each other friendly Wei card in play', () => {
    const state = makeTestState();
    addBoardCard(state, 'player', 0, 'xuhuang');
    addBoardCard(state, 'player', 1, 'panfeng');
    addBoardCard(state, 'player', 1, 'dianwei');
    addBoardCard(state, 'enemy', 0, 'zhangliao');
    const yuejin = revealNewCard(state, 'player', 2, 'yuejin');
    expect(powerAt(state, 2, yuejin.uid)).toBe(4);
  });

  it('jiling is a vanilla 3/4', () => {
    const state = makeTestState();
    const card = revealNewCard(state, 'player', 0, 'jiling');
    expect(powerAt(state, 0, card.uid)).toBe(4);
  });
});

describe('extra behaviour checks for mid-cost cards', () => {
  it('draw effects handle an empty deck gracefully', () => {
    const state = makeTestState();
    setDeck(state, 'player', []);
    revealNewCard(state, 'player', 0, 'sunshangxiang');
    expect(state.players.player.hand).toHaveLength(0);
    expect(state.log.some((l) => l.text.includes('牌库已空'))).toBe(true);
  });

  it('hand-buff effects are harmless with an empty hand', () => {
    const state = makeTestState();
    revealNewCard(state, 'player', 0, 'huatuo');
    revealNewCard(state, 'player', 0, 'zhanghe');
    revealNewCard(state, 'player', 0, 'guojia');
    expect(state.players.player.hand).toHaveLength(0);
  });
});
