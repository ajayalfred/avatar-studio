import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { act, createElement, StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';

const catalog = JSON.parse(readFileSync(new URL('../src/avatar/catalog.generated.json', import.meta.url)));

test('page menu supports hover, keyboard, routing and remembering the last page', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost:5173/#/pixel-omni' });
  const previous = Object.fromEntries(['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const file = new URL(`../work/pixel-route-test-${process.pid}.mjs`, import.meta.url);
  let root;
  try {
    const bundle = await build({
      entryPoints: ['src/App.jsx'], bundle: true, write: false, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic',
      define: { 'import.meta.env.BASE_URL': JSON.stringify('/') },
      plugins: [{ name: 'unrelated-studios', setup(builder) {
        builder.onLoad({ filter: /\/(FlatStudio|FeltStudio|RotationGallery|GlowingOrbStudio|ScenesStudio|PixelOmniStudio)\.jsx$/ }, ({ path }) => ({ contents: `export function ${path.match(/([^/]+)\.jsx$/)[1]}() { return null; }`, loader: 'jsx' }));
      } }],
    });
    writeFileSync(file, bundle.outputFiles[0].text);
    const { default: App } = await import(file.href);
    const { createRoot } = await import('react-dom/client');
    const mount = async () => {
      root = createRoot(document.getElementById('root'));
      await act(async () => root.render(createElement(StrictMode, null, createElement(App))));
    };
    const assertPixel = () => {
      assert.equal(window.location.hash, '#/pixel-omni');
      assert.equal(document.querySelector('[role="menuitemradio"][aria-checked="true"]').id, 'tab-pixel-omni');
      assert.equal(document.getElementById('panel-pixel-omni').hidden, false);
      assert.equal(document.getElementById('panel-new-scenes').hidden, true);
      assert.equal(document.getElementById('studio-page-trigger').textContent, 'Pixel Omni');
    };
    const select = async id => {
      await act(async () => document.getElementById('studio-page-trigger').click());
      await act(async () => document.getElementById(`tab-${id}`).click());
    };
    await mount();
    assertPixel();
    const trigger = document.getElementById('studio-page-trigger');
    const menu = document.getElementById('studio-page-menu');
    assert(menu.hidden);
    await act(async () => trigger.dispatchEvent(new window.MouseEvent('pointerover', { bubbles: true })));
    assert(!menu.hidden, 'hover opens the menu');
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    await act(async () => trigger.dispatchEvent(new window.MouseEvent('pointerout', { bubbles: true, relatedTarget: document.body })));
    assert(menu.hidden, 'leaving closes it');
    await act(async () => trigger.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })));
    assert.equal(document.activeElement.id, 'tab-images');
    await act(async () => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'End', bubbles: true })));
    assert.equal(document.activeElement.id, 'tab-new-scenes-animated');
    await act(async () => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    assert(menu.hidden);
    assert.equal(document.activeElement, trigger);
    await act(async () => trigger.click());
    await act(async () => document.body.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true })));
    assert(menu.hidden, 'outside clicks close it');
    await select('flat');
    assert.equal(window.localStorage.getItem('omnitar-studio:last-page'), 'flat');
    await select('felt');
    assert.equal(window.location.hash, '#/felt');
    assert.equal(window.localStorage.getItem('omnitar-studio:last-page'), 'felt');
    assert.equal(document.getElementById('panel-felt').hidden, false);
    await select('pixel-omni');
    await act(async () => new Promise(resolve => setTimeout(resolve, 0)));
    assertPixel();
    await select('new-scenes');
    await act(async () => { window.history.replaceState(null, '', '#/pixel-omni'); window.dispatchEvent(new window.HashChangeEvent('hashchange')); });
    assertPixel();
    await act(async () => root.unmount()); root = null;
    window.history.replaceState(null, '', '/');
    await mount();
    assertPixel();
    assert.equal(window.localStorage.getItem('omnitar-studio:last-page'), 'pixel-omni', 'opening the base URL restores the last page');
    await act(async () => root.unmount()); root = null;
    window.localStorage.setItem('omnitar-studio:last-page', 'flat');
    window.history.replaceState(null, '', '#/pixel-omni');
    await mount();
    assertPixel();
    await act(async () => root.unmount()); root = null;
    window.history.replaceState(null, '', '/');
    window.localStorage.setItem('omnitar-studio:last-page', 'deleted-page');
    await mount();
    assert.equal(window.location.hash, '#/pixel-omni', 'invalid saved pages fall back to Pixel Omni');
    await act(async () => root.unmount()); root = null;
    window.history.replaceState(null, '', '/');
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('Storage disabled'); } });
    await mount();
    assert.equal(window.location.hash, '#/pixel-omni', 'blocked storage defaults to Pixel Omni');
  } finally {
    if (root) await act(async () => root.unmount());
    dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
    try { unlinkSync(file); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
});

test('React renders the current studio, accessible controls and all historical media', async () => {
  const file = new URL(`../work/react-ssr-${process.pid}.mjs`, import.meta.url);
  try {
    const bundle = await build({ entryPoints: ['src/App.jsx'], bundle: true, write: false, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', outdir: 'work', loader: { '.css': 'empty', '.png': 'file' }, define: { 'import.meta.env.BASE_URL': JSON.stringify('/') } });
    writeFileSync(file, bundle.outputFiles.find(output => output.path.endsWith('.js')).text);
    const { default: App } = await import(file.href);
    const html = renderToString(createElement(App));
    assert(html.includes('<h1 class="app-title">OMNI <span class="app-title-studio">STUDIO</span></h1>'));
    assert(html.includes('id="tab-pixel-omni" role="menuitemradio" aria-checked="true" aria-controls="panel-pixel-omni"'), 'the app opens on Pixel Omni');
    assert(html.includes('id="panel-pixel-omni" role="region" aria-labelledby="tab-pixel-omni">'), 'its panel is shown');
    assert(html.includes('id="tab-flat" role="menuitemradio" aria-checked="false" aria-controls="panel-flat"'));
    assert(html.includes('id="panel-flat" role="region" aria-labelledby="tab-flat" hidden=""'));
    assert(html.includes('id="tab-orbs" role="menuitemradio" aria-checked="false" aria-controls="panel-orbs"'), 'the orb study has its own header tab');
    assert(html.includes('>Glowing orb agent</button>'));
    assert(html.includes('id="panel-orbs" role="region" aria-labelledby="tab-orbs" hidden=""'));
    assert.equal([...html.matchAll(/data-orb-agent="/g)].length, 11, 'the orb study has a hero, four variants and six state previews');
    assert(html.includes('id="tab-scenes" role="menuitemradio" aria-checked="false" aria-controls="panel-scenes"'), 'the scene library has its own header tab');
    assert(html.includes('>Scenes</button>'));
    assert.deepEqual([...html.matchAll(/role="menuitemradio"[^>]*>([^<]+)<\/button>/g)].map(match => match[1]), ['Images', '360° rotation', 'Flat 2D', 'Felt', 'Pixel Omni', 'Glowing orb agent', 'Scenes', 'New Scenes', 'New Scenes Animated'], 'Felt follows Flat 2D, with the rest of the menu order preserved');
    assert(html.includes('id="panel-scenes" role="region" aria-labelledby="tab-scenes" hidden=""'));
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
