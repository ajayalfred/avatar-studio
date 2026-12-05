import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { build } from 'esbuild';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement as h, StrictMode, act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { sampleBriefing } from '../src/new-scenes/animated/briefing-motion.js';
import { createBriefingController } from '../src/new-scenes/animated/briefing-controller.js';
import { bindAutomationArtwork, sampleAutomation } from '../src/new-scenes/animated/automation-motion.js';
import { DATA_FLOWS, sampleDataFlow } from '../src/new-scenes/animated/data-flow.js';
import { bindBriefingArtwork } from '../src/new-scenes/animated/briefing-motion.js';
import { sampleClockHands,CLOCK_TICK_MS,CLOCK_TICK_DEGREES } from '../src/new-scenes/animated/clock-motion.js';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true, url: 'http://localhost/#/new-scenes-animated' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.navigator ??= dom.window.navigator;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
window.HTMLMediaElement.prototype.pause = () => {};
const { createRoot } = await import('react-dom/client');
const outdir = new URL(`../work/animated-scenes-test-${process.pid}/`, import.meta.url);
after(() => { rmSync(outdir, { recursive: true, force: true }); dom.window.close(); });
await build({ entryPoints: ['src/new-scenes/animated/DailyBriefingAnimated.jsx', 'src/new-scenes/animated/AutomationArtwork.jsx', 'src/new-scenes/animated/NewScenesAnimatedGallery.jsx', 'src/new-scenes/NewScenesGallery.jsx', 'src/components/ScenesStudio.jsx', 'src/App.jsx'], outdir: fileURLToPath(outdir), outbase: 'src', bundle: true, splitting: true, format: 'esm', platform: 'node', packages: 'external', jsx: 'automatic', loader: { '.css': 'empty' }, define: { 'import.meta.env.BASE_URL': JSON.stringify('/') }, logLevel: 'silent' });
const { DailyBriefingArtwork } = await import(new URL('new-scenes/animated/DailyBriefingAnimated.js', outdir));
const { AUTOMATION_ARTWORK } = await import(new URL('new-scenes/animated/AutomationArtwork.js', outdir));
const { ANIMATION_SCENES } = await import(new URL('new-scenes/animated/NewScenesAnimatedGallery.js', outdir));
const { ScenesStudio } = await import(new URL('components/ScenesStudio.js', outdir));
const { default: App } = await import(new URL('App.js', outdir));

function clock() {
  let next = 0;
  const frames = new Map(), mediaListeners = new Set(), intersections = new Set();
  const media = { matches: false, addEventListener: (_, fn) => mediaListeners.add(fn), removeEventListener: (_, fn) => mediaListeners.delete(fn) };
  const environment = {
    matchMedia: () => media,
    requestAnimationFrame: fn => { frames.set(++next, fn); return next; },
    cancelAnimationFrame: id => frames.delete(id), MutationObserver: window.MutationObserver,
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; intersections.add(this); }
      observe() {}
      disconnect() { intersections.delete(this); }
    },
  };
  return { environment, frames, mediaListeners, intersections,
    step(now) { const batch = [...frames.values()]; frames.clear(); batch.forEach(fn => fn(now)); },
    reduced(value) { media.matches = value; [...mediaListeners].forEach(fn => fn()); },
    visible(value) { [...intersections].forEach(observer => observer.callback([{ isIntersecting: value }])); },
  };
}

async function mount(element) {
  const container = document.createElement('div'); document.body.append(container);
  const root = createRoot(container);
  await act(async () => { root.render(element); });
  return { container, render: element => act(() => root.render(element)), unmount: async () => { await act(() => root.unmount()); container.remove(); } };
}

