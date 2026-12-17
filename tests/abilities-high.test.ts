import { getCardPower } from '../src/game/power';
import type { GameState } from '../src/game/types';
import {
  addBoardCard,
  makeTestState,
  revealNewCard,
  setHand,
} from './helpers';

function powerAt(state: GameState, loc: number, uid: string): number {
  const card = state.locations[loc].cards.find((c) => c.uid === uid)!;
  return getCardPower(state, card, loc);
}

describe('four-cost generals', () => {
  it('caocao gives your other Wei cards +1 anywhere on the board', () => {
    const state = makeTestState();
    const xuhuang = addBoardCard(state, 'player', 0, 'xuhuang');
    const dianwei = addBoardCard(state, 'player', 1, 'dianwei');
    const panfeng = addBoardCard(state, 'player', 0, 'panfeng');
    const enemyWei = addBoardCard(state, 'enemy', 2, 'zhangliao');
    revealNewCard(state, 'player', 2, 'caocao');
    expect(powerAt(state, 0, xuhuang.uid)).toBe(3);
    expect(powerAt(state, 1, dianwei.uid)).toBe(3);
    expect(powerAt(state, 0, panfeng.uid)).toBe(2);
    expect(powerAt(state, 2, enemyWei.uid)).toBe(2);
  });

  it('liubei buffs other Shu cards only', () => {
    const state = makeTestState();
    const huangzhong = addBoardCard(state, 'player', 0, 'huangzhong');
    const machao = addBoardCard(state, 'player', 1, 'machao');
    const panfeng = addBoardCard(state, 'player', 0, 'panfeng');
    const enemyShu = addBoardCard(state, 'enemy', 2, 'zhaoyun');
    revealNewCard(state, 'player', 2, 'liubei');
    expect(powerAt(state, 0, huangzhong.uid)).toBe(4);
    expect(powerAt(state, 1, machao.uid)).toBe(4);
    expect(powerAt(state, 0, panfeng.uid)).toBe(2);
    expect(powerAt(state, 2, enemyShu.uid)).toBe(3);
  });

  it('sunquan buffs only your other Wu cards', () => {
    const state = makeTestState();
    const taishici = addBoardCard(state, 'player', 0, 'taishici');
    const ganning = addBoardCard(state, 'player', 1, 'ganning');
    const enemyWu = addBoardCard(state, 'enemy', 2, 'lvmeng');
    revealNewCard(state, 'player', 2, 'sunquan');
    expect(powerAt(state, 0, taishici.uid)).toBe(3);
    expect(powerAt(state, 1, ganning.uid)).toBe(3);
    expect(powerAt(state, 2, enemyWu.uid)).toBe(2);
  });

  it('zhangfei reduces enemy cards here by 1 only', () => {
    const state = makeTestState();
    const e1 = addBoardCard(state, 'enemy', 0, 'panfeng');
    const e2 = addBoardCard(state, 'enemy', 0, 'jiling');
    const far = addBoardCard(state, 'enemy', 1, 'yuanshao');
    const ally = addBoardCard(state, 'player', 0, 'panfeng');
    const zhangfei = revealNewCard(state, 'player', 0, 'zhangfei');
    expect(powerAt(state, 0, e1.uid)).toBe(1);
    expect(powerAt(state, 0, e2.uid)).toBe(3);
    expect(powerAt(state, 1, far.uid)).toBe(3);
    expect(powerAt(state, 0, ally.uid)).toBe(2);
    expect(powerAt(state, 0, zhangfei.uid)).toBe(4);
  });

  it('zhaoyun gains 3 power when an enemy is here', () => {
    const alone = makeTestState();
    const z1 = revealNewCard(alone, 'player', 0, 'zhaoyun');
    expect(powerAt(alone, 0, z1.uid)).toBe(3);

    const contested = makeTestState();
    addBoardCard(contested, 'enemy', 0, 'panfeng');
    const z2 = revealNewCard(contested, 'player', 0, 'zhaoyun');
    expect(powerAt(contested, 0, z2.uid)).toBe(6);
  });

  it('luxun afflicts all enemies by 3 only when behind here', () => {
    const behind = makeTestState();
    addBoardCard(behind, 'player', 0, 'panfeng');
    const e1 = addBoardCard(behind, 'enemy', 0, 'panfeng');
    const e2 = addBoardCard(behind, 'enemy', 0, 'jiling');
    revealNewCard(behind, 'player', 0, 'luxun');
    expect(e1.powerDelta).toBe(-3);
    expect(e2.powerDelta).toBe(-3);

    const ahead = makeTestState();
    addBoardCard(ahead, 'player', 0, 'panfeng');
    const e3 = addBoardCard(ahead, 'enemy', 0, 'panfeng');
    revealNewCard(ahead, 'player', 0, 'luxun');
    expect(e3.powerDelta).toBe(0);
  });

  it('liru afflicts all enemies here by 2 and respects immunity', () => {
    const state = makeTestState();
    const zhoutai = addBoardCard(state, 'enemy', 0, 'zhoutai');
    const panfeng = addBoardCard(state, 'enemy', 0, 'panfeng');
    revealNewCard(state, 'player', 0, 'liru');
    expect(powerAt(state, 0, zhoutai.uid)).toBe(3);
    expect(zhoutai.powerDelta).toBe(0);
    expect(powerAt(state, 0, panfeng.uid)).toBe(0);
  });
});

