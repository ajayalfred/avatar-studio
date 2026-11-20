import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement as h, createRef, act, StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { Omnitar, OmnitarGroup } from '@omnitar/react';
import { otto } from '@omnitar/react/avatars/otto';
import { orbit } from '@omnitar/react/avatars/orbit';
import { createEnvironment } from '../packages/react/src/runtime/environment.js';

function host() {
  const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true });
  const window = dom.window, document = window.document;
  let now = 0, hidden = false, serial = 0;
  const frames = new Map(), timers = new Map(), mediaListeners = new Set();
  const media = { matches: false, addEventListener: (_, fn) => mediaListeners.add(fn), removeEventListener: (_, fn) => mediaListeners.delete(fn) };
  window.matchMedia = () => media;
  Object.defineProperty(window.performance, 'now', { value: () => now });
  Object.defineProperty(document, 'hidden', { get: () => hidden });
  window.requestAnimationFrame = fn => { const id = ++serial; frames.set(id, fn); return id; };
  window.cancelAnimationFrame = id => frames.delete(id);
  window.setTimeout = (fn, delay) => { const id = ++serial; timers.set(id, { at: now + delay, fn }); return id; };
  window.clearTimeout = id => timers.delete(id);
  const previous = { window: globalThis.window, document: globalThis.document, act: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = window; globalThis.document = document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.getElementById('root');
  const root = createRoot(container);
  async function step(time) {
    await act(() => {
      assert(time >= now);
      for (;;) { const next = [...timers].filter(([, t]) => t.at <= time).sort((a,b) => a[1].at-b[1].at)[0]; if (!next) break; timers.delete(next[0]); now = next[1].at; next[1].fn(); }
      now = time;
      const due = [...frames]; frames.clear(); due.forEach(([, fn]) => fn(now));
    });
  }
  return { window, document, container, root, frames, timers, media, mediaListeners,
    render: node => act(() => root.render(node)), step,
    async hide(value) { hidden = value; await act(() => document.dispatchEvent(new window.Event('visibilitychange'))); },
    async cleanup() { await act(() => root.unmount()); dom.window.close(); globalThis.window = previous.window; globalThis.document = previous.document; globalThis.IS_REACT_ACT_ENVIRONMENT = previous.act; },
  };
}
const part = (node, name) => node.querySelector(`[data-part="${name}"]`);
const face = node => ['eye-left','eye-right','smile'].map(name => part(node,name).getAttribute('d')).join('|');

