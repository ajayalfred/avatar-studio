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
import { FLAT_PIXEL_AVATARS } from '../src/pixel-omni/flat-cast.js';
import { FLAT_GROUP_CRITTERS, FLAT_GROUP_CRITTER_SEEDS, OTHER_GROUP_CRITTER_SEEDS, collectionPixelIdentity } from '../src/pixel-omni/collections.js';
import { createPixelIdentity, getPixelArtwork, REPRESENTATIVE_SEEDS } from '../src/pixel-omni/generator.js';
import { renderPixelSvg } from '../src/pixel-omni/export-artwork.js';
import { actionPixelFrame, blinkPixelFrame } from '../src/pixel-omni/activities.js';
import { fitPrimaryPortrait } from '../src/pixel-omni/placement.js';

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
  const { PixelOmni, PixelOmniSpeech, PIXEL_SCENES, PIXEL_EMOTIONS, PIXEL_DETAILS, PIXEL_SIZES } = await imported('index.js');
  const { avatars, originalAvatars, otto } = await imported('avatars/index.js');
  const generator = await imported('generator.js'), output = await imported('export.js'), catalog = await imported('catalog.js');
  assert.equal(avatars.length, 51);
  assert.equal(originalAvatars.length, 25);
  assert.equal(catalog.avatars.length, 51);
  assert(!avatars.some(avatar => avatar.seed === 'agent-6'), 'Fizz is excluded from the primary catalog');
  assert.equal((await imported('avatars/fizz.js')).fizz.name, 'Fizz', 'Fizz remains available through its existing individual import');
  assert.equal(PIXEL_SCENES.length, 17);
  assert.deepEqual(PIXEL_EMOTIONS.map(item => item.id), ['default', 'happy', 'excited', 'curious', 'surprised', 'focused', 'sleepy']);
  const sleepy = new JSDOM(renderToStaticMarkup(h(PixelOmni, { avatar: otto, emotion: 'sleepy', scene: 'reading', animated: false })), { contentType: 'image/svg+xml' });
  assert(sleepy.window.document.querySelector('[data-pixel-emotion-prop] path[d^="M"]'), 'the installed archive includes Sleepy Zzz in server output');
  assert(sleepy.window.document.querySelector('[data-pixel-action] path[d^="M"]'), 'emotion composes with the selected scene in server output');
  sleepy.window.close();
  assert.deepEqual(PIXEL_DETAILS, [16, 12, 8]);
  assert.deepEqual(PIXEL_SIZES, [24, 32, 40, 48, 64, 96, 128]);
  assert.deepEqual(Object.keys(manifest.peerDependencies), ['react','react-dom']);
  assert(!manifest.dependencies, 'the package uses only peer React/ReactDOM');
  const files = execFileSync('tar', ['-tf', archive], { encoding: 'utf8' }).trim().split('\n');
  assert(files.every(file => /^package\/(dist\/|README\.md$|THIRD_PARTY_NOTICES\.txt$|package\.json$)/.test(file)), 'only compiled output, package docs and required license notices are shipped');
  assert(files.includes('package/THIRD_PARTY_NOTICES.txt'),'Lucide license ships in the archive');
  const notices=await readFile(path.join(installed,'THIRD_PARTY_NOTICES.txt'),'utf8');
  assert(notices.includes('ISC License')&&notices.includes('Cole Bemis'),'Lucide and Feather notices remain intact');
  const speech=renderToStaticMarkup(h(PixelOmniSpeech,{avatar:otto,message:'Fetching <account> records',animated:false}));
  assert(speech.includes('Fetching &lt;account&gt; records')&&speech.includes('data-speech-body=')&&!speech.includes('data-speech-arrow='),'installed arrowless speech composition renders safely on the server');

  const canonical = [...FLAT_PIXEL_AVATARS, ...await Promise.all(FLAT_GROUP_CRITTERS.map(async entry =>
    collectionPixelIdentity(await createPixelIdentity(entry.seed))))];
  for (const [index, avatar] of avatars.entries()) {
    const identity = canonical[index];
    assert.equal(avatar.seed, identity.seed);
    assert.equal(avatar.name, identity.name);
    assert.deepEqual(avatar.colors, identity.colors);
    const individual = await imported(`avatars/${avatar.name.toLowerCase()}.js`);
    assert.equal(individual[avatar.name.toLowerCase()], avatar, 'individual and aggregate imports share definitions');
    for (const detail of PIXEL_DETAILS) {
      const art = avatar.frames[detail], { placement, ...unchangedArtwork } = art;
      const original = getPixelArtwork(identity, detail);
      assert.deepEqual(unchangedArtwork, original, `${avatar.name}/${detail} exact canonical pixels, layers, anchors and rim`);
      assert(placement.scale > 0 && Number.isFinite(placement.scale), 'portrait presentation has a finite positive optical scale');
      for (const closed of [false, true]) {
        const raw = blinkPixelFrame(identity, original, closed), placed = blinkPixelFrame(avatar, art, closed);
        assert.deepEqual(placed.pixels, raw.pixels, `${avatar.name}/${detail} keeps every open/blinking native pixel without resampling`);
        assert.deepEqual(placed.layers[0].placement, placement);
        const xs = placed.pixels.map(p => p.x), ys = placed.pixels.map(p => p.y);
        const scaleX = placement.scale * (placement.widthScale ?? 1);
        const left = Math.min(...xs) * scaleX + placement.x, right = (Math.max(...xs) + 1) * scaleX + placement.x;
        const top = Math.min(...ys) * placement.scale + placement.y, bottom = (Math.max(...ys) + 1) * placement.scale + placement.y;
        assert(Math.abs(left - (art.tile - right)) < 1e-9 && Math.abs(top - (art.tile - bottom)) < 1e-9,
          `${avatar.name}/${detail} keeps the full visible outline centered in both blink poses`);
        assert(left >= art.tile * 0.09 - 1e-9 && top >= art.tile * 0.09 - 1e-9 &&
          right <= art.tile * 0.91 + 1e-9 && bottom <= art.tile * 0.91 + 1e-9,
          `${avatar.name}/${detail} keeps its complete open/blinking silhouette inside the 9% safety inset`);
      }
      for (const scene of PIXEL_SCENES.filter(scene => scene.id !== 'default')) assert.deepEqual(
        actionPixelFrame(avatar, art, scene.id, 3),
        actionPixelFrame(identity, scene.id === 'christmas' ? fitPrimaryPortrait(original, identity) : original, scene.id, 3),
        'scene objects retain their corner anchor; Christmas alone follows the fitted crown');
      for (const scene of PIXEL_SCENES) assert.equal(output.pixelSvg(avatar, { detail, scene: scene.id }),
        renderPixelSvg(identity, art, { detail, action: scene.id }), `${avatar.name}/${detail}/${scene.id} canonical still export`);
      const markup = renderToStaticMarkup(h(PixelOmni, { avatar, detail, animated: false }));
      assert(markup.includes(`viewBox="0 0 ${avatar.frames[detail].tile} ${avatar.frames[detail].tile}"`));
    }
  }
  const cat = await generator.createPixelIdentity('agent-87');
  assert.equal(cat.name, 'pink cat');
  for (const detail of PIXEL_DETAILS) assert.deepEqual(cat.frames[detail],
    fitPrimaryPortrait(getPixelArtwork(await createPixelIdentity('agent-87'), detail), cat), 'Other critters use the same optical sizing and centering');
  const otherSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])]
    .filter(seed => !FLAT_GROUP_CRITTER_SEEDS.has(seed));
  assert.equal(otherSeeds.length, 50);
  for (const seed of otherSeeds) {
    const original = await createPixelIdentity(seed), generated = await generator.createPixelIdentity(seed);
    for (const detail of PIXEL_DETAILS) {
      const raw = getPixelArtwork(original, detail), art = generated.frames[detail];
      assert.deepEqual(art, fitPrimaryPortrait(raw, original), `${seed}/${detail}: installed generator uses the shared optical fit`);
      for (const closed of [false, true]) assert.deepEqual(blinkPixelFrame(generated, art, closed).pixels,
        blinkPixelFrame(original, raw, closed).pixels, 'Other critters retain their exact native blink pixels');
      assert.deepEqual(actionPixelFrame(generated, art, 'reading', 3), actionPixelFrame(original, raw, 'reading', 3),
        'Other critter scene objects keep their independent geometry and corner anchor');
      assert.equal(output.pixelSvg(generated, { detail, scene: 'reading' }),
        renderPixelSvg(original, art, { detail, action: 'reading' }), 'installed still exports use the normalized portrait');
    }
  }
  for (const avatar of avatars.filter(avatar => avatar.kind !== 'flat')) assert.deepEqual(
    (await generator.createPixelIdentity(avatar.seed)).frames, avatar.frames, 'Studio seeded primary avatars match individual package imports');
  for (const scene of PIXEL_SCENES) {
    const markup = renderToStaticMarkup(h(PixelOmni, { avatar: otto, scene: scene.id, animated: false }));
    const parsed = new JSDOM(markup, { contentType: 'image/svg+xml' });
    const svg = parsed.window.document.documentElement;
    assert.equal(svg.getAttribute('width'), '48');
    assert.equal(svg.getAttribute('aria-label'), 'Otto');
    if (scene.id !== 'default') assert(svg.querySelector('[data-pixel-action] path[d]:not([d=""])'), 'SSR includes scene objects');
    parsed.window.close();
  }

  const backgroundOptions = { backgroundColor: '#123456', backgroundOpacity: 0.25, backgroundRadius: 0 };
  for (const markup of [renderToStaticMarkup(h(PixelOmni, { avatar: otto, animated: false, ...backgroundOptions })),
    output.pixelSvg(otto, backgroundOptions)]) {
    const parsed = new JSDOM(markup, { contentType: 'image/svg+xml' });
    const tile = parsed.window.document.querySelector('rect');
    assert.equal(tile.getAttribute('fill'), '#123456');
    assert.equal(tile.getAttribute('fill-opacity'), '0.25');
    assert.equal(tile.getAttribute('rx'), '0');
    assert([...parsed.window.document.querySelectorAll('path')].every(node => !node.hasAttribute('opacity') && !node.hasAttribute('fill-opacity')),
      'background transparency does not affect avatar or scene paths');
    parsed.window.close();
  }
  const clamped = new JSDOM(output.pixelSvg(otto, { backgroundOpacity: 2, backgroundRadius: 100 }), { contentType: 'image/svg+xml' });
  assert.equal(clamped.window.document.querySelector('rect').getAttribute('rx'), '11');
  assert.equal(clamped.window.document.querySelector('rect').getAttribute('fill-opacity'), null, 'full opacity is the default');
  clamped.window.close();
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document'), paints = [];
  const context = { globalAlpha: 1, beginPath() {}, roundRect(...args) { this.rounded = args; },
    fill() { paints.push({ color: this.fillStyle, alpha: this.globalAlpha, rounded: this.rounded }); },
    fillRect(x, y, width, height) { paints.push({ alpha: this.globalAlpha, x, y, width, height }); } };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement() {
    return { getContext: () => context, toBlob: callback => callback(new Blob(['png'])) };
  } } });
  try {
    await output.pixelPng(otto, { ...backgroundOptions, scale: 2 });
    assert.deepEqual(paints[0], { color: '#123456', alpha: 0.25, rounded: [0, 0, 44, 44, 0] });
    assert(paints.length > 1 && paints.slice(1).every(paint => paint.alpha === 1), 'PNG foreground pixels remain opaque');
    const milo = avatars.find(avatar => avatar.name === 'Milo');
    for (const detail of PIXEL_DETAILS) {
      paints.length = 0;
      await output.pixelPng(milo, { detail, background: false, scale: 64 });
      const art = milo.frames[detail], pixels = blinkPixelFrame(milo, art, false).pixels;
      const parsed = new JSDOM(output.pixelSvg(milo, { detail, background: false }), { contentType: 'image/svg+xml' });
      const transform = parsed.window.document.querySelector('g[transform]').getAttribute('transform');
      const [, translate, scale] = transform.match(/translate\(([^)]+)\) scale\(([^)]+)\)/);
      const [tx, ty] = translate.split(' ').map(Number), [sx, sy] = scale.split(' ').map(Number);
      assert.equal(sx, sy * 1.08, 'Milo SVG is precisely 8% wider with its accepted height');
      assert.equal(Math.min(...paints.map(p => p.x)), Math.round((Math.min(...pixels.map(p => p.x)) * sx + tx) * 64));
      assert.equal(Math.max(...paints.map(p => p.x + p.width)), Math.round(((Math.max(...pixels.map(p => p.x)) + 1) * sx + tx) * 64));
      assert.equal(Math.min(...paints.map(p => p.y)), Math.round((Math.min(...pixels.map(p => p.y)) * sy + ty) * 64));
      assert.equal(Math.max(...paints.map(p => p.y + p.height)), Math.round(((Math.max(...pixels.map(p => p.y)) + 1) * sy + ty) * 64));
      parsed.window.close();
    }
  } finally {
    if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument); else delete globalThis.document;
  }

  await writeFile(path.join(fixture, 'entry.tsx'), `import { PixelOmni, PixelOmniSpeech, type PixelScene, type PixelOmniSpeechProps } from '@omnitar/pixel';
import { otto } from '@omnitar/pixel/avatars/otto';
import { avatars } from '@omnitar/pixel/avatars';
import { createPixelIdentity } from '@omnitar/pixel/generator';
import { scenes } from '@omnitar/pixel/catalog';
import { pixelSvg, pixelPng } from '@omnitar/pixel/export';
const scene: PixelScene = 'reading';
export const enterprise: PixelScene[] = ['planning', 'fetching-data', 'analyzing', 'writing', 'designing', 'testing', 'evaluating', 'connecting', 'processing', 'paused', 'stopped', 'waiting', 'christmas'];
export const view = <PixelOmni avatar={otto} scene={scene} size={48} animated background
  backgroundColor="#123456" backgroundOpacity={0.5} backgroundRadius={3} aria-label="Reading" />;
export const speaking: PixelOmniSpeechProps = { avatar: otto, message: 'Fetching account records', messageShimmer: true, messageStream: true, messageMaxWidth: 280, speechPosition: 'top', speechTheme: 'light' };
export const speaker = <PixelOmniSpeech {...speaking} containerStyle={{ '--omni-speech-background': '#000' }} />;
export const seeded = createPixelIdentity('agent-87');
export const still = pixelSvg(avatars[0], {scene, backgroundColor: '#123456', backgroundOpacity: 0.5, backgroundRadius: 3});
export const png = () => pixelPng(otto, {detail: 8, scene});
export const available = scenes;
`);
  await symlink(path.join(root, 'node_modules/@types'), path.join(fixture, 'node_modules/@types'), 'dir');
  execFileSync(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '--strict',
    '--jsx', 'react-jsx', '--module', 'NodeNext', '--moduleResolution', 'NodeNext', '--target', 'ES2022',
    '--lib', 'ES2022,DOM', '--skipLibCheck', 'false', 'entry.tsx'], { cwd: fixture, stdio: 'pipe', timeout: 30000 });
  const bundle = await build({ stdin: { contents: "import {PixelOmni} from '@omnitar/pixel'; import {otto} from '@omnitar/pixel/avatars/otto'; export {PixelOmni,otto};",
    resolveDir: fixture }, bundle: true, write: false, metafile: true, format: 'esm', packages: 'bundle',
    external: ['react', 'react-dom', 'react/jsx-runtime'], logLevel: 'silent' });
  assert(Object.keys(bundle.metafile.inputs).every(file => !/generator\.js|atlas|@omnitar\/(react|illustrations|scenes)\//.test(file)),
    'Otto-only consumers do not include the seed atlas or other Omnitar workspaces');
  assert(!bundle.outputFiles[0].text.includes('flat:blob'), 'Otto-only bundles omit unrelated characters');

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
    h(PixelOmni, { avatar: otto, ...props }), h(PixelOmni, { avatar: cat, ...props }))));
  const tick = time => { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback(time)); };
  await render({ animated: false, scene: 'reading' });
  assert.equal(frames.size, 0, 'static mode never schedules animation work');
  await render({ scene: 'reading' });
  assert.equal(frames.size, 1, 'duplicate instances and StrictMode share one clock');
  const svg = doc.querySelector('svg'), eyes = svg.querySelector('[data-pixel-part="eye-left"]');
  assert.equal(svg.querySelector('[data-pixel-blink]').getAttribute('transform'), svg.querySelector('[data-pixel-rest]').getAttribute('transform'),
    'blinking retains the normalized portrait fit');
  tick(0); tick(325);
  assert([...svg.querySelectorAll('[data-pixel-action] path')].every(path => !path.getAttribute('d')), 'layered transports keep the clear midpoint');
  tick(700);
  assert.equal(svg.dataset.pixelState, 'reading');
  assert.equal(svg.querySelector('[data-pixel-transport-avatar]'),null,'the avatar never enters a transport layer');
  const foregroundBefore = svg.querySelector('[data-pixel-action]').innerHTML, clockBefore = [...frames.keys()];
  await render({ scene: 'reading', ...backgroundOptions });
  assert.equal(doc.querySelector('svg'), svg);
  assert.equal(svg.querySelector('[data-pixel-part="eye-left"]'), eyes);
  assert.equal(svg.querySelector('[data-pixel-action]').innerHTML, foregroundBefore);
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
  assert.equal(svg.querySelector('[data-pixel-rest]').style.display, '');
  await render({ scene: 'reading', active: false });
  assert.equal(frames.size, 0, 'inactive mode does not schedule');
  await render({ scene: 'default' });
  assert.equal(frames.size, 1);
  await act(async () => mounted.unmount()); mounted = null;
  assert.equal(frames.size, 0);
  assert.equal(observer.observed.size, 0);
  assert(observer.disconnected);
  console.log('PASS @omnitar/pixel archive: 51 primary avatars, 153 detail frames, preserved Fizz import, all scene exports, SSR, TypeScript, isolated bundles, static/animated switching and StrictMode lifecycle.');
} finally {
  if (mounted) await act(async () => mounted.unmount());
  dom?.window.close();
  for (const [key, descriptor] of saved) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
  }
  await rm(fixture, { recursive: true, force: true });
}
