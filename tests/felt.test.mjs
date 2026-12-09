import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import catalog from '../src/avatar/catalog.generated.json' with { type: 'json' };
import { feltGeometry } from '../src/felt/geometry.js';
import { FELT_EXPRESSIONS, feltEyePose } from '../src/felt/eyes.js';
import { bindFeltGallery } from '../src/felt/controller.js';
import { FELT_CAST } from '../src/felt/cast.js';
import { feltMotionPose } from '../src/felt/motion.js';

function inside([x, y], polygon) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

test('Felt wink closes and releases within 300ms without closing the other eye', () => {
  const height = eye => {
    const ys = eye.match(/-?\d+(?:\.\d+)?/g).map(Number).filter((_, i) => i % 2 === 1);
    return Math.max(...ys) - Math.min(...ys);
  };
  for (const start of [0.45, 5.65]) {
    const at = offset => feltEyePose({ time: start + offset, index: 0,
      expression: 'wink', gaze: [0, 0], blink: 0 });
    const open = at(0), closing = at(0.04), closed = at(0.09), reopening = at(0.23), released = at(0.30);
    assert(height(closing.eyes[1]) < height(open.eyes[1]), 'closure starts promptly');
    assert(height(closed.eyes[1]) <= 8, 'the right eye reaches its straight slit');
    assert(height(reopening.eyes[1]) > height(closed.eyes[1]), 'release is already underway before 250ms');
    assert.deepEqual(released.eyes, open.eyes, 'both eyes are fully open within 300ms, on repeated cycles too');
    assert.equal(closed.eyes[0], open.eyes[0], 'the left eye stays full-sized');
    assert.deepEqual(closed.gloss, [1, 0], 'only the closed eye loses its reflection');
  }
});

test('Felt bodies stay front-facing through every expression while eyes and soft vertical motion continue', () => {
  for (const { avatar, index } of FELT_CAST) {
    const ground = feltGeometry(avatar).bounds.bottom;
    for (let time = 0; time < 47; time += .2) {
      const pose = feltMotionPose({ index, time, ground });
      const [a, b, c, d, x, y] = pose.body.slice(7, -1).split(' ').map(Number);
      assert([a, b, c, d, x, y].every(Number.isFinite));
      assert(a > 0 && d > 0, `${avatar.name}: the body never flips`);
      assert.equal(b, 0, 'no body roll'); assert.equal(c, 0, 'no body shear or turn');
      assert.equal(x, 0, 'no sideways body orbit');
    }
    const at = gaze => feltMotionPose({ time: 1, index, ground, gaze });
    assert.equal(at([-.17, -.05]).body, at([.17, .08]).body, 'eye turns never rotate or narrow the body');
    assert.notDeepEqual(at([-.17, -.05]).eyes, at([.17, .08]).eyes, 'gaze stays expressive');
    assert.equal(feltMotionPose({ time: 20, index, ground, reduced: true }).body, 'matrix(1 0 0 1 0 0)');
  }
});

test('Felt renders 24 distinct eyes-only avatars, excluding Orbit and preserving the canonical cast', async () => {
  const original = JSON.stringify(catalog);
  const paths = FELT_CAST.map(({ avatar }) => {
    const shape = feltGeometry(avatar);
    assert.equal(shape.openings.length, 0);
    assert(!/NaN|Infinity/.test(shape.path));
    assert(shape.bounds.right - shape.bounds.left > 200 && shape.bounds.bottom - shape.bounds.top > 180);
    for (const [x, y] of shape.points) assert(Math.abs(x) < 170 && Math.abs(y) < 170, 'all rounded tips fit within the canvas');
    return shape.path;
  });
  assert.equal(new Set(paths).size, 24, 'all softened bodies retain distinct outlines');
  assert.equal(JSON.stringify(catalog), original, 'the Flat 2D catalog remains untouched');
  const bundle = await build({ entryPoints: ['src/felt/FeltStudio.jsx'], bundle: true, write: false,
    platform: 'node', format: 'esm', jsx: 'automatic', packages: 'external', outdir: 'work',
    loader: { '.css': 'empty', '.png': 'file' } });
  const file = new URL(`../work/felt-render-${process.pid}.mjs`, import.meta.url);
  try {
    await writeFile(file, bundle.outputFiles.find(output => output.path.endsWith('.js')).text);
    const { FeltStudio } = await import(file.href);
    const dom = new JSDOM(renderToStaticMarkup(h(FeltStudio)));
    const document = dom.window.document;
    assert.equal(document.querySelectorAll('[data-felt-avatar]').length, 24);
    assert.equal(document.querySelector('[data-felt-avatar="ring"]'), null);
    assert.deepEqual([...document.querySelectorAll('.felt-label')].map(node => node.textContent), FELT_CAST.map(({ avatar }) => avatar.name));
    assert.equal(document.querySelectorAll('[data-felt-eye]').length, 48);
    assert.equal(document.querySelectorAll('button,[data-part="smile"],[data-part^="brow"]').length, 0);
    const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
    assert.equal(new Set(ids).size, ids.length, 'every material and clip has an independent SVG ID');
    for (const use of document.querySelectorAll('use')) {
      const target = use.getAttribute('href');
      assert(document.getElementById(target.slice(1)), 'every shape reference resolves');
      assert.equal(use.getAttribute('xlink:href'), target, 'offline SVG rasterizers receive compatible shape references');
    }
    dom.window.close();
  } finally { await unlink(file).catch(() => {}); }
});

