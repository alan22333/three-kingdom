import {
  applyAIPlan,
  createGame,
  playCard,
  resolveTurn,
} from '../src/game/engine';
import { getPlayableLocations } from '../src/game/power';
import { planHeuristic, estimateWinProbability } from '../src/game/ai/heuristic';
import { planWithLLM, sanitizePlan, stripJsonFence } from '../src/game/ai/llm';
import { buildAIView } from '../src/game/ai/view';
import { buildLLMMessages } from '../src/game/ai/prompt';
import { PRESET_DECKS } from '../src/game/decks';
import type { AIPlan, GameState } from '../src/game/types';
import type { LLMSettings } from '../src/game/ai/types';
import { addBoardCard, makeTestState, setHand } from './helpers';

const FALLBACK_PLAN: AIPlan = {
  plays: [],
  snap: false,
  retreat: false,
  quote: 'fallback',
  source: 'heuristic',
};

const LLM_SETTINGS: LLMSettings = {
  enabled: true,
  baseUrl: 'https://llm.example/v1/',
  apiKey: 'sk-test-key',
  model: 'mock-model',
  timeoutMs: 1000,
  temperature: 0.3,
};

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

function applySequential(state: GameState, plan: AIPlan): GameState {
  let current = state;
  for (const play of plan.plays) {
    const res = playCard(current, 'enemy', play.cardUid, play.location);
    if (!res.ok) throw new Error('illegal AI play: ' + res.reason);
    current = res.state;
  }
  return current;
}

describe('AI public view', () => {
  it('includes own hand and public board but never the player hand uids', () => {
    const state = makeTestState({
      locations: ['wuzhang', 'jingzhou', 'hefei'],
      revealed: [true, false, false],
    });
    const enemyCards = setHand(state, 'enemy', ['ganning', 'panfeng']);
    const playerCards = setHand(state, 'player', ['zhugeliang', 'lvbu']);
    addBoardCard(state, 'player', 0, 'panfeng');
    const view = buildAIView(state, 'normal', 'enemy');
    const serialized = JSON.stringify(view);

    expect(view.turn).toBe(state.turn);
    expect(view.energy).toBe(state.players.enemy.energy);
    expect(view.hand.map((c) => c.uid)).toEqual(enemyCards.map((c) => c.uid));
    expect(view.opponentHandCount).toBe(playerCards.length);
    expect(view.locations[0].revealed).toBe(true);
    expect(view.locations[1].revealed).toBe(false);
    expect(view.locations[1].name).toBeNull();
    expect(view.locations[1].effectText).toBeNull();
    for (const card of playerCards) expect(serialized).not.toContain(card.uid);
    expect(view.legalMoves.length).toBeGreaterThan(0);
    for (const move of view.legalMoves) {
      expect(enemyCards.map((c) => c.uid)).toContain(move.cardUid);
      expect(move.location).toBe(0);
    }
  });
});

