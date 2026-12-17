import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';

const PORT = 5192;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
fs.mkdirSync('screenshots', { recursive: true });

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // keep polling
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
    { timeout: 30000 },
  );
}

async function playGreedyTurn(page, turn, shotPrefix) {
  if (turn >= 4) await page.screenshot({ path: `screenshots/${shotPrefix}-turn${turn}.png` });
  let pass = 0;
  for (; pass < 7; pass++) {
    const cards = page.locator('.battle-hand__slot .card:not(.is-dimmed)');
    const count = await cards.count();
    if (!count) break;
    let played = false;
    for (let i = 0; i < count; i++) {
      await cards.nth(i).click();
      await page.waitForTimeout(90);
      const drops = page.locator('.loc-drop');
      const n = await drops.count();
      if (n > 0) {
        await drops.nth(pass % n).click();
        await page.waitForTimeout(170);
        played = true;
        break;
      }
    }
    if (!played) break;
  }
  if (await page.locator('.result-modal').count()) return false;
  if (turn >= 4) await page.screenshot({ path: `screenshots/${shotPrefix}-turn${turn}-played.png` });
  const end = page.locator('.battle-btn-end');
  if ((await end.count()) && (await end.isEnabled())) {
    await end.click();
    await page.waitForTimeout(320);
    if (await page.locator('.battle.is-animating').count()) {
      const skip = page.locator('.battle-skip');
      if (await skip.count()) await skip.click();
    }
    await page.waitForFunction(() => !document.querySelector('.battle.is-animating'), { timeout: 20000 });
  }
  return true;
}

async function runGame(page, viewport, shotPrefix) {
  await page.setViewportSize(viewport);
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(400);
  const qun = page.locator('.prep-deck').filter({ hasText: '群雄逐鹿' }).first();
  if (await qun.count()) await qun.click();
  await page.locator('.prep-diff').filter({ hasText: '宿将' }).first().click();
  await page.locator('.prep__start').click();
  await page.locator('.battle').waitFor();
  let guard = 0;
  while (guard < 7) {
    guard += 1;
    const resultVisible = await page.locator('.result-modal').count();
    if (resultVisible) break;
    const turn = await page.evaluate(() => Number((document.querySelector('.battle-top__round-label')?.textContent?.match(/\d+/) || ['1'])[0]));
    await waitAI(page, turn);
    if (await page.locator('.result-modal').count()) break;
    await playGreedyTurn(page, turn, shotPrefix);
    await page.waitForTimeout(950);
    if (await page.locator('.result-modal').count()) break;
    const nextTurn = await page.evaluate(() => Number((document.querySelector('.battle-top__round-label')?.textContent?.match(/\d+/) || ['1'])[0]));
    if (nextTurn > turn) await waitAI(page, nextTurn);
  }
  await page.locator('.result-modal').waitFor({ timeout: 10000 });
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `screenshots/${shotPrefix}-result.png` });
  const info = await page.evaluate(() => {
    const modal = document.querySelector('.result-modal');
    return {
      title: document.querySelector('.result-title')?.textContent?.trim(),
      modalScrollable: modal ? modal.scrollHeight > modal.clientHeight + 1 : null,
      modalRect: modal ? modal.getBoundingClientRect().toJSON() : null,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  console.log(JSON.stringify({ viewport, info }));
  await page.locator('.result-actions .btn--ghost').filter({ hasText: '返回大厅' }).click();
  await page.locator('.home__title').waitFor();
}

const server = spawn('npx', ['vite', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'ignore' });
let browser;
try {
  await waitForServer(BASE);
  browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await runGame(page, { width: 1440, height: 900 }, 'explore-1440');
  const errors2 = [];
  page.on('pageerror', (e) => errors2.push(e.message));
  await runGame(page, { width: 1280, height: 720 }, 'explore-1280');
  console.log(JSON.stringify({ errors, errors2, ok: errors.length === 0 && errors2.length === 0 }));
} catch (e) {
  console.log('FAILED ' + (e instanceof Error ? e.message : String(e)));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
