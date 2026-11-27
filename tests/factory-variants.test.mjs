import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { build } from 'esbuild';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createElement as h, act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { fileURLToPath } from 'node:url';

/*
 * Factory illustration variants live in packages/scenes/src/scenes/factory/variants/<slug>/index.tsx and
 * export `FactoryVariant`. They may redraw the building and its machinery, but the intake blobs and the
 * output avatars must stay identical to the shipped Factory at every frame.
 */
const variantsDir = new URL('../packages/scenes/src/scenes/factory/variants/', import.meta.url);
const slugs = existsSync(variantsDir)
  ? readdirSync(variantsDir).filter(name => statSync(new URL(`${name}/`, variantsDir)).isDirectory() && existsSync(new URL(`${name}/index.tsx`, variantsDir))).sort()
  : [];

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

const outdir = new URL(`../work/factory-variants-test-${process.pid}/`, import.meta.url);
after(() => rmSync(outdir, { recursive: true, force: true }));
await build({
  entryPoints: [
    'packages/scenes/src/index.ts',
    'packages/scenes/src/scenes/FactoryScene.tsx',
    'packages/scenes/src/scenes/factory/timeline.ts',
    ...slugs.map(slug => `packages/scenes/src/scenes/factory/variants/${slug}/index.tsx`),
  ],
  outdir: fileURLToPath(outdir), outbase: 'packages/scenes/src', bundle: true, splitting: true, format: 'esm', platform: 'node',
  packages: 'external', jsx: 'automatic', logLevel: 'silent',
  plugins: [{ name: 'no-css', setup(bundle) {
    bundle.onResolve({ filter: /\.css$/ }, ({ path }) => ({ path, namespace: 'no-css' }));
    bundle.onLoad({ filter: /.*/, namespace: 'no-css' }, () => ({ contents: '', loader: 'js' }));
  } }],
});
const index = await import(new URL('index.js', outdir).href);
const factory = await import(new URL('scenes/FactoryScene.js', outdir).href);
const timeline = await import(new URL('scenes/factory/timeline.js', outdir).href);

async function mount(Scene, progress) {
  const errors = [];
  const original = console.error;
  console.error = (...args) => { errors.push(args.map(String).join(' ')); };
  const container = window.document.createElement('div');
  window.document.body.append(container);
  const root = createRoot(container);
  try {
    await act(async () => { root.render(h(index.SceneProgressOverride.Provider, { value: progress }, h(Scene))); });
    for (let i = 0; i < 5; i++) await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    return { container, errors, unmount: () => act(() => root.unmount()).then(() => container.remove()) };
  } finally { console.error = original; }
}

/** Renames every id (and its references) by order of appearance, so per-instance ids compare equal. */
function normalize(html) {
  const ids = new Map();
  return html.replace(/(id="|url\(#|href="#)([^")]+)/g, (_, prefix, id) => {
    if (!ids.has(id)) ids.set(id, `id${ids.size}`);
    return prefix + ids.get(id);
  });
}

/** Everything the intake and output streams draw: each blob (with its lip clip) and each masked avatar (with its mask). */
function stream(container) {
  const svg = container.querySelector('svg[data-hairline-scene]');
  assert(svg, 'the scene renders a Hairline svg');
  const byId = id => [...svg.querySelectorAll('[id]')].find(node => node.id === id);
  const clipOf = node => {
    const ref = node.getAttribute('clip-path')?.match(/^url\(#(.+)\)$/)?.[1];
    return ref ? byId(ref)?.outerHTML ?? `missing:${ref}` : '';
  };
  const blobs = [...svg.querySelectorAll('[data-factory-blob]')].map(blob => {
    const lip = blob.parentElement?.closest('g[clip-path]');
    return normalize((lip ? clipOf(lip) : 'unclipped') + blob.outerHTML);
  });
  const avatars = [...svg.querySelectorAll('g[mask]')].filter(g => g.querySelector('foreignObject')).map(g => {
    const ref = g.getAttribute('mask').match(/^url\(#(.+)\)$/)[1];
    return normalize((byId(ref)?.outerHTML ?? `missing:${ref}`) + g.outerHTML);
  });
  return { viewBox: svg.getAttribute('viewBox'), blobs, avatars };
}

const { LOOP_MS, RIM_P, T, frac } = timeline;
const PROGRESS = [
  ...Array.from({ length: 24 }, (_, i) => 0.001 + i / 24),
  0.75,
  frac(RIM_P - 0.01), RIM_P, frac(RIM_P + 0.01),
  frac(RIM_P + 3 * T), frac(RIM_P + 3 * T + 0.02),
].map(p => Math.round(p * 1e6) / 1e6);

test('the shipped Factory stream renders deterministically, so variants can be compared to it', async () => {
  for (const p of [0.001, 0.75, RIM_P]) {
    const a = await mount(factory.FactoryScene, p);
    const b = await mount(factory.FactoryScene, p);
    try { assert.deepEqual(stream(b.container), stream(a.container)); } finally { await a.unmount(); await b.unmount(); }
  }
});

for (const slug of slugs) {
  const source = readdirSync(new URL(`${slug}/`, variantsDir), { recursive: true })
    .filter(file => /\.(tsx?|mjs|js)$/.test(file))
    .map(file => readFileSync(new URL(`${slug}/${file}`, variantsDir), 'utf8'))
    .join('\n');

  test(`Factory variant "${slug}" keeps the intake blobs and output avatars identical at every sampled frame`, async () => {
    const mod = await import(new URL(`scenes/factory/variants/${slug}/index.js`, outdir).href);
    assert.equal(typeof mod.FactoryVariant, 'function', 'exports a FactoryVariant component');
    assert.equal(typeof mod.VARIANT_TITLE, 'string', 'exports a short VARIANT_TITLE');
    for (const p of PROGRESS) {
      const base = await mount(factory.FactoryScene, p);
      const next = await mount(mod.FactoryVariant, p);
      try {
        assert.deepEqual(next.errors, [], `no React errors at p=${p}`);
        const want = stream(base.container), got = stream(next.container);
        assert.equal(got.viewBox, want.viewBox, `same camera and frame at p=${p}`);
        assert.equal(got.blobs.length, want.blobs.length, `same number of intake blobs at p=${p}`);
        assert.equal(got.avatars.length, 6, `six output avatars at p=${p}`);
        assert.deepEqual(got.blobs, want.blobs, `intake blobs unchanged at p=${p}`);
        assert.deepEqual(got.avatars, want.avatars, `output avatars and their masks unchanged at p=${p}`);
        assert.equal(next.container.querySelector('svg text, svg image'), null, 'no text or raster images in the figure');
      } finally { await base.unmount(); await next.unmount(); }
    }
  });

  test(`Factory variant "${slug}" is driven only by the scene clock`, () => {
    for (const banned of ['requestAnimationFrame', 'setTimeout', 'setInterval', 'getBoundingClientRect', 'Math.random', 'Date.now', 'performance.now', '@keyframes', 'animation:']) {
      assert(!source.includes(banned), `variant source does not use ${banned}`);
    }
    assert.match(source, /useSceneClock\(LOOP_MS, REST_FRAME\)|useSceneClock\(LOOP_MS,\s*REST_FRAME\)/, 'uses the Factory loop and reduced-motion rest frame');
    assert.equal(LOOP_MS, 6 * 3200, 'the Factory loop is unchanged');
  });
}
