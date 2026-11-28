import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';

const catalog = JSON.parse(readFileSync(new URL('../src/avatar/catalog.generated.json', import.meta.url)));

test('React renders the current studio, accessible controls and all historical media', async () => {
  const file = new URL(`../work/react-ssr-${process.pid}.mjs`, import.meta.url);
  try {
    const bundle = await build({ entryPoints: ['src/App.jsx'], bundle: true, write: false, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', loader: { '.css': 'empty' }, define: { 'import.meta.env.BASE_URL': JSON.stringify('/') } });
    writeFileSync(file, bundle.outputFiles[0].text);
    const { default: App } = await import(file.href);
    const html = renderToString(createElement(App));
    assert(html.includes('<h1 class="app-title">Omnitar Studio</h1>'));
    assert(html.includes('id="tab-new-scenes" role="tab" aria-controls="panel-new-scenes" aria-selected="true"'), 'the app opens on New Scenes');
    assert(html.includes('id="panel-new-scenes" role="tabpanel" aria-labelledby="tab-new-scenes">'), 'its panel is shown');
    assert(html.includes('id="tab-flat" role="tab" aria-controls="panel-flat" aria-selected="false"'));
    assert(html.includes('id="panel-flat" role="tabpanel" aria-labelledby="tab-flat" hidden=""'));
    assert(html.includes('id="tab-orbs" role="tab" aria-controls="panel-orbs" aria-selected="false"'), 'the orb study has its own header tab');
    assert(html.includes('>Glowing orb agent</button>'));
    assert(html.includes('id="panel-orbs" role="tabpanel" aria-labelledby="tab-orbs" hidden=""'));
    assert.equal([...html.matchAll(/data-orb-agent="/g)].length, 11, 'the orb study has a hero, four variants and six state previews');
    assert(html.includes('id="tab-scenes" role="tab" aria-controls="panel-scenes" aria-selected="false"'), 'the scene library has its own header tab');
    assert(html.includes('>Scenes</button>'));
    assert.deepEqual([...html.matchAll(/role="tab"[^>]*>([^<]+)<\/button>/g)].map(match => match[1]), ['Images', '360° rotation', 'Flat 2D', 'Glowing orb agent', 'Scenes', 'New Scenes', 'New Scenes Animated'], 'the animated study sits immediately right of New Scenes');
    assert(html.includes('id="panel-scenes" role="tabpanel" aria-labelledby="tab-scenes" hidden=""'));
    assert(!html.includes('data-scenes-gallery'), 'scenes load only when their tab opens');
    assert.equal([...html.matchAll(/data-flat-avatar="/g)].length, 25);
    assert.deepEqual([...html.matchAll(/data-avatar-color="([^"]+)"/g)].map(match => match[1]), catalog.avatars.map(avatar => avatar.color), 'Huddle receives every avatar’s original primary color');
    assert.equal([...html.matchAll(/<video\b/g)].length, 3);
    assert.equal([...html.matchAll(/<img\b/g)].length, 16);
    assert(!html.includes('<iframe'), 'the app renders React components and live SVGs');
    assert(!html.includes('data:image/'), 'historical assets are local files, not embedded in JavaScript');
    assert(!/<video\b[^>]*autoplay/i.test(html), 'rotations stay click-to-play');
    for (const group of ['Avatar size in pixels', 'Avatar texture', 'Color theme', 'Eyes']) {
      assert(html.includes(`role="radiogroup" aria-label="${group}"`));
    }
    const defaultSize = html.match(/<button\b[^>]*data-avatar-size="96"[^>]*>/)?.[0];
    assert(defaultSize?.includes('aria-checked="true"'), '96px is selected on page load');
    assert(html.includes('--avatar-size:96px'), 'the initial avatar canvas is 96px');
    assert(html.includes('data-texture="satin"'));
    const defaultTexture = html.match(/<button\b[^>]*data-avatar-texture="satin"[^>]*>/)?.[0];
    assert(defaultTexture?.includes('aria-checked="true"'), 'Satin is selected on page load');
    assert(/<button\b[^>]*data-avatar-huddle[^>]*aria-pressed="false"[^>]*>Huddle<\/button>/.test(html), 'Huddle starts off');
    assert(html.includes('role="group" aria-label="Task activities for all avatars"'));
    assert(html.includes('role="group" aria-label="Costumes for all avatars"'));
    assert(/<button\b[^>]*data-flat-costume="santa-hat"[^>]*aria-pressed="false"[^>]*>Santa hat<\/button>/.test(html), 'the first costume starts off');
    const defaultEyes = html.match(/<button\b[^>]*data-avatar-eyes="dark"[^>]*>/)?.[0];
    assert(defaultEyes?.includes('aria-checked="true"'), 'Dark eyes are selected on page load');
    const bodyRow = html.indexOf('aria-label="Movement actions for all avatars"');
    const faceRow = html.indexOf('aria-label="Facial actions for all avatars"');
    const taskRow = html.indexOf('aria-label="Task activities for all avatars"');
    const random = html.indexOf('data-flat-action="random"');
    assert(bodyRow < taskRow && taskRow < random && random < faceRow, 'tasks share the body row before Random, with faces separate');
    assert(html.includes('>Planning</button>'));
    assert(!html.includes('Celebration hop'), 'the deleted gesture has no control');
    assert(/<button\b[^>]*data-flat-activity="reading"[^>]*aria-pressed="false"[^>]*>Reading<\/button>/.test(html), 'Reading starts off and has its own accessible task control');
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

test('generated cast, primary-color Ghostly faces and current choices are complete', () => {
  assert.equal(catalog.avatars.length, 25);
  assert.deepEqual(catalog.sizes, [40, 48, 64, 80, 96, 112, 128, 144, 160]);
  assert.deepEqual(catalog.textures, ['flat', 'felt', 'satin', 'ghostly']);
  assert.deepEqual(catalog.costumes, [{ id: 'santa-hat', label: 'Santa hat' }]);
  assert.deepEqual(catalog.eyeStyles, [{ id: 'dark', label: 'Dark' }, { id: 'light', label: 'Light' }]);
  assert.deepEqual(catalog.activities, [{id:'building',label:'Planning'}, {id:'reading',label:'Reading'}, {id:'coding',label:'Writing code'}, {id:'tools',label:'Using tools'}]);
  assert.deepEqual(catalog.motions.map(motion => motion.id), ['enter-up', 'jump', 'bounce', 'lean', 'hop-return', 'shuffle', 'jump-spin', 'vertical-spin', 'random']);
  for (const avatar of catalog.avatars) {
    assert(avatar.svg.includes(`--avatar-color: ${avatar.color}`));
    assert(avatar.svg.includes('clip-rule="evenodd"'));
    const ellipses = [...avatar.svg.matchAll(/<ellipse\b[^>]*>/g)].map(match => match[0]);
    assert.equal(ellipses.length, 1, 'only the soft ground shadow uses an ellipse');
    assert(ellipses[0].includes('data-part="ground-shadow"'), 'rejected white reflection ellipses stay removed');
    assert(/data-part="reading-page"[^>]*display="none"/.test(avatar.svg), 'task props are hidden until requested');
    assert(!avatar.svg.includes('reading-highlight'), 'the reading page keeps only static neutral lines');
    for (const part of ['building-prop', 'coding-prop', 'tools-prop']) assert(new RegExp(`data-part="${part}"[^>]*display="none"`).test(avatar.svg), 'each task artifact starts hidden');
  }
});

test('standalone Eyes segments support keyboard selection without modifying artwork or other controls', () => {
  const dom = new JSDOM(readFileSync('work/flat-avatar/avatar.html', 'utf8'), { runScripts: 'outside-only' });
  try {
    const { document, KeyboardEvent } = dom.window;
    dom.window.eval(readFileSync('work/avatar-progression/page-controls.js', 'utf8'));
    const demo = document.getElementById('flat-avatar-demo');
    const dark = document.querySelector('[data-avatar-eyes="dark"]');
    const light = document.querySelector('[data-avatar-eyes="light"]');
    const costumes = document.querySelector('[aria-label="Costumes for all avatars"]');
    assert.equal(dark.closest('.flat-appearance-actions'), costumes.parentElement, 'Eyes and Costumes share one action row');
    assert.equal(demo.dataset.eyes, 'dark');
    const artwork = demo.querySelector('.flat-avatars').innerHTML;
    const material = demo.dataset.texture;
    dark.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    assert.equal(demo.dataset.eyes, 'light');
    assert.equal(document.activeElement, light);
    assert.equal(light.getAttribute('aria-checked'), 'true');
    assert.equal(dark.tabIndex, -1);
    assert.equal(demo.querySelector('.flat-avatars').innerHTML, artwork);
    assert.equal(demo.dataset.texture, material);
    light.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    assert.equal(demo.dataset.eyes, 'dark');
    assert.equal(dark.getAttribute('aria-checked'), 'true');
    light.click(); assert.equal(demo.dataset.eyes, 'light');
    dark.click(); assert.equal(demo.dataset.eyes, 'dark');
  } finally { dom.window.close(); }
});
