import { transitionPixelFrame, pixelFramePaths } from './poses.js';
import { actionPixelFrame, blinkPixelFrame, blinkOffset, pixelActionStepDuration } from './activities.js';

const clocks = new WeakMap(), bindings = new WeakMap(), states = new WeakMap();
export const PIXEL_TRANSITION_DURATION = 900;

function createClock(doc) {
  const win = doc.defaultView, entries = new Set(), observed = new WeakMap();
  const media = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  let raf = 0, previousTime = null;
  const active = () => !doc.hidden && !media?.matches && [...entries].some(entry => entry.visible);
  function frame(time) {
    raf = 0;
    const delta = previousTime === null ? 0 : Math.max(0, time - previousTime);
    previousTime = time;
    for (const entry of entries) if (entry.visible) entry.step(delta);
    if (active()) raf = win.requestAnimationFrame(frame);
    else previousTime = null;
  }
  function sync() {
    if (media?.matches) for (const entry of entries) entry.finish();
    if (active()) { if (!raf) raf = win.requestAnimationFrame(frame); }
    else { if (raf) win.cancelAnimationFrame(raf); raf = 0; previousTime = null; }
  }
  const observer = typeof win.IntersectionObserver === 'function' ? new win.IntersectionObserver(changes => {
    for (const change of changes) { const entry = observed.get(change.target); if (entry) entry.visible = change.isIntersecting; }
    sync();
  }, { rootMargin: '32px' }) : null;
  doc.addEventListener('visibilitychange', sync);
  if (media?.addEventListener) media.addEventListener('change', sync); else media?.addListener?.(sync);
  return {
    add(entry) { entries.add(entry); observed.set(entry.svg, entry); observer?.observe(entry.svg); sync(); },
    remove(entry) {
      if (!entries.delete(entry)) return;
      observed.delete(entry.svg); observer?.unobserve(entry.svg); sync();
      if (entries.size) return;
      observer?.disconnect(); doc.removeEventListener('visibilitychange', sync);
      if (media?.removeEventListener) media.removeEventListener('change', sync); else media?.removeListener?.(sync);
      clocks.delete(doc);
    },
  };
}

export function bindPixelAction(svg, artwork, identity, action = 'default', instance = '') {
  bindings.get(svg)?.(true);
  const open = actionPixelFrame(identity, artwork);
  const empty = { ...open, pixels: [] };
  const goal = action === 'default' ? null : actionPixelFrame(identity, artwork, action, 3);
  const retained = states.get(svg);
  const same = retained?.artwork === artwork && retained.seed === identity.seed;
  const initial = same ? retained.frame : empty;
  const initialOpacity = same ? retained.opacity : 0;
  const changing = same ? retained.action !== action || retained.transitioning : action !== 'default';
  const plan = goal && initial.pixels.length ? { ...goal, initial } : null;
  const rest = svg.querySelector('[data-pixel-rest]'), blink = svg.querySelector('[data-pixel-blink]'), overlay = svg.querySelector('[data-pixel-action]');
  const paths = new Map([...overlay.querySelectorAll('[data-action-role]')].map(path => [path.dataset.actionRole, path]));
  const blinkPaths = new Map([...blink.querySelectorAll('[data-blink-role]')].map(path => [path.dataset.blinkRole, path]));
  const offset = blinkOffset(`${identity.seed}:${instance}`);
  let previous, previousBlink, elapsed = 0, baseElapsed = same ? retained.baseElapsed : 0;
  function paintBackground(closed) {
    if (previousBlink === closed) return;
    previousBlink = closed;
    rest.style.display = closed ? 'none' : '';
    blink.style.display = closed ? '' : 'none';
    svg.dataset.pixelBlink = closed ? 'closed' : 'open';
    if (closed) {
      const framePaths = pixelFramePaths(blinkPixelFrame(identity, artwork, true));
      for (const [role, path] of blinkPaths) path.setAttribute('d', framePaths[role] || '');
    }
  }
  function paint(frame, key, transitioning = false, opacity = 1) {
    states.set(svg, { artwork, seed: identity.seed, action, frame, transitioning, opacity, baseElapsed });
    overlay.style.display = opacity > 0 && frame.pixels.length ? '' : 'none';
    overlay.style.opacity = String(opacity);
    svg.dataset.pixelState = transitioning ? 'transition' : action;
    if (previous === key) return;
    previous = key;
    const framePaths = pixelFramePaths(frame);
    for (const [role, path] of paths) path.setAttribute('d', framePaths[role] || '');
  }
  const entry = {
    svg, visible: true,
    step(delta) {
      elapsed += delta;
      baseElapsed += delta;
      paintBackground((baseElapsed + offset) % 2500 < 140);
      if (changing && elapsed < PIXEL_TRANSITION_DURATION) {
        const progress = elapsed / PIXEL_TRANSITION_DURATION;
        const ease = progress * progress * (3 - 2 * progress);
        const opacity = initialOpacity + ((goal ? 1 : 0) - initialOpacity) * ease;
        const phase = Math.round(progress * 12) / 12;
        const frame = plan ? transitionPixelFrame(plan, phase) : goal || initial;
        paint(frame, `transition:${phase}`, true, opacity);
      } else if (action === 'default') {
        paint(empty, 'default', false, 0);
      } else {
        const phase = 3 + Math.floor(Math.max(0, elapsed - (changing ? PIXEL_TRANSITION_DURATION : 0)) / pixelActionStepDuration(action));
        paint(actionPixelFrame(identity, artwork, action, phase), `action:${phase % 8}`);
      }
    },
    finish() { elapsed = PIXEL_TRANSITION_DURATION; paintBackground(false); paint(goal || empty, 'reduced', false, goal ? 1 : 0); },
  };
  paintBackground((baseElapsed + offset) % 2500 < 140);
  paint(goal && !initial.pixels.length ? goal : initial, 'initial', changing, initialOpacity);
  const doc = svg.ownerDocument;
  let clock;
  if (typeof doc.defaultView?.requestAnimationFrame !== 'function') entry.finish();
  else {
    clock = clocks.get(doc);
    if (!clock) clocks.set(doc, clock = createClock(doc));
    clock.add(entry);
  }
  let disposed = false;
  const cleanup = (preserve = false) => {
    if (disposed) return;
    disposed = true;
    clock?.remove(entry);
    if (!preserve) {
      rest.style.display = ''; blink.style.display = 'none'; overlay.style.display = 'none'; states.delete(svg);
      delete svg.dataset.pixelState; delete svg.dataset.pixelBlink;
    }
    bindings.delete(svg);
  };
  bindings.set(svg, cleanup);
  return cleanup;
}