describe('five-cost generals', () => {
  it('guanyu gives other friends here +2', () => {
    const state = makeTestState();
    const p1 = addBoardCard(state, 'player', 0, 'panfeng');
    const y = addBoardCard(state, 'player', 0, 'yuanshao');
    const far = addBoardCard(state, 'player', 1, 'panfeng');
    const enemy = addBoardCard(state, 'enemy', 0, 'panfeng');
    const guanyu = revealNewCard(state, 'player', 0, 'guanyu');
    expect(powerAt(state, 0, p1.uid)).toBe(4);
    expect(powerAt(state, 0, y.uid)).toBe(5);
    expect(powerAt(state, 1, far.uid)).toBe(2);
    expect(powerAt(state, 0, enemy.uid)).toBe(2);
    expect(powerAt(state, 0, guanyu.uid)).toBe(5);
  });

  it('jiangwei gains +2 for each other friendly Shu card in play', () => {
    const state = makeTestState();
    addBoardCard(state, 'player', 0, 'machao');
    addBoardCard(state, 'player', 1, 'huangzhong');
    addBoardCard(state, 'player', 0, 'panfeng');
    addBoardCard(state, 'enemy', 1, 'liubei');
    const jiangwei = revealNewCard(state, 'player', 2, 'jiangwei');
    expect(powerAt(state, 2, jiangwei.uid)).toBe(8);
  });

  it('sunce scales with other friendly Wu cards at the same location', () => {
    const state = makeTestState();
    const sunce = revealNewCard(state, 'player', 0, 'sunce');
    expect(powerAt(state, 0, sunce.uid)).toBe(4);
    addBoardCard(state, 'player', 0, 'ganning');
    expect(powerAt(state, 0, sunce.uid)).toBe(6);
    addBoardCard(state, 'player', 0, 'taishici');
    expect(powerAt(state, 0, sunce.uid)).toBe(8);
    addBoardCard(state, 'player', 0, 'panfeng');
    expect(powerAt(state, 0, sunce.uid)).toBe(8);
    addBoardCard(state, 'enemy', 0, 'ganning');
    expect(powerAt(state, 0, sunce.uid)).toBe(8);
    addBoardCard(state, 'player', 1, 'taishici');
    expect(powerAt(state, 0, sunce.uid)).toBe(8);
  });

  it('pangde gains +2 for each enemy card here', () => {
    const state = makeTestState();
    const pangde = revealNewCard(state, 'player', 0, 'pangde');
    expect(powerAt(state, 0, pangde.uid)).toBe(4);
    addBoardCard(state, 'enemy', 0, 'panfeng');
    expect(powerAt(state, 0, pangde.uid)).toBe(6);
    addBoardCard(state, 'enemy', 0, 'jiling');
    expect(powerAt(state, 0, pangde.uid)).toBe(8);
    addBoardCard(state, 'player', 0, 'panfeng');
    expect(powerAt(state, 0, pangde.uid)).toBe(8);
    addBoardCard(state, 'enemy', 1, 'panfeng');
    expect(powerAt(state, 0, pangde.uid)).toBe(8);
  });

  it('xunyu buffs every card in hand by 1', () => {
    const state = makeTestState();
    const cards = setHand(state, 'player', ['panfeng', 'yuanshao', 'ganning']);
    revealNewCard(state, 'player', 0, 'xunyu');
    expect(cards.every((c) => c.powerDelta === 1)).toBe(true);
  });

  it('dongzhuo is a vanilla 5/6', () => {
    const state = makeTestState();
    const card = revealNewCard(state, 'player', 0, 'dongzhuo');
    expect(powerAt(state, 0, card.uid)).toBe(6);
  });
});

