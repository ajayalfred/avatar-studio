import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { build } from 'esbuild';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createElement as h, act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { fileURLToPath } from 'node:url';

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
  entryPoints: ['packages/scenes/src/index.ts', 'packages/scenes/src/scenes/factory/layout.ts', 'packages/scenes/src/scenes/factory/timeline.ts', ...sceneFiles.map(file => `packages/scenes/src/scenes/${file}`)],
  outdir: fileURLToPath(outdir), outbase: 'packages/scenes/src', bundle: true, splitting: true, format: 'esm', platform: 'node',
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
    'AUTOMATIONS · B', 'WORKFLOWS · A', 'WORKFLOWS · B', 'INBOX · A', 'CANVAS · A',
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

test('the gallery mounts all twelve tiles with their scenes', async () => {
  const view = await mount(h(modules.index.ScenesGallery));
  try {
    assert.deepEqual(view.errors, []);
    const tiles = [...view.container.querySelectorAll('[data-scene-tile]')];
    assert.equal(tiles.length, 12);
    for (const tile of tiles) assert(tile.querySelector('svg[data-hairline-scene]'), `${tile.dataset.sceneTile} tile renders its scene`);
  } finally { await view.unmount(); }
});

test('New Scenes starts empty and shares no tiles with the library', async () => {
  assert.deepEqual(modules.index.NEW_SCENE_SECTIONS, []);
  const view = await mount(h(modules.index.NewScenesGallery));
  try {
    assert.deepEqual(view.errors, []);
    assert(view.container.querySelector('[data-new-scenes-gallery]'), 'renders the New Scenes gallery');
    assert.equal(view.container.querySelector('[data-scenes-gallery], [data-factory-variants], [data-scene-tile], svg'), null, 'no library scenes, review tiles or drawings');
  } finally { await view.unmount(); }
});

test('Factory masks output behind the walls and releases avatars once they pass the factory', async () => {
  const { SC, END_X, HALL, DOOR, DOOR_OPEN, BELT_OUT, DISPATCH } = await import(new URL('scenes/factory/layout.js', outdir).href);
  const { avatarX, frac, RIM_P, T, V_OUT, LOOP_MS } = await import(new URL('scenes/factory/timeline.js', outdir).href);
  const contains = (path, point) => {
    const inside = (path.getAttribute('d').match(/M[^M]+/g) ?? []).filter(subpath => {
      const points = [];
      let x = 0, y = 0;
      for (const command of subpath.match(/[MLHV][^MLHVZ]+/g) ?? []) {
        const values = command.slice(1).match(/-?\d+(?:\.\d+)?/g).map(Number);
        if (command[0] === 'H') x = values[0];
        else if (command[0] === 'V') y = values[0];
        else [x, y] = values;
        points.push([x, y]);
      }
      let hit = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [x, y] = points[i], [px, py] = points[j];
        if ((y > point[1]) !== (py > point[1]) && point[0] < (px - x) * (point[1] - y) / (py - y) + x) hit = !hit;
      }
      return hit;
    }).length;
    return path.getAttribute('clip-rule') === 'evenodd' ? inside % 2 === 1 : inside > 0;
  };
  const probes = [
    ['open doorway', SC.P(END_X, 0, (BELT_OUT.z1 + DOOR_OPEN) / 2), null],
    ['wall beside the near jamb', SC.P(END_X - 0.5, DOOR.u0 - 2, 16), END_X - DOOR.u0 + 2],
    ['wall beside the far jamb', SC.P(END_X - 0.5, DOOR.u1 + 2, 16), END_X - DOOR.u1 - 2],
    ['wall above the sloped lintel', SC.P(END_X - 0.5, 0, DOOR_OPEN + 2), END_X],
    ['clear output belt', SC.P(DISPATCH.x0 - 10, 0, 16), null],
  ];
  for (const x of [END_X - 8, END_X + 8, END_X + 16, END_X - HALL.y0 + 4]) {
    const progress = frac(RIM_P + 3 * T + (x - END_X) / (V_OUT * LOOP_MS / 1000));
    const view = await mount(h(modules.index.SceneProgressOverride.Provider, { value: progress }, h(modules.scenes.Factory.FactoryScene)));
    try {
      assert.deepEqual(view.errors, []);
      const avatars = [...view.container.querySelectorAll('foreignObject')];
      assert.equal(avatars.length, 6);
      assert.equal(new Set(avatars.map(avatar => avatar.querySelector('[data-part="body"]').getAttribute('fill'))).size, 6, 'all six output avatars keep distinct original colours');
      for (const [k, avatar] of avatars.entries()) {
        const xa = avatarX(k, progress);
        const group = avatar.closest('g[mask]');
        assert(group, 'every output avatar has a factory mask');
        const id = group.getAttribute('mask').match(/^url\(#(.+)\)$/)[1];
        const mask = [...view.container.querySelectorAll('mask')].find(node => node.id === id);
        assert(mask, 'the mask resolves to this scene’s own definition');
        for (const [label, point, depth] of probes) {
          const visible = depth === null || xa >= depth + 2 ? true : xa <= depth - 2 ? false : null;
          let shown = true;
          for (const path of [...mask.children].filter(node => node.localName === 'path')) {
            if (contains(path, point)) shown = path.getAttribute('fill') === '#fff';
          }
          if (visible !== null) assert.equal(shown, visible, `${label} at avatar x=${xa}`);
        }
      }
    } finally { await view.unmount(); }
  }
});

test('Factory blobs keep belt speed then accelerate into the chute with matching outputs', async () => {
  const f = await import(new URL('scenes/factory/timeline.js', outdir).href);
  const { END_X } = await import(new URL('scenes/factory/layout.js', outdir).href);
  const seconds = f.LOOP_MS / 1000;
  const distanceAt = age => f.blobDistance(0, 0, age / seconds);
  const start = f.BLOB_FALL_START_S;
  const step = 0.06;
  const beltStep = distanceAt(start - step) - distanceAt(start - 2 * step);
  assert(Math.abs(beltStep / step - f.V_IN) < 1e-8, 'blobs ride at the belt’s constant speed');
  const firstFall = distanceAt(start + step) - distanceAt(start);
  const secondFall = distanceAt(start + 2 * step) - distanceAt(start + step);
  assert(firstFall > beltStep && secondFall > firstFall, 'the blob accelerates after tipping over the belt');
  assert(f.BLOB_LIFE_S - start < 0.5, 'the entire fall into the chute takes under half a second');
  assert(distanceAt(start + 0.001) - distanceAt(start - 0.001) < 0.03, 'the handoff from the belt has no position jump');
  assert.equal(distanceAt(f.BLOB_LIFE_S + 0.001), null, 'the blob disappears only after completing the chute path');
  const firstRim = f.blobDistance(0, 0, f.RIM_P);
  for (let k = 0; k < 6; k++) {
    const rim = f.blobDistance(k, 0, f.frac(f.RIM_P + k * f.T));
    assert(Math.abs(rim - firstRim) < 1e-8, 'every colour follows the same intake timing');
    const output = f.avatarX(k, f.frac(f.RIM_P + (3 + k) * f.T));
    assert(Math.abs(output - END_X) < 1e-8, 'the matching avatar reaches the door three beats later');
  }
});
