import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';

const PORT = 5197;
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

async function launch() {
  const server = spawn('npx', ['vite', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--bypass-lock'], {
    stdio: 'ignore',
    detached: false,
  });
  await waitForServer(BASE);
  return server;
}

async function playBattle(page, { screenshotsPrefix }) {
  let revealedShot = false;
  let guard = 0;
  while (guard < 24) {
    guard += 1;
    if (await page.locator('.result-modal').count()) break;
    await page.waitForFunction(
      () => {
        const end = document.querySelector('.battle-btn-end');
        return (
          Boolean(document.querySelector('.result-modal')) ||
          Boolean(end && !end.disabled && !document.querySelector('.battle.is-animating'))
        );
      },
      { timeout: 20000 },
    );
    if (await page.locator('.result-modal').count()) break;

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
        if (!revealedShot) {
          await page.screenshot({ path: `${screenshotsPrefix}battlereveal.png` });
          revealedShot = true;
        }
        const skip = page.locator('.battle-skip');
        if (await skip.count()) await skip.click();
      }
      await page.waitForFunction(() => !document.querySelector('.battle.is-animating'), { timeout: 25000 });
    }
    await page.waitForTimeout(280);
  }
  await page.waitForTimeout(1300);
  if (!(await page.locator('.result-modal').count())) throw new Error('Battle did not reach the result modal');
}

