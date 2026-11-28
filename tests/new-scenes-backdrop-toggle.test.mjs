import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { createElement as h, act } from 'react';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.navigator ??= dom.window.navigator;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import('react-dom/client');
const stylesheet = document.createElement('style');
stylesheet.textContent = readFileSync(new URL('../src/new-scenes/new-scenes.css', import.meta.url), 'utf8');
document.head.append(stylesheet);

const outdir = new URL(`../work/new-scenes-backdrop-test-${process.pid}/`, import.meta.url);
after(() => { rmSync(outdir, { recursive: true, force: true }); dom.window.close(); });
await build({
  entryPoints: ['src/components/ScenesStudio.jsx', 'src/new-scenes/NewScenesGallery.jsx'],
  outdir: fileURLToPath(outdir), outbase: 'src',
  bundle: true, splitting: true, format: 'esm', platform: 'node', packages: 'external',
  jsx: 'automatic', loader: { '.css': 'empty' }, logLevel: 'silent',
});
await import(new URL('new-scenes/NewScenesGallery.js', outdir));
const { ScenesStudio } = await import(new URL('components/ScenesStudio.js', outdir));

async function mount(element) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => { root.render(element); });
  return {
    container,
    render: element => act(() => root.render(element)),
    unmount: async () => { await act(() => root.unmount()); container.remove(); },
  };
}

test('Backdrop defaults on and toggles only backdrop visibility without replacing SVG geometry or IDs', async () => {
  const view = await mount(h('div', null,
    h(ScenesStudio, { active: true, gallery: 'new' }),
    h('svg', { 'data-outside-gallery': '' }, h('path', { 'data-scene-backdrop': '', d: 'M0 0h10v10z' })),
  ));
  try {
    const toolbar = view.container.querySelector('[aria-label="New Scenes controls"]');
    const toggle = toolbar.querySelector('button[role="switch"][aria-label="Backdrop"]');
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    const drawings = [...gallery.querySelectorAll('svg[role="img"]')];
    const markup = drawings.map(svg => svg.outerHTML);
    const backdrops = [...gallery.querySelectorAll('[data-scene-backdrop]')];
    const foreground = [...gallery.querySelectorAll('path:not([data-scene-backdrop])')];
    const outsideBackdrop = view.container.querySelector('[data-outside-gallery] path');
    assert(drawings.length > 0 && backdrops.length > 0 && foreground.length > 0);
    assert.equal(toggle.type, 'button');
    assert.equal(toggle.tabIndex, 0, 'native switch participates in keyboard navigation');
    assert.equal(toggle.getAttribute('aria-checked'), 'true');
    const track = toggle.querySelector('[aria-hidden="true"]');
    const thumb = track.firstElementChild;
    assert.equal(window.getComputedStyle(track).width, '30px');
    assert.equal(window.getComputedStyle(thumb).transform, 'translateX(12px)', 'enabled thumb starts on the right');
    assert.equal(gallery.dataset.backdrop, 'true');
    assert(backdrops.every(node => window.getComputedStyle(node).display !== 'none'));
    assert(!gallery.contains(toolbar), 'switch stays outside the artwork scroll region');
    toggle.focus();
    assert.equal(document.activeElement, toggle);

    for (const enabled of [false, true]) {
      await act(() => toggle.click());
      assert.equal(toggle.getAttribute('aria-checked'), String(enabled));
      assert.equal(toggle.textContent, 'Backdrop', 'switch label stays stable');
      assert.equal(window.getComputedStyle(thumb).transform, enabled ? 'translateX(12px)' : 'translateX(0)', 'thumb follows switch state');
      assert.equal(gallery.dataset.backdrop, String(enabled));
      assert(backdrops.every(node => (window.getComputedStyle(node).display !== 'none') === enabled));
      assert(foreground.every(node => window.getComputedStyle(node).display !== 'none'));
      assert.notEqual(window.getComputedStyle(outsideBackdrop).display, 'none', 'visibility is scoped to this gallery');
      assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings);
      assert.deepEqual(drawings.map(svg => svg.outerHTML), markup, 'all paths, gradients and per-instance IDs stay intact');
      assert.equal(document.activeElement, toggle, 'activation retains focus');
    }
    const toolbarStyle = window.getComputedStyle(toolbar.parentElement);
    assert.equal(toolbarStyle.overflowX, 'auto', 'controls remain horizontally scrollable on narrow screens');
    assert.equal(window.getComputedStyle(toolbar).whiteSpace, 'nowrap');
  } finally { await view.unmount(); }
});

test('Backdrop choice survives other global settings, rail navigation, theme changes and tab suspension', async () => {
  const props = { active: true, gallery: 'new', theme: 'light' };
  const view = await mount(h(ScenesStudio, props));
  try {
    const toggle = () => view.container.querySelector('button[role="switch"][aria-label="Backdrop"]');
    const gallery = view.container.querySelector('[data-new-scenes-gallery]');
    const drawings = [...gallery.querySelectorAll('svg[role="img"]')];
    await act(() => toggle().click());
    await act(() => view.container.querySelector('[data-scene-square-size="400"]').click());
    await act(() => view.container.querySelector('[data-scenes-layout="thread"]').click());
    const accent = view.container.querySelectorAll('[data-scene-accent]')[1];
    await act(() => accent.click());
    const range = [...view.container.querySelectorAll('label')].find(label => label.textContent === 'Dark stroke').control;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(range, '1.1');
    await act(() => range.dispatchEvent(new window.Event('input', { bubbles: true })));
    await act(() => view.container.querySelectorAll('[aria-label="Illustration sections"] button')[1].click());
    await view.render(h(ScenesStudio, { ...props, theme: 'dark' }));
    assert.equal(toggle().getAttribute('aria-checked'), 'false');
    assert.equal(gallery.dataset.backdrop, 'false');
    assert.equal(gallery.style.getPropertyValue('--new-scene-size'), '400px');
    assert.equal(gallery.dataset.layout, 'thread');
    assert.equal(gallery.style.getPropertyValue('--ink-scene-accent'), accent.dataset.sceneAccent);
    assert.equal(gallery.style.getPropertyValue('--illustration-stroke-width'), '1.1');
    assert.deepEqual([...gallery.querySelectorAll('svg[role="img"]')], drawings);

    await view.render(h(ScenesStudio, { ...props, active: false }));
    assert.equal(view.container.querySelector('[data-new-scenes-gallery]'), null);
    await view.render(h(ScenesStudio, props));
    const resumed = view.container.querySelector('[data-new-scenes-gallery]');
    assert.equal(toggle().getAttribute('aria-checked'), 'false');
    assert.equal(resumed.dataset.backdrop, 'false');
    assert([...resumed.querySelectorAll('[data-scene-backdrop]')].every(node => window.getComputedStyle(node).display === 'none'));
    await act(() => toggle().click());
    assert.equal(resumed.dataset.backdrop, 'true', 'resumed switch can restore backdrops');
  } finally { await view.unmount(); }
});
