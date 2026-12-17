#!/usr/bin/env node
/**
 * 界面预览截图与自检脚本（Home / Prep / DeckBuilder）
 * 用法：node scripts/screens-preview.mjs
 * 可选环境变量：
 *   SCREENS_PORT     自启 Vite 的端口（默认 5198）
 *   SCREENS_URL      已有预览服务地址（默认 http://127.0.0.1:5198/screens-preview.html）
 *   SCREENS_OUT_DIR  1440×900 截图输出目录（默认 screenshots）
 *   CHROME_PATH      指定 Chrome 可执行文件
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import os from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.SCREENS_PORT || 5198);
const BASE = process.env.SCREENS_URL || `http://127.0.0.1:${PORT}/screens-preview.html`;
const OUT_DIR = path.resolve(ROOT, process.env.SCREENS_OUT_DIR || 'screenshots');
const TMP_DIR = path.join(os.tmpdir(), 'sanguo-ui-1280');
const CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
];
const CHROME = process.env.CHROME_PATH || CHROME_PATHS.find((p) => existsSync(p));

const failures = [];
const pageErrors = [];
const previewLogs = [];

function assert(condition, message, detail) {
  if (condition) return;
  const extra = detail === undefined ? '' : ` :: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`;
  failures.push(`${message}${extra}`);
  console.log(`  ✗ ${message}${extra}`);
}

function ok(message, detail) {
  const extra = detail === undefined ? '' : ` :: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`;
  console.log(`  ✓ ${message}${extra}`);
}

function buildUrl(screen, extra = {}) {
  const u = new URL(BASE);
  u.searchParams.set('screen', screen);
  for (const [k, v] of Object.entries(extra)) u.searchParams.set(k, v);
  return u.toString();
}

async function serverUp(url) {
  try {
    const res = await fetch(url, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureServer() {
  if (await serverUp(BASE)) {
    console.log(`[screens-preview] 使用已有服务：${BASE}`);
    return null;
  }
  console.log(`[screens-preview] 启动 Vite：127.0.0.1:${PORT}`);
  const child = spawn('npx', ['vite', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', (d) => { log += d.toString(); });
  child.stderr.on('data', (d) => { log += d.toString(); });
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (await serverUp(BASE)) {
      console.log('[screens-preview] Vite 已就绪');
      return child;
    }
    if (child.exitCode !== null) {
      throw new Error(`Vite 启动失败（exit ${child.exitCode}）\n${log}`);
    }
    await sleep(350);
  }
  child.kill('SIGTERM');
  throw new Error(`等待 Vite 超时\n${log}`);
}

async function openScreen(page, screen, extra = {}, waitMs = 700) {
  await page.goto(buildUrl(screen, extra), { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
  });
  await page.waitForTimeout(waitMs);
}

async function capture(page, filePath) {
  await page.screenshot({ path: filePath, animations: 'disabled' });
}

function collectLayout(page, screen) {
  return page.evaluate((which) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const doc = document.documentElement;
    const rect = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), height: Math.round(r.height) };
    };
    const scroll = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      return { clientH: el.clientHeight, scrollH: el.scrollHeight, overflowY: el.scrollHeight - el.clientHeight, clientW: el.clientWidth, scrollW: el.scrollWidth };
    };
    const targets = {
      home: ['.home__top', '.home__kicker', '.home__title-row', '.home__tagline', '.home__desc', '.home__actions', '.home__cta', '.home__secondary', '.home__bottom', '.home__profile', '.home__factions'],
      prep: ['.prep__top', '.prep__back', '.prep__title', '.prep__decks', '.prep__detail', '.prep__config', '.prep__build', '.prep-config__foot', '.prep__start'],
      deck: ['.deck__top', '.deck__back', '.deck__title', '.deck__edit', '.deck__roster', '.deck__edit-foot', '.deck__save', '.deck__back-btn', '.deck__roster-head', '.deck__filters', '.deck__search'],
    }[which] || [];
    const scrollTargets = {
      home: [],
      prep: ['.prep__deck-list', '.prep-detail__scroll', '.prep-config__body'],
      deck: ['.deck__edit-scroll', '.deck__grid', '.deck__roster'],
    }[which] || [];
    const rects = {};
    for (const sel of targets) rects[sel] = rect(sel);
    const scrolls = {};
    for (const sel of scrollTargets) scrolls[sel] = scroll(sel);
    return {
      screen: which,
      vw,
      vh,
      doc: { scrollW: doc.scrollWidth, scrollH: doc.scrollHeight, bodyW: document.body.scrollWidth, bodyH: document.body.scrollHeight },
      rects,
      scrolls,
    };
  }, screen);
}

function checkWithin(layout, sel, label = sel) {
  const r = layout.rects[sel];
  if (!r) {
    assert(false, `${label} 不存在`);
    return;
  }
  const inside = r.top >= -1 && r.left >= -1 && r.right <= layout.vw + 1 && r.bottom <= layout.vh + 1;
  assert(inside, `${label} 超出视口`, { rect: r, vw: layout.vw, vh: layout.vh });
}

function checkLayouts(screen, layout, sizeLabel, opts = {}) {
  console.log(`[${screen} @ ${sizeLabel}]`);
  assert(layout.doc.scrollW <= layout.vw + 1, `${sizeLabel} 文档横向溢出`, layout.doc);
  assert(layout.doc.scrollH <= layout.vh + 1, `${sizeLabel} 页面纵向滚动`, layout.doc);

  if (screen === 'home') {
    for (const sel of ['.home__top', '.home__kicker', '.home__title-row', '.home__tagline', '.home__desc', '.home__actions', '.home__cta', '.home__secondary', '.home__bottom', '.home__profile', '.home__factions']) {
      checkWithin(layout, sel);
    }
    const actions = layout.rects['.home__actions'];
    const bottom = layout.rects['.home__bottom'];
    if (actions && bottom) assert(actions.bottom <= bottom.top + 2, `${sizeLabel} 主按钮与底栏重叠`, { actions, bottom });
    const profile = layout.rects['.home__profile'];
    const factions = layout.rects['.home__factions'];
    if (profile && factions) assert(profile.right + 12 <= factions.left, `${sizeLabel} 战绩条与势力印章重叠`, { profile, factions });
    const title = layout.rects['.home__title-row'];
    if (title) assert(title.right <= layout.vw * 0.62, `${sizeLabel} 标题侵入右侧插画区`, { titleRight: title.right, vw: layout.vw });
    ok(`${sizeLabel} 大厅无溢出、主按钮位于首屏`);
    console.log('  rects:', JSON.stringify({ title: title, actions: actions, bottom: bottom }));
  }

  if (screen === 'prep') {
    for (const sel of ['.prep__top', '.prep__back', '.prep__title', '.prep__decks', '.prep__detail', '.prep__config', '.prep__build', '.prep-config__foot', '.prep__start']) {
      checkWithin(layout, sel);
    }
    const decks = layout.rects['.prep__decks'];
    const detail = layout.rects['.prep__detail'];
    const config = layout.rects['.prep__config'];
    if (decks && detail) assert(decks.right <= detail.left, `${sizeLabel} 左中栏重叠`, { decks, detail });
    if (detail && config) assert(detail.right <= config.left, `${sizeLabel} 中右栏重叠`, { detail, config });
    const tl = layout.scrolls['.prep__deck-list'];
    const td = layout.scrolls['.prep-detail__scroll'];
    const tc = layout.scrolls['.prep-config__body'];
    assert(tl && tl.overflowY <= 1, `${sizeLabel} 牌组列表出现滚动`, tl);
    assert(tc && tc.overflowY <= 1, `${sizeLabel} 右侧设置出现滚动`, tc);
    assert(td && td.overflowY <= opts.maxDetailOverflow, `${sizeLabel} 牌组详情出现滚动`, td);
    ok(`${sizeLabel} 点将台三栏完整，内部滚动`, { deckList: tl, detail: td, config: tc });
  }

  if (screen === 'deck') {
    for (const sel of ['.deck__top', '.deck__back', '.deck__title', '.deck__edit', '.deck__roster', '.deck__edit-foot', '.deck__save', '.deck__back-btn', '.deck__roster-head', '.deck__filters', '.deck__search']) {
      checkWithin(layout, sel);
    }
    const edit = layout.rects['.deck__edit'];
    const roster = layout.rects['.deck__roster'];
    if (edit && roster) assert(edit.right <= roster.left, `${sizeLabel} 左右面板重叠`, { edit, roster });
    const foot = layout.rects['.deck__edit-foot'];
    const editBox = layout.rects['.deck__edit'];
    if (foot && editBox) assert(foot.bottom <= editBox.bottom + 1, `${sizeLabel} 保存栏溢出面板`, { foot, editBox });
    const ts = layout.scrolls['.deck__edit-scroll'];
    assert(ts && ts.overflowY <= opts.maxEditScrollOverflow, `${sizeLabel} 左侧编辑区滚动超出预期`, ts);
    const tg = layout.scrolls['.deck__grid'];
    assert(tg && tg.overflowY > 0, `${sizeLabel} 名册网格应内部滚动`, tg);
    ok(`${sizeLabel} 编组界面双栏完整，名册内部滚动`, { editScroll: ts, grid: tg });
  }
}

async function gridColumnInfo(page) {
  return page.evaluate(() => {
    const cells = [...document.querySelectorAll('.deck__grid .deck__cell')];
    if (!cells.length) return { count: 0, firstRow: 0, rowCount: 0, colWidth: 0 };
    const tops = cells.map((el) => Math.round(el.getBoundingClientRect().top));
    const firstTop = tops[0];
    const firstRow = tops.filter((t) => Math.abs(t - firstTop) < 2).length;
    const uniqueRows = new Set(tops).size;
    const firstRect = cells[0].getBoundingClientRect();
    return { count: cells.length, firstRow, rowCount: uniqueRows, colWidth: Math.round(firstRect.width) };
  });
}

async function getLog(page) {
  return page.evaluate(() => window.__previewLog ?? []);
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  mkdirSync(TMP_DIR, { recursive: true });

  const server = await ensureServer();
  const browser = await chromium.launch({
    headless: true,
    executablePath: CHROME,
    args: ['--no-sandbox', '--force-color-profile=srgb'],
  });

  try {
    const context = await browser.newContext({ deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') pageErrors.push(`console.error: ${msg.text()}`);
      if (msg.text().startsWith('[screens-preview]')) previewLogs.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(`pageerror: ${err.message}`));

    /* ───────── 1. 1440×900 正式截图 ───────── */
    console.log('\n=== 1440×900 截图 ===');
    await page.setViewportSize({ width: 1440, height: 900 });

    await openScreen(page, 'home', {}, 1800);
    assert((await page.locator('svg[data-art="hero"]').count()) === 1, '大厅 HeroArt 背景未渲染');
    await capture(page, path.join(OUT_DIR, 'ui-home.png'));
    console.log('[screens-preview] 已保存 screenshots/ui-home.png');
    const home1440 = await collectLayout(page, 'home');
    checkLayouts('home', home1440, '1440×900');

    await openScreen(page, 'prep', { active: 'shu_beifa' }, 900);
    const prepCardCount = await page.locator('.prep-detail__cards .card').count();
    assert(prepCardCount === 12, '点将台详情应有 12 张缩略卡', prepCardCount);
    await capture(page, path.join(OUT_DIR, 'ui-prep.png'));
    console.log('[screens-preview] 已保存 screenshots/ui-prep.png');
    const prep1440 = await collectLayout(page, 'prep');
    checkLayouts('prep', prep1440, '1440×900', { maxDetailOverflow: 1 });

    await openScreen(page, 'deck', { active: 'shu_beifa' }, 700);
    const deckCardCount = await page.locator('.deck__grid .card').count();
    assert(deckCardCount === 45, '编组名册应有 45 名武将', deckCardCount);
    const cols1440 = await gridColumnInfo(page);
    assert(cols1440.firstRow === 7, '1440 名册每行应为 7 列', cols1440);
    await capture(page, path.join(OUT_DIR, 'ui-deck.png'));
    console.log('[screens-preview] 已保存 screenshots/ui-deck.png');
    const deck1440 = await collectLayout(page, 'deck');
    checkLayouts('deck', deck1440, '1440×900', { maxEditScrollOverflow: 4 });
    console.log('  grid columns:', JSON.stringify(cols1440));

    /* ───────── 2. 1280×720 溢出检查（临时截图） ───────── */
    console.log('\n=== 1280×720 布局检查 ===');
    await page.setViewportSize({ width: 1280, height: 720 });

    await openScreen(page, 'home', {}, 1800);
    await capture(page, path.join(TMP_DIR, 'ui-home-1280.png'));
    const home1280 = await collectLayout(page, 'home');
    checkLayouts('home', home1280, '1280×720');

    await openScreen(page, 'prep', { active: 'shu_beifa' }, 900);
    await capture(page, path.join(TMP_DIR, 'ui-prep-1280.png'));
    const prep1280 = await collectLayout(page, 'prep');
    checkLayouts('prep', prep1280, '1280×720', { maxDetailOverflow: 1 });
    console.log('  prep scrolls:', JSON.stringify(prep1280.scrolls));

    await openScreen(page, 'deck', { active: 'shu_beifa' }, 700);
    await capture(page, path.join(TMP_DIR, 'ui-deck-1280.png'));
    const deck1280 = await collectLayout(page, 'deck');
    checkLayouts('deck', deck1280, '1280×720', { maxEditScrollOverflow: 36 });
    const cols1280 = await gridColumnInfo(page);
    assert(cols1280.firstRow === 7, '1280 名册每行应为 7 列', cols1280);
    console.log('  deck scrolls:', JSON.stringify(deck1280.scrolls));
    console.log('  grid columns:', JSON.stringify(cols1280));
    console.log(`[tmp] 1280×720 临时截图目录：${TMP_DIR}`);

    /* ───────── 3. 点将台交互 ───────── */
    console.log('\n=== 点将台交互 ===');
    await page.setViewportSize({ width: 1440, height: 900 });
    await openScreen(page, 'prep', { active: 'shu_beifa' }, 800);
    const prepTitleBefore = (await page.locator('.prep-detail__name').innerText()).trim();
    assert(prepTitleBefore === '蜀汉北伐', '点将台初始牌组应为蜀汉北伐', prepTitleBefore);

    await page.locator('.prep-deck', { hasText: '曹魏铁壁' }).click();
    await page.waitForTimeout(350);
    const prepTitleAfter = (await page.locator('.prep-detail__name').innerText()).trim();
    assert(prepTitleAfter === '曹魏铁壁', '点击牌组后详情应切换', prepTitleAfter);
    assert((await page.locator('.prep-deck.is-active', { hasText: '曹魏铁壁' }).count()) === 1, '牌组选中态未更新');
    const activeSeal = (await page.locator('.prep-deck.is-active .prep-deck__picked').innerText()).trim();
    assert(activeSeal === '已选', '选中牌组应显示“已选”印', activeSeal);

    await page.locator('.prep-deck', { hasText: '荆襄奇谋' }).click();
    await page.waitForTimeout(300);
    const customTag = await page.locator('.prep-deck.is-active .prep-deck__tag').innerText();
    assert(customTag.trim() === '自拟', '自拟牌组应带“自拟”标', customTag);
    const crest = (await page.locator('.prep-detail__crest').innerText()).trim();
    assert(crest === '合', '混合势力牌组徽记应为“合”', crest);

    await page.locator('.prep-diff', { hasText: '军神' }).click();
    await page.waitForTimeout(150);
    assert((await page.locator('.prep-diff.is-active .prep-diff__name').innerText()).trim() === '军神', '难度切换到军神失败');
    assert((await page.locator('.prep__start-note').innerText()).includes('军神'), '出征说明应同步难度');

    await page.locator('.prep-mode', { hasText: '大模型军师' }).click();
    await page.waitForTimeout(250);
    const llmStrip = page.locator('.prep-llm');
    assert((await llmStrip.count()) === 1, '选择大模型军师后应显示配置状态');
    const llmText = (await llmStrip.innerText()).trim();
    assert(llmText.includes('已配置') && llmText.includes('gpt-4o-mini'), '已配置模型状态文案不正确', llmText);
    assert((await llmStrip.locator('.prep-llm__btn').innerText()).trim() === '修改设置', '已配置状态按钮应为修改设置');
    await capture(page, path.join(TMP_DIR, 'ui-prep-llm-1440.png'));

    await llmStrip.locator('.prep-llm__btn').click();
    await page.waitForTimeout(200);
    let logs = await getLog(page);
    assert(logs.some((e) => e.action === 'onOpenSettings'), '修改设置未触发 onOpenSettings');
    const llmLayout = await collectLayout(page, 'prep');
    checkLayouts('prep', llmLayout, '1440×900 (大模型模式)', { maxDetailOverflow: 1 });

    await page.locator('.prep-config__link').click();
    await page.locator('.prep__build').click();
    await page.waitForTimeout(300);
    assert((await page.locator('.deck').count()) === 1, '点将台“编组武将”应进入编组界面');
    logs = await getLog(page);
    assert(logs.some((e) => e.action === 'onDeckBuilder'), '编组武将未触发 onDeckBuilder');
    await page.locator('.deck__back').click();
    await page.waitForTimeout(300);
    assert((await page.locator('.prep').count()) === 1, '点将台返回应回到点将台');

    // 未配置大模型的警告状态
    await openScreen(page, 'prep', { active: 'shu_beifa', llm: 'empty' }, 700);
    await page.locator('.prep-mode', { hasText: '大模型军师' }).click();
    await page.waitForTimeout(250);
    const warnStrip = page.locator('.prep-llm.is-warn');
    assert((await warnStrip.count()) === 1, '未配置模型应显示警告状态');
    const warnText = (await warnStrip.innerText()).trim();
    assert(warnText.includes('尚未配置模型') && warnText.includes('回退本地军师'), '未配置提示文案不正确', warnText);
    assert((await warnStrip.locator('.prep-llm__btn').innerText()).trim() === '前往设置', '未配置状态按钮应为前往设置');
    await capture(page, path.join(TMP_DIR, 'ui-prep-llm-warn-1440.png'));
    const prepWarnLayout = await collectLayout(page, 'prep');
    checkLayouts('prep', prepWarnLayout, '1440×900 (未配置模型)', { maxDetailOverflow: 1 });

    // 出征 + 返回
    await page.locator('.prep__start').click();
    await page.waitForTimeout(200);
    logs = await getLog(page);
    assert(logs.some((e) => e.action === 'onStart'), '出征未触发 onStart');
    await page.locator('.prep__back').click();
    await page.waitForTimeout(300);
    assert((await page.locator('.home').count()) === 1, '点将台返回大厅应进入大厅');

    /* ───────── 4. 编组武将交互 ───────── */
    console.log('\n=== 编组武将交互 ===');
    await openScreen(page, 'deck', { active: 'shu_beifa' }, 600);
    const countNum = () => page.locator('.deck__count-num').innerText();
    const selectedInGrid = () => page.locator('.deck__grid .card.is-selected').count();
    const visibleInGrid = () => page.locator('.deck__grid .card').count();
    const saveDisabled = () => page.locator('.deck__save').isDisabled();
    const validText = () => page.locator('.deck__valid').innerText();

    assert((await countNum()).trim() === '12', '初始已选应为 12', await countNum());
    assert((await selectedInGrid()) === 12, '初始选中卡应为 12 张', await selectedInGrid());
    assert((await saveDisabled()) === false, '满 12 张时保存应可用');
    assert((await validText()).includes('十二将齐备'), '校验文案应为十二将齐备', await validText());
    assert((await page.locator('.deck__grid .card.is-dimmed').count()) === 33, '满组时未选武将应置灰', await page.locator('.deck__grid .card.is-dimmed').count());
    assert((await page.locator('#deck-name-input').inputValue()) === '蜀汉北伐', '初始牌组名应同步当前牌组');
    assert((await page.locator('.deck__slot--filled').count()) === 12, '左侧应有 12 个已填卡位');
    const emptyPreviewHint = await page.locator('.deck__preview-empty-title').innerText();
    assert(emptyPreviewHint.includes('悬停查看武将详情'), '初始预览应为空态提示', emptyPreviewHint);

    // 悬停预览
    await page.locator('.deck__grid .card[data-card-id="diaochan"]').hover();
    await page.waitForTimeout(200);
    assert((await page.locator('.deck__preview-name').innerText()).trim() === '貂蝉', '悬停应预览貂蝉');
    const previewText = (await page.locator('.deck__preview-text').innerText()).trim();
    const previewFlavor = (await page.locator('.deck__preview-flavor').innerText()).trim();
    assert(previewText.length > 4 && previewFlavor.startsWith('「'), '预览应显示技能与台词', { previewText, previewFlavor });
    await capture(page, path.join(TMP_DIR, 'ui-deck-hover-1440.png'));
    await page.mouse.move(900, 40);
    await page.waitForTimeout(150);

    // 点击移除 / 键盘添加 / 满员警告
    await page.locator('.deck__grid .card[data-card-id="liubei"]').click();
    await page.waitForTimeout(150);
    assert((await countNum()).trim() === '11', '点击已选武将应撤下（11）', await countNum());
    assert((await saveDisabled()) === true, '不足 12 张时保存应禁用');
    assert((await validText()).includes('还需 1 名武将'), '校验文案应为还需 1 名武将', await validText());
    assert((await page.locator('.deck__slot--empty').count()) === 1, '左侧应出现 1 个空卡位');
    assert((await page.locator('.deck__grid .card.is-dimmed').count()) === 0, '未满组时不应置灰');

    await page.locator('.deck__grid .card[data-card-id="zhangjiao"]').focus();
    await page.waitForTimeout(150);
    assert((await page.locator('.deck__preview-name').innerText()).trim() === '张角', '聚焦应预览张角');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    assert((await countNum()).trim() === '12', '键盘 Enter 应加入武将（12）', await countNum());
    assert((await saveDisabled()) === false, '补满后保存应恢复可用');
    assert((await page.locator('.deck__preview-in').count()) === 1, '已入阵武将预览应显示“已入阵”');

    await page.locator('.deck__grid .card[data-card-id="lvbu"]').click();
    await page.waitForTimeout(200);
    const warnToast = page.locator('.deck__toast.is-warn');
    assert((await warnToast.count()) === 1, '满员再点应出现警告提示');
    const warnToastText = (await warnToast.innerText()).trim();
    assert(warnToastText.includes('牌组已满（12 张）'), '满员提示文案不正确', warnToastText);
    assert((await countNum()).trim() === '12', '满员后点击不应改变数量', await countNum());
    await page.mouse.move(900, 40);

    // 清空 / 载入预组
    await page.locator('.deck__clear').click();
    await page.waitForTimeout(200);
    assert((await countNum()).trim() === '00', '清空后数量应为 00', await countNum());
    assert((await page.locator('.deck__slot--empty').count()) === 12, '清空后应有 12 个空卡位');
    assert((await validText()).includes('还需 12 名武将'), '清空后校验文案错误', await validText());
    assert((await saveDisabled()) === true, '清空后保存应禁用');

    await page.locator('.deck-chip', { hasText: '曹魏铁壁' }).click();
    await page.waitForTimeout(250);
    assert((await countNum()).trim() === '12', '载入预组后应为 12 张', await countNum());
    assert((await page.locator('#deck-name-input').inputValue()) === '曹魏铁壁·改', '载入模板后名称应为 X·改');
    assert((await page.locator('.deck-chip.is-on').innerText()).trim() === '曹魏铁壁', '当前模板 chip 应高亮');

    await page.locator('.deck-chip', { hasText: '蜀汉北伐' }).click();
    await page.waitForTimeout(250);
    assert((await page.locator('#deck-name-input').inputValue()) === '蜀汉北伐·改', '切换模板后名称应更新');
    await page.locator('.deck__grid .card[data-card-id="caocao"]').hover();
    await page.waitForTimeout(150);

    // 筛选与搜索（此时 12 张：蜀汉北伐·改）
    const factionGroup = page.locator('.deck__filter-group').nth(0);
    const costGroup = page.locator('.deck__filter-group--cost');

    await factionGroup.getByRole('button', { name: '魏', exact: true }).click();
    await page.waitForTimeout(200);
    const weiCount = await visibleInGrid();
    const weiAll = await page.locator('.deck__grid .card--wei').count();
    assert(weiCount > 0 && weiCount < 45 && weiCount === weiAll, '势力筛选“魏”结果不正确', { weiCount, weiAll });
    assert(((await page.locator('.deck__roster-count').innerText()) || '').includes('当前'), '筛选后应显示当前数量');
    await factionGroup.getByRole('button', { name: '全部', exact: true }).click();
    await page.waitForTimeout(150);
    assert((await visibleInGrid()) === 45, '势力筛选重置后应显示 45 名');

    await costGroup.locator('button').nth(7).click(); // 全部,0,1,2,3,4,5,6 → 索引 7 = 费用 6
    await page.waitForTimeout(200);
    const sixCount = await visibleInGrid();
    const sixCheck = await page.evaluate(() =>
      [...document.querySelectorAll('.deck__grid .card')].every((el) => (el.querySelector('.card__cost span')?.textContent ?? '').trim() === '6'),
    );
    assert(sixCount === 5 && sixCheck, '费用 6 筛选应得到 5 名 6 费武将', { sixCount, sixCheck });
    await costGroup.locator('button').nth(0).click();
    await page.waitForTimeout(150);

    // 搜索
    const searchInput = page.locator('.deck__search-input');
    await searchInput.fill('吕布');
    await page.waitForTimeout(250);
    assert((await visibleInGrid()) === 1, '搜索“吕布”应只剩 1 名', await visibleInGrid());
    assert((await page.locator('.deck__grid .card').getAttribute('data-card-id')) === 'lvbu', '搜索结果应为吕布');
    await page.locator('.deck__search-clear').click();
    await page.waitForTimeout(200);
    assert((await visibleInGrid()) === 45, '清空搜索后应恢复 45 名');

    await searchInput.fill('不存在的武将');
    await page.waitForTimeout(250);
    assert((await page.locator('.deck__empty').count()) === 1, '无结果时应显示空态');
    await page.locator('.deck__empty-btn').click();
    await page.waitForTimeout(250);
    assert((await visibleInGrid()) === 45, '重置筛选后应恢复 45 名');
    assert((await searchInput.inputValue()) === '', '重置筛选应清空搜索框');

    // 保存
    await page.locator('.deck__save').click();
    await page.waitForTimeout(300);
    const saveToast = page.locator('.deck__toast', { hasText: '已保存并设为当前牌组' });
    assert((await saveToast.count()) === 1, '保存后应出现确认提示');
    const saveToastText = (await saveToast.innerText()).trim();
    assert(saveToastText.includes('已保存并设为当前牌组'), '保存提示文案不正确', saveToastText);
    logs = await getLog(page);
    const saveEntry = logs.filter((e) => e.action === 'onSave').at(-1);
    assert(Boolean(saveEntry), '保存未触发 onSave');
    if (saveEntry) {
      const p = saveEntry.payload;
      assert(p.id === undefined, '由预组保存应不带 id（新建自拟牌组）', p);
      assert(p.name === '蜀汉北伐·改', '保存名称应为蜀汉北伐·改', p.name);
      assert(Array.isArray(p.cards) && p.cards.length === 12, '保存应包含 12 张牌', p.cards?.length);
    }
    assert((await page.locator('.deck__count.is-full').count()) === 1, '满组时计数应为金色强调');

    // 自拟牌组覆盖保存（带 id）
    await openScreen(page, 'deck', { active: 'custom_jingxiang' }, 600);
    assert((await page.locator('.deck__edit-kind').innerText()).includes('保存即覆盖'), '打开自拟牌组时应提示保存即覆盖');
    assert((await countNum()).trim() === '12', '自拟牌组初始应为 12 张');
    assert((await page.locator('.deck__grid .card[data-card-id="caocao"]').count()) === 1, '自拟牌组应包含曹操');
    await page.locator('#deck-name-input').fill('荆襄新阵');
    await page.locator('.deck__grid .card[data-card-id="diaochan"]').click();
    await page.locator('.deck__grid .card[data-card-id="lvbu"]').click();
    await page.waitForTimeout(200);
    assert((await countNum()).trim() === '12', '自拟牌组换将后仍应为 12 张', await countNum());
    await page.locator('.deck__save').click();
    await page.waitForTimeout(300);
    logs = await getLog(page);
    const updateEntry = logs.filter((e) => e.action === 'onSave').at(-1);
    if (updateEntry) {
      const p = updateEntry.payload;
      assert(p.id === 'custom_jingxiang', '覆盖自拟牌组应携带原 id', p.id);
      assert(p.name === '荆襄新阵', '覆盖保存名称应为荆襄新阵', p.name);
      assert(!p.cards.includes('diaochan') && p.cards.includes('lvbu'), '覆盖保存卡牌未更新', p.cards);
    }

    // 名称留空回退
    await page.locator('#deck-name-input').fill('   ');
    await page.locator('.deck__save').click();
    await page.waitForTimeout(250);
    logs = await getLog(page);
    const blankEntry = logs.filter((e) => e.action === 'onSave').at(-1);
    assert(blankEntry && blankEntry.payload.name === '未命名牌组', '空名称保存应回退为“未命名牌组”', blankEntry?.payload?.name);
    assert((await page.locator('#deck-name-input').inputValue()) === '未命名牌组', '空名称保存后输入框应回填“未命名牌组”');

    // 返回点将台
    await page.locator('.deck__back-btn').click();
    await page.waitForTimeout(300);
    assert((await page.locator('.prep').count()) === 1, '编组界面“返回点将台”应回到点将台');

    /* ───────── 5. 大厅交互 ───────── */
    console.log('\n=== 大厅交互 ===');
    await openScreen(page, 'home', {}, 1700);
    assert((await page.locator('.home__title').innerText()).replace(/\s/g, '') === '三国：裂土', '大厅标题文本不正确');
    assert((await page.locator('.home__brand-name').innerText()).trim() === '建安风云', '大厅品牌字不正确');
    assert((await page.locator('.home__stat-value--record').innerText()).trim() === '七胜三负一和', '战绩格式不正确', await page.locator('.home__stat-value--record').innerText());

    await page.locator('.home__sound').click();
    await page.waitForTimeout(150);
    assert((await page.locator('.home__sound-glyph').innerText()).trim() === '静', '音效按钮静音后应显示“静”');
    logs = await getLog(page);
    assert(logs.some((e) => e.action === 'onToggleSound' && e.payload === false), '音效切换未触发 onToggleSound');

    await page.locator('.home__link', { hasText: '兵法要诀' }).click();
    await page.waitForTimeout(150);
    logs = await getLog(page);
    assert(logs.some((e) => e.action === 'onOpenRules'), '兵法要诀未触发 onOpenRules');
    await page.locator('.home__link', { hasText: '军师设置' }).click();
    await page.waitForTimeout(150);
    logs = await getLog(page);
    assert(logs.some((e) => e.action === 'onOpenSettings'), '军师设置未触发 onOpenSettings');

    await page.locator('.home__secondary').click();
    await page.waitForTimeout(400);
    assert((await page.locator('.deck').count()) === 1, '大厅“编组武将”应进入编组界面');
    await page.locator('.deck__back').click();
    await page.waitForTimeout(300);
    assert((await page.locator('.prep').count()) === 1, '编组返回应进入点将台');
    await page.locator('.prep__back').click();
    await page.waitForTimeout(350);
    assert((await page.locator('.home').count()) === 1, '点将台返回大厅失败');

    await page.locator('.home__cta').click();
    await page.waitForTimeout(400);
    assert((await page.locator('.prep').count()) === 1, '大厅主按钮应进入点将台');
    logs = await getLog(page);
    assert(logs.some((e) => e.action === 'onPlay'), '主按钮未触发 onPlay');

    // 空档案文案
    await openScreen(page, 'home', { profile: 'empty' }, 1600);
    assert((await page.locator('.home__stat-value--record').innerText()).trim() === '初出茅庐', '空战绩应显示初出茅庐', await page.locator('.home__stat-value--record').innerText());
    assert((await page.locator('.home__stat-value--streak').innerText()).trim() === '待开胜局', '无连胜时应显示待开胜局');

    /* ───────── 6. 汇总 ───────── */
    console.log('\n=== 汇总 ===');
    console.log(`preview 回调日志条数：${(await getLog(page)).length}（另收集 console 日志 ${previewLogs.length} 条）`);
    if (pageErrors.length) {
      console.log('页面错误：');
      for (const e of pageErrors) console.log('  -', e);
    } else {
      console.log('页面无 console.error / pageerror');
    }
    if (failures.length) {
      console.log(`\n自检失败 ${failures.length} 项：`);
      for (const f of failures) console.log('  -', f);
      throw new Error(`screens-preview 自检失败（${failures.length} 项）`);
    }
    if (pageErrors.length) {
      throw new Error(`页面报错：\n${pageErrors.join('\n')}`);
    }
    console.log('\n全部自检通过 ✓');
  } finally {
    await browser.close();
    if (server) {
      server.kill('SIGTERM');
      await sleep(300);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
