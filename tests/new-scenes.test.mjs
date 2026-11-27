import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { build } from 'esbuild';
import { readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement as h, act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import * as geometry from '../src/new-scenes/factory/geometry.js';
import * as flat from '../src/new-scenes/factory/flat.js';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.navigator ??= dom.window.navigator;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const outdir = new URL(`../work/new-scenes-test-${process.pid}/`, import.meta.url);
after(() => { rmSync(outdir, { recursive: true, force: true }); dom.window.close(); });
const result = await build({
  entryPoints: ['src/new-scenes/NewScenesGallery.jsx', 'src/new-scenes/factory/FactoryIllustration.jsx', 'src/new-scenes/factory/FactoryFlatIllustration.jsx', 'src/components/ScenesStudio.jsx'],
  outdir: fileURLToPath(outdir), outbase: 'src', bundle: true, splitting: true, format: 'esm',
  platform: 'node', packages: 'external', jsx: 'automatic', loader: { '.css': 'empty' }, metafile: true, logLevel: 'silent',
});
const { NewScenesGallery } = await import(new URL('new-scenes/NewScenesGallery.js', outdir));
const { FactoryIllustration } = await import(new URL('new-scenes/factory/FactoryIllustration.js', outdir));
const { FactoryFlatIllustration } = await import(new URL('new-scenes/factory/FactoryFlatIllustration.js', outdir));
const { ScenesStudio } = await import(new URL('components/ScenesStudio.js', outdir));

async function mount(element) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => { root.render(element); });
  return { container, unmount: async () => { await act(() => root.unmount()); container.remove(); } };
}

