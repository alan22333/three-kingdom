import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';

const PORT = 5193;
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

async function waitForAI(page, turn, timeout = 30000) {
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
const report = { steps: [], errors: [], timings: [] };
try {
  await waitForServer(BASE);
  browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const workerUrls = [];
  page.on('worker', (worker) => workerUrls.push(worker.url()));
  page.on('pageerror', (e) => report.errors.push('pageerror: ' + e.message));
  await page.addInitScript(() => {
    window.__longTasks = [];
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.__longTasks.push(Math.round(entry.duration));
      }).observe({ entryTypes: ['longtask'] });
    } catch {
      // PerformanceObserver is optional
    }
  });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(400);
  await page.locator('.prep-diff').filter({ hasText: '军神' }).first().click();
  const tStart = Date.now();
  await page.locator('.prep__start').click();
  await page.locator('.battle').waitFor();
  await waitForAI(page, 1);
  report.timings.push({ turn: 1, ms: Date.now() - tStart, includesMount: true });

  let guard = 0;
  while (guard < 8) {
    guard += 1;
    if (await page.locator('.result-modal').count()) break;
    const round = await page.evaluate(() => Number((document.querySelector('.battle-top__round-label')?.textContent?.match(/\d+/) || ['1'])[0]));

    for (let pass = 0; pass < 6; pass++) {
      const cards = page.locator('.battle-hand__slot .card:not(.is-dimmed)');
      const count = await cards.count();
      if (count === 0) break;
      let played = false;
      for (let i = 0; i < count; i++) {
        await cards.nth(i).click();
        await page.waitForTimeout(80);
        if ((await page.locator('.loc-drop').count()) > 0) {
          await page.locator('.loc-drop').first().click();
          await page.waitForTimeout(150);
          played = true;
          break;
        }
      }
      if (!played) break;
    }
    if (await page.locator('.result-modal').count()) break;
    const end = page.locator('.battle-btn-end');
    if ((await end.count()) && (await end.isEnabled())) {
      const t0 = Date.now();
      await end.click();
      await page.waitForTimeout(300);
      if (await page.locator('.battle.is-animating').count()) {
        const skip = page.locator('.battle-skip');
        if (await skip.count()) await skip.click();
      }
      await page.waitForFunction(() => !document.querySelector('.battle.is-animating'), { timeout: 20000 });
      if (round >= 6) {
        await page.locator('.result-modal').waitFor({ timeout: 8000 });
        break;
      }
      const nextTurn = round + 1;
      await waitForAI(page, nextTurn, 45000);
      report.timings.push({ turn: nextTurn, ms: Date.now() - t0 });
    }
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(900);
  if (await page.locator('.result-modal').count()) {
    report.result = await page.locator('.result-title').innerText();
  }
  report.maxMs = Math.max(...report.timings.map((t) => t.ms));
  report.longTasks = await page.evaluate(() => window.__longTasks || []);
  report.longTaskCount = report.longTasks.length;
  report.longTaskMaxMs = report.longTasks.length ? Math.max(...report.longTasks) : 0;
  report.workerUrls = workerUrls.map((u) => u.split('/').pop());
  report.errors = report.errors;
  report.ok = report.errors.length === 0;
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exitCode = 1;
} catch (error) {
  report.ok = false;
  report.failure = error instanceof Error ? error.message : String(error);
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
