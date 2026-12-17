import { getCardDef } from '../src/game/cards';
import { getCardPower, getCardCost } from '../src/game/power';
import type { GameState } from '../src/game/types';
import {
  addBoardCard,
  addHandCard,
  makeTestState,
  revealNewCard,
  setDeck,
  setHand,
} from './helpers';

function powerAt(state: GameState, loc: number, uid: string): number {
  const card = state.locations[loc].cards.find((c) => c.uid === uid)!;
  return getCardPower(state, card, loc);
}

describe('zero-cost generals', () => {
  it('zhangbao adds a 0/1 yellow-turban token to hand', () => {
    const state = makeTestState();
    revealNewCard(state, 'player', 0, 'zhangbao');
    const token = state.players.player.hand.find((c) => c.defId === 'token_huangjin');
    expect(token).toBeDefined();
    expect(token!.baseCost).toBe(0);
    expect(token!.basePower).toBe(1);
  });

  it('mizhu buffs the highest-cost card in hand by 2', () => {
    const state = makeTestState();
    const [dongzhuo, ganning] = setHand(state, 'player', ['dongzhuo', 'ganning']);
    revealNewCard(state, 'player', 0, 'mizhu');
    expect(dongzhuo.powerDelta).toBe(2);
    expect(ganning.powerDelta).toBe(0);
  });

  it('liaohua gains 2 power only when an enemy is present', () => {
    const alone = makeTestState();
    const aloneCard = revealNewCard(alone, 'player', 0, 'liaohua');
    expect(powerAt(alone, 0, aloneCard.uid)).toBe(1);

    const contested = makeTestState();
    addBoardCard(contested, 'enemy', 0, 'panfeng');
    const card = revealNewCard(contested, 'player', 0, 'liaohua');
    expect(powerAt(contested, 0, card.uid)).toBe(3);
  });

  it('panfeng is a vanilla 0/2', () => {
    const state = makeTestState();
    const card = revealNewCard(state, 'player', 0, 'panfeng');
    expect(powerAt(state, 0, card.uid)).toBe(2);
    expect(getCardDef('panfeng').ability.kind).toBe('none');
  });
});

describe('one-cost generals', () => {
  it('caoren gains +1 for each other friendly card here', () => {
    const state = makeTestState();
    const caoren = revealNewCard(state, 'player', 0, 'caoren');
    expect(powerAt(state, 0, caoren.uid)).toBe(1);
    addBoardCard(state, 'player', 0, 'panfeng');
    expect(powerAt(state, 0, caoren.uid)).toBe(2);
    addBoardCard(state, 'player', 0, 'yuanshao');
    addBoardCard(state, 'enemy', 0, 'jiling');
    expect(powerAt(state, 0, caoren.uid)).toBe(3);
  });

  it('xuhuang gives only other friends at the same location +1', () => {
    const state = makeTestState();
    const friend = addBoardCard(state, 'player', 0, 'panfeng');
    const farFriend = addBoardCard(state, 'player', 1, 'panfeng');
    const enemy = addBoardCard(state, 'enemy', 0, 'panfeng');
    revealNewCard(state, 'player', 0, 'xuhuang');
    expect(powerAt(state, 0, friend.uid)).toBe(3);
    expect(powerAt(state, 1, farFriend.uid)).toBe(2);
    expect(powerAt(state, 0, enemy.uid)).toBe(2);
  });

  it('ganning gains 2 power when an enemy is here', () => {
    const alone = makeTestState();
    const a = revealNewCard(alone, 'player', 0, 'ganning');
    expect(powerAt(alone, 0, a.uid)).toBe(2);

    const contested = makeTestState();
    addBoardCard(contested, 'enemy', 0, 'panfeng');
    const b = revealNewCard(contested, 'player', 0, 'ganning');
    expect(powerAt(contested, 0, b.uid)).toBe(4);
  });

  it('huatuo buffs one random card in hand by 1', () => {
    const state = makeTestState();
    const cards = setHand(state, 'player', ['panfeng', 'yuanshao', 'ganning']);
    revealNewCard(state, 'player', 0, 'huatuo');
    const total = cards.reduce((sum, c) => sum + c.powerDelta, 0);
    expect(total).toBe(1);
    expect(cards.every((c) => c.powerDelta === 0 || c.powerDelta === 1)).toBe(true);
  });

  it('diaochan makes one random enemy here lose 2 power', () => {
    const state = makeTestState();
    const e1 = addBoardCard(state, 'enemy', 0, 'panfeng');
    const e2 = addBoardCard(state, 'enemy', 0, 'jiling');
    const far = addBoardCard(state, 'enemy', 1, 'panfeng');
    revealNewCard(state, 'player', 0, 'diaochan');
    const sum = e1.powerDelta + e2.powerDelta;
    expect(sum).toBe(-2);
    expect(far.powerDelta).toBe(0);
  });

  it('sunshangxiang draws one card', () => {
    const state = makeTestState();
    setDeck(state, 'player', ['huatuo']);
    revealNewCard(state, 'player', 0, 'sunshangxiang');
    expect(state.players.player.hand.map((c) => c.defId)).toEqual(['huatuo']);
    expect(state.players.player.deck).toHaveLength(0);
  });

  it('huangyueying draws one card and discounts it by 1', () => {
    const state = makeTestState();
    setDeck(state, 'player', ['dongzhuo']);
    revealNewCard(state, 'player', 0, 'huangyueying');
    const drawn = state.players.player.hand[0];
    expect(drawn.defId).toBe('dongzhuo');
    expect(drawn.costDelta).toBe(-1);
    expect(getCardCost(state, drawn)).toBe(4);
  });
});

