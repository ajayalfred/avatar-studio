#!/usr/bin/env node
// Captures frozen frames of a motion scene from the running studio dev server's review page
// (/?view=scene-review) so an agent can inspect animation frames as PNGs.
//
//   node packages/scenes/scripts/capture-scene-frames.mjs <SceneName> [--frames 12] [--at 0.5]
//        [--out /tmp/omnigent-review] [--scale 1] [--base http://127.0.0.1:5173]
//
// Opt-in and review-only: run it only when the user asks for a scene review (see AGENTS.md).
// playwright-core lives outside the repo (installed on first run) and drives the system Chrome.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const USAGE =
  'Usage: node packages/scenes/scripts/capture-scene-frames.mjs <SceneName> [--frames 12] [--at 0.5] [--out /tmp/omnigent-review] [--scale 1] [--base http://127.0.0.1:5173]';
const TOOL_DIR = path.join(homedir(), 'Library/Caches/omnigent-scene-review');
const PLAYWRIGHT_ENTRY = path.join(TOOL_DIR, 'node_modules/playwright-core/index.mjs');
const VIEWPORT = { width: 1600, height: 1400 };
const BLANK_INK_PCT = 0.1;
// Channel delta that counts as a changed pixel. The full render includes live avatar idle
// animation, so it needs headroom; the avatar-free line art renders deterministically.
const ALL_DELTA = 24;
const LINES_DELTA = 4;

function fail(message, code = 1) {
  console.error(`\n✖ ${message}`);
  process.exit(code);
}

function parseArgs(argv) {
  const opts = { scene: '', frames: 12, at: 0.5, out: '/tmp/omnigent-review', scale: 1, base: 'http://127.0.0.1:5173' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      console.log(USAGE);
      process.exit(0);
    }
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      const flag = eq === -1 ? arg.slice(2) : arg.slice(2, eq);
      const value = eq === -1 ? argv[++i] : arg.slice(eq + 1);
      if (!(flag in opts) || flag === 'scene' || value === undefined) fail(`Unknown or incomplete option "${arg}".\n${USAGE}`, 64);
      opts[flag] = typeof opts[flag] === 'number' ? Number(value) : value;
      if (typeof opts[flag] === 'number' && !Number.isFinite(opts[flag])) fail(`--${flag} must be a number.`, 64);
    } else if (!opts.scene) {
      opts.scene = arg;
    } else {
      fail(`Unexpected argument "${arg}".\n${USAGE}`, 64);
    }
  }
  if (!opts.scene) fail(`Missing <SceneName>.\n${USAGE}`, 64);
  opts.frames = Math.min(48, Math.max(1, Math.round(opts.frames)));
  opts.at = Math.min(1, Math.max(0, opts.at));
  opts.base = opts.base.replace(/\/$/, '');
  return opts;
}

async function loadPlaywright() {
  if (!existsSync(PLAYWRIGHT_ENTRY)) {
    console.log(`Installing playwright-core into ${TOOL_DIR} (first run only)…`);
    mkdirSync(TOOL_DIR, { recursive: true });
    try {
      execFileSync('npm', ['install', '--prefix', TOOL_DIR, '--no-audit', '--no-fund', '--loglevel=error', 'playwright-core'], {
        cwd: TOOL_DIR,
        stdio: 'inherit',
      });
    } catch (error) {
      fail(`Could not install playwright-core into ${TOOL_DIR}: ${error.message}`);
    }
  }
  return import(pathToFileURL(PLAYWRIGHT_ENTRY).href);
}

function printDiagnostics(consoleErrors, pageErrors) {
  if (pageErrors.length) {
    console.error(`\nPage errors (${pageErrors.length}):`);
    for (const error of pageErrors) console.error(`  • ${error}`);
  }
  if (consoleErrors.length) {
    console.error(`\nConsole errors (${consoleErrors.length}):`);
    for (const error of consoleErrors) console.error(`  • ${error}`);
  }
}

