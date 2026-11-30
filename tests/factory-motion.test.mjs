import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { build } from 'esbuild';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { rm } from 'node:fs/promises';
import { bindFactoryArtwork, FACTORY_MOTIONS, FACTORY_ENTRANCE_MS, sampleFactory } from '../src/new-scenes/animated/factory-motion.js';
import { PRODUCTION_MOTIONS } from '../src/new-scenes/animated/production-motion.js';
const bundle = `work/factory-tests-${process.pid}.mjs`;
await build({ entryPoints: ['src/new-scenes/animated/FactoryAnimated.jsx'], outfile: bundle, bundle: true, format: 'esm', platform: 'node', packages: 'external', jsx: 'automatic' });
const { FACTORY_ARTWORK } = await import(new URL(`../${bundle}`, import.meta.url));
after(() => rm(bundle, { force: true }));

test('Idea Factory bulb follows the current belt direction and stays seated at full size', () => {
  const dom = new JSDOM(renderToStaticMarkup(h(FACTORY_ARTWORK['idea-factory'])));
  try {
    const doc=dom.window.document;
    const points=doc.querySelector('[data-production-part="input-belt"] [data-occlusion-surface]').getAttribute('d').match(/-?\d*\.?\d+/g).map(Number);
    const slope=(points[7]-points[1])/(points[6]-points[0]);
    const paint=bindFactoryArtwork(doc,'idea-factory'),duration=FACTORY_MOTIONS['idea-factory'].duration;
    const translation = phase => {
      paint(FACTORY_ENTRANCE_MS + phase * duration);
      const transform=doc.querySelector('[data-production-motion="input-0"]').getAttribute('transform');
      assert.match(transform,/scale\(1\)/,'the bulb remains full size on the belt');
      return transform.match(/^translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);
    };
    const initial=translation(0);
    assert(Math.abs(219+initial[1]-(points[1]+slope*(80+initial[0]-points[0])))<1,'the bulb base contacts the drawn belt top');
    for (const phases of [[0,.12,.24,.36,.48,.56],[.73,.8,.9,.99]]) {
      let previous=translation(phases[0]);
      for (const phase of phases.slice(1)) {
        const next=translation(phase),dx=next[0]-previous[0],dy=next[1]-previous[1];
        assert(dx>0,'visible intake travel advances toward the factory');
        assert(Math.abs(dy-slope*dx)<.00001,'travel is parallel to the actual new side belt, with no old upward diagonal');
        previous=next;
      }
    }
  } finally { dom.window.close(); }
});

test('production pairs alternate with attached rods, two puffs disappear, and belt loads fit the doorway', () => {
  for (const [scene, config] of Object.entries(PRODUCTION_MOTIONS)) {
    const dom = new JSDOM(renderToStaticMarkup(h(FACTORY_ARTWORK[scene])));
    try {
      const doc = dom.window.document;
      assert.equal(doc.querySelectorAll('[data-production-mechanism$="piston"]').length, 2);
      assert.equal(doc.querySelectorAll('[data-production-puff]').length, 2);
      assert.equal(doc.querySelector('[data-occluder="factory-roof-vent"]'), null, 'both pistons mount directly to the roof');
      const paint = bindFactoryArtwork(doc, scene);
      for (const phase of [.125, .25, .375, 1.125, 1.25]) {
        paint(FACTORY_ENTRANCE_MS + phase * config.duration);
        const lifts = [0, 1].map(i => {
          const head = doc.querySelector(`[data-production-motion="head-${i}"]`);
          const rod = doc.querySelector(`[data-production-motion="rod-${i}"]`);
          const lift = Number(head.getAttribute('transform').match(/translate\(0 ([-\d.]+)\)/)[1]);
          const top = Number(rod.querySelector('[data-occlusion-surface]').getAttribute('d').match(/^M[-\d.]+ ([-\d.]+)/)[1]);
          const numbers = rod.getAttribute('transform').match(/[-\d.]+/g).map(Number);
          const movedTop = numbers[1] + (top - numbers[1]) * numbers[3];
          assert(Math.abs(movedTop - top - lift) < .0001, `${scene}: rod remains attached to its head`);
          return lift;
        });
        assert(Math.abs(lifts[0] + lifts[1]) < .00001, 'paired heads move in exact opposition');
        assert(lifts[0] < -2 && lifts[1] > 2);
      }
      paint(FACTORY_ENTRANCE_MS + .45 * config.duration);
      const output = doc.querySelector('[data-production-motion="output"]');
      const height = Math.max(...[...output.querySelectorAll('[data-load-height]')].map(n => Number(n.getAttribute('data-load-height'))));
      const doorNumbers = doc.querySelector('[data-production-door]').getAttribute('d').match(/-?\d*\.?\d+/g).map(Number);
      const doorwayHeight = scene === 'idea-factory' ? -doorNumbers[3] : doorNumbers[1] - doorNumbers[3];
      assert(height + 8 < doorwayHeight, `${scene}: full-size outgoing work has headroom beneath the actual doorway lintel`);
      for (const phase of [.1, .45, .6, .8, .95, .9999, 1.45, 1.8]) {
        paint(FACTORY_ENTRANCE_MS + phase * config.duration);
        assert.equal(Number(output.getAttribute('data-production-load-scale')), 1, 'finished work retains its size throughout both cycles');
        if (scene !== 'idea-factory') for (const input of doc.querySelectorAll('[data-production-motion^="input-"]')) {
          assert.match(input.getAttribute('transform'), /scale\(1\)/, 'documents retain their size entering the taller factory');
        }
      }
      const puffValues = [[], []];
      for (let i = 0; i <= 32; i++) {
        paint(650 + i * 2600 / 16);
        [...doc.querySelectorAll('[data-production-puff]')].forEach((node, j) => puffValues[j].push(Number(node.getAttribute('opacity'))));
      }
      for (const values of puffValues) { assert.equal(Math.min(...values), 0, 'each puff fully disappears'); assert(Math.max(...values) > .99, 'each puff forms again'); }
      const sizes = [.1,.65].map(phase => { paint(650 + phase * 2600); return Number(doc.querySelector('[data-production-puff="0"]').getAttribute('transform').match(/scale\(([-\d.]+)\)/)[1]); });
      assert(sizes[1] > 1.3 && sizes[1] / sizes[0] > 1.9, 'separate smoke bubbles expand enough to read at small sizes');
    } finally { dom.window.close(); }
  }
});

