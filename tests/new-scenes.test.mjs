import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { build } from 'esbuild';
import { readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement as h, act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { sceneBackdrop } from '../src/new-scenes/illustrations/backdrop.js';
import { resolveIllustrationSvg } from '../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';
import { TRAY, TRAY_DIMENSIONS, trayPoint } from '../src/new-scenes/illustrations/tray-geometry.js';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true, url: 'http://localhost/#/new-scenes' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.navigator ??= dom.window.navigator;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// React detects input-event support at import time, after the DOM is available.
const { createRoot } = await import('react-dom/client');

const outdir = new URL(`../work/new-scenes-test-${process.pid}/`, import.meta.url);
after(() => { rmSync(outdir, { recursive: true, force: true }); dom.window.close(); });
const result = await build({
  entryPoints: ['src/new-scenes/NewScenesGallery.jsx', 'src/components/ScenesStudio.jsx'],
  outdir: fileURLToPath(outdir), outbase: 'src', bundle: true, splitting: true, format: 'esm',
  platform: 'node', packages: 'external', jsx: 'automatic', loader: { '.css': 'empty' }, metafile: true, logLevel: 'silent',
});
const { NewScenesGallery, NEW_SCENES, NEW_SCENE_GROUPS } = await import(new URL('new-scenes/NewScenesGallery.js', outdir));
const { ScenesStudio } = await import(new URL('components/ScenesStudio.js', outdir));

async function mount(element) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => { root.render(element); });
  return { container, render: element => act(() => root.render(element)), unmount: async () => { await act(() => root.unmount()); container.remove(); } };
}