describe('two-cost generals', () => {
  it('zhangliao grows and debuffs when an enemy is here', () => {
    const state = makeTestState();
    const enemy = addBoardCard(state, 'enemy', 0, 'panfeng');
    const zhangliao = revealNewCard(state, 'player', 0, 'zhangliao');
    expect(powerAt(state, 0, zhangliao.uid)).toBe(3);
    expect(enemy.powerDelta).toBe(-2);

    const alone = makeTestState();
    const zl2 = revealNewCard(alone, 'player', 0, 'zhangliao');
    expect(powerAt(alone, 0, zl2.uid)).toBe(2);
  });

  it('taishici gains 3 power only when behind at this location', () => {
    const behind = makeTestState();
    addBoardCard(behind, 'player', 0, 'panfeng');
    addBoardCard(behind, 'enemy', 0, 'panfeng');
    addBoardCard(behind, 'enemy', 0, 'jiling');
    const t1 = revealNewCard(behind, 'player', 0, 'taishici');
    expect(powerAt(behind, 0, t1.uid)).toBe(5);

    const ahead = makeTestState();
    addBoardCard(ahead, 'player', 0, 'panfeng');
    addBoardCard(ahead, 'enemy', 0, 'panfeng');
    const t2 = revealNewCard(ahead, 'player', 0, 'taishici');
    expect(powerAt(ahead, 0, t2.uid)).toBe(2);
  });

  it('lvmeng gains 3 power only when alone on your side here', () => {
    const alone = makeTestState();
    const l1 = revealNewCard(alone, 'player', 0, 'lvmeng');
    expect(powerAt(alone, 0, l1.uid)).toBe(5);

    const withAlly = makeTestState();
    addBoardCard(withAlly, 'player', 0, 'panfeng');
    const l2 = revealNewCard(withAlly, 'player', 0, 'lvmeng');
    expect(powerAt(withAlly, 0, l2.uid)).toBe(2);
  });

  it('dianwei destroys the highest enemy at power 3 or less', () => {
    const state = makeTestState();
    addBoardCard(state, 'enemy', 0, 'panfeng');
    const target = addBoardCard(state, 'enemy', 0, 'yuanshao');
    addBoardCard(state, 'enemy', 0, 'jiling');
    revealNewCard(state, 'player', 0, 'dianwei');
    expect(state.locations[0].cards.some((c) => c.uid === target.uid)).toBe(false);
    expect(state.players.enemy.destroyed.map((c) => c.defId)).toEqual(['yuanshao']);

    const high = makeTestState();
    const big = addBoardCard(high, 'enemy', 0, 'dongzhuo');
    revealNewCard(high, 'player', 0, 'dianwei');
    expect(high.locations[0].cards.some((c) => c.uid === big.uid)).toBe(true);
  });

  it('zhanghe buffs one random card in hand by 2', () => {
    const state = makeTestState();
    const cards = setHand(state, 'player', ['panfeng', 'yuanshao']);
    revealNewCard(state, 'player', 0, 'zhanghe');
    const sum = cards.reduce((s, c) => s + c.powerDelta, 0);
    expect(sum).toBe(2);
  });

  it('gongsunzan summons a 0/1 white-horse token here', () => {
    const state = makeTestState();
    const card = revealNewCard(state, 'player', 0, 'gongsunzan');
    const token = state.locations[0].cards.find((c) => c.defId === 'token_baima');
    expect(token).toBeDefined();
    expect(token!.owner).toBe('player');
    expect(token!.revealed).toBe(true);
    expect(powerAt(state, 0, token!.uid)).toBe(1);
    expect(powerAt(state, 0, card.uid)).toBe(2);
  });

  it('yuanshao is a vanilla 2/3', () => {
    const state = makeTestState();
    const card = revealNewCard(state, 'player', 0, 'yuanshao');
    expect(powerAt(state, 0, card.uid)).toBe(3);
  });

  it('yanliang gains 2 power if you have another card here', () => {
    const state = makeTestState();
    const alone = addBoardCard(state, 'player', 0, 'yanliang');
    expect(powerAt(state, 0, alone.uid)).toBe(2);
    addBoardCard(state, 'player', 0, 'panfeng');
    expect(powerAt(state, 0, alone.uid)).toBe(4);
    addBoardCard(state, 'enemy', 0, 'panfeng');
    expect(powerAt(state, 0, alone.uid)).toBe(4);
  });
});
