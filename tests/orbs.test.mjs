import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from 'esbuild';
import { writeFileSync, unlinkSync } from 'node:fs';
import { createElement as h, act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { orbStates, orbVariants, sampleOrbPlayback, sampleOrbState } from '../src/orb/design.js';
import { createOrbController } from '../src/orb/controller.js';

const compiledPath = new URL(`../work/orb-study-${process.pid}.mjs`, import.meta.url);
let GlowingOrbStudio;
try {
  const output = await build({ entryPoints: ['src/components/GlowingOrbStudio.jsx'], bundle: true, write: false, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic' });
  writeFileSync(compiledPath, output.outputFiles[0].text);
  ({ GlowingOrbStudio } = await import(compiledPath.href));
} finally { unlinkSync(compiledPath); }

function host(html = '<div id="root"></div>') {
  const dom = new JSDOM(html, { pretendToBeVisual: true });
  const { document } = dom.window, window = dom.window;
  let hidden = false, serial = 0;
  const frames = new Map(), mediaListeners = new Set(), visibilityListeners = new Set();
  const media = { matches: false, addEventListener: (_, fn) => mediaListeners.add(fn), removeEventListener: (_, fn) => mediaListeners.delete(fn) };
  window.matchMedia = () => media;
  window.requestAnimationFrame = fn => { const id = ++serial; frames.set(id, fn); return id; };
  window.cancelAnimationFrame = id => frames.delete(id);
  Object.defineProperty(document, 'hidden', { get: () => hidden });
  const add = document.addEventListener.bind(document), remove = document.removeEventListener.bind(document);
  document.addEventListener = (type, listener, ...rest) => { if (type === 'visibilitychange') visibilityListeners.add(listener); add(type, listener, ...rest); };
  document.removeEventListener = (type, listener, ...rest) => { if (type === 'visibilitychange') visibilityListeners.delete(listener); remove(type, listener, ...rest); };
  return {
    dom, window, document, frames, media, mediaListeners, visibilityListeners,
    step(time) { const due = [...frames.values()]; frames.clear(); due.forEach(fn => fn(time)); },
    hide(value) { hidden = value; document.dispatchEvent(new window.Event('visibilitychange')); },
  };
}

test('all six orb states loop with finite poses and distinct acting, and Auto visits each state', () => {
  assert.equal(orbVariants.length, 4);
  const seen = new Set();
  for (let time = 0; time < 82; time += .1) seen.add(sampleOrbPlayback('auto', time).state);
  assert.deepEqual([...seen], orbStates.map(state => state.id));
  for (const { id, duration } of orbStates) {
    for (let time = 0; time <= duration * 2; time += .037) {
      const pose = sampleOrbState(id, time);
      assert(Object.values(pose).every(Number.isFinite), `${id} remains finite through two cycles`);
      assert(pose.glow >= 0 && pose.glow <= 1, 'glow intensity stays inside the SVG opacity range so pulses remain visible');
    }
    const start = sampleOrbState(id, 0), end = sampleOrbState(id, duration - .0001);
    for (const key of Object.keys(start).filter(key => key !== 'burst')) assert(Math.abs(start[key] - end[key]) < .01, `${id}/${key} closes its loop within a hundredth of an SVG unit`);
    if (start.burst !== end.burst) assert(start.sparks < .002 && end.sparks < .002, 'spark travel can reset only after the particles disappear');
  }
  assert(sampleOrbState('listening', 1).scale > sampleOrbState('idle', 1).scale);
  assert.equal(sampleOrbState('thinking', 1).orbit, 1);
  assert(sampleOrbState('thinking', 1).gazeY < 0);
  assert(sampleOrbState('done', 4).happy > .9);
  assert(sampleOrbState('done', 4).sparks > .9);
  assert(sampleOrbState('needs-you', 1).wide > 1);
  assert(sampleOrbState('needs-you', 1).rings > 0);
  assert.equal(sampleOrbState('paused', 1).closed, 1);
  assert(sampleOrbState('paused', 1).glow < .4);
});

test('one orb gallery clock owns independent blinks, freezes while hidden and cleans up on destroy', () => {
  const env = host(renderToString(h(GlowingOrbStudio, { active: false })));
  const root = env.document.querySelector('.orb-studio');
  let seed = 0;
  const controller = createOrbController(root, { random: () => (++seed % 19) / 19 });
  try {
    assert.equal(env.frames.size, 0, 'the hidden tab never starts playback');
    controller.setActive(true); env.step(0);
    assert.equal(env.frames.size, 1);
    const avatars = [...root.querySelectorAll('[data-orb-agent]')];
    let independent = false;
    for (let time = 16; time < 4300; time += 16) {
      env.step(time);
      const open = avatars.slice(0, 5).map(svg => svg.querySelector('[data-orb-part="eye-left"]').getAttribute('d'));
      if (new Set(open).size > 1) independent = true;
      avatars.forEach(svg => assert.equal(svg.querySelector('[data-orb-part="eye-left"]').getAttribute('d'), svg.querySelector('[data-orb-part="eye-right"]').getAttribute('d'), 'eyes blink together within an orb'));
    }
    assert(independent, 'each orb blinks on its own deadline');
    const flight = avatars[0].querySelector('[data-orb-part="flight"]');
    const before = flight.getAttribute('transform');
    env.hide(true); assert.equal(env.frames.size, 0);
    env.step(100000); assert.equal(flight.getAttribute('transform'), before);
    env.hide(false); env.step(100100);
    assert.equal(flight.getAttribute('transform'), before, 'tab resume excludes hidden time');
    env.step(100116); assert.notEqual(flight.getAttribute('transform'), before);
    controller.setActive(false); assert.equal(env.frames.size, 0);
    controller.setState('thinking'); controller.setActive(true); env.step(100132); env.step(100732);
    assert(avatars.slice(0, 5).every(svg => svg.dataset.orbState === 'thinking'));
    env.media.matches = true; env.mediaListeners.forEach(fn => fn());
    assert.equal(env.frames.size, 0, 'reduced motion has no continuing frame loop');
    controller.setState('done');
    assert(avatars.slice(0, 5).every(svg => svg.dataset.orbState === 'done'), 'reduced motion still responds to controls');
  } finally {
    controller.destroy(); controller.destroy();
    assert.equal(env.frames.size, 0);
    assert.equal(env.mediaListeners.size, 0);
    assert.equal(env.visibilityListeners.size, 0);
    env.dom.window.close();
  }
});

test('variant and state controls preserve SVGs, support keyboard use, and survive tab changes in StrictMode', async () => {
  const env = host();
  const previous = { window: globalThis.window, document: globalThis.document, act: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = env.window; globalThis.document = env.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const root = createRoot(env.document.getElementById('root'));
  const render = active => act(() => root.render(h(StrictMode, null, h(GlowingOrbStudio, { active }))));
  try {
    await render(true); await act(() => env.step(0));
    assert.equal(env.frames.size, 1);
    assert.equal(env.mediaListeners.size, 1);
    const hero = env.document.querySelector('.orb-hero svg');
    const flight = hero.querySelector('[data-orb-part="flight"]').getAttribute('transform');
    const gradient = hero.querySelector('radialGradient stop');
    const originalColor = gradient.getAttribute('stop-color');
    const azure = env.document.querySelector('[data-orb-variant="azure"]');
    await act(() => azure.dispatchEvent(new env.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
    assert.equal(env.document.activeElement.dataset.orbVariant, 'mint');
    assert.notEqual(gradient.getAttribute('stop-color'), originalColor);
    assert.equal(env.document.querySelector('.orb-hero svg'), hero);
    assert.equal(hero.querySelector('[data-orb-part="flight"]').getAttribute('transform'), flight, 'changing the glow preserves the live pose');
    const stateControl = env.document.querySelector('[aria-label="Orb state"]');
    const thinking = [...stateControl.querySelectorAll('button')].find(button => button.textContent === 'Thinking');
    await act(() => thinking.click()); await act(() => env.step(600));
    assert.equal(hero.dataset.orbState, 'thinking');
    await render(false); assert.equal(env.frames.size, 0);
    await render(true); assert.equal(env.frames.size, 1);
    assert.equal(thinking.getAttribute('aria-checked'), 'true');
    assert.equal(env.document.querySelector('[data-orb-variant="mint"]').getAttribute('aria-checked'), 'true');
    const ids = [...env.document.querySelectorAll('[id]')].map(node => node.id);
    assert.equal(new Set(ids).size, ids.length, 'all halo and core IDs are unique');
  } finally {
    await act(() => root.unmount());
    assert.equal(env.frames.size, 0);
    assert.equal(env.mediaListeners.size, 0);
    assert.equal(env.visibilityListeners.size, 0);
    env.dom.window.close();
    globalThis.window = previous.window; globalThis.document = previous.document; globalThis.IS_REACT_ACT_ENVIRONMENT = previous.act;
  }
});
