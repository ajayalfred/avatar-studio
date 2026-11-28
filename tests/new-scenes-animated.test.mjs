import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { build } from 'esbuild';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement as h, StrictMode, act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { sampleBriefing } from '../src/new-scenes/animated/briefing-motion.js';
import { createBriefingController } from '../src/new-scenes/animated/briefing-controller.js';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true, url: 'http://localhost/#/new-scenes-animated' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.navigator ??= dom.window.navigator;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
window.HTMLMediaElement.prototype.pause = () => {};
const { createRoot } = await import('react-dom/client');
const outdir = new URL(`../work/animated-scenes-test-${process.pid}/`, import.meta.url);
after(() => { rmSync(outdir, { recursive: true, force: true }); dom.window.close(); });
await build({ entryPoints: ['src/new-scenes/animated/DailyBriefingAnimated.jsx', 'src/new-scenes/animated/NewScenesAnimatedGallery.jsx', 'src/new-scenes/NewScenesGallery.jsx', 'src/components/ScenesStudio.jsx', 'src/App.jsx'], outdir: fileURLToPath(outdir), outbase: 'src', bundle: true, splitting: true, format: 'esm', platform: 'node', packages: 'external', jsx: 'automatic', loader: { '.css': 'empty' }, define: { 'import.meta.env.BASE_URL': JSON.stringify('/') }, logLevel: 'silent' });
const { DailyBriefingArtwork } = await import(new URL('new-scenes/animated/DailyBriefingAnimated.js', outdir));
await import(new URL('new-scenes/animated/NewScenesAnimatedGallery.js', outdir));
const { NEW_SCENES } = await import(new URL('new-scenes/NewScenesGallery.js', outdir));
const { ScenesStudio } = await import(new URL('components/ScenesStudio.js', outdir));
const { default: App } = await import(new URL('App.js', outdir));

function clock() {
  let next = 0;
  const frames = new Map(), mediaListeners = new Set(), intersections = new Set();
  const media = { matches: false, addEventListener: (_, fn) => mediaListeners.add(fn), removeEventListener: (_, fn) => mediaListeners.delete(fn) };
  const environment = {
    matchMedia: () => media,
    requestAnimationFrame: fn => { frames.set(++next, fn); return next; },
    cancelAnimationFrame: id => frames.delete(id), MutationObserver: window.MutationObserver,
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; intersections.add(this); }
      observe() {}
      disconnect() { intersections.delete(this); }
    },
  };
  return { environment, frames, mediaListeners, intersections,
    step(now) { const batch = [...frames.values()]; frames.clear(); batch.forEach(fn => fn(now)); },
    reduced(value) { media.matches = value; [...mediaListeners].forEach(fn => fn()); },
    visible(value) { [...intersections].forEach(observer => observer.callback([{ isIntersecting: value }])); },
  };
}

async function mount(element) {
  const container = document.createElement('div'); document.body.append(container);
  const root = createRoot(container);
  await act(async () => { root.render(element); });
  return { container, render: element => act(() => root.render(element)), unmount: async () => { await act(() => root.unmount()); container.remove(); } };
}

test('Daily Briefing builds concept by concept, checks complete in order, and reduced motion is a finished still', () => {
  const opening = sampleBriefing(0);
  assert.equal(opening.backdrop, 0);
  assert.equal(opening.desk, 0);
  assert(Object.values(opening.lines).every(value => value === 0));
  const desk = sampleBriefing(800);
  assert.equal(desk.lines.window, 1);
  assert(desk.desk > .9 && desk.laptop > 0 && desk.paper > 0 && desk.coffee > 0, 'major entrances overlap rather than waiting in line');
  const first = sampleBriefing(1600), second = sampleBriefing(2000), third = sampleBriefing(2500);
  assert.equal(first.lines['check-1'], 1);
  assert.equal(first.lines['check-2'], 0);
  assert.equal(second.lines['check-2'], 1);
  assert.equal(second.lines['check-3'], 0);
  assert.equal(third.lines['check-3'], 1);
  assert.notDeepEqual(sampleBriefing(6500).steam, sampleBriefing(7500).steam);
  assert.notEqual(sampleBriefing(7000).backdropBreathe, sampleBriefing(9000).backdropBreathe);
  assert.notEqual(sampleBriefing(3300).cursor, sampleBriefing(4300).cursor);
  assert.notEqual(sampleBriefing(3300).paperCurl, sampleBriefing(4600).paperCurl);
  assert.deepEqual(sampleBriefing(0, true), sampleBriefing(20000, true));
  assert(Object.values(sampleBriefing(0, true).lines).every(value => value === 1));
});

