import { getCardDef } from './cards';
import {
  getCardPower,
  getLocationCapacity,
  getLocationRawPower,
  isAfflictImmune,
  isDestroyProtected,
} from './power';
import { addLog, createCardInstance, other, ownerLabel } from './state';
import { pickOne } from './rng';
import type { CardInstance, GameState, Owner, RevealOp } from './types';

export function drawCard(state: GameState, owner: Owner, discount = 0): CardInstance | null {
  const player = state.players[owner];
  if (player.deck.length === 0) {
    addLog(state, 'draw', owner === 'player' ? '你的牌库已空，无法抽牌。' : '敌方牌库已空。', { owner });
    return null;
  }
  const card = player.deck.shift() as CardInstance;
  if (discount > 0) {
    card.costDelta -= discount;
  }
  player.hand.push(card);
  const def = getCardDef(card.defId);
  if (owner === 'player') {
    const tip = discount > 0 ? `，费用 -${discount}` : '';
    addLog(state, 'draw', `你抽到「${def.name}」${tip}。`, { owner });
  } else {
    addLog(state, 'draw', '敌方抽了 1 张牌。', { owner });
  }
  return card;
}

export function addTokenToBoard(
  state: GameState,
  owner: Owner,
  location: number,
  tokenId: string,
): boolean {
  const loc = state.locations[location];
  const capacity = getLocationCapacity(state, location);
  const used = loc.cards.filter((c) => c.owner === owner).length;
  if (used >= capacity) return false;
  const token = createCardInstance(state, tokenId, owner);
  token.revealed = true;
  token.playedTurn = null;
  token.playOrder = state.nextPlayOrder;
  state.nextPlayOrder += 1;
  loc.cards.push(token);
  const def = getCardDef(tokenId);
  addLog(state, 'token', `${owner === 'player' ? '你' : '敌方'}的「${def.name}」入场。`, {
    owner,
    location,
    cardUid: token.uid,
  });
  return true;
}

export function addTokenToHand(state: GameState, owner: Owner, tokenId: string): CardInstance {
  const token = createCardInstance(state, tokenId, owner);
  state.players[owner].hand.push(token);
  const def = getCardDef(tokenId);
  addLog(
    state,
    'token',
    `${ownerLabel(owner)}将一张「${def.name}」加入手牌。`,
    { owner },
  );
  return token;
}

function enemiesHere(state: GameState, locIndex: number, owner: Owner): CardInstance[] {
  return state.locations[locIndex].cards.filter((c) => c.owner !== owner);
}

function friendsHere(state: GameState, locIndex: number, owner: Owner, selfUid: string): CardInstance[] {
  return state.locations[locIndex].cards.filter((c) => c.owner === owner && c.uid !== selfUid);
}

function chooseHighest(
  state: GameState,
  cards: CardInstance[],
  locIndex: number,
): CardInstance | null {
  if (cards.length === 0) return null;
  let best: CardInstance[] = [];
  let bestPower = -Infinity;
  for (const card of cards) {
    const power = getCardPower(state, card, locIndex);
    if (power > bestPower) {
      bestPower = power;
      best = [card];
    } else if (power === bestPower) {
      best.push(card);
    }
  }
  return pickOne(state, best);
}

function logCardRef(owner: Owner, card: CardInstance): string {
  const def = getCardDef(card.defId);
  return owner === 'player' ? `「${def.name}」` : '一张手牌';
}

function buffCard(
  state: GameState,
  target: CardInstance,
  amount: number,
  locIndex: number,
  sourceName: string,
  sourceOwner: Owner,
): void {
  target.powerDelta += amount;
  addLog(
    state,
    'buff',
    `${ownerLabel(sourceOwner)}的「${sourceName}」使「${getCardDef(target.defId).name}」+${amount} 战力。`,
    { owner: target.owner, location: locIndex, cardUid: target.uid },
  );
}

function afflictCard(
  state: GameState,
  target: CardInstance,
  amount: number,
  locIndex: number,
  sourceName: string,
  sourceOwner: Owner,
): void {
  const def = getCardDef(target.defId);
  if (isAfflictImmune(state, target)) {
    addLog(state, 'afflict', `「${def.name}」不屈，不受减益影响。`, {
      owner: target.owner,
      location: locIndex,
      cardUid: target.uid,
    });
    return;
  }
  target.powerDelta -= amount;
  addLog(
    state,
    'afflict',
    `${ownerLabel(sourceOwner)}的「${sourceName}」使「${def.name}」-${amount} 战力。`,
    { owner: target.owner, location: locIndex, cardUid: target.uid },
  );
}

