import { canSnap, playCard } from '../engine';
import { cloneState } from '../state';
import type { AIPlan, AIPlay, Difficulty, GameState } from '../types';
import { planHeuristic } from './heuristic';
import { buildLLMMessages, formatLegalMoves } from './prompt';
import { buildAIView } from './view';
import type { LLMSettings, LLMPlanResult } from './types';

export interface PlanWithLLMOptions {
  fetchImpl?: typeof fetch;
  fallback?: (state: GameState, difficulty: Difficulty) => AIPlan | Promise<AIPlan>;
}

export function stripJsonFence(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\s*/, '');
    if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3);
    cleaned = cleaned.trim();
  }
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) return cleaned.slice(start, end + 1);
  return cleaned;
}

function extractContent(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const first = choices[0] as { message?: { content?: unknown } };
  const content = first?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    const parts = content
      .map((part) => (part && typeof part === 'object' ? (part as { text?: unknown }).text : null))
      .filter((x): x is string => typeof x === 'string');
    return parts.join('');
  }
  return null;
}

/**
 * Validate an untrusted model response against the real engine. Returns null
 * when the response is unusable so the caller falls back to the heuristic.
 */
function shortenText(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  let cut = -1;
  for (const mark of ['。', '！', '？', '；', '，', '、']) {
    cut = Math.max(cut, head.lastIndexOf(mark));
  }
  if (cut >= Math.max(12, Math.floor(max * 0.5))) return head.slice(0, cut + 1);
  return head.trimEnd().slice(0, max - 1) + '…';
}

export function sanitizePlan(
  state: GameState,
  raw: unknown,
  difficulty: Difficulty,
): AIPlan | null {
  void difficulty;
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.plays !== undefined && !Array.isArray(obj.plays)) return null;

  const requested: AIPlay[] = [];
  if (Array.isArray(obj.plays)) {
    for (const entry of obj.plays) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      if (
        typeof e.cardUid !== 'string' ||
        typeof e.location !== 'number' ||
        !Number.isInteger(e.location)
      ) {
        continue;
      }
      requested.push({ cardUid: e.cardUid, location: e.location });
    }
  }

  let sim = cloneState(state);
  const legalPlays: AIPlay[] = [];
  for (const play of requested) {
    const res = playCard(sim, 'enemy', play.cardUid, play.location);
    if (!res.ok) continue;
    sim = res.state;
    legalPlays.push(play);
  }
  if (requested.length > 0 && legalPlays.length === 0) return null;

  const retreat = obj.retreat === true;
  const snap = !retreat && obj.snap === true && canSnap(state, 'enemy').ok;
  const rawQuote = typeof obj.quote === 'string' ? obj.quote.trim() : '';
  const rawReasoning = typeof obj.reasoning === 'string' ? obj.reasoning.trim() : '';
  const quote = rawQuote ? shortenText(rawQuote, 48) : '';
  const reasoning = rawReasoning ? shortenText(rawReasoning, 100) : '';

  const fallbackQuote = retreat
    ? '大势已去，暂收兵锋。'
    : legalPlays.length > 0
      ? '依计而行，相机而动。'
      : '暂且按兵不动，静观其变。';
  const fallbackReasoning = retreat
    ? '大模型判断此局已难挽回。'
    : legalPlays.length > 0
      ? '大模型从合法行动中择机落子。'
      : '本回合暂无合法行动，按兵不动。';

  return {
    plays: retreat ? [] : legalPlays,
    snap,
    retreat,
    quote: quote || fallbackQuote,
    source: 'llm',
    reasoning: reasoning || fallbackReasoning,
  };
}

export async function planWithLLM(
  state: GameState,
  difficulty: Difficulty,
  settings: LLMSettings,
  options: PlanWithLLMOptions = {},
): Promise<LLMPlanResult> {
  const fallbackPlanner = options.fallback ?? planHeuristic;
  const fallback = async (error: string): Promise<LLMPlanResult> => ({
    plan: await fallbackPlanner(state, difficulty),
    fallback: true,
    error,
  });

  if (!settings.enabled) return fallback('大模型军师未启用');
  if (!settings.baseUrl.trim() || !settings.model.trim()) {
    return fallback('请先填写模型地址与模型名称');
  }
  if (state.phase !== 'planning') return fallback('当前不在用兵阶段');

  const fetchImpl = options.fetchImpl ?? fetch;
  const url = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const controller = new AbortController();
  const timeout = Math.max(1000, settings.timeoutMs || 12000);
  const timer = setTimeout(() => controller.abort(), timeout);

  const headers = {
    'Content-Type': 'application/json',
    ...(settings.apiKey.trim() ? { Authorization: `Bearer ${settings.apiKey.trim()}` } : {}),
  };
  const baseMessages = buildLLMMessages(state, difficulty);
  const legalLine = formatLegalMoves(buildAIView(state, difficulty, 'enemy'));
  const correction =
    '上一次回复没有给出可执行的合法方案。请重新只输出一个 JSON 对象，不要输出思考过程或 Markdown。' +
    legalLine +
    '请只从上面的合法行动里原样复制 cardUid 与 location；不要重复、不要编造；若没有任何合法出牌，plays 必须是 []。';

  try {
    let lastError = '大模型未返回合法 JSON，已切换本地军师';
    for (let attempt = 0; attempt < 2; attempt++) {
      const messages =
        attempt === 0 ? baseMessages : [...baseMessages, { role: 'user' as const, content: correction }];
      const response = await fetchImpl(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: settings.model.trim(),
          messages,
          temperature: attempt === 0 ? (settings.temperature ?? 0.4) : 0.1,
          max_tokens: 320,
          stream: false,
        }),
        signal: controller.signal,
      });
      if (!response.ok) return fallback(`大模型返回 HTTP ${response.status}`);
      const payload: unknown = await response.json();
      const content = extractContent(payload);
      if (!content) {
        lastError = '大模型响应格式无法解析';
        continue;
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(stripJsonFence(content));
      } catch {
        lastError = '大模型未返回合法 JSON，已切换本地军师';
        continue;
      }
      const plan = sanitizePlan(state, parsed, difficulty);
      if (!plan) {
        lastError = '大模型行动不符合规则，已切换本地军师';
        continue;
      }
      return { plan, fallback: false };
    }
    return fallback(lastError);
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    return fallback(aborted ? '大模型响应超时，已切换本地军师' : '大模型调用失败，已切换本地军师');
  } finally {
    clearTimeout(timer);
  }
}

export async function testLLMConnection(
  settings: LLMSettings,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; message: string }> {
  if (!settings.baseUrl.trim() || !settings.model.trim()) {
    return { ok: false, message: '请先填写模型地址与模型名称' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(3000, settings.timeoutMs || 8000));
  try {
    const response = await fetchImpl(`${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(settings.apiKey.trim() ? { Authorization: `Bearer ${settings.apiKey.trim()}` } : {}),
      },
      body: JSON.stringify({
        model: settings.model.trim(),
        messages: [{ role: 'user', content: '请只回复：军师已在。' }],
        max_tokens: 24,
        stream: false,
      }),
      signal: controller.signal,
    });
    if (!response.ok) return { ok: false, message: `连接失败（HTTP ${response.status}）` };
    const payload: unknown = await response.json();
    const content = extractContent(payload);
    if (!content) return { ok: false, message: '响应格式无法解析' };
    return { ok: true, message: `连接成功：${content.trim().slice(0, 24)}` };
  } catch {
    return { ok: false, message: '连接失败，请检查地址、密钥或跨域（CORS）设置' };
  } finally {
    clearTimeout(timer);
  }
}