function assertReferences(root) {
  const ids = [...root.querySelectorAll('[id]')].map(node => node.id);
  assert.equal(new Set(ids).size, ids.length, 'every instance has unique IDs');
  for (const svg of root.querySelectorAll('svg[data-ink-factory]')) {
    for (const attribute of ['aria-labelledby', 'aria-describedby']) {
      assert(svg.querySelector(`[id="${svg.getAttribute(attribute)}"]`), `${attribute} resolves inside its own SVG`);
    }
    for (const node of svg.querySelectorAll('[clip-path]')) {
      const id = node.getAttribute('clip-path').match(/^url\(#(.+)\)$/)?.[1];
      assert(svg.querySelector(`clipPath[id="${id}"]`), 'door clip belongs to this instance');
    }
  }
}

test('the ink factory is local SVG, without Hairline, scene-package helpers, or animation dependencies', () => {
  const sources = Object.keys(result.metafile.inputs);
  assert(sources.some(file => file.endsWith('src/new-scenes/factory/FactoryIllustration.jsx')));
  assert(sources.every(file => !/packages\/scenes|hairline|framer-motion/.test(file)), sources.join('\n'));
  const markup = renderToStaticMarkup(h(NewScenesGallery));
  const root = new JSDOM(markup).window.document;
  const tiles = [...root.querySelectorAll('[data-new-scene-tile]')];
  assert.deepEqual(tiles.map(tile => `${tile.dataset.newSceneTile}:${tile.dataset.sceneView}`), ['factory:isometric', 'factory:flat'], 'each scene is an isometric and flat pair');
  assert.equal(root.querySelector('[data-scenes-gallery], [data-factory-variants], [data-hairline-scene], foreignObject, image, iframe, script, animate'), null);
  const parts = {
    isometric: ['feed-silo', 'hall', 'intake-conveyor', 'chimneys', 'hopper', 'sawtooth-roof', 'pistons', 'flywheel', 'output-door', 'output-conveyor', 'dispatch', 'steam'],
    // Pistons stand behind the sawtooth bays, so the front view leaves them out.
    flat: ['sawtooth-roof', 'chimneys', 'hopper', 'intake-conveyor', 'feed-silo', 'hall', 'flywheel', 'output-door', 'output-conveyor', 'dispatch', 'steam', 'ground'],
  };
  for (const tile of tiles) {
    const svg = tile.querySelector('svg[data-ink-factory]');
    assert.equal(svg.dataset.sceneView, tile.dataset.sceneView);
    assert.equal(svg.getAttribute('role'), 'img');
    assert.equal(svg.getAttribute('viewBox'), '0 0 1000 700');
    assert.deepEqual([...svg.querySelectorAll('[data-factory-part]')].map(node => node.dataset.factoryPart), parts[tile.dataset.sceneView]);
    assert.equal(svg.querySelector('text, filter, linearGradient, radialGradient, [stroke-dasharray]'), null, 'no labels, effects, shading, or belt texture');
    assert(svg.querySelectorAll('path').length < 75, 'small-size study stays sparse');
    for (const path of svg.querySelectorAll('path')) {
      assert(path.getAttribute('d')?.length > 5, 'paths are not empty');
      assert(!/NaN|Infinity|undefined/.test(path.getAttribute('d')), 'path coordinates are finite');
    }
  }
  assertReferences(root);
});

test('factory bounds fit the tile and preserve intake-right / output-left staging', () => {
  const { HALL, SILO, OUTPUT, INNER_BELT, DISPATCH, ROOF_BAYS, INTAKE_POINTS, LID_POINTS, roundSolid, project } = geometry;
  const points = [HALL, SILO, OUTPUT, INNER_BELT, DISPATCH, ...ROOF_BAYS].flatMap(part => part.boundary);
  points.push(...INTAKE_POINTS, ...LID_POINTS);
  for (const stack of [{ x: -9, y: -18, top: 70, radius: 3.7 }, { x: 12, y: -18, top: 63, radius: 3.4 }]) {
    points.push(...roundSolid(stack.x, stack.y, 38, stack.top, stack.radius).boundary);
  }
  for (const [x, y] of points) {
    assert(Number.isFinite(x) && Number.isFinite(y));
    assert(x > 60 && x < 940 && y > 40 && y < 650, `drawing point ${x},${y} stays inside the padded frame`);
  }
  assert(project(-86, 0)[0] > project(105, 0)[0], 'intake is on the right');
  assert(project(-86, 0)[1] < project(105, 0)[1], 'output travels toward the foreground');
  const wheelWidth = Math.abs(geometry.wall(-14 - 11.5, 18)[0] - geometry.wall(-14 + 11.5, 18)[0]);
  assert(wheelWidth * 0.32 > 20, 'the flywheel is still over 20px wide at a 320px tile width');
});

test('the flat view fits the tile, stands on one ground line, and keeps the same staging', () => {
  for (const [x, y] of flat.FLAT_POINTS) {
    assert(Number.isFinite(x) && Number.isFinite(y));
    assert(x > 60 && x < 940 && y > 40 && y < 650, `flat point ${x},${y} stays inside the padded frame`);
  }
  assert(flat.front(-86, 0)[0] > flat.front(105, 0)[0], 'intake is on the right, output on the left');
  assert(flat.front(0, 0)[1] === flat.GROUND_Y, 'everything stands on the ground line');
  assert(flat.front(0, 70)[1] < flat.front(0, 38)[1], 'z is up');
});

test('multiple ink studies have isolated SVG names and clips', () => {
  const markup = renderToStaticMarkup(h('div', null, h(FactoryIllustration), h(FactoryIllustration), h(FactoryFlatIllustration), h(FactoryFlatIllustration)));
  const root = new JSDOM(markup).window.document;
  assert.equal(root.querySelectorAll('svg[data-ink-factory]').length, 4);
  assertReferences(root);
});

test('solid accents and outlines share a theme-aware ink token, with flat opaque surfaces', () => {
  const css = readFileSync(new URL('../src/new-scenes/new-scenes.css', import.meta.url), 'utf8');
  assert.match(css, /--ink-scene-surface:\s*var\(--page-bg,\s*#f7f7f7\)/);
  assert.match(css, /\.ink-factory__surface\s*\{\s*fill:\s*var\(--ink-scene-surface/);
  assert.match(css, /\.ink-factory__solid\s*\{\s*fill:\s*currentColor/);
  assert.match(css, /stroke:\s*currentColor/);
  assert.match(css, /vector-effect:\s*non-scaling-stroke/);
  assert(!/gradient|filter:|box-shadow|opacity:|@keyframes|animation:/.test(css));
  const light = css.match(/--ink-scene-ink:\s*(#[\da-f]+)/i)[1];
  const dark = css.match(/html\[data-theme="dark"\][\s\S]*?--ink-scene-ink:\s*(#[\da-f]+)/i)[1];
  const luminance = hex => hex.slice(1).match(/../g).map(part => parseInt(part, 16) / 255)
    .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    .reduce((total, v, i) => total + v * [0.2126, 0.7152, 0.0722][i], 0);
  for (const [ink, surface] of [[light, '#f7f7f7'], [dark, '#1c1c1c']]) {
    const levels = [luminance(ink), luminance(surface)].sort((a, b) => b - a);
    assert((levels[0] + 0.05) / (levels[1] + 0.05) > 12, 'fine ink stays high-contrast in either theme');
  }
});

test('New Scenes opens in grid view, switches layout without replacing artwork, and unmounts on tab exit', async () => {
  const view = await mount(h(ScenesStudio, { active: true, gallery: 'new' }));
  try {
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    assert(gallery, 'the Studio tab loads the local drawing');
    assert.equal(gallery.dataset.layout, 'grid');
    assert.equal(view.container.querySelector('[data-scenes-layout="grid"]').getAttribute('aria-checked'), 'true');
    const svg = view.container.querySelector('svg[data-ink-factory]');
    const thread = view.container.querySelector('[data-scenes-layout="thread"]');
    await act(() => thread.dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
    assert.equal(gallery.dataset.layout, 'thread');
    assert.equal(view.container.querySelector('svg[data-ink-factory]'), svg, 'layout changes retain the drawing');
  } finally { await view.unmount(); }
  assert.equal(document.querySelector('[data-new-scenes-gallery]'), null);
  const inactive = await mount(h(ScenesStudio, { active: false, gallery: 'new' }));
  try { assert.equal(inactive.container.innerHTML, ''); } finally { await inactive.unmount(); }
});
