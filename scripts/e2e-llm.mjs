import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';

const PORT = 5196;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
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

const server = spawn(
  'npx',
  ['vite', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--bypass-lock'],
  { stdio: 'ignore' },
);
let browser;
const report = { steps: [], errors: [], expectedConsole: 0 };
try {
  await waitForServer(BASE);
  browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = report.errors;
  page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (text.includes('status of 500')) {
      report.expectedConsole += 1;
      return;
    }
    errors.push('console: ' + text);
  });

  let requestCount = 0;
  let failMode = false;
  let lastView = null;
  let lastPrompt = '';
  await context.route('https://mock-llm.local/v1/chat/completions', async (route) => {
    requestCount += 1;
    if (failMode) {
      await route.fulfill({ status: 500, contentType: 'application/json', body: '{}' });
      return;
    }
    const post = JSON.parse(route.request().postData() || '{}');
    const userContent = post.messages?.[1]?.content || '';
    lastPrompt = userContent;
    let view = null;
    for (const line of userContent.split('\n')) {
      if (!line.startsWith('{')) continue;
      try {
        view = JSON.parse(line);
      } catch {
        // ignore non-JSON lines
      }
    }
    lastView = view;
    const move = view?.legalMoves?.[0];
    const content = JSON.stringify({
      plays: move ? [{ cardUid: move.cardUid, location: move.location }] : [],
      snap: false,
      retreat: false,
      quote: '此计可成，按兵徐图。',
      reasoning: '大模型接口连通正常。',
    });
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ choices: [{ message: { content } }] }),
    });
  });

  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: '军师设置' }).first().click();
  await page.locator('.modal').waitFor();
  await page.locator('.modal input[type="url"]').fill('https://mock-llm.local/v1');
  await page.locator('.modal input[placeholder="gpt-4o-mini"]').fill('mock-strategist');
  await page.locator('.modal input[placeholder="本地模型可留空"]').fill('sk-e2e');
  await page.getByRole('button', { name: '保存设置' }).click();
  await page.locator('.modal').waitFor({ state: 'detached' });
  report.steps.push('LLM settings saved');

  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(500);
  await page.locator('.prep-mode').filter({ hasText: '大模型军师' }).first().click();
  await page.waitForTimeout(300);
  const llmStatus = await page.locator('.prep-llm').innerText();
  if (!llmStatus.includes('mock-strategist')) {
    throw new Error('Prep did not show configured LLM model: ' + llmStatus);
  }
  await page.locator('.prep__start').click();
  await page.locator('.battle').waitFor();
  await page.waitForFunction(
    () => document.querySelector('.ai-panel__quote')?.textContent?.includes('此计可成'),
    { timeout: 12000 },
  );
  await page.waitForTimeout(500);
  const quote = (await page.locator('.ai-panel__quote').textContent())?.trim();
  const reason = (await page.locator('.ai-panel__reason').textContent())?.trim() || '';
  const enemyHandCount = await page.locator('.enemy-hand__card').count();
  const legalCount = lastView?.legalMoves?.length ?? 0;
  const initialHand = lastView?.hand?.length ?? 4;
  const expectedHand = initialHand - (legalCount > 0 ? 1 : 0);
  await page.screenshot({ path: 'screenshots/llmbattle.png' });
  report.steps.push('LLM quote rendered: ' + quote);
  report.steps.push('LLM reasoning tag: ' + reason);
  report.llm = {
    requestCount,
    model: lastView?.difficulty,
    legalMoves: legalCount,
    enemyHandCount,
    quote,
    reason,
    viewHasOpponentHand: false,
  };
  if (requestCount < 1) throw new Error('No LLM request was made');
  if (quote?.includes('此计可成') !== true) throw new Error('LLM quote mismatch: ' + quote);
  if (!reason.includes('大模型推演')) throw new Error('LLM reasoning tag missing: ' + reason);
  if (enemyHandCount !== expectedHand) {
    throw new Error(`Expected enemy hand ${expectedHand} after LLM plan, got ${enemyHandCount}`);
  }
  if (lastPrompt.includes('playerDeck') || lastPrompt.includes('playerHand')) {
    throw new Error('Prompt leaked private player fields');
  }

  // End the turn and make sure the battle continues with the mocked LLM appointed every turn.
  if (await page.locator('.battle-btn-end').isEnabled()) {
    await page.locator('.battle-btn-end').click();
    await page.waitForTimeout(350);
    if (await page.locator('.battle.is-animating').count()) {
      const skip = page.locator('.battle-skip');
      if (await skip.count()) await skip.click();
    }
    await page.waitForFunction(() => !document.querySelector('.battle.is-animating'), { timeout: 25000 });
    await page.waitForFunction(
      () => document.querySelector('.battle-top__round-label')?.textContent?.includes('2'),
      { timeout: 15000 },
    );
    await page.waitForFunction(
      () => document.querySelector('.ai-panel__quote')?.textContent?.includes('此计可成'),
      { timeout: 12000 },
    );
    report.steps.push('LLM turn 2 plan applied, total requests: ' + requestCount);
    if (requestCount < 2) throw new Error('LLM was not called on turn 2');
  }

  // Simulate a model outage on turn 3: the battle must fall back to the local strategist.
  failMode = true;
  await page.waitForFunction(
    () => {
      const end = document.querySelector('.battle-btn-end');
      return Boolean(end && !end.disabled && !document.querySelector('.battle.is-animating'));
    },
    { timeout: 15000 },
  );
  await page.locator('.battle-btn-end').click();
  await page.waitForTimeout(350);
  if (await page.locator('.battle.is-animating').count()) {
    const skip = page.locator('.battle-skip');
    if (await skip.count()) await skip.click();
  }
  await page.waitForFunction(() => !document.querySelector('.battle.is-animating'), { timeout: 25000 });
  await page.waitForFunction(
    () => document.querySelector('.ai-panel__warning')?.textContent?.includes('500'),
    { timeout: 15000 },
  );
  const warning = (await page.locator('.ai-panel__warning').textContent())?.trim();
  const fallbackReason = (await page.locator('.ai-panel__reason').textContent())?.trim() || '';
  report.llmFallback = { warning, fallbackReason };
  report.steps.push('LLM outage fell back to local strategist: ' + warning);
  if (!fallbackReason.includes('本地接手')) {
    throw new Error('Fallback reasoning tag missing: ' + fallbackReason);
  }
  if (await page.locator('.ai-panel__warning').count() === 0) {
    throw new Error('Fallback warning missing in AI panel');
  }

  if (errors.length) throw new Error('Console/page errors: ' + JSON.stringify(errors));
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