test('the motion clock freezes on pause, offscreen, hidden pages and collapsed groups, then resumes without a time jump', async () => {
  const local = new JSDOM(`<div class="new-scenes-grid"><div id="host">${renderToStaticMarkup(h(DailyBriefingArtwork))}</div></div>`);
  const host = local.window.document.getElementById('host'), fake = clock();
  let hidden = false;
  Object.defineProperty(local.window.document, 'hidden', { get: () => hidden, configurable: true });
  const controller = createBriefingController(host, { environment: fake.environment });
  const line = host.querySelector('[data-briefing-line="window"]');
  try {
    assert.equal(fake.frames.size, 1);
    fake.step(0); fake.step(500);
    const before = line.getAttribute('stroke-dashoffset');
    controller.setPaused(true); assert.equal(fake.frames.size, 0);
    fake.step(10000); assert.equal(line.getAttribute('stroke-dashoffset'), before);
    controller.setPaused(false); fake.step(11000);
    assert.equal(line.getAttribute('stroke-dashoffset'), before, 'first frame after resume keeps the same pose');
    fake.visible(false); assert.equal(fake.frames.size, 0);
    fake.visible(true); fake.step(12000);
    assert.equal(line.getAttribute('stroke-dashoffset'), before);
    hidden = true; local.window.document.dispatchEvent(new local.window.Event('visibilitychange'));
    assert.equal(fake.frames.size, 0);
    hidden = false; local.window.document.dispatchEvent(new local.window.Event('visibilitychange'));
    fake.step(20000); assert.equal(line.getAttribute('stroke-dashoffset'), before);
    host.parentElement.hidden = true; await Promise.resolve();
    assert.equal(fake.frames.size, 0);
    host.parentElement.hidden = false; await Promise.resolve();
    assert.equal(fake.frames.size, 1);
    fake.reduced(true); assert.equal(fake.frames.size, 0);
    assert.equal(line.getAttribute('stroke-dasharray'), 'none');
    fake.reduced(false); assert.equal(fake.frames.size, 1);
    controller.replay();
    assert.equal(line.getAttribute('visibility'), 'hidden');
    assert.equal(fake.frames.size, 1, 'replay retains a single frame owner');
  } finally {
    controller.destroy(); controller.destroy();
    assert.equal(fake.frames.size, 0);
    assert.equal(fake.intersections.size, 0);
    assert.equal(fake.mediaListeners.size, 0);
    local.window.close();
  }
});

test('the duplicate gallery animates only 01 and retains artwork, settings and accessible playback through control changes', async () => {
  const fake = clock();
  const original = Object.fromEntries(Object.keys(fake.environment).map(key => [key, window[key]]));
  Object.assign(window, fake.environment);
  const props = { gallery: 'animated', active: true, theme: 'light' };
  const view = await mount(h(StrictMode, null, h(ScenesStudio, props)));
  try {
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '320px', 'the animated page starts at the requested 320px size');
    assert.equal(view.container.querySelector('[data-scene-square-size="320"]').getAttribute('aria-checked'), 'true');
    assert.equal(view.container.querySelectorAll('[data-briefing-part="backdrop"]').length, 1);
    assert.equal(gallery.querySelectorAll('svg[role="img"]').length, 1, 'all later cells stay empty until the user approves more animation work');
    assert.deepEqual([...view.container.querySelectorAll('[data-new-scene-tile]')].map(node => node.dataset.newSceneTile), NEW_SCENES.map(scene => scene.id));
    const svg = gallery.querySelector('[data-ink-scene="daily-briefing-animated"]');
    const playback = view.container.querySelector('[aria-label="Daily Briefing playback"]');
    fake.step(0); fake.step(1100);
    await act(() => playback.querySelector('button').click());
    assert.equal(playback.querySelector('button').textContent, 'Play');
    assert.equal(fake.frames.size, 0);
    await act(() => view.container.querySelector('[data-scene-square-size="480"]').click());
    await act(() => view.container.querySelector('[data-scenes-layout="thread"]').click());
    await act(() => view.container.querySelector('[data-scene-accent="#18a999"]').click());
    await view.render(h(StrictMode, null, h(ScenesStudio, { ...props, theme: 'dark' })));
    assert.equal(gallery.querySelector('[data-ink-scene="daily-briefing-animated"]'), svg);
    assert.equal(playback.querySelector('button').textContent, 'Play');
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '480px');
    assert.equal(gallery.dataset.layout, 'thread');
    assert.equal(gallery.style.getPropertyValue('--ink-scene-accent'), '#18a999');
    await act(() => playback.querySelectorAll('button')[1].click());
    assert.equal(playback.querySelector('button').textContent, 'Pause');
    assert.equal(svg.querySelector('[data-briefing-line="window"]').getAttribute('visibility'), 'hidden');
    assert.equal(fake.frames.size, 1);
    await act(() => fake.reduced(true));
    assert([...playback.querySelectorAll('button')].every(button => button.disabled));
    assert.match(playback.getAttribute('aria-description'), /reduced motion/);
    assert.equal(gallery.querySelector('.new-scenes-motion-notes, .new-scenes-motion-status, ol'), null, 'no scene notes appear below the action buttons');
    await view.render(h(StrictMode, null, h(ScenesStudio, { ...props, active: false })));
    assert.equal(fake.frames.size, 0);
    assert.equal(fake.intersections.size, 0);
    assert.equal(fake.mediaListeners.size, 0, 'StrictMode and tab suspension release subscriptions');
  } finally { await view.unmount(); Object.assign(window, original); }
});

test('the new tab has its own hash route and supports keyboard navigation and Back routing', async () => {
  window.location.hash = '/new-scenes-animated';
  const view = await mount(h(App));
  try {
    const animated = view.container.querySelector('#tab-new-scenes-animated');
    const current = () => view.container.querySelector('[role="tab"][aria-selected="true"]');
    assert.equal(current(), animated);
    assert.equal(animated.previousElementSibling.id, 'tab-new-scenes');
    assert.equal(view.container.querySelector('#panel-new-scenes-animated').hidden, false);
    assert(view.container.querySelector('.tabs-row--sticky'));
    await act(() => animated.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })));
    assert.equal(window.location.hash, '#/new-scenes');
    assert.equal(current().id, 'tab-new-scenes');
    await act(() => { window.history.replaceState(null, '', '#/new-scenes-animated'); window.dispatchEvent(new window.HashChangeEvent('hashchange')); });
    assert.equal(current(), animated);
    assert.equal(view.container.querySelector('#panel-new-scenes-animated').hidden, false);
  } finally { await view.unmount(); }
});