describe('heuristic planner', () => {
  it('builds legal plans for every difficulty', () => {
    for (const difficulty of ['easy', 'normal', 'hard'] as const) {
      const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
      state.turn = 3;
      state.players.enemy.energy = 3;
      state.players.player.energy = 3;
      setHand(state, 'enemy', ['ganning', 'huatuo', 'panfeng', 'caoren', 'diaochan']);
      const plan = planHeuristic(state, difficulty);
      expect(plan.source).toBe('heuristic');
      expect(plan.quote.length).toBeGreaterThan(0);
      const after = applySequential(state, plan);
      expect(after.players.enemy.hand.length).toBe(5 - plan.plays.length);
    }
  });

  it('snaps when clearly ahead', () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    state.turn = 3;
    state.players.enemy.energy = 3;
    state.players.player.energy = 3;
    setHand(state, 'enemy', ['panfeng']);
    addBoardCard(state, 'enemy', 0, 'dongzhuo');
    addBoardCard(state, 'enemy', 1, 'guanyu');
    const normal = planHeuristic(state, 'normal');
    expect(normal.snap).toBe(true);
    expect(normal.retreat).toBe(false);
    const hard = planHeuristic(state, 'hard');
    expect(hard.snap).toBe(true);
  });

  it('retreats when hopeless on turn 5', () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    state.turn = 5;
    state.players.enemy.energy = 5;
    state.players.player.energy = 5;
    setHand(state, 'enemy', ['panfeng', 'ganning']);
    addBoardCard(state, 'player', 0, 'dongzhuo', { powerDelta: 12 });
    addBoardCard(state, 'player', 2, 'guanyu', { powerDelta: 12 });
    const plan = planHeuristic(state, 'hard');
    expect(plan.retreat).toBe(true);
    expect(plan.plays).toEqual([]);
    expect(plan.snap).toBe(false);
  });

  it('easy never snaps or retreats', () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    state.turn = 3;
    state.players.enemy.energy = 3;
    setHand(state, 'enemy', ['ganning', 'panfeng']);
    addBoardCard(state, 'enemy', 0, 'dongzhuo', { powerDelta: 10 });
    addBoardCard(state, 'enemy', 1, 'guanyu', { powerDelta: 10 });
    const plan = planHeuristic(state, 'easy');
    expect(plan.snap).toBe(false);
    expect(plan.retreat).toBe(false);
  });

  it('finishes full matches when combined with random player actions', () => {
    for (const seed of [11, 22, 33]) {
      let state = createGame({
        playerDeck: PRESET_DECKS[4].cards,
        enemyDeck: PRESET_DECKS[1].cards,
        seed,
      });
      let rounds = 0;
      while (state.phase === 'planning' && rounds < 12) {
        const plan = planHeuristic(state, 'normal');
        const applied = applyAIPlan(state, plan, state.turn);
        if (!applied.ok) throw new Error(applied.reason);
        state = applied.state;
        if (state.phase === 'gameOver') break;
        let acting = true;
        while (acting && state.phase === 'planning') {
          acting = false;
          for (const card of state.players.player.hand) {
            const locs = getPlayableLocations(state, 'player', card.uid);
            if (locs.length === 0) continue;
            const res = playCard(state, 'player', card.uid, locs[0]);
            if (res.ok) {
              state = res.state;
              acting = true;
              break;
            }
          }
        }
        state = resolveTurn(state).state;
        rounds++;

      }
      expect(state.phase).toBe('gameOver');
      expect(state.result).toBeDefined();
    }
  });
});