/**
 * The review page scrolls inside a viewport-high container, which clips element screenshots
 * of anything outside its visible area. Grow the viewport to the whole page instead.
 */
async function fitViewportToPage(page) {
  const size = await page.evaluate(() => {
    const root = document.querySelector('[data-review-root]');
    root.scrollTo(0, 0);
    return { width: root.scrollWidth, height: root.scrollHeight };
  });
  await page.setViewportSize({
    width: Math.max(VIEWPORT.width, Math.ceil(size.width)),
    height: Math.max(VIEWPORT.height, Math.ceil(size.height)),
  });
}

/** Names of review sections that are not fully visible in the viewport (and would be clipped). */
async function clippedSections(page) {
  return page.evaluate(() => {
    const root = document.querySelector('[data-review-root]').getBoundingClientRect();
    const bottom = Math.min(root.bottom, window.innerHeight) + 0.5;
    const right = Math.min(root.right, window.innerWidth) + 0.5;
    return [...document.querySelectorAll('[data-review]')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.top < root.top - 0.5 || r.left < root.left - 0.5 || r.bottom > bottom || r.right > right;
      })
      .map((el) => el.getAttribute('data-review'));
  });
}

/**
 * Per-tile ink coverage and % of pixels changed vs the previous frame, measured on two sheet
 * screenshots: the full one, and one with avatars hidden (line art only, so idle avatar
 * animation doesn't register as change).
 */
async function measureTiles(page, fullPng, linesPng, scale) {
  return page.evaluate(
    async ({ images, scale, allDelta, linesDelta }) => {
      const decode = async (b64) => {
        const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
        const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d', { willReadFrequently: true });
        ctx.drawImage(bitmap, 0, 0);
        return ctx;
      };
      const [full, lines] = await Promise.all(images.map(decode));
      const delta = (a, b, i) => Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      const sheet = document.querySelector('[data-review="sheet"]');
      const origin = sheet.getBoundingClientRect();
      let prev = null;
      return [...sheet.querySelectorAll('[data-review-tile]')].map((tile) => {
        const r = tile.getBoundingClientRect();
        const box = [r.left - origin.left + 2, r.top - origin.top + 2, r.width - 4, r.height - 4].map((v) => Math.round(v * scale));
        const cur = { full: full.getImageData(...box).data, lines: lines.getImageData(...box).data };
        let ink = 0;
        let allChanged = 0;
        let linesChanged = 0;
        for (let i = 0; i < cur.full.length; i += 4) {
          if (255 - Math.min(cur.full[i], cur.full[i + 1], cur.full[i + 2]) > 24) ink++;
          if (prev && delta(cur.full, prev.full, i) > allDelta) allChanged++;
          if (prev && delta(cur.lines, prev.lines, i) > linesDelta) linesChanged++;
        }
        const pct = (n) => (n / (cur.full.length / 4)) * 100;
        const result = {
          progress: Number(tile.getAttribute('data-progress')),
          inkPct: pct(ink),
          linesPct: prev ? pct(linesChanged) : null,
          allPct: prev ? pct(allChanged) : null,
        };
        prev = cur;
        return result;
      });
    },
    { images: [fullPng.toString('base64'), linesPng.toString('base64')], scale, allDelta: ALL_DELTA, linesDelta: LINES_DELTA },
  );
}

