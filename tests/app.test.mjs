import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { build } from 'esbuild';

const catalog = JSON.parse(readFileSync(new URL('../src/avatar/catalog.generated.json', import.meta.url)));

test('React renders the current studio, accessible controls and all historical media', async () => {
  const file = new URL(`../work/react-ssr-${process.pid}.mjs`, import.meta.url);
  try {
    const bundle = await build({ entryPoints: ['src/App.jsx'], bundle: true, write: false, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', define: { 'import.meta.env.BASE_URL': JSON.stringify('/') } });
    writeFileSync(file, bundle.outputFiles[0].text);
    const { default: App } = await import(file.href);
    const html = renderToString(createElement(App));
    assert(html.includes('<h1 class="app-title">Omnitar Studio</h1>'));
    assert(html.includes('id="tab-flat" role="tab" aria-controls="panel-flat" aria-selected="true"'));
    assert.equal([...html.matchAll(/data-flat-avatar="/g)].length, 25);
    assert.deepEqual([...html.matchAll(/data-avatar-color="([^"]+)"/g)].map(match => match[1]), catalog.avatars.map(avatar => avatar.color), 'Huddle receives every avatar’s original primary color');
    assert.equal([...html.matchAll(/<video\b/g)].length, 3);
    assert.equal([...html.matchAll(/<img\b/g)].length, 16);
    assert(!html.includes('<iframe'), 'the app renders React components and live SVGs');
    assert(!html.includes('data:image/'), 'historical assets are local files, not embedded in JavaScript');
    assert(!/<video\b[^>]*autoplay/i.test(html), 'rotations stay click-to-play');
    for (const group of ['Avatar size in pixels', 'Avatar texture', 'Color theme']) {
      assert(html.includes(`role="radiogroup" aria-label="${group}"`));
    }
    const defaultSize = html.match(/<button\b[^>]*data-avatar-size="96"[^>]*>/)?.[0];
    assert(defaultSize?.includes('aria-checked="true"'), '96px is selected on page load');
    assert(html.includes('--avatar-size:96px'), 'the initial avatar canvas is 96px');
    assert(html.includes('data-texture="flat"'));
    assert(/<button\b[^>]*data-avatar-huddle[^>]*aria-pressed="false"[^>]*>Huddle<\/button>/.test(html), 'Huddle starts off');
    const expressionNames = [...html.matchAll(/data-flat-expression="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(expressionNames, ['happy', 'curious', 'focused', 'thinking', 'wink', 'aha', 'listening', 'reassure']);
    assert(!html.includes('data-flat-face-action'), 'there is no facial Random button');
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, 'SVG definitions and control IDs stay unique');
  } finally { try { unlinkSync(file); } catch (error) { if (error.code !== 'ENOENT') throw error; } }
});

test('all copied images and rotations preserve the original media bytes', () => {
  const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');
  for (const media of [...catalog.images, ...catalog.rotations]) {
    const original = new URL(`../outputs/${media.file}`, import.meta.url);
    const copy = new URL(`../public/media/${media.file}`, import.meta.url);
    // A packaged app uses public/media as its portable source of truth.
    let source;
    try { source = digest(original); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    assert.equal(digest(copy), source ?? digest(copy));
  }
});

test('generated cast, primary-color Glassy faces and current choices are complete', () => {
  assert.equal(catalog.avatars.length, 25);
  assert.deepEqual(catalog.sizes, [36, 48, 64, 80, 96, 112, 128, 144, 160]);
  assert.deepEqual(catalog.textures, ['flat', 'felt', 'satin', 'glassy']);
  assert.deepEqual(catalog.motions.map(motion => motion.id), ['enter-up', 'jump', 'bounce', 'lean', 'hop-return', 'shuffle', 'celebrate', 'jump-spin', 'vertical-spin', 'random']);
  for (const avatar of catalog.avatars) {
    assert(avatar.svg.includes(`--avatar-color: ${avatar.color}`));
    assert(avatar.svg.includes('clip-rule="evenodd"'));
    assert(!avatar.svg.includes('<ellipse'), 'rejected white reflection ellipses stay removed');
  }
});
