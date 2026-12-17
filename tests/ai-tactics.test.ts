import { applyAIPlan, resolveTurn } from '../src/game/engine';
import { planHeuristic } from '../src/game/ai/heuristic';
import { addBoardCard, makeTestState, setHand } from './helpers';

describe('AI tactical behaviour', () => {
  it('finds the only winning line on the final turn', () => {
    const state = makeTestState({
      locations: ['wuzhang', 'jingzhou', 'hefei'],
      turn: 6,
      priority: 'enemy',
    });
    state.players.enemy.energy = 6;
    const weak = addBoardCard(state, 'player', 0, 'panfeng', { powerDelta: 3 }); // 5 power
    addBoardCard(state, 'enemy', 1, 'yuanshao'); // 3 power, already leads
    const big = addBoardCard(state, 'player', 2, 'dongzhuo', { powerDelta: 4 }); // 10 power
    expect(weak.basePower + weak.powerDelta).toBe(5);
    expect(big.basePower + big.powerDelta).toBe(10);
    const [card] = setHand(state, 'enemy', ['dongzhuo']);

    for (const difficulty of ['normal', 'hard'] as const) {
      const plan = planHeuristic(state, difficulty);
      expect(plan.plays).toEqual([{ cardUid: card.uid, location: 0 }]);
      const applied = applyAIPlan(state, plan, 6);
      if (!applied.ok) throw new Error(applied.reason);
      const finish = resolveTurn(applied.state).state;
      expect(finish.result?.winner).toBe('enemy');
      expect(finish.result?.reason).toBe('locations');
      expect(finish.result?.locationWins).toEqual({ player: 1, enemy: 2 });
    }
  });

  it('does not waste a turn when no legal move can improve the position', () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'], turn: 1 });
    state.players.enemy.energy = 1;
    setHand(state, 'enemy', ['dongzhuo']); // cost 5, unplayable
    const plan = planHeuristic(state, 'hard');
    expect(plan.plays).toEqual([]);
    // Retreat is only considered from turn 4 onward, so a turn-1 pass must not include it.
    expect(plan.retreat).toBe(false);
  });
});
