// Exercise the actual installable archive in an isolated consumer. No browser/network.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { createElement as h, StrictMode, act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';

const root = path.resolve('.');
const fixture = await mkdtemp(path.join(tmpdir(), 'illustrations-consumer-'));
const sourceScratch = await mkdtemp(path.join(root, 'work/illustrations-comparison-'));
let dom, view;
try {
  const { version } = JSON.parse(await readFile('packages/illustrations/package.json', 'utf8'));
  const archive = path.resolve(`outputs/omnitar-illustrations-${version}.tgz`);
  await writeFile(path.join(fixture, 'package.json'), JSON.stringify({ name: 'isolated-illustrations-consumer',
    private: true, type: 'module', dependencies: { '@omnitar/illustrations': `file:${archive}`, react: `file:${root}/node_modules/react` } }));
  execFileSync('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', '--cache', path.join(fixture, '.npm-cache')], { cwd: fixture, stdio: 'pipe', timeout: 30000 });
  const files = execFileSync('tar', ['-tf', archive], { encoding: 'utf8' }).trim().split('\n');
  assert(files.every(file => /^package\/(dist\/|README\.md$|package\.json$)/.test(file)), 'the archive is self-contained compiled output');
  const installed = path.join(fixture, 'node_modules/@omnitar/illustrations/dist/');
  const components = await import(pathToFileURL(path.join(installed, 'index.js')));
  const { illustrations, legacyIllustrations } = await import(pathToFileURL(path.join(installed, 'catalog.js')));
  assert.equal(illustrations.length, 41);
  assert.equal(legacyIllustrations.length, 6);
  const allIllustrations = [...illustrations, ...legacyIllustrations];
  assert.equal(allIllustrations.filter(scene => scene.hasAnimation).length, 21);
  assert.equal(Object.keys(components).length, 47);

  // Compare every packaged static SVG to the live canonical React geometry.
  await build({ entryPoints: ['src/new-scenes/illustrations/index.js'], outfile: path.join(sourceScratch, 'canonical.mjs'),
    bundle: true, platform: 'node', format: 'esm', jsx: 'automatic', packages: 'external', logLevel: 'silent' });
  const { INK_SCENES, INK_SCENE_GROUPS, LEGACY_FACTORY_SCENES } = await import(pathToFileURL(path.join(sourceScratch, 'canonical.mjs')));
  function normalize(svg) {
    const doc = new JSDOM(svg, { contentType: 'image/svg+xml' });
    const nodes = [...doc.window.document.querySelectorAll('[id]')];
    const ids = nodes.map((node, index) => [node.id, `id-${index}`]).sort((a, b) => b[0].length - a[0].length);
    for (const node of doc.window.document.querySelectorAll('*')) {
      for (const attr of [...node.attributes]) {
        let value = attr.value;
        for (const [id, replacement] of ids) value = value.replaceAll(id, replacement);
        node.setAttribute(attr.name, value);
      }
    }
    const result = doc.window.document.documentElement.outerHTML;
    doc.window.close(); return result;
  }
  for (const scene of [...INK_SCENES, ...LEGACY_FACTORY_SCENES]) {
    const Component = components[scene.exportName || scene.Illustration.name];
    assert(Component, `${scene.id} has a public component`);
    const artworkScale = INK_SCENE_GROUPS.find(group => group.id === scene.groupId).artworkScale || 1;
    for (const theme of ['light', 'dark']) {
      const props = { theme, ink: theme === 'light' ? '#202020' : '#efeeeb', accent: '#bb96ff',
        surface: theme === 'light' ? '#f7f7f7' : '#1c1c1c', strokeWidth: theme === 'light' ? 1.8 : 1 };
      const packaged = new JSDOM(renderToStaticMarkup(h(Component, props)));
      const svg = packaged.window.document.querySelector('svg');
      const { theme: _theme, ...paints } = props;
      const expected = renderToStaticMarkup(h(scene.Illustration, { ...paints, backdrop: true, size: '100%',
        style: { display: 'block', flexShrink: 0, width: `${artworkScale * 100}%`, height: 'auto' } }));
      assert.equal(normalize(svg.outerHTML), normalize(expected), `${scene.id}/${theme}: canonical artwork, masks and framing are preserved`);
      assert.equal(svg.querySelectorAll('[data-scene-backdrop]').length, 1);
      const requested = new JSDOM(renderToStaticMarkup(h(Component, { ...props, animated: true })));
      assert.equal(requested.window.document.querySelector('[data-animated]').dataset.animated, 'false', 'SSR always produces immediate static artwork');
      requested.window.close(); packaged.window.close();
    }
  }

  await writeFile(path.join(fixture, 'entry.tsx'), `import {createElement} from 'react';
import {DailyBriefing} from '@omnitar/illustrations/daily-briefing';
import {TeamPlanning, type IllustrationProps} from '@omnitar/illustrations';
import {illustrations} from '@omnitar/illustrations/catalog';
const props:IllustrationProps={animated:true,backdrop:false,theme:'dark',size:240,replayKey:2};
export const example=createElement(DailyBriefing,props);
export const still=createElement(TeamPlanning,{animated:false});
export const animated=illustrations.filter(scene=>scene.hasAnimation);
// @ts-expect-error animated must be a boolean
const bad:IllustrationProps={animated:'yes'};
// @ts-expect-error theme is light or dark
const badTheme:IllustrationProps={theme:'night'};
`);
  await writeFile(path.join(fixture, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true,
    module: 'NodeNext', moduleResolution: 'NodeNext', target: 'ES2020', jsx: 'react-jsx', types: [],
    paths: { react: [`${root}/node_modules/@types/react/index.d.ts`], 'react/*': [`${root}/node_modules/@types/react/*`] } }, include: ['entry.tsx'] }));
  execFileSync(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '-p', path.join(fixture, 'tsconfig.json')], { stdio: 'pipe' });

  // Check a single static component's initial import graph cannot pull in motion or Studio.
  await writeFile(path.join(fixture, 'single.js'), "export { TeamPlanning } from '@omnitar/illustrations/team-planning';\n");
  const single = await build({ absWorkingDir: fixture, entryPoints: ['single.js'], outdir: 'bundle',
    bundle: true, format: 'esm', splitting: true, platform: 'browser', metafile: true, logLevel: 'silent' });
  assert(!Object.keys(single.metafile.inputs).some(file => /motion|animated|Studio|Gallery|avatars|media\//.test(file)), 'static per-scene import excludes unrelated artwork and motion');
  const singleCode = await readFile(path.join(fixture, 'bundle/single.js'), 'utf8');
  assert(!singleCode.includes('daily-briefing') && !singleCode.includes('requestAnimationFrame'));
  await writeFile(path.join(fixture, 'lazy.js'), "export { DailyBriefing } from '@omnitar/illustrations/daily-briefing';\n");
  const lazy = await build({ absWorkingDir: fixture, entryPoints: ['lazy.js'], outdir: 'lazy-bundle',
    bundle: true, format: 'esm', splitting: true, platform: 'browser', metafile: true, logLevel: 'silent' });
  const initial = new Set();
  function visit(file) {
    if (initial.has(file)) return; initial.add(file);
    for (const item of lazy.metafile.outputs[file]?.imports || []) if (item.kind !== 'dynamic-import' && !item.external) visit(item.path);
  }
  visit('lazy-bundle/lazy.js');
  for (const file of initial) assert(!(await readFile(path.join(fixture, file), 'utf8')).includes('requestAnimationFrame'), 'animation stays outside the initial bundle');

  dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true });
  globalThis.window = dom.window; globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const frames = new Map(), listeners = new Set(), intersections = new Set();
  let sequence = 0;
  const media = { matches: false, addEventListener: (_event, fn) => listeners.add(fn), removeEventListener: (_event, fn) => listeners.delete(fn) };
  window.matchMedia = () => media;
  window.requestAnimationFrame = fn => { frames.set(++sequence, fn); return sequence; };
  window.cancelAnimationFrame = id => frames.delete(id);
  window.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; intersections.add(this); }
    observe() {} disconnect() { intersections.delete(this); }
  };
  const step = now => { const batch = [...frames.values()]; frames.clear(); batch.forEach(fn => fn(now)); };
  const { createRoot } = await import('react-dom/client');
  view = createRoot(document.getElementById('root'));
  const { DailyBriefing, TeamPlanning } = components;
  const render = element => act(async () => { view.render(h(StrictMode, null, element)); });
  const flushMotion = async count => {
    for (let attempt = 0; attempt < 100 && document.querySelectorAll('[data-animated="true"]').length !== count; attempt++) {
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 10)); });
    }
    assert.equal(document.querySelectorAll('[data-animated="true"]').length, count, 'requested supported animations load');
  };
  await render(h(DailyBriefing)); assert.equal(frames.size, 0);
  await render(h('div', null, h(DailyBriefing, { animated: true }), h(DailyBriefing, { animated: true })));
  await flushMotion(2); assert.equal(frames.size, 2); assert.equal(listeners.size, 2);
  const svg = document.querySelector('svg');
  step(0); step(4200); const before = svg.outerHTML; step(5700); assert.notEqual(svg.outerHTML, before);
  const allIds = [...document.querySelectorAll('[id]')].map(node => node.id);
  assert.equal(new Set(allIds).size, allIds.length, 'duplicate instances namespace every reference');
  await render(h('div', null, h(DailyBriefing, { animated: true, theme: 'dark', accent: '#18a999', backdrop: false }), h(DailyBriefing, { animated: true })));
  assert.equal(document.querySelector('svg'), svg, 'palette and backdrop updates preserve the animated SVG');
  assert.equal(svg.querySelector('[data-scene-backdrop]').style.display, 'none');
  await render(h('div', null, h(DailyBriefing, { animated: false }), h(DailyBriefing, { animated: false })));
  assert.equal(frames.size, 0); assert.equal(listeners.size, 0); assert.equal(intersections.size, 0);
  await render(h(TeamPlanning, { animated: true }));
  assert.equal(frames.size, 0); assert.equal(document.querySelector('[data-animated]').dataset.animated, 'false', 'unsupported motion uses the real static illustration');
  for (const scene of illustrations.filter(scene => scene.groupId === 'factory' && !scene.hasAnimation)) {
    const Component = components[INK_SCENES.find(item => item.id === scene.id).exportName || INK_SCENES.find(item => item.id === scene.id).Illustration.name];
    await render(h(Component, { animated: true }));
    assert.equal(frames.size, 0, `${scene.id}: new static artwork does not start a legacy motion controller`);
    assert.equal(document.querySelector('[data-animated]').dataset.animated, 'false');
    assert(document.querySelector(`[data-ink-scene="${scene.id}"] [data-production-building]`));
  }
  for (const scene of allIllustrations.filter(scene => scene.hasAnimation)) {
    const Component = components[[...INK_SCENES, ...LEGACY_FACTORY_SCENES].find(item => item.id === scene.id).exportName || [...INK_SCENES, ...LEGACY_FACTORY_SCENES].find(item => item.id === scene.id).Illustration.name];
    await render(h(Component, { animated: true, backdrop: false })); await flushMotion(1);
    assert.equal(frames.size, 1); step(0); step(6500);
    const current = document.querySelector('svg');
    assert(!/NaN|Infinity/.test(current.outerHTML));
    assert.equal(current.querySelectorAll('[data-scene-backdrop]').length, 1, 'animated artwork does not receive a duplicate backdrop');
    assert.equal(current.querySelector('[data-scene-backdrop]').style.display, 'none');
    for (const observer of intersections) observer.callback([{ isIntersecting: false }]);
    assert.equal(frames.size, 0);
    for (const observer of intersections) observer.callback([{ isIntersecting: true }]);
    assert.equal(frames.size, 1);
    await render(h(Component, { animated: true, paused: true, replayKey: 1 })); assert.equal(frames.size, 0);
    await render(h(Component, { animated: true, paused: false, replayKey: 1 })); assert.equal(frames.size, 1);
    await render(h(Component, { animated: true, paused: false, replayKey: 2 }));
    media.matches = true; for (const listener of listeners) listener();
    assert.equal(frames.size, 0); const still = current.outerHTML; step(20000); assert.equal(current.outerHTML, still);
    media.matches = false; for (const listener of listeners) listener();
    assert.equal(frames.size, 1);
    await render(null); assert.equal(frames.size, 0); assert.equal(listeners.size, 0); assert.equal(intersections.size, 0);
  }
  console.log('PASS: archive installs offline; 41 current + 6 compatible legacy components/21 animations; 94 canonical SVG comparisons; SSR and TypeScript; per-scene bundles and lazy motion; toggling, themes, backdrop, independent instances, Replay/pause, offscreen/reduced motion, and StrictMode cleanup.');
} catch (error) {
  if (error.stdout) console.error(error.stdout.toString());
  if (error.stderr) console.error(error.stderr.toString());
  throw error;
} finally {
  if (view) await act(() => view.unmount());
  dom?.window.close();
  await rm(fixture, { recursive: true, force: true });
  await rm(sourceScratch, { recursive: true, force: true });
}