test('Daily Briefing builds concept by concept, checks complete in order, and reduced motion is a finished still', () => {
  const opening = sampleBriefing(0);
  assert.equal(opening.backdrop, 0);
  assert.equal(opening.desk, 0);
  assert(Object.values(opening.lines).every(value => value === 0));
  const desk = sampleBriefing(800);
  assert.equal(desk.lines.window, 1);
  assert(desk.desk > .9 && desk.laptop > 0 && desk.paper > 0 && desk.coffee > 0, 'major entrances overlap rather than waiting in line');
  const first = sampleBriefing(1600), second = sampleBriefing(2000), third = sampleBriefing(2500);
  assert.equal(first.lines['check-1'], 1);
  assert.equal(first.lines['check-2'], 0);
  assert.equal(second.lines['check-2'], 1);
  assert.equal(second.lines['check-3'], 0);
  assert.equal(third.lines['check-3'], 1);
  assert.notDeepEqual(sampleBriefing(6500).steam, sampleBriefing(7500).steam);
  assert.notEqual(sampleBriefing(7000).backdropBreathe, sampleBriefing(9000).backdropBreathe);
  assert.notEqual(sampleBriefing(3300).paperCurl, sampleBriefing(4600).paperCurl);
  assert.deepEqual(sampleBriefing(0, true), sampleBriefing(20000, true));
  assert(Object.values(sampleBriefing(0, true).lines).every(value => value === 1));
});

test('all clock minute hands share a slow discrete cadence and hold their pose between ticks',()=>{
  assert(CLOCK_TICK_MS>=1000);
  assert.equal(sampleClockHands(0).minute,0);
  assert.equal(sampleClockHands(CLOCK_TICK_MS-1).minute,0);
  assert.equal(sampleClockHands(CLOCK_TICK_MS).minute,CLOCK_TICK_DEGREES);
  for(const elapsed of [0,500,1199,1200,1800,2400,10000]){
    const dispatch=sampleAutomation('agent-dispatch',2200+elapsed).dispatch;
    const history=sampleAutomation('run-history',2200+elapsed).history;
    assert.equal(dispatch.minute,history.minute);
    assert.equal(dispatch.minute,sampleClockHands(elapsed).minute);
  }
});

test('the motion clock freezes on pause, offscreen, hidden pages and collapsed groups, then resumes without a time jump', async () => {
  const local = new JSDOM(`<div class="new-scenes-grid"><div id="host">${renderToStaticMarkup(h(DailyBriefingArtwork))}</div></div>`);
  const host = local.window.document.getElementById('host'), fake = clock();
  let hidden = false;
  Object.defineProperty(local.window.document, 'hidden', { get: () => hidden, configurable: true });
  const controller = createBriefingController(host, { environment: fake.environment });
  const line = host.querySelector('[data-briefing-line="window"]');
  try {
    assert.equal(fake.frames.size, 1);
    fake.step(0); fake.step(500);
    const before = line.getAttribute('stroke-dashoffset');
    controller.setPaused(true); assert.equal(fake.frames.size, 0);
    fake.step(10000); assert.equal(line.getAttribute('stroke-dashoffset'), before);
    controller.setPaused(false); fake.step(11000);
    assert.equal(line.getAttribute('stroke-dashoffset'), before, 'first frame after resume keeps the same pose');
    fake.visible(false); assert.equal(fake.frames.size, 0);
    fake.visible(true); fake.step(12000);
    assert.equal(line.getAttribute('stroke-dashoffset'), before);
    hidden = true; local.window.document.dispatchEvent(new local.window.Event('visibilitychange'));
    assert.equal(fake.frames.size, 0);
    hidden = false; local.window.document.dispatchEvent(new local.window.Event('visibilitychange'));
    fake.step(20000); assert.equal(line.getAttribute('stroke-dashoffset'), before);
    host.parentElement.hidden = true; await Promise.resolve();
    assert.equal(fake.frames.size, 0);
    host.parentElement.hidden = false; await Promise.resolve();
    assert.equal(fake.frames.size, 1);
    fake.reduced(true); assert.equal(fake.frames.size, 0);
    assert.equal(line.getAttribute('stroke-dasharray'), 'none');
    fake.reduced(false); assert.equal(fake.frames.size, 1);
    controller.replay();
    assert.equal(line.getAttribute('visibility'), 'hidden');
    assert.equal(fake.frames.size, 1, 'replay retains a single frame owner');
  } finally {
    controller.destroy(); controller.destroy();
    assert.equal(fake.frames.size, 0);
    assert.equal(fake.intersections.size, 0);
    assert.equal(fake.mediaListeners.size, 0);
    local.window.close();
  }
});