function assertReferences(root) {
  const ids = [...root.querySelectorAll('[id]')].map(node => node.id);
  assert.equal(new Set(ids).size, ids.length, 'every instance has unique IDs');
  for (const svg of root.querySelectorAll('svg[data-ink-factory], svg[data-ink-scene]')) {
    for (const attribute of ['aria-labelledby', 'aria-describedby']) {
      assert(svg.querySelector(`[id="${svg.getAttribute(attribute)}"]`), `${attribute} resolves inside its own SVG`);
    }
    for (const node of svg.querySelectorAll('[clip-path]')) {
      const id = node.getAttribute('clip-path').match(/^url\(#(.+)\)$/)?.[1];
      assert(svg.querySelector(`clipPath[id="${id}"]`), 'surface clip belongs to this instance');
    }
  }
}

test('New Scenes contains six selected Automation illustrations and nine Agent Factory illustrations, numbered 01 through 41', () => {
  const expected = [
    ['Automation', ['daily-briefing', 'message-trigger', 'ticket-to-task', 'agent-dispatch', 'overnight-run', 'run-history']],
    ['Agent Factory', ['idea-factory', 'release-crew', 'brief-to-feature', 'bugs-to-fix', 'data-to-report', 'wireframe-to-interface', 'code-to-build', 'documents-to-answer', 'contributions-to-release']],
    ['Workflows', ['paused-workflow', 'workflow-decision']],
    ['Planning', ['team-planning', 'product-roadmap', 'goal-compass', 'scope-lens', 'time-blocks', 'priority-balance', 'plan-shelter', 'room-to-grow']],
    ['Delivery', ['successful-launch', 'milestone-reached', 'finish-line', 'ready-handoff', 'release-window', 'signed-sent', 'soft-landing', 'live-beacon']],
    ['Content', ['document-library', 'document-search', 'open-notebook', 'version-history']],
    ['Communication', ['empty-inbox', 'team-conversation', 'notification-bell', 'outgoing-mail']],
  ];
  const sources = Object.keys(result.metafile.inputs);
  assert(sources.some(file => file.endsWith('src/new-scenes/illustrations/IdeaFactory.jsx')));
  assert(sources.every(file => !/packages\/scenes|hairline|framer-motion|new-scenes\/factory\//.test(file)), sources.join('\n'));
  const root = new JSDOM(renderToStaticMarkup(h(NewScenesGallery))).window.document;
  const tiles = [...root.querySelectorAll('[data-new-scene-tile]')];
  assert.deepEqual(tiles.map(tile => tile.dataset.newSceneTile), expected.flatMap(([, ids]) => ids));
  assert.deepEqual([...root.querySelectorAll('.new-scenes-heading')].map(node => node.textContent.split(' · ')[0]), Array.from({ length: 41 }, (_, i) => String(i + 1).padStart(2, '0')));
  const groups = [...root.querySelectorAll('[data-scene-group]')];
  assert.deepEqual(groups.map(group => [group.querySelector('h2').textContent, [...group.querySelectorAll('[data-new-scene-tile]')].map(tile => tile.dataset.newSceneTile)]), expected);
  assert.equal(root.querySelectorAll('.new-scenes-grid').length, 7);
  assert.equal(new Set(tiles.map(tile => tile.dataset.newSceneTile)).size, 41, 'each illustration appears exactly once');
  assert(!root.body.textContent.includes('INK + ACCENT'), 'redundant material captions are absent');
  for (const group of NEW_SCENE_GROUPS) {
    assert.equal(group.scenes.length, group.id === 'automation' ? 6 : group.id === 'workflows' ? 2 : group.id === 'factory' ? 9 : ['planning', 'delivery'].includes(group.id) ? 8 : 4, 'Automation has six, Workflows two, Factory nine, Planning/Delivery eight each, Content/Communication four each');
    assert(group.features.length >= 3 && group.description.length > 10);
    for (const scene of group.scenes) assert(scene.features.length && scene.groupId === group.id);
  }
  for (const group of groups) {
    assert.equal(group.querySelector('.new-scenes-group-heading p'), null);
    const button = group.querySelector('h2 button');
    assert.equal(button.type, 'button');
    assert.equal(button.getAttribute('aria-expanded'), 'true');
    assert.equal(root.getElementById(button.getAttribute('aria-controls')).hidden, false);
  }
  assert.equal(root.querySelector('[data-scenes-gallery], [data-hairline-scene], [data-ink-factory], foreignObject, image, iframe, script, animate'), null);
  assert.equal(root.querySelector('[data-new-scenes-gallery]').dataset.layout, 'grid');
  assert.equal(root.querySelector('[data-new-scenes-gallery]').style.getPropertyValue('--new-scene-size'), '240px');
  assertReferences(root);
});

test('group titles independently collapse and expand centered artwork without discarding it or its settings', async () => {
  const props = { active: true, gallery: 'new', theme: 'light' };
  const view = await mount(h(ScenesStudio, props));
  try {
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    const drawings = [...gallery.querySelectorAll('svg[role="img"]')];
    const buttons = [...gallery.querySelectorAll('h2 button')];
    const panel = button => document.getElementById(button.getAttribute('aria-controls'));
    assert.equal(buttons.length, 7);
    for (const button of buttons) assert(!panel(button).hidden);
    await act(() => buttons[0].click());
    assert.equal(buttons[0].getAttribute('aria-expanded'), 'false');
    assert(panel(buttons[0]).hidden);
    assert(!panel(buttons[1]).hidden && !panel(buttons[2]).hidden, 'other groups remain expanded');
    for (const button of buttons.slice(1)) await act(() => button.click());
    assert(buttons.every(button => panel(button).hidden), 'all seven can be collapsed independently');
    await act(() => view.container.querySelector('[data-scene-accent="#18a999"]').click());
    await act(() => view.container.querySelector('[data-scene-square-size="240"]').click());
    await act(() => view.container.querySelector('[data-scenes-layout="thread"]').click());
    await view.render(h(ScenesStudio, { ...props, theme: 'dark' }));
    assert(buttons.every(button => panel(button).hidden), 'controls and theme changes preserve collapsed groups');
    assert.equal(gallery.style.getPropertyValue('--illustration-stroke-width'), '1');
    buttons[0].focus();
    assert.equal(document.activeElement, buttons[0], 'headers are native focusable buttons');
    await act(() => buttons[0].click());
    assert.equal(buttons[0].getAttribute('aria-expanded'), 'true');
    assert(!panel(buttons[0]).hidden && buttons.slice(1).every(button => panel(button).hidden));
    assert.equal(gallery.style.getPropertyValue('--ink-scene-accent'), '#18a999');
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '240px');
    assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings, 'collapse never unmounts any drawing');
    assertReferences(view.container);
  } finally { await view.unmount(); }
});

test('uppercase rail navigation reveals its destination and scrolls only the illustration region, retaining every global setting', async () => {
  const props = { active: true, gallery: 'new', theme: 'dark' };
  const view = await mount(h(ScenesStudio, props));
  const previousMatchMedia = window.matchMedia;
  const previousWindowScroll = window.scrollTo;
  try {
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    const drawings = [...gallery.querySelectorAll('svg[role="img"]')];
    const rail = view.container.querySelector('nav[aria-label="Illustration sections"]');
    const navigation = [...rail.querySelectorAll('button')];
    assert.equal(rail.querySelector('p').textContent, 'Sections');
    assert.deepEqual(navigation.map(button => button.textContent), ['AUTOMATION', 'AGENT FACTORY', 'WORKFLOWS', 'PLANNING', 'DELIVERY', 'CONTENT', 'COMMUNICATION']);
    const toolbar = view.container.querySelector('[aria-label="New Scenes controls"]');
    assert(!gallery.contains(toolbar) && !gallery.contains(rail), 'settings and rail live outside the scrolling region');
    for (const label of ['New Scenes controls', 'Grid square size in pixels', 'Illustration accent color', 'Scenes layout']) {
      assert.equal(view.container.querySelectorAll(`[aria-label="${label}"]`).length, 1, `${label} is global`);
    }
    await act(() => view.container.querySelector('[data-scene-square-size="240"]').click());
    await act(() => view.container.querySelector('[data-scene-accent="#18a999"]').click());
    await act(() => view.container.querySelector('[data-scenes-layout="thread"]').click());
    const darkRange = [...view.container.querySelectorAll('label')].find(label => label.textContent === 'Dark stroke').control;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(darkRange, '1.1');
    await act(() => darkRange.dispatchEvent(new window.Event('input', { bubbles: true })));
    const destinationButton = navigation.find(button => button.textContent === 'COMMUNICATION');
    const destination = document.getElementById(destinationButton.getAttribute('aria-controls'));
    const toggle = destination.querySelector('h2 button');
    const grid = document.getElementById(toggle.getAttribute('aria-controls'));
    await act(() => toggle.click());
    assert(grid.hidden);
    const calls = [];
    gallery.scrollTop = 40;
    gallery.getBoundingClientRect = () => ({ top: 120 });
    destination.getBoundingClientRect = () => ({ top: 1040 });
    gallery.scrollTo = options => { calls.push({ options, expanded: !grid.hidden }); };
    window.scrollTo = () => assert.fail('navigation must not scroll the page header');
    destination.scrollIntoView = () => assert.fail('navigation must not scroll ancestor containers');
    window.matchMedia = () => ({ matches: false });
    const route = window.location.hash;
    await act(() => destinationButton.click());
    assert.deepEqual(calls[0], { options: { top: 948, behavior: 'smooth' }, expanded: true }, 'reveal happens before the scoped scroll');
    assert.equal(document.activeElement, toggle);
    assert.equal(destinationButton.getAttribute('aria-current'), 'location');
    assert.equal(navigation.filter(button => button.hasAttribute('aria-current')).length, 1);
    await act(() => destinationButton.click());
    assert.equal(calls.length, 2, 'the same destination can be revisited');
    window.matchMedia = () => ({ matches: true });
    await act(() => destinationButton.click());
    assert.equal(calls[2].options.behavior, 'instant', 'reduced motion disables animated scrolling');
    assert.equal(window.location.hash, route, 'section jumps preserve the app tab route');
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '240px');
    assert.equal(gallery.style.getPropertyValue('--ink-scene-accent'), '#18a999');
    assert.equal(gallery.style.getPropertyValue('--illustration-stroke-width'), '1.1');
    assert.equal(gallery.dataset.layout, 'thread');
    for (const section of gallery.querySelectorAll('[data-scene-group]')) {
      assert.equal(section.closest('[data-new-scenes-gallery]'), gallery, 'every section shares global settings');
    }
    assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings);
    assertReferences(view.container);
  } finally {
    window.matchMedia = previousMatchMedia;
    window.scrollTo = previousWindowScroll;
    await view.unmount();
  }
});

