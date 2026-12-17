import type { AIPlan, Difficulty, Faction, Owner } from '../types';

export interface AIHandCard {
  uid: string;
  defId: string;
  name: string;
  faction: Faction;
  cost: number;
  power: number;
  text: string;
}

export interface AIBoardCard {
  uid: string;
  defId: string;
  name: string;
  power: number;
  text: string;
}

export interface AILocationView {
  index: number;
  revealed: boolean;
  capacityPerSide: number;
  name: string | null;
  region: string | null;
  epithet: string | null;
  effectText: string | null;
  myPower: number;
  enemyPower: number;
  myCards: AIBoardCard[];
  enemyCards: AIBoardCard[];
}

export interface AIMove {
  cardUid: string;
  location: number;
  cost: number;
  cardName: string;
  locationName: string;
}

/**
 * Public view plus the AI's own hand. Never contains the opponent hand,
 * deck order, or hidden face-down identities.
 */
export interface AIView {
  turn: number;
  totalTurns: number;
  energy: number;
  difficulty: Difficulty;
  stakeMultiplier: number;
  mySnapped: boolean;
  enemySnapped: boolean;
  priority: Owner;
  opponentHandCount: number;
  opponentDeckCount: number;
  deckRemaining: number;
  hand: AIHandCard[];
  locations: AILocationView[];
  legalMoves: AIMove[];
}

export interface LLMSettings {
  enabled: boolean;
  baseUrl: string;
  apiKey: string;
  model: string;
  timeoutMs: number;
  temperature: number;
}

export interface LLMPlanResult {
  plan: AIPlan;
  fallback: boolean;
  error?: string;
}