function destroyCard(
  state: GameState,
  target: CardInstance,
  locIndex: number,
  sourceName: string,
  sourceOwner: Owner,
): void {
  const loc = state.locations[locIndex];
  const idx = loc.cards.findIndex((c) => c.uid === target.uid);
  if (idx < 0) return;
  loc.cards.splice(idx, 1);
  state.players[target.owner].destroyed.push(target);
  addLog(
    state,
    'destroy',
    `${ownerLabel(sourceOwner)}的「${sourceName}」摧毁了「${getCardDef(target.defId).name}」。`,
    { owner: target.owner, location: locIndex, cardUid: target.uid },
  );
}

/**
 * Resolve the On Reveal operations of one card. All mutations happen on the
 * engine's working copy; RNG draws advance state.rngState.
 */
export function applyRevealOps(
  state: GameState,
  locIndex: number,
  cardUid: string,
  ops: RevealOp[],
): void {
  const loc = state.locations[locIndex];
  const self = loc.cards.find((c) => c.uid === cardUid);
  if (!self) return;
  const owner = self.owner;
  const sourceName = getCardDef(self.defId).name;
  const enemyOwner = other(owner);

  const afflictAll = (amount: number): void => {
    const enemies = enemiesHere(state, locIndex, owner);
    for (const enemy of enemies) {
      afflictCard(state, enemy, amount, locIndex, sourceName, owner);
    }
  };

  for (const op of ops) {
    switch (op.op) {
      case 'addTokenToHand': {
        addTokenToHand(state, owner, op.token);
        break;
      }
      case 'addTokenToHere': {
        for (let i = 0; i < op.count; i++) {
          const ok = addTokenToBoard(state, owner, locIndex, op.token);
          if (!ok) {
            addLog(state, 'token', '此区域已满员，无法再加入衍生牌。', { owner, location: locIndex });
            break;
          }
        }
        break;
      }
      case 'buffSelfIfEnemyHere': {
        const enemies = enemiesHere(state, locIndex, owner);
        if (enemies.length > 0) buffCard(state, self, op.amount, locIndex, sourceName, owner);
        break;
      }
      case 'buffSelfIfAloneHere': {
        const friends = friendsHere(state, locIndex, owner, self.uid);
        if (friends.length === 0) buffCard(state, self, op.amount, locIndex, sourceName, owner);
        break;
      }
      case 'buffSelfIfBehind': {
        const mine = getLocationRawPower(state, locIndex, owner);
        const theirs = getLocationRawPower(state, locIndex, enemyOwner);
        if (theirs > mine) buffCard(state, self, op.amount, locIndex, sourceName, owner);
        break;
      }
      case 'buffSelfPerOtherFriendHere': {
        const n = friendsHere(state, locIndex, owner, self.uid).length;
        if (n > 0) buffCard(state, self, op.amount * n, locIndex, sourceName, owner);
        break;
      }
      case 'buffSelfPerFactionAllyInPlay': {
        let n = 0;
        for (const location of state.locations) {
          for (const c of location.cards) {
            if (c.owner === owner && c.uid !== self.uid && getCardDef(c.defId).faction === op.faction) {
              n += 1;
            }
          }
        }
        if (n > 0) buffCard(state, self, op.amount * n, locIndex, sourceName, owner);
        break;
      }
      case 'buffOtherFriendsHere': {
        const friends = friendsHere(state, locIndex, owner, self.uid);
        for (const friend of friends) {
          buffCard(state, friend, op.amount, locIndex, sourceName, owner);
        }
        break;
      }
      case 'buffRandomInHand': {
        const hand = state.players[owner].hand;
        if (hand.length === 0) break;
        const target = pickOne(state, hand);
        target.powerDelta += op.amount;
        addLog(
          state,
          'buff',
          `${ownerLabel(owner)}手牌中${logCardRef(owner, target)} +${op.amount} 战力。`,
          { owner },
        );
        break;
      }
      case 'buffAllHand': {
        const hand = state.players[owner].hand;
        if (hand.length === 0) break;
        for (const card of hand) card.powerDelta += op.amount;
        addLog(state, 'buff', `${ownerLabel(owner)}手牌中 ${hand.length} 张牌各 +${op.amount} 战力。`, {
          owner,
        });
        break;
      }
      case 'empowerHighestCostInHand': {
        const hand = state.players[owner].hand;
        if (hand.length === 0) break;
        const maxCost = Math.max(...hand.map((c) => Math.max(0, c.baseCost + c.costDelta)));
        const candidates = hand.filter((c) => Math.max(0, c.baseCost + c.costDelta) === maxCost);
        const target = pickOne(state, candidates);
        if (op.costReduction > 0) target.costDelta -= op.costReduction;
        if (op.powerBuff > 0) target.powerDelta += op.powerBuff;
        const parts: string[] = [];
        if (op.costReduction > 0) parts.push(`费用 -${op.costReduction}`);
        if (op.powerBuff > 0) parts.push(`战力 +${op.powerBuff}`);
        addLog(
          state,
          'buff',
          `${ownerLabel(owner)}手牌中${logCardRef(owner, target)}${parts.join('、')}。`,
          { owner },
        );
        break;
      }
      case 'afflictRandomEnemyHere': {
        const eligible = enemiesHere(state, locIndex, owner).filter((c) => !isAfflictImmune(state, c));
        if (eligible.length === 0) break;
        const target = pickOne(state, eligible);
        afflictCard(state, target, op.amount, locIndex, sourceName, owner);
        break;
      }
      case 'afflictHighestEnemyHere': {
        const eligible = enemiesHere(state, locIndex, owner).filter((c) => !isAfflictImmune(state, c));
        const target = chooseHighest(state, eligible, locIndex);
        if (target) afflictCard(state, target, op.amount, locIndex, sourceName, owner);
        break;
      }
      case 'afflictAllEnemiesHere': {
        const enemies = enemiesHere(state, locIndex, owner);
        if (enemies.length === 0) break;
        const amount =
          op.threshold !== undefined && enemies.length >= op.threshold
            ? (op.thresholdAmount ?? op.amount)
            : op.amount;
        afflictAll(amount);
        break;
      }
      case 'afflictEnemiesHereIfBehind': {
        const mine = getLocationRawPower(state, locIndex, owner);
        const theirs = getLocationRawPower(state, locIndex, enemyOwner);
        if (theirs > mine) afflictAll(op.amount);
        break;
      }
      case 'drawCards': {
        for (let i = 0; i < op.count; i++) {
          drawCard(state, owner, op.discount ?? 0);
        }
        break;
      }
      case 'destroyEnemyHereMaxPower': {
        if (isDestroyProtected(state, locIndex)) {
          addLog(state, 'system', '「建业」固守：此区域的卡牌无法被摧毁。', { location: locIndex });
          break;
        }
        const eligible = enemiesHere(state, locIndex, owner).filter(
          (c) => getCardPower(state, c, locIndex) <= op.maxPower,
        );
        const target = chooseHighest(state, eligible, locIndex);
        if (target) destroyCard(state, target, locIndex, sourceName, owner);
        break;
      }
      case 'destroyHighestEnemyHere': {
        if (isDestroyProtected(state, locIndex)) {
          addLog(state, 'system', '「建业」固守：此区域的卡牌无法被摧毁。', { location: locIndex });
          break;
        }
        const target = chooseHighest(state, enemiesHere(state, locIndex, owner), locIndex);
        if (target) destroyCard(state, target, locIndex, sourceName, owner);
        break;
      }
      case 'copyHighestEnemyPowerHere': {
        const target = chooseHighest(state, enemiesHere(state, locIndex, owner), locIndex);
        if (!target) {
          buffCard(state, self, op.fallbackBuff, locIndex, sourceName, owner);
          break;
        }
        const targetPower = getCardPower(state, target, locIndex);
        const current = getCardPower(state, self, locIndex);
        self.powerDelta += targetPower - current;
        addLog(
          state,
          'buff',
          `「${sourceName}」战力变为 ${targetPower}（原为 ${current}）。`,
          { owner, location: locIndex, cardUid: self.uid },
        );
        break;
      }
      default: {
        const exhaustive: never = op;
        void exhaustive;
      }
    }
  }
}
