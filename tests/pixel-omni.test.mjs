import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createElement as h, act, StrictMode } from 'react';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import references from './fixtures/pixel-reference.json' with { type: 'json' };
import atlas from '../src/pixel-omni/atlas.generated.json' with { type: 'json' };
import { createPixelIdentity, getPixelArtwork, pixelSvg, pixelPng, PIXEL_SPECIES, REPRESENTATIVE_SEEDS } from '../src/pixel-omni/generator.js';
import { FLAT_PIXEL_AVATARS, FLAT_PIXEL_DETAILS } from '../src/pixel-omni/flat-cast.js';
import { FLAT_GROUP_CRITTERS, collectionPixelIdentity } from '../src/pixel-omni/collections.js';
import flatPixels from '../src/pixel-omni/flat-cast.generated.json' with { type: 'json' };
import { PIXEL_OBJECTS } from '../src/pixel-omni/objects.js';
import preserved from './fixtures/pixel-cast-v4-preserved.json' with { type: 'json' };

test('silhouette refinements preserve all nine keepers and the intended facial layers', () => {
  const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  assert.equal(Object.keys(preserved.protectedAvatars).length, 9);
  for (const avatar of flatPixels.avatars) {
    if (preserved.protectedAvatars[avatar.id]) {
      assert.equal(hash(avatar), preserved.protectedAvatars[avatar.id], `${avatar.name} remains exactly unchanged`);
    } else {
      const body = avatar.layers[8].body;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        if (x === 0 || y === 0 || x === 7 || y === 7) {
          assert(['.', 'o'].includes(body[y * 8 + x]), `${avatar.name}/8 keeps its external rim around the body`);
        }
      }
    }
    const face = FLAT_PIXEL_DETAILS.map(n => ['cheeks', 'eye-left', 'eye-right', 'mouth'].map(part => avatar.layers[n][part]));
    assert.equal(hash(face), preserved.facialOverrides?.[avatar.id]?.sha256 || preserved.facialLayers[avatar.id], `${avatar.name} retains its intended face at every detail`);
  }
  const gemma = flatPixels.avatars.find(avatar => avatar.name === 'Gemma');
  const clover = flatPixels.avatars.find(avatar => avatar.name === 'Clover');
  assert.notEqual(gemma.layers[8].body, clover.layers[8].body, 'coarse diamond and clover retain distinct contours');
  const refined = flatPixels.avatars.filter(avatar => !preserved.protectedAvatars[avatar.id]);
  for (const detail of FLAT_PIXEL_DETAILS) {
    assert.equal(new Set(refined.map(avatar => avatar.grids[detail])).size, refined.length, `all sixteen refined portraits stay distinct at ${detail} detail`);
  }
});

