import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { build } from 'esbuild';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { rm } from 'node:fs/promises';
import { bindFactoryArtwork, FACTORY_MOTIONS, FACTORY_ENTRANCE_MS, sampleFactory } from '../src/new-scenes/animated/factory-motion.js';
const bundle = `work/factory-tests-${process.pid}.mjs`;
await build({ entryPoints: ['src/new-scenes/animated/FactoryAnimated.jsx'], outfile: bundle, bundle: true, format: 'esm', platform: 'node', packages: 'external', jsx: 'automatic' });
const { FACTORY_ARTWORK } = await import(new URL(`../${bundle}`, import.meta.url));
after(() => rm(bundle, { force: true }));

test('all eight Factory loops preserve canonical visible geometry and restore an exact reduced-motion still after any sample', () => {
  assert.equal(Object.keys(FACTORY_MOTIONS).length, 8);
  for (const [scene, Artwork] of Object.entries(FACTORY_ARTWORK)) {
    const dom = new JSDOM(renderToStaticMarkup(h(Artwork)));
    try {
      const doc = dom.window.document;
      const geometry = () => {
        const seen=new Set();
        return [...doc.querySelectorAll('svg path, svg circle, svg ellipse, svg rect')].filter(node=>!node.closest('mask')&&!node.closest('[id*="-entry-"]')).flatMap(node=>{
          const source=node.closest('[data-factory-split]');
          if(source){if(seen.has(source))return [];seen.add(source);return [['path',source.getAttribute('data-factory-split'),null,null,null,null,null,node.getAttribute('fill')]];}
          return [[node.tagName,...['d','cx','cy','rx','ry','r','fill'].map(a=>node.getAttribute(a))]];
        }).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
      };
      const canonical = geometry(), paint = bindFactoryArtwork(doc, scene);
      paint(0, true); const still = doc.querySelector('svg').outerHTML;
      assert.deepEqual(geometry(), canonical, `${scene}: no added or changed drawing geometry`);
      for (const t of [0, 600, 1800, 2200, 3500, 6000, 11000, 18000]) {
        paint(t); assert(!/NaN|Infinity/.test(doc.querySelector('svg').outerHTML), `${scene}: finite frame`);
      }
      paint(20000, true); assert.equal(doc.querySelector('svg').outerHTML, still, `${scene}: reduced motion restores original opaque still`);
      const ids = [...doc.querySelectorAll('[id]')].map(n => n.id); assert.equal(new Set(ids).size, ids.length);
      // StrictMode rebinds on the same SVG: reuse wrappers and never nest duplicate clips.
      bindFactoryArtwork(doc, scene)(0, true);
      assert.equal(doc.querySelector('svg').outerHTML, still, `${scene}: idempotent binding`);
    } finally { dom.window.close(); }
  }
});

test('each Factory scene has a continuing subject action and destination reaction over two cycles', () => {
  const subjects = {
    'idea-factory': ['idea', 'parcel-check'], 'divide-the-task': ['requirements', 'code-second'],
    'shared-codebase': ['first', 'code-second'], 'separate-workspaces': ['code-first', 'code-second'],
    'resume-here': ['book', 'next-code'], 'choose-an-approach': ['first', 'keeper-code'],
    'show-the-working-result': ['preview', 'source-change'], 'release-crew': ['payload', 'rocket'],
  };
  for (const [scene, Artwork] of Object.entries(FACTORY_ARTWORK)) {
    const dom = new JSDOM(renderToStaticMarkup(h(Artwork)));
    try {
      const doc = dom.window.document, paint = bindFactoryArtwork(doc, scene), duration = FACTORY_MOTIONS[scene].duration;
      const seen = subjects[scene].map(() => new Set());
      for (const fraction of [.05, .2, .4, .6, .8, 1.05, 1.2, 1.4, 1.6, 1.8]) {
        paint(FACTORY_ENTRANCE_MS + fraction * duration);
        subjects[scene].forEach((name, i) => seen[i].add(doc.querySelector(`[data-factory-part="${name}"]`).outerHTML));
      }
      seen.forEach((poses, i) => assert(poses.size > 1, `${scene}/${subjects[scene][i]} repeats useful action`));
      assert.deepEqual(sampleFactory(scene, 0, true), sampleFactory(scene, 20000, true));
      if (scene === 'resume-here') {
        const completed = doc.querySelector('[data-occluder="completed-notebook-page"]').outerHTML;
        paint(FACTORY_ENTRANCE_MS + .08 * duration);
        assert.equal(doc.querySelector('[data-occluder="completed-notebook-page"]').outerHTML, completed, 'resuming keeps prior completed work visible');
      }
    } finally { dom.window.close(); }
  }
});

test('decorative and repeated Factory instances bind without title assumptions or duplicate SVG references', () => {
  for (const [scene, Artwork] of Object.entries(FACTORY_ARTWORK)) {
    const dom = new JSDOM(renderToStaticMarkup(h('div', null, h(Artwork, { decorative: true }), h(Artwork, { decorative: true }))));
    try {
      const doc = dom.window.document;
      assert.equal(doc.querySelector('title'), null);
      for (const svg of doc.querySelectorAll('svg')) { bindFactoryArtwork(svg, scene)(4800); bindFactoryArtwork(svg, scene)(0, true); }
      const ids = [...doc.querySelectorAll('[id]')].map(n => n.id); assert.equal(new Set(ids).size, ids.length, scene);
      for (const node of doc.querySelectorAll('[clip-path], [mask]')) {
        for (const attr of ['clip-path', 'mask']) {
          const id = node.getAttribute(attr)?.match(/^url\(#(.+)\)$/)?.[1];
          if (id) assert([...node.closest('svg').querySelectorAll('[id]')].some(n => n.id === id), `${scene}: reference stays inside its own SVG`);
        }
      }
    } finally { dom.window.close(); }
  }
});

test('semantic entrances preserve structure and select the intended preview instead of the play glyph', () => {
  for (const [scene, Artwork] of Object.entries(FACTORY_ARTWORK)) {
    const dom=new JSDOM(renderToStaticMarkup(h(Artwork)));
    try {
      const doc=dom.window.document,paint=bindFactoryArtwork(doc,scene);
      paint(700);assert([...doc.querySelectorAll('[data-factory-entry-progress]')].some(n=>Number(n.getAttribute('data-factory-entry-progress'))>.8),`${scene}: main subject is visible early`);
      if(scene==='divide-the-task'){paint(0);for(const name of ['routes','route-heads'])assert([...doc.querySelectorAll(`[data-factory-part="${name}"] path`)].every(n=>n.getAttribute('visibility')==='hidden'),'route and arrowheads do not precede their pages');}
      if(scene==='shared-codebase'){
        paint(FACTORY_ENTRANCE_MS+.10*FACTORY_MOTIONS[scene].duration);
        for(const owner of ['contribution-one','contribution-two']){
          const group=doc.querySelector(`[data-occluder="${owner}"] [data-factory-split-pieces]`);
          for(const path of [...group.children].slice(0,2))assert.notEqual(path.getAttribute('visibility'),'hidden','fold/header stays when code resets');
        }
      }
      if(scene==='show-the-working-result'){
        assert.equal(doc.querySelector('[data-factory-part="preview"] path').getAttribute('d'),'M23 46h45v45H23Z');
        assert.equal(doc.querySelector('[data-factory-part="run"] path').getAttribute('d'),'m181 8 12 6-12 5Z');
      }
    } finally { dom.window.close(); }
  }
});