test('two Ottos have unique references, independent playback, local themes and stable SVG nodes', async () => {
  const env = host(), left = createRef(), right = createRef(), changes = [];
  const tree = (size = 48, material = 'felt') => h('div', null,
    h(Omnitar, { ref: left, avatar: otto, size, material, theme: 'dark', expression: 'neutral', onActivityChange: name => changes.push(name) }),
    h(Omnitar, { ref: right, avatar: otto, size: 96, material: 'ghostly', activity: 'reading' }));
  try {
    await env.render(tree());
    const avatars = env.container.querySelectorAll('.omnitar'), svg = avatars[0].querySelector('svg');
    const ids = [...env.container.querySelectorAll('[id]')].map(node => node.id);
    assert.equal(ids.length, new Set(ids).size);
    for (const node of env.container.querySelectorAll('*')) for (const attr of node.attributes) {
      for (const [, id] of attr.value.matchAll(/url\(#([^\)]+)\)/g)) assert(env.document.getElementById(id));
      if (attr.name === 'href' && attr.value.startsWith('#')) assert(env.document.getElementById(attr.value.slice(1)));
    }
    assert.equal(avatars[0].dataset.theme, 'dark'); assert.equal(avatars[1].dataset.theme, 'light');
    assert.equal(env.document.documentElement.dataset.theme, undefined);
    assert.equal(env.mediaListeners.size, 1); assert.equal(env.frames.size, 1, 'instances share the browser RAF');
    await env.step(400);
    assert.notEqual(face(avatars[0]), face(avatars[1]));
    await act(() => left.current.play('jump')); await env.step(1000);
    assert.notEqual(part(avatars[0], 'character').getAttribute('transform'), part(avatars[1], 'character').getAttribute('transform'));
    assert.equal(part(avatars[1], 'reading-page').getAttribute('display'), 'inline');
    const before = part(avatars[0], 'character').getAttribute('transform');
    await env.render(tree(128, 'satin'));
    assert.equal(avatars[0].querySelector('svg'), svg); assert.equal(part(avatars[0], 'character').getAttribute('transform'), before);
    await act(() => left.current.setActivity('planning')); await env.step(1700);
    assert.equal(part(avatars[0], 'building-prop').getAttribute('display'), 'inline');
    await act(() => left.current.express('happy')); await env.step(2100);
    assert.equal(changes.at(-1), null, 'facial commands report activity interruption');
  } finally { await env.cleanup(); }
  assert.equal(env.frames.size, 0); assert.equal(env.timers.size, 0); assert.equal(env.mediaListeners.size, 0);
});

test('idempotent props preserve tasks; face deadlines, replay, auto resume and completion work', async () => {
  const env = host(), ref = createRef(), expressions = [], completed = [];
  const tree = props => h(Omnitar, { avatar: otto, ref, onExpressionChange: name => expressions.push(name), onMotionComplete: name => completed.push(name), ...props });
  try {
    await env.render(tree({ activity: 'planning' })); await env.step(3000);
    const line = part(env.container, 'blueprint-line-4').getAttribute('stroke-dashoffset');
    await env.render(tree({ activity: 'planning', size: 64 }));
    assert.equal(part(env.container, 'blueprint-line-4').getAttribute('stroke-dashoffset'), line);
    await env.render(tree({ activity: null, expression: 'happy' })); await env.step(3500);
    const happy = face(env.container);
    await env.render(tree({ activity: null, expression: 'happy', material: 'felt' }));
    await env.step(8100); assert.equal(expressions.at(-1), null, 'unchanged props do not renew the deadline');
    assert.notEqual(face(env.container), happy);
    await act(() => ref.current.express('happy')); await env.step(8500); assert.equal(expressions.at(-1), 'happy');
    await act(() => ref.current.express('happy')); await env.step(9000); assert.equal(expressions.at(-1), 'happy');
    await env.render(tree({ expression: 'auto' })); await env.step(9400);
    const automatic = face(env.container); await env.step(12000); assert.notEqual(face(env.container), automatic);
    await act(() => ref.current.play('jump')); await env.step(13200); assert.deepEqual(completed, ['jump']);
  } finally { await env.cleanup(); }
});

test('costume props toggle visible hats per instance without remounting or interrupting playback', async () => {
  const env = host();
  const style = env.document.createElement('style');
  style.textContent = readFileSync('packages/react/src/styles.css', 'utf8');
  env.document.head.append(style);
  const tree = (costume = null, size = 96) => h('div', null,
    h(Omnitar, { avatar: otto, costume, size, activity: 'reading' }),
    h(Omnitar, { avatar: otto, expression: 'neutral' }));
  try {
    await env.render(tree()); await env.step(400);
    const avatars = [...env.container.querySelectorAll('.omnitar')];
    const svg = avatars[0].querySelector('svg'), hat = part(avatars[0], 'santa-hat');
    assert.equal(hat.closest('[data-part="character"]'), part(avatars[0], 'character'), 'the hat inherits every body transform');
    assert.equal(env.window.getComputedStyle(hat).display, 'none');
    const faceBefore = face(avatars[0]), bodyBefore = part(avatars[0], 'character').getAttribute('transform');
    await env.render(tree('santa-hat', 40));
    assert.equal(env.window.getComputedStyle(hat).display, 'inline');
    assert.equal(env.window.getComputedStyle(part(avatars[1], 'santa-hat')).display, 'none', 'costumes remain scoped to each avatar');
    assert.equal(avatars[0].querySelector('svg'), svg);
    assert.equal(face(avatars[0]), faceBefore);
    assert.equal(part(avatars[0], 'character').getAttribute('transform'), bodyBefore);
    assert.equal(part(avatars[0], 'reading-page').getAttribute('display'), 'inline', 'toggling a costume preserves the active task');
    await env.step(1000); await env.hide(true); await env.hide(false); await env.step(1400);
    assert.equal(env.window.getComputedStyle(hat).display, 'inline', 'hats persist across visibility changes');
    await env.render(tree(null, 160));
    assert.equal(env.window.getComputedStyle(hat).display, 'none');
    assert.equal(avatars[0].querySelector('svg'), svg);
    assert.equal(env.frames.size, 1, 'costumes reuse the document scheduler');
  } finally { await env.cleanup(); }
});

test('Light eyes stay white without eyebrows or a mouth across materials and themes, while preserving live SVGs', async () => {
  const env = host();
  const style = env.document.createElement('style');
  style.textContent = readFileSync('packages/react/src/styles.css', 'utf8');
  env.document.head.append(style);
  const features = ['eye-left', 'eye-right'];
  const hiddenParts = ['brow-left', 'brow-right', 'smile', 'tongue', 'tongue-mark', 'teeth'];
  const appearance = node => [...features, ...hiddenParts].map(name => {
    const css = env.window.getComputedStyle(part(node, name));
    return [css.fill, css.display];
  });
  const tree = (eyes, material, theme) => h('div', null,
    h(Omnitar, { avatar: otto, eyes, material, theme, activity: 'reading', costume: 'santa-hat' }),
    h(Omnitar, { avatar: orbit, expression: 'curious' }));
  try {
    let time = 400;
    for (const theme of ['light', 'dark']) for (const material of ['flat', 'felt', 'satin', 'ghostly']) {
      await env.render(tree(undefined, material, theme)); await env.step(time);
      const [avatar, companion] = env.container.querySelectorAll('.omnitar');
      assert.equal(avatar.dataset.eyes, 'dark', 'Dark is the default');
      const svg = avatar.querySelector('svg'), markup = svg.outerHTML;
      const original = appearance(avatar), other = appearance(companion);
      const timers = env.timers.size;
      await env.render(tree('light', material, theme));
      assert.equal(avatar.querySelector('svg'), svg);
      assert.equal(svg.outerHTML, markup, 'changing Eyes preserves every geometry, pose, prop and shadow attribute');
      features.forEach(name => assert.equal(env.window.getComputedStyle(part(avatar, name)).fill, '#fff', `${material}/${theme}/${name}`));
      hiddenParts.forEach(name => assert.equal(env.window.getComputedStyle(part(avatar, name)).display, 'none'));
      assert.deepEqual(appearance(companion), other, 'the appearance remains scoped to its instance');
      assert.equal(env.timers.size, timers, 'style changes add no timers');
      time += 600; await env.step(time);
      assert.equal(part(avatar, 'reading-page').getAttribute('display'), 'inline', 'the selected task continues');
      hiddenParts.forEach(name => assert.equal(env.window.getComputedStyle(part(avatar, name)).display, 'none', 'live facial rendering cannot restore brows or the mouth'));
      await env.render(tree('dark', material, theme));
      assert.deepEqual(appearance(avatar), original, 'Dark restores the full original face, including Ghostly colors');
      assert.equal(avatar.querySelector('svg'), svg);
    }
    assert.equal(env.frames.size, 1, 'Eyes uses the existing scheduler');
  } finally { await env.cleanup(); }
});

test('groups deal varied faces and Random choices, synchronize commands, and accept new members', async () => {
  const env = host(), ref = createRef(), changes = [];
  const tree = count => h(OmnitarGroup, { ref, onActivityChange: value => changes.push(value) },
    Array.from({ length: count }, (_, key) => h(Omnitar, { key, avatar: key % 2 ? orbit : otto })));
  try {
    await env.render(tree(12)); await env.step(400);
    let avatars = [...env.container.querySelectorAll('.omnitar')];
    assert.equal(new Set(avatars.map(face)).size, 9, 'the group deals all initial expressions');
    await act(() => ref.current.express('focused')); await env.step(1000);
    assert.equal(new Set(avatars.map(face)).size, 1);
    await act(() => ref.current.setActivity('reading')); await env.step(1500);
    assert(avatars.every(node => part(node, 'reading-page').getAttribute('display') === 'inline'));
    const firstSvg = avatars[0].querySelector('svg');
    await env.render(tree(13)); await env.step(1800);
    avatars = [...env.container.querySelectorAll('.omnitar')];
    assert.equal(avatars[0].querySelector('svg'), firstSvg);
    assert.equal(part(avatars.at(-1), 'reading-page').getAttribute('display'), 'inline');
    await act(() => ref.current.play('random')); await env.step(2100);
    for (const name of ['reading-page','building-prop','coding-prop','tools-prop']) assert(avatars.some(node => part(node,name).getAttribute('display') === 'inline'));
    assert.equal(changes.at(-1), null);
    await env.render(tree(2)); assert.equal(env.frames.size, 1);
  } finally { await env.cleanup(); }
});

test('StrictMode cleanup, active state, visibility and reduced motion leave no work behind', async () => {
  const env = host(), ref = createRef();
  try {
    await env.render(h(StrictMode, null, h(Omnitar, { avatar: otto, ref })));
    assert.equal(env.mediaListeners.size, 1); assert.equal(env.frames.size, 1);
    await env.step(500); await env.hide(true); assert.equal(env.frames.size, 0);
    await env.hide(false); assert.equal(env.frames.size, 1);
    env.media.matches = true;
    await act(() => env.mediaListeners.forEach(fn => fn())); await env.step(1000);
    assert.equal(env.frames.size, 0);
    const staticFace = face(env.container); await env.step(6000); assert.equal(face(env.container), staticFace);
    await env.render(h(StrictMode, null, h(Omnitar, { avatar: otto, ref, active: false })));
    assert.equal(env.frames.size, 0);
  } finally { await env.cleanup(); }
});

test('SSR markup has stable hydration IDs and does not require window or document', async () => {
  const tree = h('div', null, h(Omnitar, { avatar: otto, expression: 'neutral' }), h(Omnitar, { avatar: otto, decorative: true }));
  const html = renderToString(tree);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(([,id]) => id);
  assert.equal(ids.length, new Set(ids).size); assert(html.includes('aria-label="Otto avatar"'));
  const env = host(), errors = [];
  try {
    await act(() => env.root.unmount()); env.container.innerHTML = html;
    const hydrated = hydrateRoot(env.container, tree, { onRecoverableError: error => errors.push(error) });
    await act(async () => {});
    assert.deepEqual(errors, []);
    assert.deepEqual([...env.container.querySelectorAll('[id]')].map(node => node.id), ids);
    await act(() => hydrated.unmount());
  } finally { await env.cleanup(); }
});

test('scheduler shares listeners, freezes group command time and releases its last lease', () => {
  const listeners = new Set(), mediaListeners = new Set(), frames = new Map(); let tick = 10;
  const media = { matches: false, addEventListener: (_,fn) => mediaListeners.add(fn), removeEventListener: (_,fn) => mediaListeners.delete(fn) };
  const host = { matchMedia: () => media, performance: { now: () => ++tick }, requestAnimationFrame: fn => (frames.set(1,fn),1), cancelAnimationFrame: id => frames.delete(id), setTimeout, clearTimeout };
  const doc = { hidden: false, addEventListener: (_,fn) => listeners.add(fn), removeEventListener: (_,fn) => listeners.delete(fn) };
  const runtime = createEnvironment(host, doc), a = runtime.acquire(), b = runtime.acquire();
  const times = []; a.environment.batch(() => { times.push(a.environment.performance.now(), b.environment.performance.now()); });
  assert.equal(times[0], times[1]);
  a.environment.requestAnimationFrame(() => {}); b.environment.requestAnimationFrame(() => {});
  assert.equal(frames.size,1); assert.equal(listeners.size,1); assert.equal(mediaListeners.size,1);
  a.release(); assert.equal(listeners.size,1); b.release(); assert.equal(frames.size,0); assert.equal(listeners.size,0); assert.equal(mediaListeners.size,0);
});

test('individual activity props inside a group do not start tasks on other members', async () => {
  const env = host(), ref = createRef();
  try {
    await env.render(h(OmnitarGroup, { ref }, h(Omnitar, { avatar: otto, activity: 'reading' }), h(Omnitar, { avatar: otto })));
    await env.step(400);
    const avatars = [...env.container.querySelectorAll('.omnitar')];
    assert.equal(part(avatars[0], 'reading-page').getAttribute('display'), 'inline');
    assert.equal(part(avatars[1], 'reading-page').getAttribute('display'), 'none');
  } finally { await env.cleanup(); }
});

test('Studio controls use package sessions without remounting artwork or changing toggle behavior', async () => {
  const { build } = await import('esbuild');
  const { writeFileSync, unlinkSync } = await import('node:fs');
  const output = new URL(`../work/studio-library-${process.pid}.mjs`, import.meta.url);
  const compiled = await build({ entryPoints: ['src/components/FlatStudio.jsx'], bundle: true, write: false, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic' });
  writeFileSync(output, compiled.outputFiles[0].text);
  const { FlatStudio } = await import(output.href);
  const env = host();
  try {
    await env.render(h(FlatStudio, { active: true, theme: 'light' })); await env.step(400);
    const avatars = [...env.container.querySelectorAll('.omnitar')], original = avatars[0].querySelector('svg');
    assert.equal(avatars.length, 25);
    const click = async selector => act(() => env.container.querySelector(selector).click());
    const darkEyes = env.container.querySelector('[data-avatar-eyes="dark"]');
    const lightEyes = env.container.querySelector('[data-avatar-eyes="light"]');
    assert.equal(darkEyes.getAttribute('aria-checked'), 'true');
    await act(() => darkEyes.dispatchEvent(new env.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
    assert.equal(env.document.activeElement, lightEyes, 'the Eyes segments support arrow-key selection');
    assert.equal(lightEyes.getAttribute('aria-checked'), 'true');
    assert.equal(lightEyes.tabIndex, 0); assert.equal(darkEyes.tabIndex, -1);
    assert(avatars.every(node => node.dataset.eyes === 'light'));
    const costumeButton = env.container.querySelector('[data-flat-costume="santa-hat"]');
    assert.equal(costumeButton.getAttribute('aria-pressed'), 'false');
    await click('[data-flat-costume="santa-hat"]');
    assert.equal(costumeButton.getAttribute('aria-pressed'), 'true');
    assert(avatars.every(node => node.dataset.costume === 'santa-hat'));
    await click('[data-flat-activity="building"]'); await env.step(900);
    assert.equal(env.container.querySelector('[data-flat-activity="building"]').getAttribute('aria-pressed'), 'true');
    assert(avatars.every(node => part(node,'building-prop').getAttribute('display') === 'inline'));
    await click('[data-flat-activity="building"]'); await env.step(1300);
    assert(avatars.every(node => part(node,'building-prop').getAttribute('display') === 'none'));
    await click('[data-flat-expression="happy"]'); await env.step(1700);
    assert.equal(new Set(avatars.map(face)).size, 1);
    await click('[data-avatar-size="48"]'); await click('[data-avatar-texture="felt"]');
    await env.render(h(FlatStudio, { active: true, theme: 'dark' }));
    assert.equal(avatars[0].querySelector('svg'), original);
    assert(avatars.every(node => node.dataset.theme === 'dark' && node.dataset.texture === 'felt' && node.style.width === '48px'));
    assert(avatars.every(node => node.dataset.costume === 'santa-hat'), 'costumes persist through expression, task, size and material changes');
    await env.render(h(FlatStudio, { active: false, theme: 'dark' })); assert.equal(env.frames.size,0);
    await env.render(h(FlatStudio, { active: true, theme: 'dark' }));
    await env.step(6500); assert.equal(env.container.querySelector('[data-flat-expression="happy"]').getAttribute('aria-pressed'), 'false');
    await click('[data-avatar-huddle]'); assert.equal(env.container.querySelector('[data-avatar-huddle]').getAttribute('aria-pressed'), 'true');
    assert.equal(env.container.querySelector('[data-avatar-size="48"]').getAttribute('aria-checked'), 'true');
    assert(avatars.every(node => node.dataset.costume === 'santa-hat'), 'Huddle preserves the costume');
    assert(avatars.every(node => node.dataset.eyes === 'light'), 'Eyes persists through all other Studio controls and tab changes');
    await click('[data-avatar-eyes="dark"]');
    assert(avatars.every(node => node.dataset.eyes === 'dark'));
    assert.equal(avatars[0].querySelector('svg'), original);
    await click('[data-flat-costume="santa-hat"]');
    assert.equal(costumeButton.getAttribute('aria-pressed'), 'false');
    assert(avatars.every(node => !node.dataset.costume));
  } finally { await env.cleanup(); unlinkSync(output); }
});
