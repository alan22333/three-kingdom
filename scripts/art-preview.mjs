#!/usr/bin/env node
/**
 * 美术预览截图脚本
 * 用法：node scripts/art-preview.mjs
 * 可选环境变量：
 *   ART_URL        已有预览服务地址（默认 http://127.0.0.1:5199/art-preview.html）
 *   ART_PORT       自启 Vite 的端口（默认 5199）
 *   ART_OUT_DIR    截图输出目录（默认 screenshots）
 *   ART_ZOOM_DIR   若设置，则额外输出局部放大审图截图到该目录
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.ART_PORT || 5199);
const BASE = process.env.ART_URL || `http://127.0.0.1:${PORT}/art-preview.html`;
const OUT_DIR = path.resolve(ROOT, process.env.ART_OUT_DIR || 'screenshots');
const ZOOM_DIR = process.env.ART_ZOOM_DIR ? path.resolve(ROOT, process.env.ART_ZOOM_DIR) : null;
const CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
];
const CHROME = process.env.CHROME_PATH || CHROME_PATHS.find((p) => existsSync(p));

function withView(base, view) {
  const u = new URL(base);
  u.searchParams.set('view', view);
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
    console.log(`[art-preview] 使用已有服务：${BASE}`);
    return null;
  }
  console.log(`[art-preview] 启动 Vite：127.0.0.1:${PORT}`);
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
      console.log('[art-preview] Vite 已就绪');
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

const PAGE_ERRORS = [];

async function mediaReady(page) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
  });
  await page.waitForTimeout(250);
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  if (ZOOM_DIR) mkdirSync(ZOOM_DIR, { recursive: true });

  const server = await ensureServer();
  const browser = await chromium.launch({
    headless: true,
    executablePath: CHROME,
    args: ['--no-sandbox', '--force-color-profile=srgb', '--hide-scrollbars'],
  });

  try {
    const context = await browser.newContext({ deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') PAGE_ERRORS.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => PAGE_ERRORS.push(`pageerror: ${err.message}`));

    /* ───────── 1. 卡面 ───────── */
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(withView(BASE, 'cards'), { waitUntil: 'networkidle' });
    await page.waitForSelector('svg[data-art="card"]');
    await page.waitForFunction(() => document.querySelectorAll('.card-lg svg[data-art="card"]').length === 50);
    await mediaReady(page);
    const cardStats = await page.evaluate(() => {
      const all = [...document.querySelectorAll('[id]')].map((el) => el.id);
      const seen = new Map();
      for (const id of all) seen.set(id, (seen.get(id) || 0) + 1);
      const dupIds = [...seen.entries()].filter(([, n]) => n > 1).map(([id]) => id);
      const large = document.querySelectorAll('.card-lg svg[data-art="card"]').length;
      const small = document.querySelectorAll('.card-sm svg[data-art="card"]').length;
      const cards = [...document.querySelectorAll('.card-lg svg')];
      const missingFill = cards.filter((svg) => !svg.querySelector('defs linearGradient, defs radialGradient')).length;
      // 抽查不同卡片的渐变 id 确实独立
      const gradOwners = new Set(cards.map((svg) => svg.querySelector('linearGradient')?.id ?? ''));
      return { dupIds: dupIds.slice(0, 12), dupCount: dupIds.length, large, small, missingFill, gradOwners: gradOwners.size, totalIds: all.length };
    });
    console.log('[cards]', JSON.stringify(cardStats));
    if (cardStats.large !== 50) throw new Error(`大图卡面数量异常：${cardStats.large}`);
    if (cardStats.dupIds.length) throw new Error(`存在重复 SVG id：${cardStats.dupIds.join(', ')}`);
    await page.screenshot({ path: path.join(OUT_DIR, 'art-cards.png'), fullPage: true });
    console.log('[art-preview] 已保存 screenshots/art-cards.png');

    if (ZOOM_DIR) {
      // 审图用：逐排局部截图
      const rows = await page.evaluate(() => {
        const items = [...document.querySelectorAll('.faction-block')];
        return items.map((el) => {
          const r = el.getBoundingClientRect();
          return { key: el.getAttribute('data-faction'), y: Math.round(r.top + window.scrollY), h: Math.round(r.height) };
        });
      });
      for (const row of rows) {
        await page.screenshot({
          path: path.join(ZOOM_DIR, `zoom-faction-${row.key}.png`),
          fullPage: true,
          clip: { x: 60, y: row.y, width: 1320, height: Math.min(row.h, 1100) },
        });
      }
      const thumbs = await page.evaluate(() => {
        const r = document.querySelector('.thumbs-block').getBoundingClientRect();
        return { y: Math.round(r.top + window.scrollY), h: Math.round(r.height) };
      });
      await page.screenshot({
        path: path.join(ZOOM_DIR, 'zoom-thumbs.png'),
        fullPage: true,
        clip: { x: 60, y: thumbs.y, width: 1320, height: Math.min(thumbs.h, 1100) },
      });
    }

    /* ───────── 2. 地点 ───────── */
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(withView(BASE, 'locations'), { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.querySelectorAll('svg[data-art="location"]').length === 12);
    await mediaReady(page);
    const locStats = await page.evaluate(() => {
      const all = [...document.querySelectorAll('[id]')].map((el) => el.id);
      const seen = new Set();
      const dup = new Set();
      for (const id of all) { if (seen.has(id)) dup.add(id); seen.add(id); }
      return { count: document.querySelectorAll('svg[data-art="location"]').length, dupCount: dup.size };
    });
    console.log('[locations]', JSON.stringify(locStats));
    if (locStats.dupCount) throw new Error('地点插画存在重复 SVG id');
    await page.screenshot({ path: path.join(OUT_DIR, 'art-locations.png'), fullPage: true });
    console.log('[art-preview] 已保存 screenshots/art-locations.png');

    if (ZOOM_DIR) {
      const locBox = await page.evaluate(() => {
        const el = document.querySelector('.loc-grid');
        const r = el.getBoundingClientRect();
        return { y: Math.round(r.top + window.scrollY), h: Math.round(r.height) };
      });
      await page.screenshot({
        path: path.join(ZOOM_DIR, 'zoom-locations.png'),
        fullPage: true,
        clip: { x: 50, y: locBox.y, width: 1340, height: Math.min(locBox.h, 1300) },
      });
    }

    /* ───────── 3. 主视觉 ───────── */
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(withView(BASE, 'hero'), { waitUntil: 'networkidle' });
    await page.waitForSelector('svg[data-art="hero"]');
    await mediaReady(page);
    const heroBox = await page.evaluate(() => {
      const r = document.querySelector('.hero-stage').getBoundingClientRect();
      return { w: r.width, h: r.height };
    });
    console.log('[hero]', JSON.stringify(heroBox));
    if (heroBox.w !== 1440 || heroBox.h !== 900) throw new Error(`主视觉尺寸异常：${heroBox.w}x${heroBox.h}`);
    await page.screenshot({ path: path.join(OUT_DIR, 'art-hero.png') });
    console.log('[art-preview] 已保存 screenshots/art-hero.png');

    if (PAGE_ERRORS.length) {
      throw new Error(`页面报错：\n${PAGE_ERRORS.join('\n')}`);
    }
    console.log('[art-preview] 全部完成，无控制台报错、无重复 id。');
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
