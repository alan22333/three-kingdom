import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';

const PORT = 5191;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
fs.mkdirSync('screenshots', { recursive: true });

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // poll
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('vite did not start');
}

async function waitAI(page, turn) {
  await page.waitForFunction(
    (t) => {
      const p = document.querySelector('.ai-panel');
      return Boolean(p && p.getAttribute('data-ai-turn') === String(t) && p.getAttribute('data-ai-status') === 'ready');
    },
    turn,
    { timeout: 20000 },
  );
}

async function run(page, viewport, shot) {
  await page.setViewportSize(viewport);
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(400);
  await page.locator('.prep-diff').filter({ hasText: '新兵' }).first().click();
  await page.locator('.prep__start').click();
  await page.locator('.battle').waitFor();
  let turn = 1;
  while (turn <= 6) {
    await waitAI(page, turn);
    if (turn === 6) break;
    const end = page.locator('.battle-btn-end');
    if (!(await end.isEnabled())) break;
    await end.click();
    await page.waitForTimeout(300);
    if (await page.locator('.battle.is-animating').count()) {
      const skip = page.locator('.battle-skip');
      if (await skip.count()) await skip.click();
    }
    await page.waitForFunction(() => !document.querySelector('.battle.is-animating'), { timeout: 20000 });
    await page.waitForTimeout(160);
    turn += 1;
  }
  await waitAI(page, 6).catch(() => undefined);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `screenshots/${shot}.png` });
  const info = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.battle-hand__slot .card')].map((el) => el.getBoundingClientRect());
    return {
      turn: document.querySelector('.battle-top__round-label')?.textContent?.trim(),
      handCount: cards.length,
      minLeft: cards.length ? Math.round(Math.min(...cards.map((r) => r.left))) : null,
      maxRight: cards.length ? Math.round(Math.max(...cards.map((r) => r.right))) : null,
      maxBottom: cards.length ? Math.round(Math.max(...cards.map((r) => r.bottom))) : null,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  console.log(JSON.stringify({ viewport, info }));
  await page.locator('.battle-top__link').filter({ hasText: '离席' }).click();
  await page.locator('.modal').waitFor();
  await page.getByRole('button', { name: '确认离席' }).click();
  await page.locator('.prep').waitFor();
}

const server = spawn('npx', ['vite', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'ignore' });
let browser;
try {
  await waitForServer(BASE);
  browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await run(page, { width: 1440, height: 900 }, 'stress-hand-1440');
  await run(page, { width: 1280, height: 720 }, 'stress-hand-1280');
  console.log(JSON.stringify({ errors, ok: errors.length === 0 }));
} catch (e) {
  console.log('FAILED ' + (e instanceof Error ? e.message : String(e)));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
