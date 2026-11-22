import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { build } from 'esbuild';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createElement as h, act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';

const sceneDir = new URL('../packages/scenes/src/scenes/', import.meta.url);
const sceneFiles = readdirSync(sceneDir).filter(file => file.endsWith('Scene.tsx')).sort();
const sceneNames = sceneFiles.map(file => file.replace(/Scene\.tsx$/, ''));

const dom = new JSDOM('<!doctype html><div id="root"></div>', { pretendToBeVisual: true });
const { window } = dom;
window.requestAnimationFrame = () => 0;
window.cancelAnimationFrame = () => {};
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
globalThis.window = window;
for (const key of Object.getOwnPropertyNames(window)) {
  if (!(key in globalThis)) Object.defineProperty(globalThis, key, { configurable: true, get: () => window[key] });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// The gallery lazy-loads scene chunks, so the bundle stays on disk until every test has run.
const outdir = new URL(`../work/scenes-test-${process.pid}/`, import.meta.url);
after(() => rmSync(outdir, { recursive: true, force: true }));
await build({
  entryPoints: ['packages/scenes/src/index.ts', ...sceneFiles.map(file => `packages/scenes/src/scenes/${file}`)],
  outdir: outdir.pathname, outbase: 'packages/scenes/src', bundle: true, splitting: true, format: 'esm', platform: 'node',
  packages: 'external', jsx: 'automatic', logLevel: 'silent',
  plugins: [{ name: 'no-css', setup(bundle) {
    bundle.onResolve({ filter: /\.css$/ }, ({ path }) => ({ path, namespace: 'no-css' }));
    bundle.onLoad({ filter: /.*/, namespace: 'no-css' }, () => ({ contents: '', loader: 'js' }));
  } }],
});
const modules = {
  index: await import(new URL('index.js', outdir).href),
  scenes: Object.fromEntries(await Promise.all(sceneNames.map(async name => [name, await import(new URL(`scenes/${name}Scene.js`, outdir).href)]))),
};

async function mount(element) {
  const errors = [];
  const original = console.error;
  console.error = (...args) => { errors.push(args.map(String).join(' ')); };
  const container = window.document.createElement('div');
  window.document.body.append(container);
  const root = createRoot(container);
  try {
    await act(async () => { root.render(element); });
    for (let i = 0; i < 5; i++) await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    return { container, errors, unmount: () => act(() => root.unmount()).then(() => container.remove()) };
  } finally { console.error = original; }
}

const lineArt = container => {
  const svg = container.querySelector('svg[data-hairline-scene]').cloneNode(true);
  svg.querySelectorAll('foreignObject').forEach(node => node.remove());
  return svg.outerHTML;
};

test('the gallery lists every kept scene in its section order, and each one has a source file', () => {
  const { SCENE_SECTIONS } = modules.index;
  assert.deepEqual(SCENE_SECTIONS.map(section => section.title), ['Playground', 'Empty states']);
  assert.deepEqual(SCENE_SECTIONS.flatMap(section => section.tiles.map(tile => tile.label)), [
    '02', '03', '04', '05', '07', '08', '09',
    'AUTOMATIONS · B', 'WORKFLOWS · A', 'WORKFLOWS · B', 'INBOX · A', 'CANVAS · A', 'CANVAS · B',
  ]);
  const listed = SCENE_SECTIONS.flatMap(section => section.tiles.map(tile => tile.scene)).sort();
  assert.deepEqual(listed, [...sceneNames].sort(), 'every scene file is on the gallery, and nothing else');
  for (const name of listed) assert(existsSync(new URL(`${name}Scene.tsx`, sceneDir)), `${name}Scene.tsx exists`);
});

test('scene colours come from overridable tokens with light-theme fallbacks', () => {
  const { HL_COLORS, sceneToken } = modules.index;
  for (const tone of ['plate', 'edge', 'mid', 'lo', 'hi']) {
    assert.equal(HL_COLORS[tone], sceneToken(tone));
    assert.match(HL_COLORS[tone], new RegExp(`^var\\(--omnitar-scene-${tone}, .+\\)$`));
  }
  const source = readdirSync(new URL('../packages/scenes/src/', import.meta.url), { recursive: true })
    .filter(file => /\.tsx?$/.test(file))
    .map(file => readFileSync(new URL(`../packages/scenes/src/${file}`, import.meta.url), 'utf8'))
    .join('\n');
  assert(!/var\(--(background|foreground|border|muted-foreground)/.test(source), 'no Omnigent design tokens remain');
  assert(!/className="[^"]*\b(flex|absolute|grid|rounded-|border-)/.test(source), 'no Tailwind utility classes remain');
});

for (const name of sceneNames) {
  test(`${name} renders frozen frames that move between progress values`, async () => {
    const { SceneProgressOverride } = modules.index;
    const Scene = modules.scenes[name][`${name}Scene`];
    assert.equal(typeof Scene, 'function', `${name}Scene.tsx exports ${name}Scene`);
    const frames = [];
    for (const progress of [0.1, 0.45, 0.8]) {
      const view = await mount(h(SceneProgressOverride.Provider, { value: progress }, h(Scene)));
      try {
        assert.deepEqual(view.errors, [], `${name} at ${progress} logs no React errors`);
        const svg = view.container.querySelector('svg[data-hairline-scene]');
        assert(svg, `${name} draws a hairline scene`);
        assert(svg.getAttribute('aria-label')?.length > 8, `${name} describes itself for assistive tech`);
        assert(svg.querySelectorAll('path').length > 10, `${name} draws its solids`);
        assert(svg.querySelector('foreignObject [data-flat-avatar]'), `${name} stars at least one Omnitar`);
        frames.push(lineArt(view.container));
      } finally { await view.unmount(); }
    }
    assert(new Set(frames).size > 1, `${name}'s line art changes across the loop`);
  });
}

test('the gallery mounts all thirteen tiles with their scenes', async () => {
  const view = await mount(h(modules.index.ScenesGallery));
  try {
    assert.deepEqual(view.errors, []);
    const tiles = [...view.container.querySelectorAll('[data-scene-tile]')];
    assert.equal(tiles.length, 13);
    for (const tile of tiles) assert(tile.querySelector('svg[data-hairline-scene]'), `${tile.dataset.sceneTile} tile renders its scene`);
  } finally { await view.unmount(); }
});
