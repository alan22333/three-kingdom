import { planWithLLM } from '../src/game/ai/llm';
import type { LLMSettings } from '../src/game/ai/types';
import type { AIPlan } from '../src/game/types';
import { makeTestState, setHand } from './helpers';

const SETTINGS: LLMSettings = {
  enabled: true,
  baseUrl: 'https://llm.example/v1',
  apiKey: '',
  model: 'mock-small',
  timeoutMs: 2000,
  temperature: 0.4,
};

const FALLBACK: AIPlan = { plays: [], snap: false, retreat: false, quote: 'fb', source: 'heuristic' };

describe('LLM repair retry', () => {
  it('retries once with explicit legal moves after an illegal first response', async () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    state.players.enemy.energy = 1;
    const cards = setHand(state, 'enemy', ['ganning', 'panfeng']);
    const panfeng = cards[1];
    const bodies: string[] = [];
    let call = 0;
    const fetchImpl = (async (_url: RequestInfo | URL, init?: RequestInit) => {
      bodies.push(String(init?.body ?? ''));
      call += 1;
      const content =
        call === 1
          ? JSON.stringify({ plays: [{ cardUid: 'made-up', location: 9 }], snap: false, retreat: false })
          : JSON.stringify({
              plays: [{ cardUid: panfeng.uid, location: 0 }],
              snap: false,
              retreat: false,
              quote: '依计而行。',
              reasoning: '合法行动可成。',
            });
      return {
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content } }] }),
      } as unknown as Response;
    }) as typeof fetch;

    const result = await planWithLLM(state, 'normal', SETTINGS, {
      fetchImpl,
      fallback: () => FALLBACK,
    });
    expect(result.fallback).toBe(false);
    expect(result.plan.source).toBe('llm');
    expect(result.plan.plays).toEqual([{ cardUid: panfeng.uid, location: 0 }]);
    expect(call).toBe(2);
    const retryBody = JSON.parse(bodies[1]) as {
      messages: { role: string; content: string }[];
      temperature: number;
    };
    expect(retryBody.messages).toHaveLength(3);
    expect(retryBody.messages[2].content).toContain(panfeng.uid);
    expect(retryBody.messages[2].content).toContain('合法行动');
    expect(retryBody.temperature).toBe(0.1);
  });

  it('gives coherent default copy when the model omits quote/reasoning', async () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    state.players.enemy.energy = 1;
    const cards = setHand(state, 'enemy', ['panfeng']);
    const fetchImpl = (async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: JSON.stringify({ plays: [{ cardUid: cards[0].uid, location: 0 }] }) } }],
      }),
    })) as unknown as typeof fetch;
    const result = await planWithLLM(state, 'normal', SETTINGS, { fetchImpl, fallback: () => FALLBACK });
    expect(result.fallback).toBe(false);
    expect(result.plan.plays).toHaveLength(1);
    expect(result.plan.quote).toContain('依计而行');
    expect(result.plan.reasoning).toBeTruthy();
  });

  it('falls back when both attempts are invalid', async () => {
    const state = makeTestState({ locations: ['wuzhang', 'jingzhou', 'hefei'] });
    state.players.enemy.energy = 1;
    setHand(state, 'enemy', ['panfeng']);
    let calls = 0;
    const fetchImpl = (async () => {
      calls += 1;
      return {
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content: '{"plays":[{"cardUid":"nope","location":0}]}' } }] }),
      } as unknown as Response;
    }) as typeof fetch;
    const result = await planWithLLM(state, 'normal', SETTINGS, { fetchImpl, fallback: () => FALLBACK });
    expect(calls).toBe(2);
    expect(result.fallback).toBe(true);
    expect(result.plan).toEqual(FALLBACK);
    expect(result.error).toContain('不符合规则');
  });
});
