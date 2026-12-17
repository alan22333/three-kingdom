import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';

const PORT = 5194;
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

function check(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitForAIReady(page, turn, timeout = 30000) {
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
const report = { steps: [], errors: [], checks: {} };
try {
  await waitForServer(BASE);
  browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push('pageerror: ' + error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') report.errors.push('console: ' + msg.text());
  });

  // ── 1. Home interactions ─────────────────────────────────────────────
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1100);
  const title = await page.locator('.home__title').getAttribute('aria-label');
  check(title === '三国：裂土', 'Home title missing: ' + title);

  const soundBtn = page.locator('.home__sound');
  const beforeSound = await soundBtn.getAttribute('aria-pressed');
  await soundBtn.click();
  const afterSound = await soundBtn.getAttribute('aria-pressed');
  check(beforeSound !== afterSound, 'Sound toggle did not change state');
  await soundBtn.click();
  report.checks.soundToggle = true;

  await page.getByRole('button', { name: '兵法要诀' }).first().click();
  await page.locator('.modal').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.modal').waitFor({ state: 'detached' });
  report.checks.escapeClosesRules = true;

  await page.getByRole('button', { name: '军师设置' }).first().click();
  await page.locator('.modal').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.modal').waitFor({ state: 'detached' });
  report.checks.escapeClosesSettings = true;
  report.steps.push('home: sound toggle + Escape close modals');

  // ── 2. Prep configuration ────────────────────────────────────────────
  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(400);
  for (const deckName of ['蜀汉北伐', '群雄逐鹿']) {
    const item = page.locator('.prep-deck').filter({ hasText: deckName }).first();
    check((await item.count()) > 0, 'Preset deck missing: ' + deckName);
    await item.click();
    await page.waitForTimeout(300);
    const preview = (await page.locator('.prep-detail__name').textContent())?.trim();
    check(preview === deckName, `Deck preview mismatch: expected ${deckName}, got ${preview}`);
  }
  const hardDiff = page.locator('.prep-diff').filter({ hasText: '军神' }).first();
  await hardDiff.click();
  check((await hardDiff.getAttribute('aria-pressed')) === 'true', 'Difficulty selection not pressed');
  const easyDiff = page.locator('.prep-diff').filter({ hasText: '新兵' }).first();
  await easyDiff.click();
  check((await easyDiff.getAttribute('aria-pressed')) === 'true', 'Easy difficulty selection not pressed');

  const llmMode = page.locator('.prep-mode').filter({ hasText: '大模型军师' }).first();
  await llmMode.click();
  await page.waitForTimeout(200);
  const llmText = await page.locator('.prep-llm').innerText();
  check(llmText.includes('尚未配置'), 'Unconfigured LLM warning missing: ' + llmText);
  const localMode = page.locator('.prep-mode').filter({ hasText: '本地军师' }).first();
  await localMode.click();
  check((await localMode.getAttribute('aria-pressed')) === 'true', 'Local mode not selected back');
  report.checks.deckAndModeSelection = true;
  report.steps.push('prep: deck switch, difficulty, LLM unconfigured warning, mode switch');

  // ── 3. Deck builder filters, search, template, save ──────────────────
  await page.locator('.prep__build').click();
  await page.locator('.deck__title').waitFor();
  await page.waitForTimeout(500);
  check((await page.locator('.deck__cell').count()) === 45, 'Deck builder should list 45 cards');
  check((await page.locator('.deck__slot--filled').count()) === 12, 'Deck builder should start with 12 cards');

  const factionGroup = page.locator('[aria-label="按势力筛选"]');
  await factionGroup.locator('.deck-filter').filter({ hasText: '蜀' }).first().click();
  await page.waitForTimeout(220);
  check((await page.locator('.deck__cell').count()) === 12, 'Shu filter should show 12 cards');
  const costGroup = page.locator('[aria-label="按费用筛选"]');
  await costGroup.locator('.deck-filter').filter({ hasText: /^0$/ }).first().click();
  await page.waitForTimeout(220);
  check((await page.locator('.deck__cell').count()) === 2, 'Shu + cost 0 should show 2 cards');
  await factionGroup.locator('.deck-filter').first().click();
  await costGroup.locator('.deck-filter').filter({ hasText: /^0$/ }).first().click();
  const costAll = costGroup.locator('.deck-filter').first();
  await costAll.click();
  await page.waitForTimeout(200);
  check((await page.locator('.deck__cell').count()) === 45, 'Reset filter should show 45');

  await page.locator('.deck__search-input').fill('关羽');
  await page.waitForTimeout(250);
  check((await page.locator('.deck__cell').count()) === 1, 'Search 关羽 should show 1 card');
  await page.locator('.deck__search-clear').click();
  await page.waitForTimeout(250);
  check((await page.locator('.deck__cell').count()) === 45, 'Search clear should show 45 cards');

  await page.locator('.deck__cell .card').first().hover();
  await page.waitForTimeout(250);
  check((await page.locator('.deck__preview.is-filled').count()) === 1, 'Hover should fill preview panel');

  await page.locator('.deck__clear').click();
  await page.waitForTimeout(250);
  check((await page.locator('.deck__slot--filled').count()) === 0, 'Clear should empty deck');
  check(!(await page.locator('.deck__save').isEnabled()), 'Save should be disabled for empty deck');

  const template = page.locator('.deck-chip').filter({ hasText: '群雄逐鹿' }).first();
  await template.click();
  await page.waitForTimeout(250);
  check((await page.locator('.deck__slot--filled').count()) === 12, 'Template should load 12 cards');
  await page.locator('#deck-name-input').fill('验收牌组');
  await page.locator('.deck__save').click();
  await page.locator('.deck__toast').waitFor({ timeout: 4000 });
  await page.waitForTimeout(250);
  await page.locator('.deck__back').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(500);
  check((await page.locator('.prep-detail__name').textContent())?.trim() === '验收牌组', 'Saved deck should be active in prep');
  check((await page.locator('.prep-deck').count()) === 6, 'Prep should now list 6 decks');
  report.checks.deckBuilderFiltersAndSave = true;
  report.steps.push('deck builder: filters, search, hover preview, clear, template, save');

  // ── 4. Battle: keyboard select, drag & drop, reveal, inspect ─────────
  await page.locator('.prep__start').click();
  await page.locator('.battle').waitFor();
  await waitForAIReady(page, 1);
  const handBefore = await page.locator('.battle-hand__slot .card').count();
  check(handBefore > 0, 'Opening hand is empty');

  // Keyboard: pick a playable card using focus + Enter.
  let keyboardCardIndex = -1;
  const handCards = page.locator('.battle-hand__slot .card');
  for (let i = 0; i < handBefore; i++) {
    const cls = (await handCards.nth(i).getAttribute('class')) || '';
    if (!cls.includes('is-dimmed')) {
      keyboardCardIndex = i;
      break;
    }
  }
  check(keyboardCardIndex >= 0, 'No playable card in opening hand');
  await handCards.nth(keyboardCardIndex).focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  check((await page.locator('.card.is-selected').count()) === 1, 'Enter did not select hand card');
  check((await page.locator('.loc-drop').count()) >= 1, 'No legal location overlay after keyboard select');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  check((await page.locator('.card.is-selected').count()) === 0, 'Second Enter did not deselect');
  report.checks.keyboardSelect = true;

  // Find target location for drag by briefly selecting with click.
  await handCards.nth(keyboardCardIndex).click();
  await page.waitForTimeout(220);
  const targetLocIndex = await page.evaluate(() => {
    const panels = [...document.querySelectorAll('.locations .loc-panel')];
    return panels.findIndex((panel) => panel.querySelector('.loc-drop'));
  });
  check(targetLocIndex >= 0, 'No valid drop location found');
  await handCards.nth(keyboardCardIndex).click();
  await page.waitForTimeout(200);
  check((await page.locator('.card.is-selected').count()) === 0, 'Deselect before drag failed');

  const energyBefore = (await page.locator('.energy b').textContent())?.trim();
  const dragCard = page.locator('.battle-hand__slot .card').nth(keyboardCardIndex);
  const targetPanel = page.locator('.locations .loc-panel').nth(targetLocIndex);
  await dragCard.dragTo(targetPanel, { targetPosition: { x: 120, y: 150 } });
  await page.waitForTimeout(450);
  const handAfter = await page.locator('.battle-hand__slot .card').count();
  const energyAfter = (await page.locator('.energy b').textContent())?.trim();
  report.checks.dragDrop = { handBefore, handAfter, energyBefore, energyAfter, targetLocIndex };
  check(handAfter === handBefore - 1, `Drag and drop did not play a card: ${handBefore} -> ${handAfter}`);

  // End turn, skip animation, inspect a revealed card.
  await page.locator('.battle-btn-end').click();
  await page.waitForTimeout(350);
  if (await page.locator('.battle.is-animating').count()) {
    await page.screenshot({ path: 'screenshots/ux-reveal.png' });
    const skip = page.locator('.battle-skip');
    if (await skip.count()) await skip.click();
  }
  await page.waitForFunction(() => !document.querySelector('.battle.is-animating'), { timeout: 25000 });
  await waitForAIReady(page, 2);
  const revealedCard = page.locator('.slot--player.slot--filled .card:not(.is-facedown)').first();
  check((await revealedCard.count()) > 0, 'No revealed player card after first turn');
  await revealedCard.hover();
  await page.waitForTimeout(350);
  const inspector = await page.evaluate(() => {
    const el = document.querySelector('.slot--player.slot--filled .card .card__inspector');
    if (!el) return null;
    const style = getComputedStyle(el);
    return { opacity: style.opacity, visibility: style.visibility, text: el.textContent?.trim().slice(0, 40) };
  });
  check(inspector && inspector.opacity === '1' && inspector.visibility === 'visible', 'Card inspector did not appear on hover: ' + JSON.stringify(inspector));
  await page.screenshot({ path: 'screenshots/ux-inspect.png' });
  report.checks.hoverInspector = inspector;

  // Snap then retreat flow.
  const snapBtn = page.locator('.battle-btn-snap');
  check(await snapBtn.isEnabled(), 'Snap should be enabled before use');
  await snapBtn.click();
  await page.waitForTimeout(300);
  const stakeText = (await page.locator('.stake').innerText()).replace(/\s+/g, ' ');
  check(stakeText.includes('×2'), 'Stake did not double after snap: ' + stakeText);
  check(!(await snapBtn.isEnabled()), 'Snap should be disabled after use');
  await page.locator('.battle-btn-retreat').click();
  await page.locator('.modal').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.modal').waitFor({ state: 'detached' });
  await page.locator('.battle-btn-retreat').click();
  await page.locator('.modal').waitFor();
  await page.locator('.modal .btn--danger').click();
  await page.locator('.result-modal').waitFor({ timeout: 8000 });
  await page.waitForTimeout(900);
  const retreatResult = await page.evaluate(() => ({
    title: document.querySelector('.result-title')?.textContent?.trim(),
    line: document.querySelector('.result-line')?.textContent?.trim(),
    reward: document.querySelector('.result-reward__delta')?.textContent?.trim(),
    rewardMeta: document.querySelector('.result-reward__meta')?.textContent?.replace(/\s+/g, ' ').trim(),
  }));
  await page.screenshot({ path: 'screenshots/ux-retreat.png' });
  check(retreatResult.title === '兵败', 'Retreat result title mismatch: ' + retreatResult.title);
  check((retreatResult.line || '').includes('你已撤军'), 'Retreat result line mismatch: ' + retreatResult.line);
  check(retreatResult.reward === '−2', 'Retreat should cost current ×2 stake: ' + retreatResult.reward);
  report.checks.snapAndRetreat = retreatResult;
  report.steps.push('battle: keyboard select, drag-drop, reveal, inspector, snap, retreat');

  // Back to home via result modal.
  await page.locator('.result-actions .btn--ghost').filter({ hasText: '返回大厅' }).click();
  await page.locator('.home__title').waitFor();
  const profileAfter = await page.evaluate(() => JSON.parse(localStorage.getItem('sanguo-lie-tu:v1:profile') || '{}'));
  check(profileAfter.games === 1 && profileAfter.losses === 1 && profileAfter.merits === -2, 'Profile not updated after retreat: ' + JSON.stringify(profileAfter));
  report.profileAfterRetreat = profileAfter;

  // ── 5. 1280×720 battle layout ────────────────────────────────────────
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(400);
  await page.locator('.home__cta').click();
  await page.locator('.prep').waitFor();
  await page.waitForTimeout(500);
  await page.locator('.prep__start').click();
  await page.locator('.battle').waitFor();
  await waitForAIReady(page, 1);
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'screenshots/ux-battle-1280.png' });
  const layout = await page.evaluate(() => {
    const overflowX = document.documentElement.scrollWidth - window.innerWidth;
    const hand = document.querySelector('.battle-hand__slot .card');
    const rect = hand?.getBoundingClientRect();
    const end = document.querySelector('.battle-btn-end')?.getBoundingClientRect();
    const top = document.querySelector('.battle-top')?.getBoundingClientRect();
    return {
      overflowX,
      innerHeight: window.innerHeight,
      handBottom: rect ? Math.round(rect.bottom) : null,
      endBottom: end ? Math.round(end.bottom) : null,
      topVisible: top ? top.top >= -1 : false,
    };
  });
  check(layout.overflowX <= 1, 'Horizontal overflow in battle at 1280: ' + layout.overflowX);
  check(layout.handBottom !== null && layout.handBottom <= layout.innerHeight + 1, 'Hand cards clipped at 1280×720: ' + JSON.stringify(layout));
  check(layout.topVisible, 'Top bar not visible');
  report.checks.battle1280 = layout;
  // Leave battle via confirm.
  await page.locator('.battle-top__link').filter({ hasText: '离席' }).click();
  await page.locator('.modal').waitFor();
  await page.getByRole('button', { name: '确认离席' }).click();
  await page.locator('.prep').waitFor({ timeout: 5000 });
  report.steps.push('1280×720 battle layout + leave confirm');

  if (report.errors.length) throw new Error('Runtime errors: ' + JSON.stringify(report.errors));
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
