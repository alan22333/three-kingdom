export type Owner = 'player' | 'enemy';
export type Faction = 'wei' | 'shu' | 'wu' | 'qun';
export type Difficulty = 'easy' | 'normal' | 'hard';

export type OngoingSpec =
  | { kind: 'selfPerOtherFriendHere'; amount: number }
  | { kind: 'selfPerOtherCardHere'; amount: number }
  | { kind: 'selfIfAllyHere'; amount: number }
  | { kind: 'selfPerOtherFactionCardInPlay'; faction: Faction; amount: number }
  | { kind: 'selfPerOtherFactionHere'; faction: Faction; amount: number }
  | { kind: 'selfPerEnemyCardHere'; amount: number }
  | { kind: 'enemyAuraHere'; amount: number }
  | { kind: 'factionAura'; faction: Faction; amount: number }
  | { kind: 'immuneToAfflict' };

export type RevealOp =
  | { op: 'addTokenToHand'; token: string }
  | { op: 'addTokenToHere'; token: string; count: number }
  | { op: 'buffSelfIfEnemyHere'; amount: number }
  | { op: 'buffSelfIfAloneHere'; amount: number }
  | { op: 'buffSelfIfBehind'; amount: number }
  | { op: 'buffSelfPerOtherFriendHere'; amount: number }
  | { op: 'buffSelfPerFactionAllyInPlay'; faction: Faction; amount: number }
  | { op: 'buffOtherFriendsHere'; amount: number }
  | { op: 'buffRandomInHand'; amount: number }
  | { op: 'buffAllHand'; amount: number }
  | { op: 'empowerHighestCostInHand'; costReduction: number; powerBuff: number }
  | { op: 'afflictRandomEnemyHere'; amount: number }
  | { op: 'afflictHighestEnemyHere'; amount: number }
  | {
      op: 'afflictAllEnemiesHere';
      amount: number;
      threshold?: number;
      thresholdAmount?: number;
    }
  | { op: 'afflictEnemiesHereIfBehind'; amount: number }
  | { op: 'drawCards'; count: number; discount?: number }
  | { op: 'destroyEnemyHereMaxPower'; maxPower: number }
  | { op: 'destroyHighestEnemyHere' }
  | { op: 'copyHighestEnemyPowerHere'; fallbackBuff: number };

export type Ability =
  | { kind: 'none' }
  | { kind: 'onReveal'; ops: RevealOp[] }
  | { kind: 'ongoing'; effect: OngoingSpec };

export interface CardDef {
  id: string;
  name: string;
  title: string;
  faction: Faction;
  cost: number;
  power: number;
  ability: Ability;
  /** 卡面规则文字 */
  text: string;
  /** 台词或典故 */
  flavor: string;
  token?: boolean;
}

export type LocationEffect =
  | { kind: 'flatPower'; amount: number; fromTurn?: number }
  | { kind: 'costUpPowerUp'; costDelta: number; power: number }
  | { kind: 'capacityPerSide'; capacity: number }
  | { kind: 'loneCardBonus'; amount: number }
  | { kind: 'revealDraw'; count: number }
  | { kind: 'leaderBonus'; amount: number }
  | { kind: 'costDelta'; amount: number }
  | { kind: 'immuneToDestroy' }
  | { kind: 'factionDiversityBonus'; amount: number }
  | { kind: 'revealGarrison'; token: string };

export interface LocationDef {
  id: string;
  region: string;
  epithet: string;
  text: string;
  effect: LocationEffect;
}

export interface CardInstance {
  uid: string;
  defId: string;
  owner: Owner;
  baseCost: number;
  basePower: number;
  /** 永久费用修正（如抽牌减费） */
  costDelta: number;
  /** 永久战力修正 */
  powerDelta: number;
  /** 在战场上是否已翻面 */
  revealed: boolean;
  isToken: boolean;
  playedTurn: number | null;
  playOrder: number;
}

export interface LocationState {
  defId: string;
  revealed: boolean;
  cards: CardInstance[];
}

export interface PlayerState {
  owner: Owner;
  deck: CardInstance[];
  hand: CardInstance[];
  destroyed: CardInstance[];
  energy: number;
  snapped: boolean;
  retreated: boolean;
}

export type LogKind =
  | 'system'
  | 'turn'
  | 'play'
  | 'snap'
  | 'reveal'
  | 'buff'
  | 'afflict'
  | 'destroy'
  | 'token'
  | 'draw'
  | 'result';

export interface LogEntry {
  id: number;
  turn: number;
  kind: LogKind;
  text: string;
  owner?: Owner;
  location?: number;
  cardUid?: string;
}

export interface LocationScore {
  index: number;
  playerPower: number;
  enemyPower: number;
  /** 含荆州加成后的判定战力 */
  playerScorePower: number;
  enemyScorePower: number;
  winner: Owner | 'tie';
}

export interface GameResult {
  winner: Owner | 'draw';
  reason: 'locations' | 'totalPower' | 'retreat' | 'draw';
  cubes: number;
  locationWins: { player: number; enemy: number };
  locations: LocationScore[];
  totals: { player: number; enemy: number };
  stakesCapped: boolean;
  retreatedBy?: Owner;
}

export type Phase = 'planning' | 'resolving' | 'gameOver';

export interface GameState {
  seed: number;
  rngState: number;
  turn: number;
  phase: Phase;
  locations: [LocationState, LocationState, LocationState];
  players: Record<Owner, PlayerState>;
  priority: Owner;
  active: Owner;
  stakeMultiplier: number;
  finalDoubled: boolean;
  nextUid: number;
  nextPlayOrder: number;
  nextLogId: number;
  aiPlanAppliedTurn: number | null;
  log: LogEntry[];
  result?: GameResult;
  deckNames: Record<Owner, string>;
}

export interface CardLocationInfo {
  where: 'hand' | 'deck' | 'board' | 'destroyed';
  card: CardInstance;
  owner: Owner;
  location: number | null;
}

export interface RevealStep {
  kind: 'reveal' | 'end';
  /** 阶段标题（如“第 2 回合 · 翻牌”） */
  title: string;
  owner?: Owner;
  location?: number;
  cardUid?: string;
  cardDefId?: string;
  /** 本步新增的战报（已包含在 state.log 中） */
  notes: string[];
  state: GameState;
}

export type EngineResult =
  | { ok: true; state: GameState }
  | { ok: false; reason: string };

export interface AIPlay {
  cardUid: string;
  location: number;
}

export interface AIPlan {
  plays: AIPlay[];
  snap: boolean;
  retreat: boolean;
  quote: string;
  source: 'heuristic' | 'llm';
  reasoning?: string;
}