test('the New Scenes header stays sticky, updates its measured height on resize, and cleans up its observer', async () => {
  const previousObserver = window.ResizeObserver;
  const previousRect = window.HTMLElement.prototype.getBoundingClientRect;
  const previousHeight = document.documentElement.style.getPropertyValue('--studio-header-height');
  const style = document.createElement('style');
  style.textContent = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  document.head.append(style);
  let height = 56, observer, view;
  document.documentElement.style.setProperty('--studio-header-height', '23px');
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    return this.classList.contains('tabs-row') ? { height } : previousRect.call(this);
  };
  window.ResizeObserver = class {
    constructor(callback) { this.callback = callback; observer = this; }
    observe(target) { this.target = target; }
    disconnect() { this.disconnected = true; }
  };
  try {
    await build({
      entryPoints: ['src/App.jsx'], outfile: fileURLToPath(new URL('header-app.js', outdir)),
      bundle: true, format: 'esm', platform: 'node', packages: 'external', jsx: 'automatic',
      define: { 'import.meta.env.BASE_URL': JSON.stringify('/') }, loader: { '.css': 'empty' }, logLevel: 'silent',
      plugins: [{ name: 'unrelated-studios', setup(bundle) {
        bundle.onLoad({ filter: /\/(FlatStudio|RotationGallery|GlowingOrbStudio)\.jsx$/ }, ({ path }) => ({ contents: `export function ${path.match(/([^/]+)\.jsx$/)[1]}() { return null; }`, loader: 'jsx' }));
      } }],
    });
    const { default: App } = await import(new URL('header-app.js', outdir));
    view = await mount(h(App));
    const header = view.container.querySelector('.tabs-row');
    assert.equal(window.getComputedStyle(header).position, 'sticky');
    assert.equal(window.getComputedStyle(header).top, '0px');
    assert.equal(observer.target, header);
    assert.equal(document.documentElement.style.getPropertyValue('--studio-header-height'), '56px');
    height = 96;
    await act(() => observer.callback());
    assert.equal(document.documentElement.style.getPropertyValue('--studio-header-height'), '96px', 'wrapped headers resize the workspace');
    height = 72;
    await act(() => window.dispatchEvent(new window.Event('resize')));
    assert.equal(document.documentElement.style.getPropertyValue('--studio-header-height'), '72px');
    await act(() => view.container.querySelector('#tab-flat').click());
    assert(!header.classList.contains('tabs-row--sticky'), 'other studios keep their existing header behavior');
    await act(() => view.container.querySelector('#tab-new-scenes').click());
    assert.equal(window.getComputedStyle(header).position, 'sticky');
    await view.unmount(); view = null;
    assert(observer.disconnected);
    assert.equal(document.documentElement.style.getPropertyValue('--studio-header-height'), '23px');
    height = 108;
    window.dispatchEvent(new window.Event('resize'));
    assert.equal(document.documentElement.style.getPropertyValue('--studio-header-height'), '23px', 'the resize listener was removed');
  } finally {
    if (view) await view.unmount();
    window.ResizeObserver = previousObserver;
    window.HTMLElement.prototype.getBoundingClientRect = previousRect;
    if (previousHeight) document.documentElement.style.setProperty('--studio-header-height', previousHeight);
    else document.documentElement.style.removeProperty('--studio-header-height');
    style.remove();
  }
});

