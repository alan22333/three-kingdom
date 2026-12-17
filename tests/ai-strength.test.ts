import { applyAIPlan, createGame, playCard, resolveTurn } from '../src/game/engine';
import { planHeuristic } from '../src/game/ai/heuristic';
import { getPlayableLocations } from '../src/game/power';
import { PRESET_DECKS } from '../src/game/decks';
import { random, randInt } from '../src/game/rng';
import type { Difficulty, GameState, Owner } from '../src/game/types';

function playRandomTurn(state: GameState, owner: Owner, rng: { rngState: number }): GameState {
  let current = state;
  let guard = 0;
  while (guard < 30) {
    guard += 1;
    const legal: { uid: string; loc: number }[] = [];
    for (const card of current.players[owner].hand) {
      for (const loc of getPlayableLocations(current, owner, card.uid)) {
        legal.push({ uid: card.uid, loc });
      }
    }
    if (legal.length === 0) break;
    const pick = legal[randInt(rng, legal.length)];
    const r = playCard(current, owner, pick.uid, pick.loc);
    if (!r.ok) break;
    current = r.state;
  }
  return current;
}

export function simulateMatch(
  difficulty: Difficulty,
  seed: number,
  playerDeckIndex: number,
): { winner: Owner | 'draw'; turns: number } {
  let state = createGame({
    playerDeck: PRESET_DECKS[playerDeckIndex % PRESET_DECKS.length].cards,
    enemyDeck: PRESET_DECKS[(playerDeckIndex + 2) % PRESET_DECKS.length].cards,
    seed,
  });
  const rng = { rngState: (seed ^ 0x9e3779b9) >>> 0 || 1 };
  let guard = 0;
  while (state.phase === 'planning' && guard < 8) {
    guard += 1;
    const plan = planHeuristic(state, difficulty);
    const applied = applyAIPlan(state, plan, state.turn);
    if (!applied.ok) throw new Error(applied.reason);
    state = applied.state;
    if (state.phase === 'gameOver') break;
    state = playRandomTurn(state, 'player', rng);
    state = resolveTurn(state).state;
  }
  if (state.phase !== 'gameOver' || !state.result) throw new Error('match did not finish');
  return { winner: state.result.winner, turns: guard };
}

const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];
const GAMES_PER_LEVEL = 24;

describe('AI strength benchmark', () => {
  it('finishes matches without errors and logs difficulty win rates vs a random opponent', () => {
    const summary: Record<string, { wins: number; losses: number; draws: number; avgTurns: number }> = {};
    for (const difficulty of DIFFICULTIES) {
      let wins = 0;
      let losses = 0;
      let draws = 0;
      let totalTurns = 0;
      for (let i = 0; i < GAMES_PER_LEVEL; i++) {
        const seed = 1000 + i * 37 + (difficulty === 'easy' ? 0 : difficulty === 'normal' ? 11 : 23);
        const result = simulateMatch(difficulty, seed, i);
        totalTurns += result.turns;
        if (result.winner === 'enemy') wins += 1;
        else if (result.winner === 'player') losses += 1;
        else draws += 1;
      }
      summary[difficulty] = {
        wins,
        losses,
        draws,
        avgTurns: Number((totalTurns / GAMES_PER_LEVEL).toFixed(2)),
      };
    }
    console.log('AI_STRENGTH_SUMMARY ' + JSON.stringify(summary));
    expect(summary.easy.wins + summary.easy.losses + summary.easy.draws).toBe(GAMES_PER_LEVEL);
    expect(summary.hard.wins).toBeGreaterThan(0);
    expect(summary.normal.wins + summary.normal.draws).toBeGreaterThan(0);
  }, 120000);
});