test('every new Automation scene has a complete reduced-motion pose, finite samples and a distinct continuing action', () => {
  const action = { 'message-trigger': 'bell', 'ticket-to-task': 'plane', 'agent-dispatch': 'dispatch-minute', 'overnight-run': 'breathing', 'run-history': 'history-minute' };
  for (const [scene, Artwork] of Object.entries(AUTOMATION_ARTWORK)) {
    const local = new JSDOM(renderToStaticMarkup(h(Artwork)));
    try {
      const host = local.window.document;
      const paint = bindAutomationArtwork(host, scene);
      for (let time = 0; time <= 17000; time += 333) {
        paint(time);
        assert(!/NaN|Infinity/.test(host.querySelector('svg').outerHTML), `${scene} stays finite through entrances and several loop cycles`);
      }
      paint(4100);
      const moving = host.querySelector(`[data-motion-part="${action[scene]}"]`);
      const before = moving.getAttribute('transform');
      paint(5000);
      assert.notEqual(moving.getAttribute('transform'), before, `${scene} has its own action loop`);
      paint(0,true); const still = host.querySelector('svg').outerHTML;
      paint(19000,true);
      assert.equal(host.querySelector('svg').outerHTML, still, `${scene} stays completely static under reduced motion`);
      assert.deepEqual(sampleAutomation(scene,0,true), sampleAutomation(scene,19000,true));
      for(const clip of host.querySelectorAll('[data-motion-reveal]')) {
        const [x,y,width,height] = clip.dataset.bounds.split(',').map(Number);
        assert.equal(Number(clip.getAttribute('x')),x); assert.equal(Number(clip.getAttribute('y')),y);
        assert.equal(Number(clip.getAttribute('width')),width); assert.equal(Number(clip.getAttribute('height')),height);
      }
      const ids=[...host.querySelectorAll('[id]')].map(node=>node.id);
      assert.equal(new Set(ids).size,ids.length);
      for(const node of host.querySelectorAll('[clip-path]')) assert(ids.includes(node.getAttribute('clip-path').slice(5,-1)));
    } finally { local.window.close(); }
  }
});

test('all six scenes repeat action and reaction using retained paths, with no added transfer artwork',()=>{
  const artwork={'daily-briefing':DailyBriefingArtwork,...AUTOMATION_ARTWORK};
  for(const[scene,flow]of Object.entries(DATA_FLOWS)){
    const entrance=scene==='daily-briefing'?2600:2200,local=new JSDOM(renderToStaticMarkup(h(artwork[scene])));
    try{
      const host=local.window.document,root=host.querySelector('svg');
      const paint=scene==='daily-briefing'?bindBriefingArtwork(host):bindAutomationArtwork(host,scene);
      assert.equal(root.querySelector('[data-flow-packet],[data-transmission-guide],[data-flow-track],[data-flow-scene]'),null,'no animation-only marker, guide or circuit is added');
      const existing=[...root.querySelectorAll('[data-flow-source],[data-flow-work],[data-flow-transfer]')];assert(existing.length>0,'use the existing drawing for the trigger');
      const checks=[...root.querySelectorAll('[data-flow-result]')];assert(checks.length>0);
      const seen=new Set();
      for(let cycle=0;cycle<3;cycle++)for(const fraction of [.125,.375,.625,.875]){
        const time=entrance+(cycle+fraction)*flow.duration;paint(time);seen.add(root.getAttribute('data-flow-stage'));
        const sample=sampleDataFlow(scene,time,entrance),first=sampleDataFlow(scene,entrance+fraction*flow.duration,entrance);
        assert.equal(sample.index,first.index);assert.equal(sample.progress,first.progress);
        assert(!/NaN|Infinity/.test(root.outerHTML));
      }
      assert.equal(seen.size,4,'trigger, processing, result and ready must keep repeating');
      paint(entrance+flow.duration*.45);assert(checks.every(node=>node.getAttribute('visibility')==='hidden'),'new work clears prior result during processing');
      paint(entrance+flow.duration*.9);assert(checks.every(node=>node.getAttribute('visibility')==='visible'),'reaction visibly completes the existing checks');
      paint(entrance+flow.duration*2,true);assert.equal(root.getAttribute('data-flow-stage'),'rest');
    }finally{local.window.close();}
  }
});

