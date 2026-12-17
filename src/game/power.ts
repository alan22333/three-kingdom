import { getCardDef } from './cards';
import { getLocationDef, locationFullName } from './locations';
import { findCardInHand } from './state';
import type {
  CardInstance,
  GameState,
  LocationDef,
  LocationEffect,
  Owner,
} from './types';

export const BASE_SLOT_CAPACITY = 4;

export function getLocationDefAt(state: GameState, index: number): LocationDef {
  return getLocationDef(state.locations[index].defId);
}

export function getLocationEffectAt(state: GameState, index: number): LocationEffect {
  return getLocationDefAt(state, index).effect;
}

export function getLocationName(state: GameState, index: number): string {
  return locationFullName(getLocationDefAt(state, index));
}

export function getLocationCapacity(state: GameState, index: number): number {
  const effect = getLocationEffectAt(state, index);
  return effect.kind === 'capacityPerSide' ? effect.capacity : BASE_SLOT_CAPACITY;
}

export function getCardCost(
  state: GameState,
  card: CardInstance,
  location?: number,
): number {
  let cost = card.baseCost + card.costDelta;
  if (location !== undefined) {
    const loc = state.locations[location];
    if (loc?.revealed) {
      const effect = getLocationEffectAt(state, location);
      if (effect.kind === 'costUpPowerUp') cost += effect.costDelta;
      if (effect.kind === 'costDelta') cost += effect.amount;
    }
  }
  return Math.max(0, cost);
}

export function isAfflictImmune(state: GameState, card: CardInstance): boolean {
  void state;
  const def = getCardDef(card.defId);
  return def.ability.kind === 'ongoing' && def.ability.effect.kind === 'immuneToAfflict';
}

export function isDestroyProtected(state: GameState, locIndex: number): boolean {
  if (!state.locations[locIndex].revealed) return false;
  return getLocationEffectAt(state, locIndex).kind === 'immuneToDestroy';
}

/**
 * Effective power of a board card. Counts all cards physically present at the
 * location (face-down included) for "per card" effects. Ongoing powers are
 * active once the card is revealed (immune-to-afflict is always active).
 */
export function getCardPower(
  state: GameState,
  card: CardInstance,
  locIndex: number,
): number {
  const def = getCardDef(card.defId);
  const loc = state.locations[locIndex];
  const myCards = loc.cards.filter((c) => c.owner === card.owner);
  const myOthers = myCards.filter((c) => c.uid !== card.uid);
  const enemies = loc.cards.filter((c) => c.owner !== card.owner);

  let power = card.basePower + card.powerDelta;

  // Own ongoing modifiers (only once face-up).
  if (card.revealed && def.ability.kind === 'ongoing') {
    const eff = def.ability.effect;
    switch (eff.kind) {
      case 'selfPerOtherFriendHere':
        power += eff.amount * myOthers.length;
        break;
      case 'selfPerOtherCardHere':
        power += eff.amount * (myOthers.length + enemies.length);
        break;
      case 'selfIfAllyHere':
        if (myOthers.length > 0) power += eff.amount;
        break;
      case 'selfPerOtherFactionCardInPlay': {
        let count = 0;
        for (const location of state.locations) {
          for (const c of location.cards) {
            if (c.owner === card.owner && c.uid !== card.uid && getCardDef(c.defId).faction === eff.faction) {
              count += 1;
            }
          }
        }
        power += eff.amount * count;
        break;
      }
      case 'selfPerOtherFactionHere':
        power += eff.amount * myOthers.filter((c) => getCardDef(c.defId).faction === eff.faction).length;
        break;
      case 'selfPerEnemyCardHere':
        power += eff.amount * enemies.length;
        break;
      default:
        break;
    }
  }

  // Friendly faction auras from other revealed cards anywhere on the board.
  for (const location of state.locations) {
    for (const ally of location.cards) {
      if (ally.owner !== card.owner || ally.uid === card.uid || !ally.revealed) continue;
      const allyDef = getCardDef(ally.defId);
      if (
        allyDef.ability.kind === 'ongoing' &&
        allyDef.ability.effect.kind === 'factionAura' &&
        allyDef.ability.effect.faction === def.faction
      ) {
        power += allyDef.ability.effect.amount;
      }
    }
  }

  // Enemy auras at this location from revealed enemy cards.
  for (const enemy of loc.cards) {
    if (enemy.owner === card.owner || !enemy.revealed) continue;
    const enemyDef = getCardDef(enemy.defId);
    if (enemyDef.ability.kind === 'ongoing' && enemyDef.ability.effect.kind === 'enemyAuraHere') {
      power -= enemyDef.ability.effect.amount;
    }
  }

  // Location effects.
  if (loc.revealed) {
    const effect = getLocationEffectAt(state, locIndex);
    switch (effect.kind) {
      case 'flatPower':
        if (effect.fromTurn === undefined || state.turn >= effect.fromTurn) {
          power += effect.amount;
        }
        break;
      case 'costUpPowerUp':
        power += effect.power;
        break;
      case 'loneCardBonus':
        if (myCards.length === 1) power += effect.amount;
        break;
      case 'factionDiversityBonus': {
        const factions = new Set(myCards.map((c) => getCardDef(c.defId).faction));
        power += factions.size * effect.amount;
        break;
      }
      default:
        break;
    }
  }

  return power;
}

/** Sum of effective powers of all cards physically present at a location. */
export function getLocationRawPower(state: GameState, locIndex: number, owner: Owner): number {
  return state.locations[locIndex].cards
    .filter((c) => c.owner === owner)
    .reduce((sum, c) => sum + getCardPower(state, c, locIndex), 0);
}

/** Sums shown on the board during planning: only face-up cards count. */
export function getLocationDisplayPower(
  state: GameState,
  locIndex: number,
  owner: Owner,
): number {
  return state.locations[locIndex].cards
    .filter((c) => c.owner === owner && c.revealed)
    .reduce((sum, c) => sum + getCardPower(state, c, locIndex), 0);
}

export function canPlayAt(
  state: GameState,
  owner: Owner,
  cardUid: string,
  location: number,
): { ok: boolean; reason?: string } {
  if (state.phase !== 'planning') return { ok: false, reason: '此时无法出牌' };
  if (location < 0 || location > 2) return { ok: false, reason: '没有这个区域' };
  const card = findCardInHand(state, owner, cardUid);
  if (!card) return { ok: false, reason: '手牌中没有这张牌' };
  if (!state.locations[location].revealed) return { ok: false, reason: '此地尚未探明' };
  const capacity = getLocationCapacity(state, location);
  const used = state.locations[location].cards.filter((c) => c.owner === owner).length;
  if (used >= capacity) return { ok: false, reason: '此区域已满员' };
  const cost = getCardCost(state, card, location);
  if (cost > state.players[owner].energy) return { ok: false, reason: '军令不足' };
  return { ok: true };
}

export function getPlayableLocations(state: GameState, owner: Owner, cardUid: string): number[] {
  const result: number[] = [];
  for (let i = 0; i < state.locations.length; i++) {
    if (canPlayAt(state, owner, cardUid, i).ok) result.push(i);
  }
  return result;
}
