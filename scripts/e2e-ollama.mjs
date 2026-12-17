import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';

const PORT = 5195;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:0.5b';
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434/v1';
fs.mkdirSync('screenshots', { recursive: true });

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // keep polling
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Vite dev server did not start in time');
}

async function waitForAIReady(page, turn, timeout = 45000) {
  await page.waitForFunction(
    (t) => {
      const panel = document.querySelector('.ai-panel');
      return Boolean(panel && panel.getAttribute('data-ai-turn') === String(t) && panel.getAttribute('data-ai-status') === 'ready');
    },
    turn,
    { timeout },
  );
}

const server = spawn(
  'npx',
  ['vite', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--bypass-lock'],
  { stdio: 'ignore' },
);
let browser;
const report = { steps: [], errors: [], model: MODEL, baseUrl: OLLAMA_URL, turns: [] };
try {
  await waitForServer(BASE);
  browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push('pageerror: ' + error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') report.errors.push('console: ' + msg.text());
  });

  let inBattle = false;
  let battleRequests = 0;
  const rawOutputs = [];
  page.on('request', (req) => {
    if (inBattle && req.url().includes('/chat/completions') && req.method() === 'POST') {
      battleRequests += 1;
    }
  });
  page.on('response', async (res) => {
    if (!inBattle || !res.url().includes('/chat/completions') || res.request().method() !== 'POST') return;
    try {
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content === 'string') rawOutputs.push(content.trim().slice(0, 400));
    } catch {
      rawOutputs.push('<unparsable response>');
    }
  });

  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: '军师设置' }).first().click();
  await page.locator('.modal').waitFor();
  await page.getByRole('button', { name: '填入 Ollama 预设' }).click();
  await page.waitForTimeout(200);
  const presetValues = {
    url: await page.locator('.modal input[type="url"]').inputValue(),
    model: await page.locator('.modal input[placeholder="gpt-4o-mini"]').inputValue(),
  };
  report.ollamaPreset = presetValues;
  if (OLLAMA_URL !== 'http://127.0.0.1:11434/v1') {
    await page.locator('.modal input[type="url"]').fill(OLLAMA_URL);
  }
  if (MODEL !== 'qwen2.5:0.5b') {
    await page.locator('.modal input[placeholder="gpt-4o-mini"]').fill(MODEL);
  }
  await page.getByRole('button', { name: '测试连接' }).click();
  await page.waitForFunction(
    () => {
      const el = document.querySelector('.settings-test__result');
      return Boolean(el && (el.classList.contains('settings-test__result--ok') || el.classList.contains('settings-test__result--error')));
    },
    { timeout: 45000 },
  );
  const testStatus = (await page.locator('.settings-test__result').innerText()).trim();
  report.connectionTest = { ok: (await page.locator('.settings-test__result--ok').count()) > 0, text: testStatus };
  report.steps.push('connection test: ' + JSON.stringify(report.connectionTest));
  await page.getByRole('button', { name: '保存设置' }).click();
  await page.locator('.modal').waitFor({ state: 'detached' });

  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(500);
  await page.locator('.prep-mode').filter({ hasText: '大模型军师' }).first().click();
  await page.waitForTimeout(300);
  const llmStatus = await page.locator('.prep-llm').innerText();
  report.steps.push('prep status: ' + llmStatus.replace(/\s+/g, ' ').trim());
  await page.locator('.prep__start').click();
  await page.locator('.battle').waitFor();
  inBattle = true;

  const startedAt = Date.now();
  let guard = 0;
  let shot = false;
  while (guard < 10) {
    guard += 1;
    await page.waitForFunction(
      () => {
        const label = document.querySelector('.battle-top__round-label')?.textContent || '';
        const round = Number((label.match(/\d+/) || ['1'])[0]);
        const panel = document.querySelector('.ai-panel');
        const ready = panel && panel.getAttribute('data-ai-turn') === String(round) && panel.getAttribute('data-ai-status') === 'ready';
        return Boolean(document.querySelector('.result-modal')) || Boolean(ready);
      },
      { timeout: 45000 },
    );

    if (await page.locator('.result-modal').count()) break;

    const info = await page.evaluate(() => {
      const panel = document.querySelector('.ai-panel');
      const label = document.querySelector('.battle-top__round-label')?.textContent || '';
      return {
        turn: Number((label.match(/\d+/) || ['1'])[0]),
        source: panel?.getAttribute('data-ai-source') || '',
        fallback: panel?.getAttribute('data-ai-fallback') === 'true',
        status: panel?.getAttribute('data-ai-status') || '',
        quote: document.querySelector('.ai-panel__quote')?.textContent?.trim() || '',
        reason: document.querySelector('.ai-panel__reason')?.textContent?.trim() || '',
        warning: document.querySelector('.ai-panel__warning')?.textContent?.trim() || '',
        enemyHand: document.querySelectorAll('.enemy-hand__card').length,
      };
    });
    if (info.turn === 1 && !info.fallback && !shot) {
      await page.screenshot({ path: 'screenshots/ollamabattle.png' });
      shot = true;
    }
    report.turns.push({ ...info, usedLLM: info.source === 'llm' && !info.fallback && !info.warning });

    if (await page.locator('.result-modal').count()) break;

    // Greedy player actions through the real UI.
    for (let pass = 0; pass < 6; pass++) {
      const cards = page.locator('.battle-hand__slot .card:not(.is-dimmed)');
      const count = await cards.count();
      if (count === 0) break;
      let played = false;
      for (let i = 0; i < count; i++) {
        await cards.nth(i).click();
        await page.waitForTimeout(110);
        if ((await page.locator('.loc-drop').count()) > 0) {
          await page.locator('.loc-drop').first().click();
          await page.waitForTimeout(200);
          played = true;
          break;
        }
      }
      if (!played) break;
    }

    if (await page.locator('.result-modal').count()) break;
    const end = page.locator('.battle-btn-end');
    if ((await end.count()) && (await end.isEnabled())) {
      await end.click();
      await page.waitForTimeout(320);
      if (await page.locator('.battle.is-animating').count()) {
        const skip = page.locator('.battle-skip');
        if (await skip.count()) await skip.click();
      }
      await page.waitForFunction(() => !document.querySelector('.battle.is-animating'), { timeout: 25000 });
    }
    await page.waitForTimeout(900);
  }

  await page.locator('.result-modal').waitFor({ timeout: 8000 });
  await page.waitForTimeout(1300);
  await page.screenshot({ path: 'screenshots/ollamaresult.png' });
  const result = await page.evaluate(() => ({
    title: document.querySelector('.result-title')?.textContent?.trim(),
    line: document.querySelector('.result-line')?.textContent?.trim(),
    reward: document.querySelector('.result-reward__delta')?.textContent?.trim(),
  }));
  report.result = result;
  report.durationMs = Date.now() - startedAt;
  report.llmTurns = report.turns.filter((t) => t.usedLLM).length;
  report.fallbackTurns = report.turns.filter((t) => t.fallback || !t.usedLLM).length;
  report.requestCount = battleRequests;
  report.rawOutputs = rawOutputs.slice(0, 8);
  report.steps.push(`turns: ${report.llmTurns} LLM / ${report.fallbackTurns} fallback; final: ${JSON.stringify(result)}`);

  if (report.errors.length) throw new Error('Runtime errors: ' + JSON.stringify(report.errors));
  if (report.llmTurns < 1) throw new Error('No turn was decided by the real LLM');
  report.ok = true;
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  report.ok = false;
  report.failure = error instanceof Error ? error.message : String(error);
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