describe('six-cost generals', () => {
  it('lvbu destroys the strongest enemy here', () => {
    const state = makeTestState();
    addBoardCard(state, 'enemy', 0, 'panfeng');
    addBoardCard(state, 'enemy', 0, 'jiling');
    const strongest = addBoardCard(state, 'enemy', 0, 'dongzhuo');
    const lvbu = revealNewCard(state, 'player', 0, 'lvbu');
    expect(state.locations[0].cards.some((c) => c.uid === strongest.uid)).toBe(false);
    expect(state.players.enemy.destroyed.map((c) => c.defId)).toEqual(['dongzhuo']);
    expect(powerAt(state, 0, lvbu.uid)).toBe(6);
  });

  it('lvbu can destroy an immune Zhoutai because immunity only blocks afflictions', () => {
    const state = makeTestState();
    const zhoutai = addBoardCard(state, 'enemy', 0, 'zhoutai');
    revealNewCard(state, 'player', 0, 'lvbu');
    expect(state.locations[0].cards.some((c) => c.uid === zhoutai.uid)).toBe(false);
  });

  it('zhugeliang gives other friends here +3', () => {
    const state = makeTestState();
    const p1 = addBoardCard(state, 'player', 0, 'panfeng');
    const y = addBoardCard(state, 'player', 0, 'yuanshao');
    const far = addBoardCard(state, 'player', 1, 'panfeng');
    const enemy = addBoardCard(state, 'enemy', 0, 'panfeng');
    const zhuge = revealNewCard(state, 'player', 0, 'zhugeliang');
    expect(powerAt(state, 0, p1.uid)).toBe(5);
    expect(powerAt(state, 0, y.uid)).toBe(6);
    expect(powerAt(state, 1, far.uid)).toBe(2);
    expect(powerAt(state, 0, enemy.uid)).toBe(2);
    expect(powerAt(state, 0, zhuge.uid)).toBe(4);
  });

  it('simayi copies the highest enemy power here, or gains 2 if none', () => {
    const copy = makeTestState();
    addBoardCard(copy, 'enemy', 0, 'panfeng');
    addBoardCard(copy, 'enemy', 0, 'dongzhuo');
    const s1 = revealNewCard(copy, 'player', 0, 'simayi');
    expect(powerAt(copy, 0, s1.uid)).toBe(6);

    const lower = makeTestState();
    addBoardCard(lower, 'enemy', 0, 'panfeng');
    const s2 = revealNewCard(lower, 'player', 0, 'simayi');
    expect(powerAt(lower, 0, s2.uid)).toBe(2);

    const empty = makeTestState();
    const s3 = revealNewCard(empty, 'player', 0, 'simayi');
    expect(powerAt(empty, 0, s3.uid)).toBe(6);
  });

  it('zhouyu afflicts all enemies here by 3, ignoring immune cards', () => {
    const state = makeTestState();
    const zhoutai = addBoardCard(state, 'enemy', 0, 'zhoutai');
    const panfeng = addBoardCard(state, 'enemy', 0, 'panfeng');
    const jiling = addBoardCard(state, 'enemy', 0, 'jiling');
    revealNewCard(state, 'player', 0, 'zhouyu');
    expect(powerAt(state, 0, zhoutai.uid)).toBe(3);
    expect(powerAt(state, 0, panfeng.uid)).toBe(-1);
    expect(powerAt(state, 0, jiling.uid)).toBe(1);
  });

  it('zhangjiao afflicts enemies by 2 and summons two 0/2 guards here', () => {
    const state = makeTestState();
    const panfeng = addBoardCard(state, 'enemy', 0, 'panfeng');
    const dongzhuo = addBoardCard(state, 'enemy', 0, 'dongzhuo');
    const zhangjiao = revealNewCard(state, 'player', 0, 'zhangjiao');
    expect(panfeng.powerDelta).toBe(-2);
    expect(dongzhuo.powerDelta).toBe(-2);
    const guards = state.locations[0].cards.filter((c) => c.defId === 'token_huangjin_guard');
    expect(guards).toHaveLength(2);
    expect(guards.every((c) => c.revealed && c.owner === 'player')).toBe(true);
    expect(guards.every((c) => powerAt(state, 0, c.uid) === 2)).toBe(true);
    expect(powerAt(state, 0, zhangjiao.uid)).toBe(4);
  });
});