test('all 25 Flat 2D counterparts retain canonical identities, colors and whole-pixel artwork', async () => {
  const canonical = JSON.parse(await readFile('src/avatar/catalog.generated.json', 'utf8')).avatars;
  assert.equal(FLAT_PIXEL_AVATARS.length, 25);
  assert.deepEqual(FLAT_PIXEL_DETAILS, [16, 12, 8]);
  assert.deepEqual(FLAT_PIXEL_AVATARS.map(({id, name, color}) => ({id, name, color})), canonical.map(({id, name, color}) => ({id, name, color})));
  for (const [i, icon] of FLAT_PIXEL_AVATARS.entries()) {
    assert.equal(flatPixels.avatars[i].sourceSvgSha256, createHash('sha256').update(canonical[i].svg).digest('hex'));
    assert.equal(icon.colors.b, canonical[i].color);
    for (const detail of FLAT_PIXEL_DETAILS) {
      const art = getPixelArtwork(icon, detail);
      assert.equal(art.cells.length, detail * detail);
      assert(art.cells.includes('i') && art.cells.includes('b') && art.cells.includes('o'));
      assert(art.cells.every(role => ['.', 'b', 'o', 'i', 'l', 'd', 'w', 'p'].includes(role)), 'art uses whole-pixel palette roles');
      if (detail === 16) {
        assert.equal(art.tile, 22, 'Flat 2D avatars reserve one extra grid pixel of padding on every side');
        assert(art.layers[0].cells.filter(role => role === 'l').length <= 8, `${icon.name} keeps body accents quiet`);
      }
      if (icon.id === 'starfish') assert(!art.layers[0].cells.includes('l'), 'Otto has no eyebrow-like crown highlight bars');
      assert.deepEqual(art.layers.map(layer => layer.id), ['body', 'cheeks', 'eye-left', 'eye-right', 'mouth']);
      const composed = Array(detail * detail).fill('.');
      for (const layer of art.layers) layer.cells.forEach((role, index) => {
        if (role === '.') return;
        if (layer.id !== 'body') assert.notEqual(art.layers[0].cells[index], '.', 'facial pixels stay inside the permanent body');
        composed[index] = role;
      });
      assert.deepEqual(composed, art.cells, 'independent face layers compose to the PNG export pixels');
      assert.equal(art.anchors['eye-left'].x + art.anchors['eye-right'].x, detail, 'eye anchors stay balanced');
      assert.equal(art.anchors['eye-left'].y, art.anchors['eye-right'].y);
      assert(art.layers[0].cells.every(role => !['i', 'w', 'p'].includes(role)), 'hiding the eyes/mouth reveals a clean underlying body');
      if (!['bean', 'asymmetric-triangle'].includes(icon.id)) {
        // Otto's eye shapes stay mirrored; both specular glints face right.
        const symmetricRole = role => icon.id === 'starfish' && role === 'w' ? 'i' : role;
        for (let y = 0; y < detail; y++) for (let x = 0; x < detail / 2; x++) {
          assert.equal(symmetricRole(art.cells[y * detail + x]), symmetricRole(art.cells[y * detail + detail - 1 - x]), `${icon.name}/${detail}: bilateral symmetry`);
        }
      }
      assert(art.cells.every(role => role === '.' || /^#[0-9a-f]{6}$/i.test(icon.colors[role])));
      assert(art.pad >= 1, 'transparent tile padding keeps the external outline clear of every canvas edge');
      const xml = new JSDOM(pixelSvg(icon, {detail, background: false}), {contentType: 'image/svg+xml'});
      try {
        assert.equal(xml.window.document.querySelector('title').textContent, icon.name);
        assert.equal(xml.window.document.querySelector('rect, image, filter, script, foreignObject'), null);
        for (const p of xml.window.document.querySelectorAll('path')) assert(/^(M\d+ \d+h\d+v1h-\d+Z)+$/.test(p.getAttribute('d')));
        assert.deepEqual([...xml.window.document.querySelectorAll('[data-pixel-part]')].map(node => node.dataset.pixelPart), art.layers.map(layer => layer.id));
        const painted = Array(art.tile * art.tile).fill(null);
        for (const p of xml.window.document.querySelectorAll('path')) {
          for (const match of p.getAttribute('d').matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+Z/g)) {
            const [, x, y, width] = match.map(Number);
            for (let dx = 0; dx < width; dx++) {
              assert(x + dx >= 0 && x + dx < art.tile && y >= 0 && y < art.tile, 'every complete outline pixel fits the padded tile');
              painted[y * art.tile + x + dx] = p.getAttribute('fill');
            }
          }
        }
        const expected = Array(art.tile * art.tile).fill(null);
        art.cells.forEach((role, i) => { if (role !== '.') expected[(Math.floor(i / art.n) + art.pad) * art.tile + i % art.n + art.pad] = icon.colors[role]; });
        for (const p of flatPixels.avatars[i].overflow?.[detail] || []) expected[(p.y + art.pad) * art.tile + p.x + art.pad] = icon.colors[p.role];
        assert.deepEqual(painted, expected, 'layered SVG paints the whole source grid plus its padded rim pixels');
      } finally { xml.window.close(); }
    }
  }
  for (const detail of FLAT_PIXEL_DETAILS) {
    const otto = getPixelArtwork(FLAT_PIXEL_AVATARS.find(icon => icon.name === 'Otto'), detail);
    const pip = getPixelArtwork(FLAT_PIXEL_AVATARS.find(icon => icon.name === 'Pip'), detail);
    const nimbus = getPixelArtwork(FLAT_PIXEL_AVATARS.find(icon => icon.name === 'Nimbus'), detail);
    const glyph = (art, part) => {
      const points = art.layers.find(layer => layer.id === part).cells.flatMap((role, i) => role === '.' ? [] : [{ x: i % art.n, y: Math.floor(i / art.n), role }]);
      const left = Math.min(...points.map(p => p.x)), top = Math.min(...points.map(p => p.y));
      return points.map(p => ({ x: p.x - left, y: p.y - top, role: p.role }));
    };
    for (const part of ['eye-left', 'eye-right']) {
      const expected=detail===8?[{x:0,y:0,role:'i'}]:[
        {x:0,y:0,role:'i'}, {x:1,y:0,role:'w'},
        {x:0,y:1,role:'i'}, {x:1,y:1,role:'i'},
      ];
      assert.deepEqual(glyph(otto,part),expected,'Otto’s eye highlights both face upper-right');
      assert.equal(otto.anchors[part].y, pip.anchors[part].y - 1, 'Otto’s eyes sit higher above the lower-leg notch');
    }
    assert.deepEqual(glyph(otto, 'mouth'), glyph(nimbus, 'mouth'), 'Otto keeps Nimbus’s upward-curving smile');
    assert.equal(otto.anchors.mouth.y, nimbus.anchors.mouth.y - 1, 'Otto’s smile is raised clear of its lower legs');
    const art = getPixelArtwork(FLAT_PIXEL_AVATARS.find(icon => icon.id === 'ring'), detail);
    const holeY = Math.round(detail / 2 - 75 / (360 / detail) - .5);
    assert.equal(art.cells[holeY * detail + detail / 2], '.', `Orbit retains its transparent opening at ${detail}px`);
  }
  assert.equal(FLAT_PIXEL_AVATARS[0].background,(await createPixelIdentity('agent-87')).background,'Otto uses pink cat’s exact blue background');
});

test('browser generator preserves imported pixels and colors outside the Sundae and Juno refinements', async () => {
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
      if (fixture.seed === 'agent-2' && detail !== 8) {
        const coneStart = art.n * (detail === 16 ? 9 : 7);
        assert.equal(art.cells.slice(0, coneStart).join(''), fixture.grids[detail].slice(0, coneStart), 'Sundae retains the exact original scoop and face');
        assert(art.cells.slice(coneStart).every(role => ['.', 'O', 'A'].includes(role)), 'Sundae has one plain cone without drips or speckles');
        for (let y = coneStart / art.n; y < art.n; y++) {
          const row = art.cells.slice(y * art.n, (y + 1) * art.n);
          assert.deepEqual(row, [...row].reverse(), 'the simplified cone stays symmetric');
        }
      } else if (fixture.seed === 'agent-4') {
        const [stripe, ...rows] = {
          16: [10, '.OBBBBEBBEBBBBO.', '..OBOBOEEOBOBO..'],
          12: [8, '.OBBBEBBEBBBO.', '.OBOBOEEOBOBO.'],
          8: [6, '.OBBEEBBO.'],
        }[detail];
        const original = fixture.grids[detail];
        const expected = original.slice(0, stripe * art.n) + rows.join('') + original.slice((stripe + rows.length) * art.n);
        assert.equal(art.cells.join(''), expected, `${fixture.seed}/${detail}: only the stripe and smile pixels change`);
      } else {
        assert.equal(art.cells.join(''), fixture.grids[detail], `${fixture.seed}/${detail}: every pixel matches Python`);
      }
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

test('PNG exports retain every source pixel including Otto’s complete arm rims', async () => {
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document');
  const painted=new Map();
  const ctx={fillStyle:'',fillRect(x,y,w,h){assert.equal(w,1);assert.equal(h,1);painted.set(`${x}:${y}`,this.fillStyle);}};
  globalThis.document={createElement(){return {getContext:()=>ctx,toBlob:callback=>callback(new Blob())};}};
  try{
    for(const icon of [FLAT_PIXEL_AVATARS[0],FLAT_PIXEL_AVATARS[1],await createPixelIdentity('agent-87')])for(const detail of[16,12,8]){
      painted.clear();
      await pixelPng(icon,{detail,scale:1,background:false});
      const art=getPixelArtwork(icon,detail);
      const expected=new Map();
      art.cells.forEach((role,i)=>{if(role!=='.')expected.set(`${i%art.n+art.pad}:${Math.floor(i/art.n)+art.pad}`,icon.colors[role]);});
      for(const p of (icon.kind==='flat'?flatPixels.avatars.find(a=>a.id===icon.id).overflow?.[detail]:[])||[])expected.set(`${p.x+art.pad}:${p.y+art.pad}`,icon.colors[p.role]);
      assert.deepEqual(painted,expected,'default PNG uses the same complete silhouette as SVG and playback');
    }
  }finally{if(previous)Object.defineProperty(globalThis,'document',previous);else delete globalThis.document;}
});

test('curated critters keep their seed artwork with single-word display names', async () => {
  assert.equal(FLAT_GROUP_CRITTERS.length,26);
  assert.equal(new Set(FLAT_GROUP_CRITTERS.map(icon=>icon.seed)).size,26);
  for(const entry of FLAT_GROUP_CRITTERS){
    const original=await createPixelIdentity(entry.seed),icon=collectionPixelIdentity(original);
    assert.equal(icon.name,entry.name);
    assert.equal(icon.originalName,original.name);
    assert.equal(icon.seed,original.seed);
    for(const detail of [16,12,8])assert.equal(getPixelArtwork(icon,detail),getPixelArtwork(original,detail),'curated names retain the original sprite pixels');
    const {name,originalName,...rest}=icon;
    assert.deepEqual({...rest,name:originalName},original,'curated critters only change their display name');
  }
});

test('Pixel Omni keeps the gallery grids, size menu and unified Scenes controls', async () => {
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
    const previewHeading = () => document.querySelector('.pixel-omni-preview-heading h2').textContent;
    const readyNames = [
      'Otto', 'Sol', 'Clover', 'Pip', 'Blob', 'Mochi', 'Misty', 'Gooey',
      'Gemma', 'Ruby', 'Dewey', 'Tilda', 'Bean', 'Brio', 'Squircle', 'Puff',
      'Milo', 'Felix', 'Hugo', 'Penny', 'Echo', 'Inky', 'Tango', 'Ollie', 'Boo', 'Wisp',
      'Juno', 'Faye', 'Cora', 'Amie', 'Axel', 'Roary',
    ];
    const cardsPerBody = 2;
    const primaryNames = [...FLAT_PIXEL_AVATARS, ...FLAT_GROUP_CRITTERS].map(icon => icon.name);
    const otherCount = 50;
    const portraitCount = readyNames.length * cardsPerBody + primaryNames.length + otherCount;
    await settle(() => document.querySelectorAll('.pixel-omni-card [data-pixel-avatar]').length === portraitCount && previewHeading() === 'Otto');
    assert.equal(document.querySelector('[aria-label="64 pixels"]').getAttribute('aria-pressed'), 'true', 'Pixel Omni starts with the 64px segment selected');
    assert([...document.querySelectorAll('.pixel-omni-card svg')].every(svg => svg.getAttribute('width') === '64'), 'all gallery tiles use the 64px default');
    const readyGroup = document.querySelector('[aria-label="32 × 32 avatars"]');
    const flatGroup = document.querySelector('[aria-label="16 × 16 avatars"]');
    const otherGroup = document.querySelector('[aria-label="Other critters · 16 × 16"]');
    const [gridCard, ...readyCards] = readyGroup.querySelectorAll('.pixel-omni-card');
    assert.equal(gridCard.querySelector('.pixel-omni-card-name').textContent, 'Grid');
    const displayedNames = readyCards.map(card => card.querySelector('.pixel-omni-card-name').textContent);
    assert.equal(displayedNames[0], 'Otto');
    assert(!displayedNames.includes('Rivet'), 'Rivet is omitted with its 32-grid pair');
    assert.equal(new Set(displayedNames).size, readyCards.length, 'originals and recolors have distinct names');
    const bodyFill = '[data-pixel-part="body"] [data-pixel-role="b"]';
    const cardsBySeed = new Map(readyCards.map(card => [card.querySelector('[data-pixel-avatar]').dataset.pixelAvatar, card]));
    const originalCards = [...cardsBySeed].filter(([seed]) => !seed.startsWith('recolor:'));
    assert.deepEqual(originalCards.map(([, card]) => card.querySelector('.pixel-omni-card-name').textContent).sort(), [...readyNames].sort());
    for (const [bodySeed, body] of originalCards) {
      const copies = [...cardsBySeed].filter(([seed]) => seed.startsWith(`recolor:${bodySeed}:`));
      assert.equal(copies.length, cardsPerBody - 1, `${bodySeed} has one recolor`);
      const [, copy] = copies[0];
      assert.notEqual(body.querySelector(bodyFill).getAttribute('fill').toLowerCase(),
        copy.querySelector(bodyFill).getAttribute('fill').toLowerCase(), `${bodySeed} has a distinct recolor`);
    }
    const groupNames=[...flatGroup.querySelectorAll('.pixel-omni-card-name')].map(node=>node.textContent);
    assert.deepEqual(groupNames, primaryNames);
    assert([...document.querySelectorAll('.pixel-omni-card-name')].every(node => /^[a-z]+$/i.test(node.textContent)),
      'every gallery card has a one-word name');
    assert.equal(document.querySelector('.pixel-omni-gallery-scroll').firstElementChild, readyGroup);
    assert.equal(readyGroup.nextElementSibling.tagName, 'HR');
    assert.equal(readyGroup.nextElementSibling.nextElementSibling, flatGroup);
    assert.equal(flatGroup.nextElementSibling.tagName, 'HR');
    assert.equal(otherGroup.querySelectorAll('.pixel-omni-card').length, otherCount);
    assert(!groupNames.includes('Fizz'), 'Fizz is excluded from the primary group');
    assert.equal(otherGroup.querySelector('[data-pixel-avatar="agent-6"]').closest('button').querySelector('.pixel-omni-card-name').textContent, 'Fizz');
    assert(!groupNames.some(name=>name.includes('hedgehog')),'no hedgehogs remain in the first group');
    for(const seed of ['agent-22','agent-81'])assert(otherGroup.querySelector(`[data-pixel-avatar="${seed}"]`),'both hedgehogs remain available below the divider');
    for(const {seed} of FLAT_GROUP_CRITTERS)assert.equal(otherGroup.querySelector(`[data-pixel-avatar="${seed}"]`),null,'curated critters have no duplicate in the lower group');
    assert.equal(document.querySelector('[aria-label="All 25 Flat 2D avatars"]'),null);
    const flatHero = document.querySelector('.pixel-omni-hero svg');
    assert.equal(flatHero.dataset.pixelTransition, 'dissolve');
    const otto32 = readyGroup.querySelector('[aria-label="Otto, pixel starfish, 32 × 32"]');
    const otto16 = flatGroup.querySelector('[aria-label="Otto, pixel starfish, 16 × 16"]');
    const placement = svg => svg.querySelector('[data-pixel-rest]').getAttribute('transform');
    assert.equal(placement(flatHero), placement(otto32));
    assert.notEqual(placement(otto32), placement(otto16));
    for (const label of ['Scene transition', 'Pixel detail', 'Grid density']) assert.equal(document.querySelector(`[aria-label="${label}"]`), null);
    assert.equal(document.querySelector('input[type="search"]'), null);
    assert.equal(document.querySelector('.pixel-omni-exports'), null);
    const panel = document.querySelector('.pixel-omni-builder');
    const toolbar = document.querySelector('.pixel-omni-gallery-toolbar');
    assert.equal(panel.nextElementSibling, toolbar, 'the preview sits beside the toolbar');
    assert.equal(toolbar.parentElement.nextElementSibling, readyGroup.parentElement, 'the gallery scrolls below the preview and toolbar');
    const scenes = toolbar.querySelector('[role="group"][aria-label="Scenes"]');
    assert(scenes);
    assert.equal(toolbar.querySelector('[aria-label="Scene"], [aria-label="Objects"]'), null);
    assert(toolbar.contains(document.querySelector('[aria-label="Pixel avatar display size"]')));
    assert(toolbar.contains(document.querySelector('[aria-label="Tile background"]')));
    const sceneButtons = [...scenes.querySelectorAll('button')];
    assert.deepEqual(sceneButtons.map(button => button.getAttribute('aria-label') ?? button.textContent),
      ['Avatars', ...PIXEL_OBJECTS.map(item => item.label), 'Christmas']);
    const sizeTrigger = document.querySelector('.pixel-omni-size-trigger');
    const sizeMenu = document.getElementById(sizeTrigger.getAttribute('aria-controls'));
    assert(sizeMenu.hidden);
    await act(async () => document.querySelector('.pixel-omni-size-overflow').dispatchEvent(new window.MouseEvent('pointerover', { bubbles: true })));
    assert.equal(sizeMenu.hidden, false, 'hover opens extra sizes');
    await act(async () => document.querySelector('.pixel-omni-size-picker').dispatchEvent(new window.MouseEvent('pointerout', { bubbles: true, relatedTarget: document.body })));
    assert(sizeMenu.hidden, 'leaving a hover menu closes it');
    await act(async () => document.querySelector('[aria-label="40 pixels"]').click());
    await act(async () => sizeTrigger.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })));
    assert.equal(document.activeElement.textContent, '24 px');
    await act(async () => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })));
    assert.equal(document.activeElement.textContent, '96 px');
    await act(async () => document.activeElement.click());
    assert(sizeMenu.hidden);
    assert.equal(document.activeElement, sizeTrigger);
    assert.equal(sizeTrigger.textContent, '96', 'extra selected size stays visible');
    assert([...document.querySelectorAll('.pixel-omni-card svg')].every(svg => svg.getAttribute('width') === '96'));
    assert.equal(document.querySelector('.pixel-omni-hero svg'), flatHero, 'size changes retain the live preview');
    await act(async () => sizeTrigger.click());
    await act(async () => sizeTrigger.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    assert(sizeMenu.hidden);
    await act(async () => sizeTrigger.click());
    await act(async () => document.body.dispatchEvent(new window.Event('pointerdown', { bubbles: true })));
    assert(sizeMenu.hidden, 'outside pointer closes the menu');
    for (const size of [32, 40, 48, 64]) {
      await act(async () => document.querySelector(`[aria-label="${size} pixels"]`).click());
      assert.equal(document.querySelector('.pixel-omni-card svg').getAttribute('width'), String(size));
    }
    assert.equal(sizeTrigger.textContent, '');
    await act(async () => flatGroup.querySelector('[aria-label="Orbit, pixel ring, 16 × 16"]').click());
    assert.equal(previewHeading(), 'Orbit');
    assert.equal(document.querySelector('.pixel-omni-hero svg').dataset.pixelAvatar, 'flat:ring');
    const juno32 = readyGroup.querySelector('[aria-label="Juno, 32 × 32"]');
    await act(async () => juno32.click());
    assert.equal(previewHeading(), 'Juno');
    const juno = document.querySelector('.pixel-omni-hero [data-pixel-avatar="agent-4"]');
    assert.equal(placement(juno), placement(juno32.querySelector('svg')));
    assert.equal(juno.querySelector('[data-pixel-role="b"]').getAttribute('fill'), (await createPixelIdentity('agent-4')).colors.B);
    assert.equal(document.querySelector('.pixel-omni-seed-row'), null);
    const slate32 = readyGroup.querySelector('[aria-label="Slate, 32 × 32"]');
    await act(async () => slate32.click());
    assert.equal(previewHeading(), 'Slate');
    const slateBody = document.querySelector(`.pixel-omni-hero ${bodyFill}`);
    const gooeyBody = readyGroup.querySelector(`[aria-label="Gooey, 32 × 32"] ${bodyFill}`);
    assert.equal(slateBody.getAttribute('d'), gooeyBody.getAttribute('d'));
    assert.equal(slateBody.getAttribute('fill'), (await createPixelIdentity('agent-48')).colors.B);
    await act(async () => otto32.click());
    const readyPortraits = () => [...readyGroup.querySelectorAll('[data-pixel-avatar]'), document.querySelector('.pixel-omni-hero svg')];
    await act(async () => scenes.querySelector('[aria-label="Reading"]').click());
    assert.equal(document.querySelectorAll('.pixel-omni-card [data-pixel-object="reading"]').length, portraitCount);
    const readingHero = document.querySelector('.pixel-omni-hero [data-pixel-object="reading"]');
    assert(readingHero);
    await act(async () => scenes.querySelector('[aria-label="Thinking"]').click());
    assert.equal(document.querySelector('.pixel-omni-hero [data-pixel-object="thinking"]'), readingHero,
      'switching objects keeps the live preview SVG mounted');
    await act(async () => scenes.querySelector('[aria-label="Christmas"]').click());
    assert(readyPortraits().every(svg => svg.dataset.pixelCostume === 'christmas'), 'Christmas outfits the 32-grid portraits and preview');
    const originalPortraitsAfterScenes = [...flatGroup.querySelectorAll('[data-pixel-avatar]'), ...otherGroup.querySelectorAll('[data-pixel-avatar]')];
    assert(originalPortraitsAfterScenes.every(svg => !svg.dataset.pixelCostume), '16-grid portraits keep their default scene');
    const emotions = document.querySelector('[aria-label="Emotion"]');
    const expressionLabels = ['DEFAULT', 'SMILING', 'LAUGHING', 'SLEEPING'];
    assert.deepEqual([...emotions.querySelectorAll('button')].map(button => button.textContent), expressionLabels);
    const christmasHero = document.querySelector('.pixel-omni-hero svg');
    for (const emotion of [...expressionLabels.slice(1), 'DEFAULT']) {
      await act(async () => emotions.querySelector(`[aria-label="${emotion}"]`).click());
      assert(readyPortraits().every(svg => svg.dataset.pixelEmotion === emotion.toLowerCase()), 'emotion applies to the 32-grid portraits and preview');
      assert(originalPortraitsAfterScenes.every(svg => svg.dataset.pixelEmotion === 'default'), '16-grid portraits show their default face');
      assert.equal(document.querySelector('.pixel-omni-hero svg'), christmasHero, 'emotion preserves the mounted preview');
      assert(readyPortraits().every(svg => svg.dataset.pixelCostume === 'christmas'), 'emotion preserves the Christmas hat');
    }
    await act(async () => emotions.querySelector('[aria-label="SLEEPING"]').click());
    await act(async () => otto16.click());
    const originalHero = document.querySelector('.pixel-omni-hero svg');
    assert.equal(placement(originalHero), placement(otto16));
    assert.equal(originalHero.dataset.pixelState, 'default');
    assert.equal(originalHero.dataset.pixelEmotion, 'default');
    assert.equal(otto32.getAttribute('aria-pressed'), 'false');
    assert.equal(otto16.getAttribute('aria-pressed'), 'true');
    await act(async () => emotions.querySelector('[aria-label="DEFAULT"]').click());
    await act(async () => sceneButtons[0].click());
    await act(async () => otherGroup.querySelector('.pixel-omni-card').click());
    await settle(() => previewHeading() === 'Mimi');
    assert.equal(otherGroup.querySelectorAll('svg').length, otherCount);
    assert(otherGroup.querySelector('[data-pixel-rest]').getAttribute('transform'),
      'Other critters render with their optical sizing and centering transform');
    const hero = document.querySelector('.pixel-omni-hero svg');
    assert.equal(hero.getAttribute('viewBox'), '0 0 20 20', 'Other critters also use 16-detail artwork');
    assert.equal(document.querySelector('[aria-label="120 seed samples"]'), null, 'the sample study is removed');
    assert.equal(document.querySelector('[aria-label="Pixel collection"]'), null, 'a single gallery needs no collection selector');
    assert.equal(document.querySelectorAll('.pixel-omni-card').length, portraitCount + 1, 'all three groups and the Grid tile remain available');
    assert.equal(hero.closest('.pixel-omni-hero').nextElementSibling.firstElementChild.tagName, 'H2',
      'the preview name sits below the artwork without a subtitle');
    const seed = document.querySelector('.pixel-omni-field input');
    const input = (element, value) => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(element, value);
      element.dispatchEvent(new window.Event('input', { bubbles: true }));
    };
    await act(async () => input(seed, 'hello'));
    await settle(() => previewHeading() === 'Puffer');
    const background = document.querySelector('[role="switch"][aria-label="Tile background"]');
    const backgroundHero = document.querySelector('.pixel-omni-hero svg[data-pixel-avatar]');
    const backgroundTile = backgroundHero.closest('.pixel-omni-scene-tile');
    assert.equal(background.getAttribute('aria-checked'),'false','tile background starts off');
    assert.equal(backgroundTile.querySelector('[data-pixel-background]'), null);
    await act(async () => background.click());
    assert.equal(background.getAttribute('aria-checked'),'true');
    assert(backgroundTile.querySelector('path[data-pixel-background]'), 'the switch can enable the gradient blob');
    await act(async () => background.click());
    assert.equal(background.getAttribute('aria-checked'),'false');
    assert.equal(document.querySelector('.pixel-omni-hero svg[data-pixel-avatar]'),backgroundHero,'background switch retains the live avatar');
    assert.equal(backgroundTile.querySelector('[data-pixel-background]'), null);
    await act(async () => otto32.click());
    assert(panel.querySelector('.pixel-omni-hero svg[data-pixel-avatar]'));
    assert.equal(panel.querySelector('button, input, textarea'), null, 'the primary avatar preview has no controls');
    assert([...document.querySelectorAll('[data-pixel-avatar]')].every(svg => svg.dataset.pixelTransition === 'dissolve'));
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