test('robot arms stay connected while rockets depart fully and the next parts assemble without returning from above', () => {
  const dom = new JSDOM(renderToStaticMarkup(h(FACTORY_ARTWORK['release-crew'])));
  try {
    const doc = dom.window.document, paint = bindFactoryArtwork(doc, 'release-crew'), duration = FACTORY_MOTIONS['release-crew'].duration;
    const sample = p => paint(FACTORY_ENTRANCE_MS + p * duration);
    const transformed = (node, point) => {
      let [x,y] = point;
      for (const [,op,args] of [...(node.getAttribute('transform') || '').matchAll(/(translate|rotate)\(([^)]+)\)/g)].reverse()) {
        const [a,b=0,c=0] = args.split(/[ ,]+/).map(Number);
        if (op === 'translate') { x+=a; y+=b; }
        else { const angle=a*Math.PI/180; [x,y]=[b+(x-b)*Math.cos(angle)-(y-c)*Math.sin(angle),c+(x-b)*Math.sin(angle)+(y-c)*Math.cos(angle)]; }
      }
      return [x,y];
    };
    for (const phase of [0,.1,.3,.5,.56,.65,.8,.95,1.5]) {
      sample(phase);
      for (const arm of doc.querySelectorAll('[data-rocket-arm]')) {
        const lower=arm.querySelector('[data-robot-link="lower"]'),upper=arm.querySelector('[data-robot-link="upper"]'),hand=arm.querySelector('[data-robot-gripper]');
        for (const [a,b] of [[transformed(lower,[100,208]),transformed(upper,[100,208])],[transformed(upper,[151,203]),transformed(hand,[151,203])]]) assert(Math.hypot(a[0]-b[0],a[1]-b[1])<.0001,'rigid links meet at the same elbow and wrist');
      }
    }
    sample(.22);assert.equal(doc.querySelector('[data-rocket-flame]').getAttribute('visibility'),'visible','flames appear for takeoff');
    sample(.43);assert(transformed(doc.querySelector('[data-rocket-assembly]'),[200,317])[1]<0,'the entire rocket and plume depart beyond the canvas');
    sample(.55);assert.equal(doc.querySelector('[data-rocket-flame]').getAttribute('visibility'),'hidden');
    assert(transformed(doc.querySelector('[data-rocket-piece="body"]'),[200,269])[1]>269,'the next body comes up from the launch bay');
    assert(transformed(doc.querySelector('[data-rocket-piece="nose"]'),[200,72])[1]<0,'the next nose arrives separately');
    sample(.95);assert.equal(doc.querySelector('[data-rocket-piece="body"]').getAttribute('transform'),'translate(0 0)');
    paint(50000,true);assert.equal(doc.querySelector('[data-rocket-flame]').getAttribute('visibility'),'hidden','parked reduced-motion pose has no firing engine');
  } finally { dom.window.close(); }
});

test('all fifteen current/compatible Factory loops preserve canonical visible geometry and restore an exact reduced-motion still after any sample', () => {
  assert.equal(Object.keys(FACTORY_MOTIONS).length, 15);
  for (const [scene, Artwork] of Object.entries(FACTORY_ARTWORK)) {
    const dom = new JSDOM(renderToStaticMarkup(h(Artwork)));
    try {
      const doc = dom.window.document;
      const geometry = () => {
        const seen=new Set();
        return [...doc.querySelectorAll('svg path, svg circle, svg ellipse, svg rect')].filter(node=>!node.closest('defs')&&!node.closest('mask')).flatMap(node=>{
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
    'idea-factory': ['input-0', 'output'], 'divide-the-task': ['requirements', 'code-second'],
    'shared-codebase': ['first', 'code-second'], 'separate-workspaces': ['code-first', 'code-second'],
    'resume-here': ['book', 'next-code'], 'choose-an-approach': ['first', 'keeper-code'],
    'show-the-working-result': ['preview', 'source-change'], 'release-crew': ['payload', 'rocket'],
    ...Object.fromEntries(['brief-to-feature','bugs-to-fix','data-to-report','wireframe-to-interface','code-to-build','documents-to-answer','contributions-to-release'].map(id=>[id,['input-0','output']])),
  };
  for (const [scene, Artwork] of Object.entries(FACTORY_ARTWORK)) {
    const dom = new JSDOM(renderToStaticMarkup(h(Artwork)));
    try {
      const doc = dom.window.document, paint = bindFactoryArtwork(doc, scene), duration = FACTORY_MOTIONS[scene].duration;
      const seen = subjects[scene].map(() => new Set());
      for (const fraction of [.05, .2, .4, .6, .8, 1.05, 1.2, 1.4, 1.6, 1.8]) {
        paint(FACTORY_ENTRANCE_MS + fraction * duration);
        subjects[scene].forEach((name, i) => seen[i].add(doc.querySelector(`[data-factory-part="${name}"], [data-production-motion="${name}"]`).outerHTML));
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