test('all Flat 2D expressions survive through eye shapes, spherical gaze and independent paired blinks', () => {
  assert.deepEqual(FELT_EXPRESSIONS, catalog.expressions.map(expression => expression.id));
  const open = name => feltEyePose({ expression: name, strength: 1, gaze: [0, 0], blink: 0 }).eyes;
  assert.equal(new Set(FELT_EXPRESSIONS.filter(name => name !== 'look').map(name => JSON.stringify(open(name)))).size, 8);
  const bounds = path => {
    const numbers = path.match(/-?\d+(?:\.\d+)?/g).map(Number);
    const xs = numbers.filter((_, i) => i % 2 === 0), ys = numbers.filter((_, i) => i % 2 === 1);
    return { width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
  };
  const sideways = feltEyePose({ gaze: [0.2, 0.1], expression: 'default', strength: 1, blink: 0 });
  assert.notEqual(bounds(sideways.eyes[0]).width, bounds(sideways.eyes[1]).width, 'the farther eye foreshortens on the sphere');
  const closed = feltEyePose({ expression: 'default', strength: 1, gaze: [0, 0], blink: 1 });
  closed.eyes.forEach(eye => {
    const box = bounds(eye);
    assert(box.height >= 6 && box.height <= 8 && box.width / box.height > 4.5,
      'both eyes close to readable horizontal round-ended slits');
  });
  assert(closed.gloss.every(value => value === 0), 'closed slits have no floating bead reflection');
  for (const [index, avatar] of catalog.avatars.entries()) {
    const geometry = feltGeometry(avatar), [dx, dy] = geometry.faceOffset;
    for (let time = 0; time <= 72; time += 0.25) {
      const pose = feltEyePose({ time, index });
      assert(pose.eyes.every(eye => !/NaN|Infinity/.test(eye)));
      for (const eye of pose.eyes) {
        const values = eye.match(/-?\d+(?:\.\d+)?/g).map(Number);
        for (let point = 0; point < values.length; point += 16) {
          const xy = [values[point] + dx, values[point + 1] + dy];
          assert(inside(xy, geometry.points) && !geometry.openings.some(hole => inside(xy, hole)),
            `${avatar.name}: eye contours stay on the body throughout every gaze and expression`);
        }
      }
    }
  }
  assert.deepEqual(feltEyePose({ time: 0, reduced: true }).eyes, feltEyePose({ time: 85, index: 17, reduced: true }).eyes);
});

test('the Felt gallery owns one clock and pauses for hidden, offscreen and reduced-motion states', () => {
  const dom = new JSDOM('<div id="gallery">' + [0, 1].map(index =>
    `<svg data-felt-avatar="${index}" data-felt-index="${index}"><g data-felt-puppet><path data-felt-eye="0"/><path data-felt-eye="1"/><path data-felt-eye-gloss="0"/><path data-felt-eye-gloss="1"/></g></svg>`).join('') + '</div>');
  const { window } = dom, { document } = window, frames = new Map();
  let serial = 0, hidden = false, observer;
  window.requestAnimationFrame = fn => { frames.set(++serial, fn); return serial; };
  window.cancelAnimationFrame = id => frames.delete(id);
  Object.defineProperty(document, 'hidden', { get: () => hidden });
  const media = new window.EventTarget(); media.matches = false;
  window.matchMedia = () => media;
  window.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; observer = this; this.targets = new Set(); }
    observe(target) { this.targets.add(target); }
    disconnect() { this.targets.clear(); }
  };
  const root = document.getElementById('gallery');
  const tick = time => { const due = [...frames.values()]; frames.clear(); due.forEach(fn => fn(time)); };
  const stop = bindFeltGallery(root);
  assert.equal(frames.size, 1);
  tick(0);
  const rest = root.querySelector('[data-felt-puppet]').getAttribute('transform');
  tick(16); assert.equal(frames.size, 1);
  assert.notEqual(root.querySelector('[data-felt-puppet]').getAttribute('transform'), rest,
    'the existing clock moves the body along with the eyes');
  assert.equal(root.querySelector('[data-felt-eye]').getAttribute('d'),
    root.querySelector('[data-felt-eye-gloss]').getAttribute('d'), 'the bead highlight follows its eye contour');
  hidden = true; document.dispatchEvent(new window.Event('visibilitychange')); assert.equal(frames.size, 0);
  const before = root.innerHTML;
  hidden = false; document.dispatchEvent(new window.Event('visibilitychange')); tick(100000);
  assert.equal(root.innerHTML, before, 'hidden time does not advance playback');
  media.matches = true; media.dispatchEvent(new window.Event('change')); assert.equal(frames.size, 0);
  media.matches = false; media.dispatchEvent(new window.Event('change')); assert.equal(frames.size, 1);
  observer.callback([...observer.targets].map(target => ({ target, isIntersecting: false })));
  assert.equal(frames.size, 0, 'no frame remains queued when every avatar is offscreen');
  observer.callback([...observer.targets].map(target => ({ target, isIntersecting: true })));
  assert.equal(frames.size, 1);
  stop(); assert.equal(frames.size, 0); assert.equal(observer.targets.size, 0);
  document.dispatchEvent(new window.Event('visibilitychange'));
  media.dispatchEvent(new window.Event('change')); assert.equal(frames.size, 0);
  const cleanup = bindFeltGallery(root); assert.equal(frames.size, 1);
  cleanup(); assert.equal(frames.size, 0, 'StrictMode setup/cleanup leaves no orphan clock');
  dom.window.close();
});
