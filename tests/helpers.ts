import { createGame } from '../src/game/engine';
import { applyRevealOps } from '../src/game/effects';
import { getCardDef } from '../src/game/cards';
import { createCardInstance } from '../src/game/state';
import type { CardInstance, GameState, Owner } from '../src/game/types';

export const TEST_DECK = [
  'mizhu',
  'huangyueying',
  'caoren',
  'ganning',
  'zhangliao',
  'dianwei',
  'pangtong',
  'huangzhong',
  'liubei',
  'zhaoyun',
  'sunquan',
  'lvbu',
];

export interface MakeStateOptions {
  locations?: [string, string, string];
  revealed?: [boolean, boolean, boolean];
  seed?: number;
  turn?: number;
  priority?: Owner;
  playerDeck?: string[];
  enemyDeck?: string[];
}

/** Deterministic state with neutral passive locations (index 0 has no power/capacity/token effects). */
export function makeTestState(options: MakeStateOptions = {}): GameState {
  const state = createGame({
    playerDeck: options.playerDeck ?? TEST_DECK,
    enemyDeck: options.enemyDeck ?? TEST_DECK,
    seed: options.seed ?? 1234,
  });
  const locations = options.locations ?? ['wuzhang', 'jingzhou', 'hefei'];
  const revealed = options.revealed ?? [true, true, true];
  for (let i = 0; i < 3; i++) {
    state.locations[i] = { defId: locations[i], revealed: revealed[i], cards: [] };
  }
  state.players.player.hand = [];
  state.players.enemy.hand = [];
  state.nextPlayOrder = 0;
  state.players.player.energy = options.turn ?? state.turn;
  state.players.enemy.energy = options.turn ?? state.turn;
  if (options.turn !== undefined) {
    state.turn = options.turn;
    state.players.player.energy = options.turn;
    state.players.enemy.energy = options.turn;
  }
  if (options.priority) state.priority = options.priority;
  return state;
}

export function setHand(state: GameState, owner: Owner, defIds: string[]): CardInstance[] {
  const cards = defIds.map((id) => createCardInstance(state, id, owner));
  state.players[owner].hand = cards;
  return cards;
}

export function addHandCard(state: GameState, owner: Owner, defId: string): CardInstance {
  const card = createCardInstance(state, defId, owner);
  state.players[owner].hand.push(card);
  return card;
}

export function addBoardCard(
  state: GameState,
  owner: Owner,
  location: number,
  defId: string,
  opts: { revealed?: boolean; powerDelta?: number; costDelta?: number; playedTurn?: number | null } = {},
): CardInstance {
  const card = createCardInstance(state, defId, owner);
  card.revealed = opts.revealed ?? true;
  card.powerDelta = opts.powerDelta ?? 0;
  card.costDelta = opts.costDelta ?? 0;
  card.playedTurn = opts.playedTurn ?? null;
  card.playOrder = state.nextPlayOrder;
  state.nextPlayOrder += 1;
  state.locations[location].cards.push(card);
  return card;
}

export function setDeck(state: GameState, owner: Owner, defIds: string[]): CardInstance[] {
  const cards = defIds.map((id) => createCardInstance(state, id, owner));
  state.players[owner].deck = cards;
  return cards;
}

/** Mark a board card revealed and execute its On Reveal ops directly. */
export function triggerReveal(state: GameState, location: number, cardUid: string): CardInstance | null {
  const card = state.locations[location].cards.find((c) => c.uid === cardUid);
  if (!card) return null;
  card.revealed = true;
  const def = getCardDef(card.defId);
  if (def.ability.kind === 'onReveal') {
    applyRevealOps(state, location, cardUid, def.ability.ops);
  }
  return card;
}

/** Place a card on the board and immediately trigger its reveal. */
export function revealNewCard(
  state: GameState,
  owner: Owner,
  location: number,
  defId: string,
  opts: { powerDelta?: number } = {},
): CardInstance {
  const card = addBoardCard(state, owner, location, defId, { revealed: false, powerDelta: opts.powerDelta });
  triggerReveal(state, location, card.uid);
  return card;
}