test('every accent-colored foreground carrier gently moves as one object and stays still under reduced motion', () => {
  for(const [scene,Artwork] of Object.entries({'daily-briefing':DailyBriefingArtwork,...AUTOMATION_ARTWORK})){
    const local=new JSDOM(renderToStaticMarkup(h(Artwork)));
    try{
      const doc=local.window.document,paint=scene==='daily-briefing'?bindBriefingArtwork(doc):bindAutomationArtwork(doc,scene);
      const carriers=[...doc.querySelectorAll('[data-accent-bounce]')];assert(carriers.length>0,`${scene} needs accent motion`);
      paint(4100);const before=carriers.map(node=>node.getAttribute('transform'));
      paint(5700);carriers.forEach((node,index)=>assert.notEqual(node.getAttribute('transform'),before[index],`${scene}/${node.dataset.accentBounce} gently bounces`));
      paint(0,true);const still=carriers.map(node=>node.getAttribute('transform'));
      paint(20000,true);assert.deepEqual(carriers.map(node=>node.getAttribute('transform')),still);
    }finally{local.window.close();}
  }
});

test('all fifteen authorized Automation and Factory scenes expose Replay only and retain independent clocks and settings while other groups stay empty', async () => {
  const fake = clock();
  const original = Object.fromEntries(Object.keys(fake.environment).map(key => [key, window[key]]));
  Object.assign(window, fake.environment);
  const props = { gallery: 'animated', active: true, theme: 'light' };
  const view = await mount(h(StrictMode, null, h(ScenesStudio, props)));
  try {
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '240px', 'the animated page starts at the requested 240px size');
    assert.equal(view.container.querySelector('[data-scene-square-size="240"]').getAttribute('aria-checked'), 'true');
    assert.deepEqual([...view.container.querySelectorAll('[data-scene-square-size]')].map(button => Number(button.dataset.sceneSquareSize)), [160, 200, 240, 320, 400, 480]);
    assert.equal(view.container.querySelectorAll('[data-briefing-part="backdrop"]').length, 1);
    assert.equal(gallery.querySelectorAll('svg[role="img"]').length, 15);
    assert([...gallery.querySelectorAll('[data-scene-group]:not([data-scene-group="automation"]):not([data-scene-group="factory"]) [data-new-scene-tile]')].every(tile => !tile.querySelector('svg')), 'groups outside Automation and Factory await authorization');
    assert.deepEqual([...view.container.querySelectorAll('[data-new-scene-tile]')].map(node => node.dataset.newSceneTile), ANIMATION_SCENES.map(scene => scene.id));
    const svg = gallery.querySelector('[data-ink-scene="daily-briefing-animated"]');
    const playback = view.container.querySelector('[aria-label="Daily Briefing playback"]');
    const drawings = [...gallery.querySelectorAll('svg[role="img"]')];
    const controls = [...gallery.querySelectorAll('[role="group"][aria-label$=" playback"]')];
    assert.equal(controls.length, 15);
    for (const group of controls) {
      const buttons = [...group.querySelectorAll('button')];
      assert.deepEqual(buttons.map(button => button.textContent), ['Replay'], 'each square has a single Replay action with no Play/Pause toggle');
      assert.equal(buttons[0].type, 'button');
      assert.equal(buttons[0].disabled, false);
    }
    fake.step(0); fake.step(1100);
    assert.equal(fake.frames.size, 15);
    for (const [index, group] of controls.entries()) {
      fake.step(4000 + index * 250);
      const before = drawings.map(drawing => drawing.outerHTML);
      await act(() => group.querySelector('button').click());
      assert.notEqual(drawings[index].outerHTML, before[index], 'Replay restarts its own scene');
      for (const [other, drawing] of drawings.entries()) {
        if (other !== index) assert.equal(drawing.outerHTML, before[other], 'Replay preserves every other scene pose');
      }
      assert.equal(fake.frames.size, 15, 'Replay retains exactly one clock per square');
    }
    const size200 = view.container.querySelector('[data-scene-square-size="200"]');
    await act(() => size200.click());
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '200px');
    await act(() => size200.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '240px');
    assert.equal(document.activeElement, view.container.querySelector('[data-scene-square-size="240"]'));
    await act(() => view.container.querySelector('[data-scene-square-size="480"]').click());
    await act(() => view.container.querySelector('[data-scenes-layout="thread"]').click());
    await act(() => view.container.querySelector('[data-scene-accent="#18a999"]').click());
    await view.render(h(StrictMode, null, h(ScenesStudio, { ...props, theme: 'dark' })));
    assert.equal(gallery.querySelector('[data-ink-scene="daily-briefing-animated"]'), svg);
    assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings, 'global controls preserve all fourteen mounted SVGs');
    assert.equal(playback.querySelector('button').textContent, 'Replay');
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '480px');
    assert.equal(gallery.dataset.layout, 'thread');
    assert.equal(gallery.style.getPropertyValue('--ink-scene-accent'), '#18a999');
    await act(() => playback.querySelector('button').click());
    assert.equal(svg.querySelector('[data-briefing-line="window"]').getAttribute('visibility'), 'hidden');
    assert.equal(fake.frames.size, 15, 'Replay preserves all fifteen independent clocks');
    await act(() => fake.reduced(true));
    assert(controls.every(group => group.querySelector('button').disabled), 'reduced motion disables all fourteen Replay actions');
    assert.match(playback.getAttribute('aria-description'), /reduced motion/);
    assert.equal(gallery.querySelector('.new-scenes-motion-notes, .new-scenes-motion-status, ol'), null, 'no scene notes appear below the action buttons');
    await view.render(h(StrictMode, null, h(ScenesStudio, { ...props, active: false })));
    assert.equal(fake.frames.size, 0);
    assert.equal(fake.intersections.size, 0);
    assert.equal(fake.mediaListeners.size, 0, 'StrictMode and tab suspension release subscriptions');
  } finally { await view.unmount(); Object.assign(window, original); }
});

test('the new tab has its own hash route and supports keyboard navigation and Back routing', async () => {
  window.location.hash = '/new-scenes-animated';
  const view = await mount(h(App));
  try {
    const animated = view.container.querySelector('#tab-new-scenes-animated');
    const current = () => view.container.querySelector('[role="menuitemradio"][aria-checked="true"]');
    assert.equal(current(), animated);
    assert.equal(animated.previousElementSibling.id, 'tab-new-scenes');
    assert.equal(view.container.querySelector('#panel-new-scenes-animated').hidden, false);
    assert(view.container.querySelector('.tabs-row--sticky'));
    await act(() => view.container.querySelector('#studio-page-trigger').click());
    await act(() => animated.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })));
    await act(() => document.activeElement.click());
    assert.equal(window.location.hash, '#/new-scenes');
    assert.equal(current().id, 'tab-new-scenes');
    await act(() => { window.history.replaceState(null, '', '#/new-scenes-animated'); window.dispatchEvent(new window.HashChangeEvent('hashchange')); });
    assert.equal(current(), animated);
    assert.equal(view.container.querySelector('#panel-new-scenes-animated').hidden, false);
  } finally { await view.unmount(); }
});
