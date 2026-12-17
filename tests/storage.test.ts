import { sanitizeProfile, updateProfile, DEFAULT_PROFILE } from '../src/profile-store';
import { sanitizeSettings, DEFAULT_SETTINGS } from '../src/settings-store';
import { sanitizeCustomDecks, getAllDecks } from '../src/deck-store';
import { testLLMConnection } from '../src/game/ai/llm';
import type { LLMSettings } from '../src/game/ai/types';

describe('profile store', () => {
  it('sanitizes corrupt profile data', () => {
    expect(sanitizeProfile(null)).toEqual(DEFAULT_PROFILE);
    const p = sanitizeProfile({ merits: 'x', wins: -3, losses: 2.7, streak: NaN, games: 4 });
    expect(p.merits).toBe(0);
    expect(p.wins).toBe(0);
    expect(p.losses).toBe(3);
    expect(p.streak).toBe(0);
    expect(p.games).toBe(4);
  });

  it('updates wins, losses, merits and streaks', () => {
    const base = { ...DEFAULT_PROFILE, merits: 10, streak: 2, bestStreak: 2 };
    const win = updateProfile(base, {
      winner: 'player',
      reason: 'locations',
      cubes: 4,
      locationWins: { player: 2, enemy: 1 },
      locations: [],
      totals: { player: 10, enemy: 5 },
      stakesCapped: false,
    });
    expect(win.merits).toBe(14);
    expect(win.wins).toBe(1);
    expect(win.streak).toBe(3);
    expect(win.bestStreak).toBe(3);
    const loss = updateProfile(win, {
      winner: 'enemy',
      reason: 'locations',
      cubes: 2,
      locationWins: { player: 1, enemy: 2 },
      locations: [],
      totals: { player: 5, enemy: 10 },
      stakesCapped: false,
    });
    expect(loss.merits).toBe(12);
    expect(loss.losses).toBe(1);
    expect(loss.streak).toBe(0);
    const draw = updateProfile(loss, {
      winner: 'draw',
      reason: 'draw',
      cubes: 0,
      locationWins: { player: 0, enemy: 0 },
      locations: [],
      totals: { player: 0, enemy: 0 },
      stakesCapped: false,
    });
    expect(draw.draws).toBe(1);
    expect(draw.merits).toBe(12);
  });
});

describe('settings store', () => {
  it('falls back to defaults on corrupt input', () => {
    expect(sanitizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    const s = sanitizeSettings({
      sound: false,
      ai: { difficulty: 'nightmare', mode: '??', llm: { baseUrl: 123, timeoutMs: 50, temperature: 9 } },
    });
    expect(s.sound).toBe(false);
    expect(s.ai.difficulty).toBe('normal');
    expect(s.ai.mode).toBe('local');
    expect(s.ai.llm.baseUrl).toBe(DEFAULT_SETTINGS.ai.llm.baseUrl);
    expect(s.ai.llm.timeoutMs).toBe(1000);
    expect(s.ai.llm.temperature).toBe(1.5);
  });

  it('preserves valid settings', () => {
    const s = sanitizeSettings({
      sound: true,
      ai: { difficulty: 'hard', mode: 'llm', llm: { baseUrl: 'https://x/v1', apiKey: 'k', model: 'm', timeoutMs: 8000, temperature: 0.2 } },
    });
    expect(s.ai.difficulty).toBe('hard');
    expect(s.ai.mode).toBe('llm');
    expect(s.ai.llm.model).toBe('m');
    expect(s.ai.llm.timeoutMs).toBe(8000);
  });
});

describe('deck store', () => {
  it('sanitizes custom decks and filters invalid cards', () => {
    const raw = [
      { id: 'a', name: '测试牌组', cards: ['mizhu', 'mizhu', 'not-real', 'token_garrison', 'ganning'] },
      null,
      { id: 'b', name: '空牌组', cards: ['not-real'] },
      { id: 'c', name: '太长'.repeat(20), cards: ['liubei'], faction: 'shu', tagline: 't' },
    ];
    const decks = sanitizeCustomDecks(raw);
    expect(decks).toHaveLength(2);
    expect(decks[0].id).toBe('a');
    expect(decks[0].cards).toEqual(['mizhu', 'ganning']);
    expect(decks[0].faction).toBe('mixed');
    expect(decks[1].faction).toBe('shu');
    expect(decks[1].name.length).toBeLessThanOrEqual(16);
  });

  it('merges presets with custom decks', () => {
    const custom = sanitizeCustomDecks([{ id: 'my', name: 'My Deck', cards: ['liubei'] }]);
    const all = getAllDecks(custom);
    expect(all.length).toBeGreaterThanOrEqual(6);
    expect(all.every((d) => d.preset === true || d.preset === false)).toBe(true);
    const my = all.find((d) => d.id === 'my');
    expect(my?.preset).toBe(false);
  });
});

describe('LLM connection test', () => {
  const settings: LLMSettings = {
    enabled: true,
    baseUrl: 'https://llm.example/v1',
    apiKey: 'k',
    model: 'mock',
    timeoutMs: 2000,
    temperature: 0.4,
  };

  it('reports success with a well-formed response', async () => {
    const fake = (async () => ({
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: '军师已在。' } }] }),
    })) as unknown as typeof fetch;
    const res = await testLLMConnection(settings, fake);
    expect(res.ok).toBe(true);
    expect(res.message).toContain('军师已在');
  });

  it('reports failures on HTTP error, bad body and missing settings', async () => {
    const httpError = (async () => ({ ok: false, status: 401, json: async () => ({}) })) as unknown as typeof fetch;
    expect((await testLLMConnection(settings, httpError)).ok).toBe(false);
    const badBody = (async () => ({ ok: true, status: 200, json: async () => ({}) })) as unknown as typeof fetch;
    expect((await testLLMConnection(settings, badBody)).ok).toBe(false);
    expect((await testLLMConnection({ ...settings, baseUrl: '' }, httpError)).ok).toBe(false);
  });
});