function printTileReport(tiles) {
  const cell = (v, width) => (v === null ? '—' : v.toFixed(2)).padStart(width);
  console.log('\nΔ = % of tile pixels changed vs the previous frame; "lines" hides avatars, "all" includes them.');
  console.log('frame  progress   ink%  lines Δ%  all Δ%');
  for (const [i, t] of tiles.entries()) {
    const flags = [t.inkPct < BLANK_INK_PCT && 'BLANK', t.linesPct === 0 && 'LINE ART UNCHANGED'].filter(Boolean).join(' ');
    console.log(
      `${String(i).padStart(5)}  ${t.progress.toFixed(3).padStart(8)}  ${cell(t.inkPct, 5)}  ${cell(t.linesPct, 8)}  ${cell(t.allPct, 6)}  ${flags}`,
    );
  }
  const blank = tiles.filter((t) => t.inkPct < BLANK_INK_PCT).length;
  const changed = tiles.filter((t) => t.linesPct > 0).length;
  console.log(`\n${tiles.length} frames · ${blank} blank · line art changes in ${changed}/${tiles.length - 1} transitions`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const query = new URLSearchParams({ view: 'scene-review', scene: opts.scene, frames: String(opts.frames), at: String(opts.at) });
  const url = `${opts.base}/?${query}`;

  try {
    await fetch(opts.base, { signal: AbortSignal.timeout(5000) });
  } catch {
    fail(`Dev server is not reachable at ${opts.base}. Start it with \`npm run dev\` (or pass --base).`);
  }

  const { chromium } = await loadPlaywright();
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
  } catch (error) {
    fail(
      `Could not launch the system Google Chrome (Playwright channel "chrome").\n` +
        `Install Google Chrome in /Applications, then retry.\n${String(error.message).split('\n')[0]}`,
    );
  }

  const consoleErrors = [];
  const pageErrors = [];
  let exitCode = 0;
  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: opts.scale,
      colorScheme: 'light',
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (error) => pageErrors.push(error.stack || error.message));

    console.log(`Opening ${url}`);
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
      await page.waitForFunction(
        () => {
          const status = document.querySelector('[data-review-root]')?.getAttribute('data-review-status');
          return status && status !== 'loading';
        },
        null,
        { timeout: 30_000 },
      );
    } catch (error) {
      printDiagnostics(consoleErrors, pageErrors);
      fail(`Review page did not finish loading: ${String(error.message).split('\n')[0]}`);
    }
    await fitViewportToPage(page);
    await page.waitForTimeout(2000);

    const root = page.locator('[data-review-root]');
    const status = await root.getAttribute('data-review-status');
    if (status === 'not-found') {
      const available = (await page.locator('[data-review-available]').getAttribute('data-review-available')) || '';
      fail(`Scene "${opts.scene}" not found. Available scenes: ${available ? available.split(',').join(', ') : '(none)'}`, 2);
    }
    if (status === 'error') {
      const message = await page.locator('[data-review-error]').innerText();
      printDiagnostics(consoleErrors, pageErrors);
      fail(`Scene "${opts.scene}" failed to render:\n${message}`);
    }

    await fitViewportToPage(page);
    const clipped = await clippedSections(page);
    if (clipped.length) fail(`Review sections would be clipped in the screenshot: ${clipped.join(', ')}.`);

    mkdirSync(opts.out, { recursive: true });
    const sheetPath = path.join(opts.out, `${opts.scene}-sheet.png`);
    const atPath = path.join(opts.out, `${opts.scene}-at-${opts.at}.png`);
    const sheet = page.locator('[data-review="sheet"]');
    const sheetPng = await sheet.screenshot({ path: sheetPath });
    await page.locator('[data-review="large"]').screenshot({ path: atPath });
    await page.addStyleTag({ content: '[data-review="sheet"] foreignObject { visibility: hidden !important; }' });
    const linesPng = await sheet.screenshot();

    printTileReport(await measureTiles(page, sheetPng, linesPng, opts.scale));
    printDiagnostics(consoleErrors, pageErrors);
    if (pageErrors.length) {
      console.error('\n✖ The page threw errors while rendering (see above). Screenshots were still written.');
      exitCode = 1;
    }
    console.log(`\nsheet: ${sheetPath}\nat ${opts.at}: ${atPath}`);
  } finally {
    await browser.close();
  }
  process.exit(exitCode);
}

main().catch((error) => fail(error.stack || String(error)));
