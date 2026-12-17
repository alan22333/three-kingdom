import { planHeuristic } from './heuristic';
import type { AIPlan, Difficulty, GameState } from '../types';

interface PlannerRequest {
  id: number;
  state: GameState;
  difficulty: Difficulty;
}

interface PlannerResponse {
  id?: number;
  plan?: AIPlan;
  error?: string;
}

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<PlannerRequest>) => void) | null;
  postMessage: (message: PlannerResponse) => void;
};

workerScope.onmessage = (event) => {
  const { id, state, difficulty } = event.data;
  try {
    workerScope.postMessage({ id, plan: planHeuristic(state, difficulty) });
  } catch (error) {
    workerScope.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
  }
};
