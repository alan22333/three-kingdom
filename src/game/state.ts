import { getCardDef } from './cards';
import type {
  CardInstance,
  CardLocationInfo,
  GameState,
  LogEntry,
  LogKind,
  Owner,
  PlayerState,
} from './types';

export function other(owner: Owner): Owner {
  return owner === 'player' ? 'enemy' : 'player';
}

export function ownerLabel(owner: Owner): string {
  return owner === 'player' ? '你' : '敌方';
}

export function cloneCard(card: CardInstance): CardInstance {
  return { ...card };
}

export function clonePlayer(player: PlayerState): PlayerState {
  return {
    ...player,
    deck: player.deck.map(cloneCard),
    hand: player.hand.map(cloneCard),
    destroyed: player.destroyed.map(cloneCard),
  };
}

export function cloneState(state: GameState): GameState {
  return {
    ...state,
    locations: state.locations.map((loc) => ({
      ...loc,
      cards: loc.cards.map(cloneCard),
    })) as [GameState['locations'][0], GameState['locations'][1], GameState['locations'][2]],
    players: {
      player: clonePlayer(state.players.player),
      enemy: clonePlayer(state.players.enemy),
    },
    log: state.log.map((entry) => ({ ...entry })),
    result: state.result
      ? {
          ...state.result,
          locationWins: { ...state.result.locationWins },
          locations: state.result.locations.map((l) => ({ ...l })),
          totals: { ...state.result.totals },
        }
      : undefined,
    deckNames: { ...state.deckNames },
  };
}

export function createCardInstance(
  state: Pick<GameState, 'nextUid'>,
  defId: string,
  owner: Owner,
): CardInstance {
  const def = getCardDef(defId);
  const uid = `c${state.nextUid}`;
  state.nextUid += 1;
  return {
    uid,
    defId,
    owner,
    baseCost: def.cost,
    basePower: def.power,
    costDelta: 0,
    powerDelta: 0,
    revealed: false,
    isToken: Boolean(def.token),
    playedTurn: null,
    playOrder: -1,
  };
}

export function addLog(
  state: GameState,
  kind: LogKind,
  text: string,
  extra: Partial<Pick<LogEntry, 'owner' | 'location' | 'cardUid'>> = {},
): LogEntry {
  const entry: LogEntry = {
    id: state.nextLogId,
    turn: state.turn,
    kind,
    text,
    ...extra,
  };
  state.nextLogId += 1;
  state.log.push(entry);
  if (state.log.length > 120) {
    state.log.splice(0, state.log.length - 120);
  }
  return entry;
}

export function* eachCard(state: GameState): Generator<CardLocationInfo> {
  for (const owner of ['player', 'enemy'] as Owner[]) {
    const p = state.players[owner];
    for (const card of p.hand) yield { where: 'hand', card, owner, location: null };
    for (const card of p.deck) yield { where: 'deck', card, owner, location: null };
    for (const card of p.destroyed) yield { where: 'destroyed', card, owner, location: null };
  }
  for (let i = 0; i < state.locations.length; i++) {
    for (const card of state.locations[i].cards) {
      yield { where: 'board', card, owner: card.owner, location: i };
    }
  }
}

export function findCard(state: GameState, uid: string): CardLocationInfo | null {
  for (const info of eachCard(state)) {
    if (info.card.uid === uid) return info;
  }
  return null;
}

export function findCardInHand(state: GameState, owner: Owner, uid: string): CardInstance | null {
  return state.players[owner].hand.find((c) => c.uid === uid) ?? null;
}

export function findBoardCard(
  state: GameState,
  uid: string,
): { card: CardInstance; location: number } | null {
  for (let i = 0; i < state.locations.length; i++) {
    const card = state.locations[i].cards.find((c) => c.uid === uid);
    if (card) return { card, location: i };
  }
  return null;
}