test('all 41 ink scenes expose editable, accessible, two-pigment geometry', () => {
  for (const scene of NEW_SCENES) {
    const { Illustration } = scene.views[0];
    const document = new JSDOM(renderToStaticMarkup(h(Illustration))).window.document;
    const svg = document.querySelector('svg');
    assert.equal(svg.dataset.inkScene, scene.id);
    assert.equal(svg.getAttribute('viewBox'), '0 0 400 400');
    assert.equal(svg.getAttribute('role'), 'img');
    assert(svg.querySelector('title').textContent.length > 5);
    assert(svg.querySelector('desc').textContent.length > 30);
    assert(svg.querySelector('path'), 'geometry is editable');
    assert.equal(svg.querySelector('image, foreignObject, use, script, filter, linearGradient, animate'), null);
    let accent = false, surface = false;
    for (const node of svg.querySelectorAll('*')) {
      for (const name of ['fill', 'stroke', 'color']) {
        const value = node.getAttribute(name);
        if (value == null) continue;
        if (name === 'fill' && node.hasAttribute('data-scene-backdrop')) {
          const target = value.match(/^url\(#(.+)\)$/)?.[1];
          assert(svg.querySelector(`radialGradient[id="${target}"][data-scene-backdrop-gradient]`), 'backdrop owns a local gradient');
          continue;
        }
        assert(/^(none|currentColor|var\(--illustration-(accent|surface|ink), #[\da-f]{6}\))$/.test(value), `${scene.id}: ${name}=${value}`);
        if (name === 'stroke' || name === 'color') assert(!value.includes('--illustration-accent'), 'accent is fill-only');
        accent ||= value.startsWith('var(--illustration-accent');
        surface ||= value.startsWith('var(--illustration-surface');
      }
      const geometry = node.getAttribute('d');
      if (geometry != null) assert(geometry.length > 5 && !/NaN|Infinity|undefined/.test(geometry));
    }
    assert(accent && surface, `${scene.id} exposes accent and opaque substrate roles`);
    assertReferences(document);
  }
});

test('the open tray has one consistent volume, inset opening, and recessed floor', () => {
  const { height, floor, insetU, insetV } = TRAY_DIMENSIONS;
  assert(height > floor && floor > 0 && insetU > 0 && insetV > 0);
  const subtract = (a, b) => a.map((value, index) => Number((value - b[index]).toFixed(6)));
  for (let index = 0; index < 4; index++) {
    assert.deepEqual(subtract(TRAY.outerTop[index], TRAY.outerBottom[index]), [0, -height], 'every outer wall has the same height and upright edges');
    assert.deepEqual(subtract(TRAY.innerTop[index], TRAY.innerFloor[index]), [0, floor - height], 'all inner walls meet one recessed floor');
    const next = (index + 1) % 4;
    assert.deepEqual(subtract(TRAY.innerTop[next], TRAY.innerTop[index]), subtract(TRAY.innerFloor[next], TRAY.innerFloor[index]), 'floor edges agree with the opening perspective');
  }
  for (const rectangle of [TRAY.outerTop, TRAY.outerBottom, TRAY.innerTop, TRAY.innerFloor]) {
    assert.deepEqual(subtract(rectangle[1], rectangle[0]), subtract(rectangle[2], rectangle[3]), 'opposite edges belong to the same volume');
  }
  assert.deepEqual(TRAY.outerTop[0], trayPoint(0, 0, height));
  assert.deepEqual(TRAY.innerFloor[0], trayPoint(insetU, insetV, floor));
  const { Illustration } = NEW_SCENES.find(scene => scene.id === 'empty-inbox').views[0];
  const root = new JSDOM(renderToStaticMarkup(h(Illustration))).window.document;
  assert.equal(root.querySelector('[data-part="continuous-rim"]').getAttribute('fill-rule'), 'evenodd', 'the rim retains the empty opening');
  assertReferences(root);
});

test('ink scene palette changes retain geometry, omitted props inherit, and decorative copies stay unlabelled', () => {
  for (const scene of NEW_SCENES) {
    const { Illustration } = scene.views[0];
    const parse = props => new JSDOM(renderToStaticMarkup(h(Illustration, props))).window.document;
    const inherited = parse({});
    const recolored = parse({ size: 160, ink: '#efeeeb', accent: '#bb96ff', surface: '#1c1c1c', strokeWidth: 1.1 });
    const svg = recolored.querySelector('svg');
    for (const [role, color] of Object.entries({ ink: '#efeeeb', accent: '#bb96ff', surface: '#1c1c1c' })) {
      assert.equal(svg.style.getPropertyValue(`--illustration-${role}`), color);
      assert.equal(inherited.querySelector('svg').style.getPropertyValue(`--illustration-${role}`), '', 'inherit host tokens by default');
    }
    assert.equal(svg.getAttribute('width'), '160');
    assert.equal(svg.style.getPropertyValue('--illustration-stroke-width'), '1.1');
    for (const node of svg.querySelectorAll('[stroke-width]')) {
      assert(node.getAttribute('stroke-width').includes('var(--illustration-stroke-width'), 'all strokes follow the adjustable weight');
    }
    assert.equal(svg.querySelector('g').outerHTML, inherited.querySelector('svg > g').outerHTML, 'palette and size do not change geometry');
    const decorative = parse({ decorative: true }).querySelector('svg');
    assert.equal(decorative.getAttribute('aria-hidden'), 'true');
    assert.equal(decorative.querySelector('title, desc'), null);
    assert.equal(decorative.getAttribute('aria-labelledby'), null);
  }
  const root = new JSDOM(renderToStaticMarkup(h('div', null, h(NewScenesGallery), h(NewScenesGallery)))).window.document;
  assert.equal(root.querySelectorAll('svg[role="img"]').length, 82);
  assertReferences(root);
});

test('ten accent fill swatches support click and keyboard selection without replacing any illustration', async () => {
  const view = await mount(h(ScenesStudio, { active: true, gallery: 'new' }));
  try {
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    const drawings = [...gallery.querySelectorAll('svg[role="img"]')];
    const swatches = [...view.container.querySelectorAll('[role="radiogroup"][aria-label="Illustration accent color"] [role="radio"]')];
    assert.equal(swatches.length, 10);
    assert.equal(new Set(swatches.map(button => button.dataset.sceneAccent)).size, 10);
    assert.deepEqual(swatches.map(button => button.getAttribute('aria-label')), ['Blue', 'Cyan', 'Teal', 'Green', 'Amber', 'Orange', 'Red', 'Pink', 'Violet', 'Indigo']);
    for (const button of swatches) {
      assert(button.querySelector('[aria-hidden="true"]').style.backgroundColor, 'each option displays a color square');
      await act(() => button.click());
      assert.equal(button.getAttribute('aria-checked'), 'true');
      assert.equal(gallery.style.getPropertyValue('--ink-scene-accent'), button.dataset.sceneAccent);
    }
    await act(() => swatches[9].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Home', bubbles: true })));
    assert.equal(document.activeElement, swatches[0]);
    await act(() => swatches[0].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
    assert.equal(gallery.style.getPropertyValue('--ink-scene-accent'), swatches[1].dataset.sceneAccent);
    assert.equal(document.activeElement, swatches[1]);
    assert.equal(swatches.filter(button => button.getAttribute('aria-checked') === 'true').length, 1);
    await act(() => view.container.querySelector('[data-scenes-layout="thread"]').click());
    await act(() => view.container.querySelector('[data-scene-square-size="240"]').click());
    assert.equal(gallery.style.getPropertyValue('--ink-scene-accent'), swatches[1].dataset.sceneAccent);
    assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings);
  } finally { await view.unmount(); }
});

test('light and dark stroke sliders keep independent values across themes and tab suspension', async () => {
  const props = { active: true, gallery: 'new', theme: 'light' };
  const view = await mount(h(ScenesStudio, props));
  try {
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    const drawings = [...gallery.querySelectorAll('svg[role="img"]')];
    const range = name => [...view.container.querySelectorAll('label')].find(label => label.textContent === name)?.control;
    const setRange = async (input, value) => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, String(value));
      await act(() => input.dispatchEvent(new window.Event('input', { bubbles: true })));
    };
    assert.equal(range('Light stroke').value, '1.8');
    assert.equal(range('Dark stroke').value, '1');
    assert.equal(gallery.style.getPropertyValue('--illustration-stroke-width'), '1.8');
    await setRange(range('Dark stroke'), 1.1);
    assert.equal(range('Dark stroke').parentElement.querySelector('output').textContent, '1.1');
    assert.equal(gallery.style.getPropertyValue('--illustration-stroke-width'), '1.8', 'editing dark weight leaves light weight intact');
    await view.render(h(ScenesStudio, { ...props, theme: 'dark' }));
    assert.equal(gallery.style.getPropertyValue('--illustration-stroke-width'), '1.1');
    await setRange(range('Light stroke'), 2.8);
    assert.equal(gallery.style.getPropertyValue('--illustration-stroke-width'), '1.1');
    await view.render(h(ScenesStudio, props));
    assert.equal(gallery.style.getPropertyValue('--illustration-stroke-width'), '2.8');
    assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings, 'theme and weight changes retain every SVG');
    await act(() => view.container.querySelector('[data-scene-accent="#e76eae"]').click());
    await view.render(h(ScenesStudio, { ...props, active: false }));
    await view.render(h(ScenesStudio, { ...props, theme: 'dark' }));
    const resumed = view.container.querySelector('[data-new-scenes-gallery]');
    assert.equal(resumed.style.getPropertyValue('--illustration-stroke-width'), '1.1');
    assert.equal(resumed.style.getPropertyValue('--ink-scene-accent'), '#e76eae');
    assert.equal(range('Light stroke').value, '2.8');
    assert.equal(range('Dark stroke').value, '1.1');
  } finally { await view.unmount(); }
});

test('solid accents and outlines share a theme-aware ink token, with flat opaque surfaces', () => {
  const css = readFileSync(new URL('../src/new-scenes/new-scenes.css', import.meta.url), 'utf8');
  assert.match(css, /--ink-scene-surface:\s*var\(--page-bg,\s*#f7f7f7\)/);
  assert.match(css, /--ink-scene-accent:\s*var\(--app-accent,/);
  for (const role of ['ink', 'accent', 'surface']) {
    assert(css.includes(`--illustration-${role}: var(--ink-scene-${role})`), `new scenes inherit the shared ${role} role`);
  }
  assert(!/gradient|filter:|box-shadow|opacity:|@keyframes|animation:/.test(css));
  const light = css.match(/--ink-scene-ink:\s*(#[\da-f]+)/i)[1];
  const dark = css.match(/html\[data-theme="dark"\][\s\S]*?--ink-scene-ink:\s*(#[\da-f]+)/i)[1];
  const luminance = hex => hex.slice(1).match(/../g).map(part => parseInt(part, 16) / 255)
    .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    .reduce((total, v, i) => total + v * [0.2126, 0.7152, 0.0722][i], 0);
  for (const [ink, surface] of [[light, '#f7f7f7'], [dark, '#1c1c1c']]) {
    const levels = [luminance(ink), luminance(surface)].sort((a, b) => b - a);
    assert((levels[0] + 0.05) / (levels[1] + 0.05) > 12, 'fine ink stays high-contrast in either theme');
  }
});

test('New Scenes opens in grid view, switches layout without replacing artwork, and unmounts on tab exit', async () => {
  const view = await mount(h(ScenesStudio, { active: true, gallery: 'new' }));
  try {
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    assert(gallery, 'the Studio tab loads the local drawing');
    assert.equal(gallery.dataset.layout, 'grid');
    assert.equal(view.container.querySelector('[data-scenes-layout="grid"]').getAttribute('aria-checked'), 'true');
    const drawings = [...gallery.querySelectorAll('svg[role="img"]')];
    assert.equal(drawings.length, 41);
    const thread = view.container.querySelector('[data-scenes-layout="thread"]');
    await act(() => thread.dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
    assert.equal(gallery.dataset.layout, 'thread');
    assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings, 'layout changes retain all 41 drawings');
    await act(() => view.container.querySelector('[data-scenes-layout="grid"]').click());
    assert.equal(gallery.dataset.layout, 'grid');
    assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings, 'returning to grid retains all 41 drawings');
  } finally { await view.unmount(); }
  assert.equal(document.querySelector('[data-new-scenes-gallery]'), null);
  const inactive = await mount(h(ScenesStudio, { active: false, gallery: 'new' }));
  try { assert.equal(inactive.container.innerHTML, ''); } finally { await inactive.unmount(); }
});

test('New Scenes square sizes are 160, 200, 240, 320, 400 and 480, support keyboard selection, and retain artwork', async () => {
  const view = await mount(h(ScenesStudio, { active: true, gallery: 'new' }));
  try {
    const sizes = view.container.querySelector('[role="radiogroup"][aria-label="Grid square size in pixels"]');
    assert(sizes, 'square sizes use the shared accessible segmented control');
    const buttons = [...sizes.querySelectorAll('[role="radio"]')];
    assert.deepEqual(buttons.map(button => Number(button.textContent)), [160, 200, 240, 320, 400, 480]);
    const toolbar = view.container.querySelector('[role="group"][aria-label="New Scenes controls"]');
    assert(toolbar.contains(sizes) && toolbar.querySelector('[role="radiogroup"][aria-label="Scenes layout"]'), 'size and layout controls share one bar');
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    const drawings = [...gallery.querySelectorAll('svg[role="img"]')];
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '240px');
    assert.equal(buttons[2].getAttribute('aria-checked'), 'true', '240 pixels is selected on load');
    await act(() => buttons[1].click());
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '200px');
    assert.equal(buttons[1].getAttribute('aria-checked'), 'true');
    await act(() => buttons[1].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '240px');
    assert.equal(document.activeElement, buttons[2]);
    await act(() => buttons[2].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '320px');
    assert.equal(document.activeElement, buttons[3]);
    await act(() => view.container.querySelector('[data-scenes-layout="thread"]').click());
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '320px', 'layout changes preserve square size');
    assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings, 'size and layout changes retain all drawings');
    await act(() => buttons[3].dispatchEvent(new window.KeyboardEvent('keydown', { key: 'End', bubbles: true })));
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '480px');
    assert.equal(buttons.at(-1).getAttribute('aria-checked'), 'true');
  } finally { await view.unmount(); }
});


test('Factory keeps the original factory and rocket anchors and seven material-in/product-out factory scenes', () => {
  const rocketBody = 'M171 115q-14 35-10 81l10 73h59l10-73q3-46-11-81-29 18-58 0Z';
  const gallery = new JSDOM(renderToStaticMarkup(h(NewScenesGallery)));
  try {
    for (const group of NEW_SCENE_GROUPS) {
      const scale = gallery.window.document.querySelector(`[data-scene-group="${group.id}"]`).style.getPropertyValue('--illustration-artwork-scale');
      assert.equal(scale, group.id === 'factory' ? '1.15' : '', 'Factory framing survives the conceptual redraw');
    }
  } finally { gallery.window.close(); }
  for (const scene of NEW_SCENES.filter(scene => scene.groupId === 'factory')) {
    const dom = new JSDOM(renderToStaticMarkup(h(scene.views[0].Illustration)));
    try {
      const doc = dom.window.document;
      assert.equal(doc.querySelector('[data-scene-omnitar], [data-agent-stand-in], [data-ink-omnitar]'), null, 'no avatars or stand-ins remain');
      if (scene.id === 'idea-factory') assert.equal(doc.querySelector('[data-occluder="factory"] > [data-occlusion-surface]').getAttribute('d'), 'm118 186 75-42 99 21v98l-75 43-99-22Z', 'the original footprint has taller walls and the same flat roof');
      if (scene.id === 'release-crew') {
        assert(doc.querySelector('[data-occluder="launch-platform"]'));
        assert.equal(doc.querySelector('[data-occluder="team-rocket"] > [data-occlusion-surface]').getAttribute('d'), rocketBody);
        assert.equal(doc.querySelectorAll('[data-rocket-arm]').length, 2, 'two robot arms assemble the rocket');
        assert.equal(doc.querySelectorAll('[data-rocket-piece]').length, 4, 'body, nose and both fins are actual assembly parts');
      }
      const building = doc.querySelector('[data-production-building]');
      if (building) {
        assert(['house', 'works', 'hall'].includes(building.dataset.productionBuilding));
        assert(doc.querySelector('[data-production-part="input-belt"]'));
        assert(doc.querySelector('[data-production-part="output-belt"]'));
        assert(doc.querySelector('[data-production-door]'));
        assert([...building.querySelectorAll('[fill]')].every(node => !node.getAttribute('fill').includes('--illustration-accent')), 'architecture stays neutral');
        assert(doc.querySelector('[data-occluder="input-material"] [fill*="--illustration-accent"]'), 'accent belongs to incoming work');
        assert.equal(doc.querySelectorAll('[data-production-part="second-input-belt"]').length, scene.id === 'contributions-to-release' ? 1 : 0);
      }
      assertReferences(doc);
    } finally { dom.window.close(); }
  }
});


test('New scene batches have distinct stable gradient blobs fading from 1% to 8% accent at 118.8% background scale', () => {
  const outlines = new Set();
  for (const scene of NEW_SCENES) {
    const dom = new JSDOM(renderToStaticMarkup(h(scene.views[0].Illustration)));
    try {
      const doc = dom.window.document, backdrop = doc.querySelector('[data-scene-backdrop]');
      assert(backdrop && backdrop === doc.querySelector('svg > g > path'), 'backdrop is the first painted object');
      assert.equal(backdrop.getAttribute('stroke'), 'none');
      assert(backdrop.getAttribute('transform').endsWith('translate(200 214) scale(1.188) translate(-200 -214)'));
      const frameScale = Number(backdrop.getAttribute('data-backdrop-frame-scale') || 1);
      const artworkScale = scene.groupId === 'factory' ? 1.15 : 1;
      assert(Math.abs(frameScale * artworkScale - (scene.groupId === 'factory' ? .92 : 1)) < 1e-12, 'Factory reserves extra backdrop margin independently of foreground zoom');
      assert.equal(backdrop.getAttribute('d'), sceneBackdrop(scene.id));
      outlines.add(backdrop.getAttribute('d'));
      for (const palette of [
        { ink: '#202020', accent: '#38a1ff', surface: '#f7f7f7' },
        { ink: '#efeeeb', accent: '#bb96ff', surface: '#1c1c1c' },
      ]) {
        const output = new JSDOM(resolveIllustrationSvg(doc.documentElement.outerHTML, palette));
        try {
          const gradient = output.window.document.querySelector('[data-scene-backdrop-gradient]');
          const stops = [...gradient.querySelectorAll('stop')];
          assert.deepEqual(stops.map(stop => stop.getAttribute('stop-color')), [palette.accent, palette.accent, palette.accent]);
          assert.deepEqual(stops.map(stop => Number(stop.getAttribute('stop-opacity'))), [.01, .03, .08]);
          assert.equal(gradient.getAttribute('r'), '50%');
          assert.equal(output.window.document.querySelector('[data-scene-backdrop]').getAttribute('d'), backdrop.getAttribute('d'), 'theme and accent changes preserve shape');
        } finally { output.window.close(); }
      }
    } finally { dom.window.close(); }
  }
  assert.equal(outlines.size, 41, 'each illustration has a different organic silhouette');
});