describe('LLM planner', () => {
  it('parses a valid response, sends a fair prompt, and validates plays', async () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    state.players.enemy.energy = 1;
    const enemyCards = setHand(state, 'enemy', ['ganning', 'panfeng']);
    const playerCards = setHand(state, 'player', ['zhugeliang']);
    const ganning = enemyCards[0];
    let capturedBody = '';
    let capturedUrl = '';
    let capturedAuth = '';
    const fetchImpl = (async (url: RequestInfo | URL, init?: RequestInit) => {
      capturedUrl = String(url);
      capturedBody = String(init?.body ?? '');
      capturedAuth = String((init?.headers as Record<string, string>)?.Authorization ?? '');
      return jsonResponse({
        choices: [
          {
            message: {
              content:
                '```json\n' +
                JSON.stringify({
                  plays: [{ cardUid: ganning.uid, location: 0 }],
                  snap: false,
                  retreat: false,
                  quote: '此计可成。',
                  reasoning: '先占一处，再看后手。',
                }) +
                '\n```',
            },
          },
        ],
      });
    }) as typeof fetch;

    const result = await planWithLLM(state, 'normal', LLM_SETTINGS, {
      fetchImpl,
      fallback: () => FALLBACK_PLAN,
    });
    expect(result.fallback).toBe(false);
    expect(result.plan.source).toBe('llm');
    expect(result.plan.plays).toEqual([{ cardUid: ganning.uid, location: 0 }]);
    expect(result.plan.quote).toBe('此计可成。');
    expect(result.plan.reasoning).toBe('先占一处，再看后手。');
    expect(capturedUrl).toBe('https://llm.example/v1/chat/completions');
    expect(capturedAuth).toBe('Bearer sk-test-key');
    expect(capturedBody).toContain('mock-model');
    expect(capturedBody).not.toContain(playerCards[0].uid);
    expect(capturedBody).toContain(ganning.uid);
    expect(capturedBody).toContain('legalMoves');
    expect(capturedBody).toContain('"max_tokens":320');
  });

  it('rejects illegal plays and falls back when nothing is legal', async () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    state.players.enemy.energy = 1;
    const enemyCards = setHand(state, 'enemy', ['ganning', 'panfeng']);
    const fetchImpl = (async () =>
      jsonResponse({
        choices: [
          {
            message: {
              content: JSON.stringify({
                plays: [{ cardUid: 'does-not-exist', location: 0 }],
                snap: true,
                retreat: false,
                quote: 'x',
              }),
            },
          },
        ],
      })) as typeof fetch;

    const result = await planWithLLM(state, 'hard', LLM_SETTINGS, {
      fetchImpl,
      fallback: () => FALLBACK_PLAN,
    });
    expect(result.fallback).toBe(true);
    expect(result.plan).toEqual(FALLBACK_PLAN);
    expect(result.error).toBeTruthy();
    expect(enemyCards).toHaveLength(2);
  });

  it('keeps legal plays while dropping illegal ones in a mixed response', () => {
    const state = makeTestState();
    state.players.enemy.energy = 1;
    const cards = setHand(state, 'enemy', ['ganning', 'panfeng']);
    const plan = sanitizePlan(
      state,
      {
        plays: [
          { cardUid: cards[0].uid, location: 0 },
          { cardUid: 'bogus', location: 0 },
          { cardUid: cards[1].uid, location: 0 },
        ],
        snap: true,
        retreat: false,
        quote: ' ',
      },
      'normal',
    );
    expect(plan).not.toBeNull();
    expect(plan!.plays).toEqual([
      { cardUid: cards[0].uid, location: 0 },
      { cardUid: cards[1].uid, location: 0 },
    ]);
    expect(plan!.snap).toBe(true);
    expect(plan!.quote.length).toBeGreaterThan(0);
  });

  it('retreat overrides plays and snap; snap respects canSnap', () => {
    const state = makeTestState();
    state.players.enemy.energy = 1;
    const cards = setHand(state, 'enemy', ['ganning']);
    state.players.enemy.snapped = true;
    const plan = sanitizePlan(
      state,
      {
        plays: [{ cardUid: cards[0].uid, location: 0 }],
        snap: true,
        retreat: true,
        quote: '退',
      },
      'normal',
    );
    expect(plan!.retreat).toBe(true);
    expect(plan!.plays).toEqual([]);
    expect(plan!.snap).toBe(false);
  });

  it('falls back on HTTP errors, malformed JSON and network failures', async () => {
    const state = makeTestState();
    setHand(state, 'enemy', ['ganning']);

    const httpError = (async () => jsonResponse({}, 500)) as typeof fetch;
    const r1 = await planWithLLM(state, 'normal', LLM_SETTINGS, {
      fetchImpl: httpError,
      fallback: () => FALLBACK_PLAN,
    });
    expect(r1.fallback).toBe(true);
    expect(r1.error).toContain('500');

    const malformed = (async () =>
      jsonResponse({ choices: [{ message: { content: 'not json at all' } }] })) as typeof fetch;
    const r2 = await planWithLLM(state, 'normal', LLM_SETTINGS, {
      fetchImpl: malformed,
      fallback: () => FALLBACK_PLAN,
    });
    expect(r2.fallback).toBe(true);
    expect(r2.plan).toEqual(FALLBACK_PLAN);

    const network = (async () => {
      throw new Error('network down');
    }) as typeof fetch;
    const r3 = await planWithLLM(state, 'normal', LLM_SETTINGS, {
      fetchImpl: network,
      fallback: () => FALLBACK_PLAN,
    });
    expect(r3.fallback).toBe(true);
    expect(r3.error).toBeTruthy();
  });

  it('falls back when disabled or settings are incomplete', async () => {
    const state = makeTestState();
    setHand(state, 'enemy', ['ganning']);
    const r1 = await planWithLLM(
      state,
      'normal',
      { ...LLM_SETTINGS, enabled: false },
      { fallback: () => FALLBACK_PLAN },
    );
    expect(r1.fallback).toBe(true);
    const r2 = await planWithLLM(
      state,
      'normal',
      { ...LLM_SETTINGS, baseUrl: '' },
      { fallback: () => FALLBACK_PLAN },
    );
    expect(r2.fallback).toBe(true);
  });

  it('strips code fences and extracts json', () => {
    expect(stripJsonFence('```json\n{"a":1}\n```')).toBe('{"a":1}');
    expect(stripJsonFence('lorem {"a":1} ipsum')).toBe('{"a":1}');
  });

  it('includes rule summary, legal moves and hand info in messages', () => {
    const state = makeTestState();
    const cards = setHand(state, 'enemy', ['ganning']);
    setHand(state, 'player', ['lvbu']);
    const messages = buildLLMMessages(state, 'hard');
    expect(messages).toHaveLength(2);
    expect(messages[0].role).toBe('system');
    expect(messages[0].content).toContain('军令');
    expect(messages[1].content).toContain(cards[0].uid);
    expect(messages[1].content).not.toContain('lvbu');
  });
});
