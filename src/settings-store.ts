import type { LLMSettings } from './game/ai/types';
import type { Difficulty } from './game/types';
import { readStorageJson, writeStorageJson } from './storage-utils';

export interface AISettings {
  difficulty: Difficulty;
  mode: 'local' | 'llm';
  llm: LLMSettings;
}

export interface AppSettings {
  sound: boolean;
  ai: AISettings;
}

export const DEFAULT_LLM_SETTINGS: LLMSettings = {
  enabled: true,
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: '',
  timeoutMs: 12000,
  temperature: 0.4,
};

export const DEFAULT_SETTINGS: AppSettings = {
  sound: true,
  ai: {
    difficulty: 'normal',
    mode: 'local',
    llm: DEFAULT_LLM_SETTINGS,
  },
};

function finite(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function sanitizeSettings(raw: unknown): AppSettings {
  const root = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const ai = root.ai && typeof root.ai === 'object' ? (root.ai as Record<string, unknown>) : {};
  const llmRaw = ai.llm && typeof ai.llm === 'object' ? (ai.llm as Record<string, unknown>) : {};
  const difficulty: Difficulty =
    ai.difficulty === 'easy' || ai.difficulty === 'hard' ? ai.difficulty : 'normal';
  const mode = ai.mode === 'llm' ? 'llm' : 'local';
  const llm: LLMSettings = {
    enabled: llmRaw.enabled !== false,
    baseUrl: typeof llmRaw.baseUrl === 'string' ? llmRaw.baseUrl : DEFAULT_LLM_SETTINGS.baseUrl,
    apiKey: typeof llmRaw.apiKey === 'string' ? llmRaw.apiKey : DEFAULT_LLM_SETTINGS.apiKey,
    model: typeof llmRaw.model === 'string' ? llmRaw.model : DEFAULT_LLM_SETTINGS.model,
    timeoutMs: Math.max(1000, Math.min(60000, finite(llmRaw.timeoutMs, 12000))),
    temperature: Math.max(0, Math.min(1.5, finite(llmRaw.temperature, 0.4))),
  };
  return { sound: root.sound !== false, ai: { difficulty, mode, llm } };
}

export function loadSettings(): AppSettings {
  return sanitizeSettings(readStorageJson('settings'));
}

export function saveSettings(settings: AppSettings): void {
  writeStorageJson('settings', settings);
}
