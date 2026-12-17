import { getCardDef } from '../cards';
import { getLocationDef, locationFullName } from '../locations';
import {
  BASE_SLOT_CAPACITY,
  canPlayAt,
  getCardCost,
  getCardPower,
  getLocationCapacity,
  getLocationDisplayPower,
  getLocationName,
} from '../power';
import { other } from '../state';
import type { CardInstance, Difficulty, GameState, Owner } from '../types';
import type { AIBoardCard, AIHandCard, AILocationView, AIMove, AIView } from './types';

function boardCard(state: GameState, card: CardInstance, locIndex: number): AIBoardCard {
  return {
    uid: card.uid,
    defId: card.defId,
    name: getCardDef(card.defId).name,
    power: getCardPower(state, card, locIndex),
    text: getCardDef(card.defId).text,
  };
}

export function buildAIView(
  state: GameState,
  difficulty: Difficulty,
  owner: Owner = 'enemy',
): AIView {
  const opponent = other(owner);

  const hand: AIHandCard[] = state.players[owner].hand.map((card) => {
    const def = getCardDef(card.defId);
    return {
      uid: card.uid,
      defId: card.defId,
      name: def.name,
      faction: def.faction,
      cost: getCardCost(state, card),
      power: card.basePower + card.powerDelta,
      text: def.text,
    };
  });

  const locations: AILocationView[] = state.locations.map((loc, index) => {
    const def = getLocationDef(loc.defId);
    if (!loc.revealed) {
      return {
        index,
        revealed: false,
        capacityPerSide: BASE_SLOT_CAPACITY,
        name: null,
        region: null,
        epithet: null,
        effectText: null,
        myPower: 0,
        enemyPower: 0,
        myCards: [],
        enemyCards: [],
      };
    }
    const visible = loc.cards.filter((c) => c.revealed);
    return {
      index,
      revealed: true,
      capacityPerSide: getLocationCapacity(state, index),
      name: locationFullName(def),
      region: def.region,
      epithet: def.epithet,
      effectText: def.text,
      myPower: getLocationDisplayPower(state, index, owner),
      enemyPower: getLocationDisplayPower(state, index, opponent),
      myCards: visible.filter((c) => c.owner === owner).map((c) => boardCard(state, c, index)),
      enemyCards: visible.filter((c) => c.owner === opponent).map((c) => boardCard(state, c, index)),
    };
  });

  const legalMoves: AIMove[] = [];
  for (const card of state.players[owner].hand) {
    const def = getCardDef(card.defId);
    for (let i = 0; i < state.locations.length; i++) {
      if (!canPlayAt(state, owner, card.uid, i).ok) continue;
      legalMoves.push({
        cardUid: card.uid,
        location: i,
        cost: getCardCost(state, card, i),
        cardName: def.name,
        locationName: getLocationName(state, i),
      });
    }
  }

  return {
    turn: state.turn,
    totalTurns: 6,
    energy: state.players[owner].energy,
    difficulty,
    stakeMultiplier: state.stakeMultiplier,
    mySnapped: state.players[owner].snapped,
    enemySnapped: state.players[opponent].snapped,
    priority: state.priority,
    opponentHandCount: state.players[opponent].hand.length,
    opponentDeckCount: state.players[opponent].deck.length,
    deckRemaining: state.players[owner].deck.length,
    hand,
    locations,
    legalMoves,
  };
}
