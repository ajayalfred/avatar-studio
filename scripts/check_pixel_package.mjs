// Explicit, opt-in package verification. Never invoked by build or pack.
// Install the real archive in an independent consumer; no browser or network.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createElement as h, StrictMode, act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import { buildPortraitCatalog32 } from '../src/pixel-omni/catalog-32.js';
import { PIXEL_OBJECTS } from '../src/pixel-omni/objects.js';

const root = path.resolve('.'), fixture = await mkdtemp(path.join(tmpdir(), 'pixel-consumer-'));
let dom, mounted;
const saved = new Map();
try {
  const manifest = JSON.parse(await readFile('packages/pixel/package.json', 'utf8'));
  const archive = path.join(root, `outputs/omnitar-pixel-${manifest.version}.tgz`);
  await writeFile(path.join(fixture, 'package.json'), JSON.stringify({ name: 'isolated-pixel-consumer',
    type: 'module', private: true, dependencies: { '@omnitar/pixel': `file:${archive}`, react: `file:${root}/node_modules/react`, 'react-dom': `file:${root}/node_modules/react-dom` } }));
  execFileSync('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', '--cache', path.join(fixture, '.npm-cache')],
    { cwd: fixture, stdio: 'pipe', timeout: 30000 });
  const installed = path.join(fixture, 'node_modules/@omnitar/pixel');
  const imported = entry => import(pathToFileURL(path.join(installed, 'dist', entry)));
  const { PixelOmni, PixelOmniTile, PIXEL_SCENES, PIXEL_EMOTIONS, PIXEL_DENSITY, PIXEL_SIZES } = await imported('index.js');
  const { avatars, otto, pip } = await imported('avatars/index.js');
  const catalog = await imported('catalog.js'), output = await imported('export.js');
  const canonical = await buildPortraitCatalog32();
  assert.equal(avatars.length, 64);
  assert.deepEqual(avatars, canonical, 'package ships the exact 32-grid gallery and all recolors');
  assert.deepEqual(catalog.avatars.map(avatar => avatar.seed), avatars.map(avatar => avatar.seed));
  assert(avatars.every(avatar => avatar.artwork.n === 32 && !avatar.frames && avatar.name !== 'Grid'));
  assert.deepEqual(PIXEL_SCENES.map(({ id }) => id), ['default', ...PIXEL_OBJECTS.map(({ id }) => id), 'christmas']);
  assert.deepEqual(PIXEL_EMOTIONS.map(({ id }) => id), ['default', 'smiling', 'laughing', 'sleeping']);
  assert.equal(PIXEL_DENSITY, 32);
  assert.deepEqual(PIXEL_SIZES, [24, 32, 40, 48, 64, 96, 128]);
  assert.deepEqual(catalog.scenes, PIXEL_SCENES);
  assert.deepEqual(catalog.emotions, PIXEL_EMOTIONS);
  assert.equal(catalog.density, PIXEL_DENSITY);
  assert.deepEqual(catalog.sizes, PIXEL_SIZES);
  assert.deepEqual(Object.keys(manifest.peerDependencies), ['react', 'react-dom']);
  assert(!manifest.dependencies, 'the archive has no runtime dependencies beyond the peers');
  const files = execFileSync('tar', ['-tf', archive], { encoding: 'utf8' }).trim().split('\n');
  assert(files.every(file => /^package\/(dist\/|README\.md$|THIRD_PARTY_NOTICES\.txt$|package\.json$)/.test(file)));
  assert.equal(files.filter(file => /^package\/dist\/avatars\/.*\.js$/.test(file)).length, avatars.length + 1);
  assert(!files.some(file => /(?:grid|generator|atlas)\.js$/.test(file)));
  const notices = await readFile(path.join(installed, 'THIRD_PARTY_NOTICES.txt'), 'utf8');
  assert(notices.includes('ISC License') && notices.includes('Cole Bemis'));

  for (const avatar of avatars) {
    const name = avatar.name.toLowerCase();
    assert.equal((await imported('avatars/' + name + '.js'))[name], avatar);
    assert(Number.isFinite(avatar.artwork.placement.scale) && avatar.artwork.placement.scale > 0);
  }

  for (const { id } of PIXEL_SCENES) {
    const markup = renderToStaticMarkup(h(PixelOmni, { avatar: otto, scene: id, animated: false }));
    const parsed = new JSDOM(markup, { contentType: 'image/svg+xml' });
    const svg = parsed.window.document.documentElement;
    assert.equal(svg.getAttribute('width'), '64');
    assert.equal(svg.getAttribute('viewBox'), '0 0 44 44');
    assert.equal(svg.dataset.pixelState, id);
    if (id === 'default') assert(svg.querySelector('[data-pixel-rest] [data-pixel-role]'));
    else if (id === 'christmas') assert(svg.querySelector('[data-hat-role][d^="M"]'));
    else {
      assert.equal(svg.dataset.pixelObject, id);
      assert(svg.querySelector('[data-object-role][d^="M"]'));
      assert.equal(svg.querySelector('[data-pixel-portrait]').style.display, 'none');
    }
    const still = new JSDOM(output.pixelSvg(otto, { scene: id }), { contentType: 'image/svg+xml' });
    assert(still.window.document.querySelector('path[d^="M"]'));
    assert.equal(still.window.document.documentElement.getAttribute('viewBox'), '0 0 44 44');
    parsed.window.close();
    still.window.close();
  }

  const sleeping = renderToStaticMarkup(h(PixelOmni, { avatar: otto, emotion: 'sleeping', scene: 'christmas', animated: false }));
  const sleepingDom = new JSDOM(sleeping, { contentType: 'image/svg+xml' });
  assert(sleepingDom.window.document.querySelector('[data-emotion-role][d^="M"]'));
  assert(sleepingDom.window.document.querySelector('[data-hat-role][d^="M"]'));
  sleepingDom.window.close();

  const badgeDom = new JSDOM(renderToStaticMarkup(h(PixelOmniTile, {
    avatar: otto, badge: { initials: 'L', label: 'Lead' }, lead: true, theme: 'dark', badgePosition: 'center', animated: false,
  })));
  const badge = badgeDom.window.document.querySelector('.pixel-omni-role-initials');
  assert.equal(badge.textContent, '★L');
  assert.equal(badge.dataset.position, 'center');
  assert.equal(badge.style.color, 'rgb(255, 255, 255)');
  assert.equal(badge.style.background, 'rgb(0, 0, 0)');
  assert.equal(badgeDom.window.document.querySelector('svg').getAttribute('aria-label'), 'Otto, Lead');
  badgeDom.window.close();

  const backgroundOptions = { background: true, backgroundColor: '#123456', backgroundOpacity: 0.25, backgroundRadius: 0 };
  for (const markup of [renderToStaticMarkup(h(PixelOmni, { avatar: otto, animated: false, ...backgroundOptions })),
    output.pixelSvg(otto, backgroundOptions)]) {
    const parsed = new JSDOM(markup, { contentType: 'image/svg+xml' });
    const tile = parsed.window.document.querySelector('rect');
    assert.equal(tile.getAttribute('fill'), '#123456');
    assert.equal(tile.getAttribute('fill-opacity'), '0.25');
    assert.equal(tile.getAttribute('rx'), '0');
    parsed.window.close();
  }

  const renderedGlow = new JSDOM(renderToStaticMarkup(h(PixelOmni, {
    avatar: otto, animated: false, background: true,
  })), { contentType: 'image/svg+xml' });
  const exportedGlow = new JSDOM(output.pixelSvg(otto, { background: true }), { contentType: 'image/svg+xml' });
  const otherGlow = new JSDOM(output.pixelSvg(pip, { background: true }), { contentType: 'image/svg+xml' });
  const backdrop = doc => doc.window.document.querySelector('path[data-pixel-background]');
  assert.equal(backdrop(renderedGlow).getAttribute('d'), backdrop(exportedGlow).getAttribute('d'));
  assert.notEqual(backdrop(exportedGlow).getAttribute('d'), backdrop(otherGlow).getAttribute('d'));
  assert(backdrop(renderedGlow).getAttribute('filter'), 'the live backdrop diffuses the seeded path');
  assert(exportedGlow.window.document.querySelector('feGaussianBlur'), 'the still export retains the diffusion filter');
  assert(exportedGlow.window.document.documentElement.getAttribute('viewBox').startsWith('-'),
    'the standalone export leaves room for the glow beyond the portrait tile');
  for (const doc of [renderedGlow, exportedGlow, otherGlow]) doc.window.close();

  const pngEnvironment = {
    document: Object.getOwnPropertyDescriptor(globalThis, 'document'),
    Image: Object.getOwnPropertyDescriptor(globalThis, 'Image'),
  };
  let painted;
  const canvas = {
    getContext: () => ({ drawImage(image) { painted = image.markup; } }),
    toBlob: callback => callback(new Blob(['png'], { type: 'image/png' })),
  };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => canvas } });
  Object.defineProperty(globalThis, 'Image', { configurable: true, value: class {
    async decode() {
      const response = await fetch(this.src);
      this.markup = await response.text();
    }
  } });
  try {
    const png = await output.pixelPng(otto, { scale: 2, scene: 'thinking', ...backgroundOptions });
    assert.equal(png.type, 'image/png');
    assert.equal(canvas.width, 88);
    assert.equal(canvas.height, 88);
    assert.equal(painted, output.pixelSvg(otto, { size: 88, scene: 'thinking', ...backgroundOptions }));
  } finally {
    for (const [key, descriptor] of Object.entries(pngEnvironment)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }

  await writeFile(path.join(fixture, 'entry.tsx'), `import { PixelOmni, PixelOmniTile, type PixelScene, type PixelEmotion } from '@omnitar/pixel';
import { otto } from '@omnitar/pixel/avatars/otto';
import { avatars } from '@omnitar/pixel/avatars';
import { scenes, emotions, sizes, density } from '@omnitar/pixel/catalog';
import { pixelSvg, pixelPng } from '@omnitar/pixel/export';
const scene: PixelScene = 'pull-requests';
const emotion: PixelEmotion = 'smiling';
export const view = <PixelOmni avatar={otto} scene={scene} size={48} animated background
  backgroundColor="#123456" backgroundOpacity={0.5} backgroundRadius={3} />;
export const lead = <PixelOmniTile avatar={otto} emotion={emotion} badge={{ initials: 'L' }} lead badgeColor="light" theme="dark" />;
export const still = pixelSvg(avatars[0], { scene, background: true, backgroundColor: '#123456', backgroundOpacity: 0.5 });
export const png = () => pixelPng(otto, { scale: 2, emotion });
export const available = { scenes, emotions, sizes, density };
`);
  await symlink(path.join(root, 'node_modules/@types'), path.join(fixture, 'node_modules/@types'), 'dir');
  execFileSync(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '--strict',
    '--jsx', 'react-jsx', '--module', 'NodeNext', '--moduleResolution', 'NodeNext', '--target', 'ES2022',
    '--lib', 'ES2022,DOM', '--skipLibCheck', 'false', 'entry.tsx'], { cwd: fixture, stdio: 'pipe', timeout: 30000 });
  const bundle = await build({ stdin: { contents: "import {PixelOmni} from '@omnitar/pixel'; import {otto} from '@omnitar/pixel/avatars/otto'; export {PixelOmni,otto};",
    resolveDir: fixture }, bundle: true, write: false, metafile: true, format: 'esm', packages: 'bundle',
    external: ['react', 'react-dom', 'react/jsx-runtime'], logLevel: 'silent' });
  assert(Object.keys(bundle.metafile.inputs).every(file => !/generator\.js|atlas|@omnitar\/(react|illustrations|scenes)\//.test(file)));
  assert(!bundle.outputFiles[0].text.includes('flat:blob'), 'individual imports omit unrelated characters');

  // A simulated DOM checks React ownership/cleanup without starting a browser.
  dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true });
  const win = dom.window, doc = win.document, frames = new Map();
  let next = 0, observer, hidden = false;
  win.requestAnimationFrame = callback => { frames.set(++next, callback); return next; };
  win.cancelAnimationFrame = id => frames.delete(id);
  const media = new win.EventTarget(); media.matches = false; win.matchMedia = () => media;
  Object.defineProperty(doc, 'hidden', { get: () => hidden });
  win.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; this.observed = new Set(); observer = this; }
    observe(svg) { this.observed.add(svg); }
    unobserve(svg) { this.observed.delete(svg); }
    disconnect() { this.disconnected = true; }
  };
  for (const [key, value] of Object.entries({ window: win, document: doc, navigator: win.navigator, IS_REACT_ACT_ENVIRONMENT: true })) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  }
  const { createRoot } = await import('react-dom/client');
  mounted = createRoot(doc.getElementById('root'));
  const render = props => act(async () => mounted.render(h(StrictMode, null,
    h(PixelOmni, { avatar: otto, ...props }), h(PixelOmni, { avatar: pip, ...props }))));
  const tick = time => { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback(time)); };
  await render({ animated: false, scene: 'default' });
  assert.equal(frames.size, 0, 'static mode never schedules animation work');
  await render({ scene: 'reading' });
  assert.equal(frames.size, 1, 'duplicate instances and StrictMode share one clock');
  const svg = doc.querySelector('svg'), eyes = svg.querySelector('[data-pixel-part="eye-left"]');
  assert.equal(svg.querySelector('[data-pixel-blink]').getAttribute('transform'), svg.querySelector('[data-pixel-rest]').getAttribute('transform'),
    'blinking retains the normalized portrait fit');
  tick(0); tick(276);
  assert([...svg.querySelectorAll('[data-pixel-scene-drawing] path')].every(path => !path.getAttribute('d')), 'layered transports keep the clear midpoint');
  tick(700);
  assert.equal(svg.dataset.pixelState, 'reading');
  assert.equal(svg.querySelector('[data-pixel-portrait]').style.display, 'none', 'activity replaces the portrait');
  const foregroundBefore = svg.querySelector('[data-pixel-scene-drawing]').innerHTML, clockBefore = [...frames.keys()];
  await render({ scene: 'reading', ...backgroundOptions });
  assert.equal(doc.querySelector('svg'), svg);
  assert.equal(svg.querySelector('[data-pixel-part="eye-left"]'), eyes);
  assert.equal(svg.querySelector('[data-pixel-scene-drawing]').innerHTML, foregroundBefore);
  assert.deepEqual([...frames.keys()], clockBefore, 'background styling does not restart playback');
  assert.equal(svg.querySelector('rect').getAttribute('fill-opacity'), '0.25');
  assert.equal(svg.querySelector('rect').getAttribute('rx'), '0');
  assert.equal(svg.dataset.pixelState, 'reading');
  await render({ scene: 'processing', size: 64, background: false });
  assert.equal(doc.querySelector('svg'), svg);
  assert.equal(svg.querySelector('[data-pixel-part="eye-left"]'), eyes);
  tick(1400); tick(2100);
  assert.equal(svg.dataset.pixelState, 'processing');
  hidden = true; doc.dispatchEvent(new win.Event('visibilitychange'));
  assert.equal(frames.size, 0);
  hidden = false; doc.dispatchEvent(new win.Event('visibilitychange'));
  assert.equal(frames.size, 1);
  observer.callback([...doc.querySelectorAll('svg')].map(target => ({ target, isIntersecting: false })));
  assert.equal(frames.size, 0, 'offscreen instances stop scheduling');
  observer.callback([...doc.querySelectorAll('svg')].map(target => ({ target, isIntersecting: true })));
  assert.equal(frames.size, 1);
  media.matches = true; media.dispatchEvent(new win.Event('change'));
  assert.equal(frames.size, 0, 'reduced motion stops scheduling');
  media.matches = false; media.dispatchEvent(new win.Event('change'));
  await render({ scene: 'searching', animated: false });
  assert.equal(frames.size, 0);
  assert.equal(svg.dataset.pixelState, 'searching');
  assert.equal(svg.querySelector('[data-pixel-portrait]').style.display, 'none');
  await render({ scene: 'reading', active: false });
  assert.equal(frames.size, 0, 'inactive mode does not schedule');
  await render({ scene: 'default' });
  assert.equal(frames.size, 1);
  const liveFace = svg.querySelector('[data-pixel-blink]');
  let sawOpenGlance = false;
  for (let time = 3000; time < 18000 && !sawOpenGlance; time += 60) {
    tick(time);
    sawOpenGlance = svg.dataset.pixelBlink === 'open' && liveFace.style.display === '';
  }
  assert(sawOpenGlance, 'the idle actor uses a separate eye pose between blinks');
  await render({ scene: 'default', animated: false });
  assert.equal(doc.querySelector('svg'), svg);
  assert.equal(liveFace.style.display, 'none', 'still mode restores the original resting eyes');
  assert.equal(frames.size, 0);
  await render({ scene: 'default' });
  await act(async () => mounted.unmount()); mounted = null;
  assert.equal(frames.size, 0);
  assert.equal(observer.observed.size, 0);
  assert(observer.disconnected);
  console.log('PASS @omnitar/pixel archive: 64 authored 32-grid avatars, scene SVGs, role badges, SSR, TypeScript, isolated imports and shared motion lifecycle.');
} finally {
  if (mounted) await act(async () => mounted.unmount());
  dom?.window.close();
  for (const [key, descriptor] of saved) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
  }
  await rm(fixture, { recursive: true, force: true });
}
