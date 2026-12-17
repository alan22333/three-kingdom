import { planHeuristic } from './heuristic';
import type { AIPlan, Difficulty, GameState } from '../types';

interface PlannerResponse {
  id?: number;
  plan?: AIPlan;
  error?: string;
}

interface PendingEntry {
  resolve: (plan: AIPlan | null) => void;
  timer: number;
}

let sharedWorker: Worker | null = null;
let nextRequestId = 1;
const pending = new Map<number, PendingEntry>();

function settlePending(): void {
  for (const entry of pending.values()) {
    clearTimeout(entry.timer);
    entry.resolve(null);
  }
  pending.clear();
}

function getWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  if (sharedWorker) return sharedWorker;
  try {
    const worker = new Worker(new URL('./planner-worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<PlannerResponse>) => {
      const id = event.data?.id;
      if (id === undefined) return;
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      clearTimeout(entry.timer);
      entry.resolve(event.data.plan ?? null);
    };
    worker.onerror = () => {
      settlePending();
      sharedWorker = null;
      try {
        worker.terminate();
      } catch {
        // Ignore worker teardown errors.
      }
    };
    sharedWorker = worker;
    return worker;
  } catch {
    return null;
  }
}

/**
 * Run the local heuristic planner in a persistent Web Worker so hover, card
 * selection and animations stay responsive while "hard" searches for a move.
 * Falls back to synchronous planning when Workers are unavailable or fail.
 */
export function planLocalAsync(state: GameState, difficulty: Difficulty): Promise<AIPlan> {
  const worker = getWorker();
  if (!worker) return Promise.resolve(planHeuristic(state, difficulty));

  return new Promise((resolve) => {
    const id = nextRequestId++;
    const timer = window.setTimeout(() => {
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      entry.resolve(null);
    }, 8000);
    pending.set(id, {
      resolve: (plan) => resolve(plan ?? planHeuristic(state, difficulty)),
      timer,
    });
    try {
      worker.postMessage({ id, state, difficulty });
    } catch {
      const entry = pending.get(id);
      if (entry) {
        pending.delete(id);
        clearTimeout(entry.timer);
      }
      resolve(planHeuristic(state, difficulty));
    }
  });
}
