import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createElement as h, act, StrictMode } from 'react';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import references from './fixtures/pixel-reference.json' with { type: 'json' };
import atlas from '../src/pixel-omni/atlas.generated.json' with { type: 'json' };
import { createPixelIdentity, getPixelArtwork, pixelSvg, PIXEL_SPECIES, REPRESENTATIVE_SEEDS } from '../src/pixel-omni/generator.js';

test('browser generator exactly matches the imported Python pixels and colors at all three detail levels', async () => {
  assert.equal(PIXEL_SPECIES.length, 68);
  assert.equal(atlas.colors.length, 12);
  assert.equal(createHash('sha256').update(await readFile('scripts/pixel-omni/omniicons.py')).digest('hex'), atlas.sourceSha256);
  const species = await Promise.all(REPRESENTATIVE_SEEDS.map(createPixelIdentity));
  assert.deepEqual(species.map(icon => icon.species), PIXEL_SPECIES);
  for (const fixture of references) {
    const identity = await createPixelIdentity(fixture.seed);
    assert.deepEqual(identity, await createPixelIdentity(fixture.seed));
    assert.equal(identity.name, fixture.name);
    assert.equal(identity.background, fixture.colors.bg);
    for (const [role, color] of Object.entries(identity.colors)) assert.equal(color, fixture.colors[role]);
    for (const detail of [16, 12, 8]) {
      const art = getPixelArtwork(identity, detail);
      assert.equal(art.cells.join(''), fixture.grids[detail], `${fixture.seed}/${detail}: every pixel matches Python`);
      assert.equal(art.n, detail === 16 ? 16 : detail + 2);
      const dom = new JSDOM(pixelSvg(identity, { detail, background: false }), { contentType: 'image/svg+xml' });
      try {
        assert.equal(dom.window.document.querySelector('rect'), null, 'transparent exports omit only the pastel tile');
        assert.equal(dom.window.document.querySelector('script, foreignObject, image'), null);
        // Rasterize the exported run paths back to cells independently of the decoder.
        const painted = Array(art.n * art.n).fill('.');
        const roleByColor = new Map(Object.entries(identity.colors).map(([role, color]) => [color, role]));
        for (const path of dom.window.document.querySelectorAll('path')) {
          const role = roleByColor.get(path.getAttribute('fill'));
          for (const match of path.getAttribute('d').matchAll(/M(\d+) (\d+)h(\d+)v1h-(\d+)Z/g)) {
            const [, x, y, width, back] = match.map(Number);
            assert.equal(width, back);
            for (let dx = 0; dx < width; dx++) {
              const index = (y - art.pad) * art.n + x - art.pad + dx;
              assert.equal(painted[index], '.', 'drawn runs never overlap');
              painted[index] = role;
            }
          }
        }
        assert.deepEqual(painted.map(role => role === '.' ? null : identity.colors[role]), art.cells.map(role => role === '.' ? null : identity.colors[role]));
      } finally { dom.window.close(); }
    }
  }
  assert.equal((await createPixelIdentity('agent-87')).name, 'pink cat');
  assert.equal((await createPixelIdentity('hello')).name, 'yellow puffer');
});

test('Pixel Omni displays all species and supports seed input, selection, detail, search and exports', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost:5173/#/pixel-omni' });
  const previous = Object.fromEntries(['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const file = new URL(`../work/pixel-ui-test-${process.pid}.mjs`, import.meta.url);
  let root;
  try {
    const bundle = await build({ entryPoints: ['src/pixel-omni/PixelOmniStudio.jsx'], bundle: true, write: false, format: 'esm', platform: 'node', packages: 'external', jsx: 'automatic', loader: { '.css': 'empty' } });
    await writeFile(file, bundle.outputFiles[0].text);
    const { PixelOmniStudio } = await import(file.href);
    const { createRoot } = await import('react-dom/client');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(h(StrictMode, null, h(PixelOmniStudio))));
    const settle = async check => {
      for (let i = 0; i < 100; i++) {
        await act(async () => new Promise(resolve => setTimeout(resolve, 5)));
        if (check()) return;
      }
      assert.fail('Pixel view did not settle');
    };
    await settle(() => document.querySelectorAll('.pixel-omni-card').length === 68 && document.querySelector('h2').textContent === 'pink cat');
    assert.equal(document.querySelectorAll('.pixel-omni-card svg').length, 68);
    const hero = document.querySelector('.pixel-omni-hero svg');
    await act(async () => document.querySelector('[aria-label="12 × 12"]').click());
    assert.equal(document.querySelector('.pixel-omni-hero svg'), hero, 'detail changes retain the SVG');
    assert.equal(hero.getAttribute('viewBox'), '0 0 16 16');
    await act(async () => document.querySelector('[aria-label="120 seed samples"]').click());
    assert.equal(document.querySelectorAll('.pixel-omni-card').length, 120);
    await act(async () => document.querySelector('.pixel-omni-card').click());
    await settle(() => document.querySelector('h2').textContent === 'green owl');
    const seed = document.querySelector('.pixel-omni-field input');
    const input = (element, value) => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(element, value);
      element.dispatchEvent(new window.Event('input', { bubbles: true }));
    };
    await act(async () => input(seed, 'hello'));
    await settle(() => document.querySelector('h2').textContent === 'yellow puffer');
    const search = document.querySelector('input[type="search"]');
    await act(async () => input(search, 'pink cat'));
    assert.equal(document.querySelectorAll('.pixel-omni-card').length, 1);
    assert.equal(document.querySelector('.pixel-omni-card svg').dataset.pixelAvatar, 'agent-87');
    const background = [...document.querySelectorAll('button')].find(button => button.textContent === 'Tile background');
    await act(async () => background.click());
    assert.equal(document.querySelector('.pixel-omni-hero svg rect'), null);
    const oldUrl = URL.createObjectURL, oldRevoke = URL.revokeObjectURL, oldClick = window.HTMLAnchorElement.prototype.click;
    let download, blob;
    URL.createObjectURL = value => { blob = value; return 'blob:pixel-download'; };
    URL.revokeObjectURL = value => { assert.equal(value, 'blob:pixel-download'); };
    window.HTMLAnchorElement.prototype.click = function () { download = this.download; };
    try {
      await act(async () => [...document.querySelectorAll('button')].find(button => button.textContent === 'Download SVG').click());
      assert.equal(download, 'hello-12.svg');
      assert((await blob.text()).includes('<title>yellow puffer</title>'));
    } finally { URL.createObjectURL = oldUrl; URL.revokeObjectURL = oldRevoke; window.HTMLAnchorElement.prototype.click = oldClick; }
  } finally {
    if (root) await act(async () => root.unmount());
    dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
    await unlink(file).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
});