const server = await launch();
let browser;
const report = { steps: [], errors: [] };
try {
  browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = report.errors;
  page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('console: ' + msg.text());
  });

  // 1. Home
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'screenshots/home.png' });
  await page.locator('.home__title').waitFor({ timeout: 8000 });
  report.steps.push('home loaded');

  // 2. Rules modal
  await page.getByRole('button', { name: '兵法要诀' }).first().click();
  await page.locator('.modal').waitFor();
  const rulesTitle = (await page.locator('.modal__title').first().textContent())?.trim();
  if (rulesTitle !== '兵法要诀') throw new Error('Rules modal title mismatch: ' + rulesTitle);
  await page.screenshot({ path: 'screenshots/rules.png' });
  await page.getByRole('button', { name: '关闭弹窗' }).click();
  await page.locator('.modal').waitFor({ state: 'detached' });
  report.steps.push('rules modal opened and closed');

  // 3. Settings modal
  await page.getByRole('button', { name: '军师设置' }).first().click();
  await page.locator('.modal').waitFor();
  const settingsTitle = (await page.locator('.modal__title').first().textContent())?.trim();
  if (settingsTitle !== '军师设置') throw new Error('Settings modal title mismatch: ' + settingsTitle);
  await page.locator('.modal input[type="url"]').fill('https://api.openai.com/v1');
  await page.screenshot({ path: 'screenshots/settings.png' });
  await page.getByRole('button', { name: '关闭弹窗' }).click();
  await page.locator('.modal').waitFor({ state: 'detached' });
  report.steps.push('settings modal opened and closed');

  // 4. Prep
  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'screenshots/prep.png' });
  const prepTitle = (await page.locator('.prep__title').textContent())?.trim();
  if (prepTitle !== '点将台') throw new Error('Prep title mismatch: ' + prepTitle);
  // choose a preset deck
  const wuDeck = page.locator('.prep-deck').filter({ hasText: '江东水师' }).first();
  if (await wuDeck.count()) await wuDeck.click();
  // choose easy difficulty
  const easy = page.locator('.prep-diff').filter({ hasText: '新兵' }).first();
  if (await easy.count()) await easy.click();
  // choose local mode
  const local = page.locator('.prep-mode').filter({ hasText: '本地军师' }).first();
  if (await local.count()) await local.click();
  await page.waitForTimeout(250);
  report.steps.push('prep configured');

  // 5. Deck builder
  await page.locator('.prep__build').click();
  await page.locator('.deck__title').waitFor();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'screenshots/deckbuilder.png' });
  const beforeCount = await page.locator('.deck__slot--filled').count();
  if (beforeCount !== 12) throw new Error('Deck builder should open with 12 cards, got ' + beforeCount);
  await page.locator('.deck__slot--filled').first().click();
  await page.waitForTimeout(200);
  const afterRemove = await page.locator('.deck__slot--filled').count();
  if (afterRemove !== 11) throw new Error('Remove card did not update deck, got ' + afterRemove);
  if (await page.locator('.deck__save').isEnabled()) throw new Error('Save should be disabled with 11 cards');
  const addCard = page.locator('.deck__cell:not(.is-picked) .card').first();
  await addCard.click();
  await page.waitForTimeout(220);
  const afterAdd = await page.locator('.deck__slot--filled').count();
  if (afterAdd !== 12) throw new Error('Add card did not refill deck, got ' + afterAdd);
  await page.locator('#deck-name-input').fill('核验牌组');
  const saveBtn = page.locator('.deck__save');
  if (!(await saveBtn.isEnabled())) throw new Error('Save should be enabled with 12 cards');
  await saveBtn.click();
  await page.locator('.deck__toast').waitFor({ timeout: 4000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'screenshots/deckbuilder-saved.png' });
  await page.locator('.deck__back').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(700);
  const detailName = (await page.locator('.prep-detail__name').textContent())?.trim();
  if (detailName !== '核验牌组') throw new Error('Saved deck was not activated: ' + detailName);
  report.steps.push('deck builder remove/add/save/activate');

  // 6. Battle
  await page.locator('.prep__start').click();
  await page.locator('.battle').waitFor();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'screenshots/battleturn1.png' });
  await playBattle(page, { screenshotsPrefix: 'screenshots/' });
  const summary = await page.evaluate(() => ({
    title: document.querySelector('.result-title')?.textContent?.trim(),
    reward: document.querySelector('.result-reward__delta')?.textContent?.trim(),
    line: document.querySelector('.result-line')?.textContent?.trim(),
  }));
  await page.screenshot({ path: 'screenshots/battleresult.png' });
  const storedProfile = await page.evaluate(() => {
    const raw = localStorage.getItem('sanguo-lie-tu:v1:profile');
    return raw ? JSON.parse(raw) : null;
  });
  if (!storedProfile || storedProfile.games !== 1) {
    throw new Error('Profile was not persisted after the match: ' + JSON.stringify(storedProfile));
  }
  report.steps.push('battle finished: ' + JSON.stringify(summary));
  report.result = summary;
  report.profile = storedProfile;

  // 7. Rematch
  await page.locator('.result-actions .btn--primary').click();
  await page.locator('.result-modal').waitFor({ state: 'detached' });
  await page.waitForFunction(
    () => document.querySelector('.battle-top__round-label')?.textContent?.includes('1'),
    { timeout: 10000 },
  );
  await page.waitForFunction(() => !document.querySelector('.battle.is-animating'), { timeout: 15000 });
  if (!(await page.locator('.battle-hand__slot .card').count())) throw new Error('Rematch has no hand cards');
  report.steps.push('rematch started');

  // 8. Leave battle via confirm
  await page.locator('.battle-top__link').filter({ hasText: '离席' }).click();
  await page.locator('.modal').waitFor();
  await page.getByRole('button', { name: '确认离席' }).click();
  await page.locator('.prep').waitFor({ timeout: 6000 });
  await page.locator('.prep__back').click();
  await page.locator('.home__title').waitFor();
  report.steps.push('left battle and returned home');

  // 9. Custom deck persists across reload
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  const persistedDeck = await page.locator('.prep-deck').filter({ hasText: '核验牌组' }).count();
  if (!persistedDeck) throw new Error('Custom deck missing after reload');
  report.steps.push('custom deck persisted after reload');

  // 10. 1280x720 spot check
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator('.prep__back').click();
  await page.locator('.home__title').waitFor();
  await page.waitForTimeout(1700);
  await page.screenshot({ path: 'screenshots/home-1280.png' });
  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'screenshots/prep-1280.png' });
  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth - window.innerWidth,
    body: document.body.scrollWidth - window.innerWidth,
  }));
  report.narrowOverflow = overflow;
  if (overflow.doc > 2 || overflow.body > 2) throw new Error('Horizontal overflow at 1280: ' + JSON.stringify(overflow));
  report.steps.push('1280x720 home/prep checked');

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
