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
  const goal = actionPixelFrame(identity, artwork, action, 3);
  const open = actionPixelFrame(identity, artwork);
  const retained = states.get(svg);
  const same = retained?.artwork === artwork && retained.seed === identity.seed;
  const initial = same ? retained.frame : open;
  const changing = same ? retained.action !== action || retained.transitioning : action !== 'default';
  const plan = { ...goal, initial, returnLight: action === 'default' ? (artwork.layers ? 'l' : 'L') : null };
  const rest = svg.querySelector('[data-pixel-rest]'), overlay = svg.querySelector('[data-pixel-action]');
  const paths = new Map([...overlay.querySelectorAll('[data-action-role]')].map(path => [path.dataset.actionRole, path]));
  const offset = blinkOffset(`${identity.seed}:${instance}`);
  let previous, elapsed = 0;
  function paint(frame, key, useRest = false, transitioning = false, closed = false) {
    states.set(svg, { artwork, seed: identity.seed, action, frame, transitioning });
    if (previous === key) return;
    previous = key;
    rest.style.display = useRest ? '' : 'none';
    overlay.style.display = useRest ? 'none' : '';
    svg.dataset.pixelState = transitioning ? 'transition' : action;
    svg.dataset.pixelBlink = closed ? 'closed' : 'open';
    if (useRest) return;
    const framePaths = pixelFramePaths(frame);
    for (const [role, path] of paths) path.setAttribute('d', framePaths[role] || '');
  }
  const entry = {
    svg, visible: true,
    step(delta) {
      elapsed += delta;
      if (changing && elapsed < PIXEL_TRANSITION_DURATION) {
        const progress = Math.min(1, Math.round(elapsed / PIXEL_TRANSITION_DURATION * 12) / 12);
        paint(transitionPixelFrame(plan, progress), `transition:${progress}`, false, true);
      } else if (action === 'default') {
        const closed = (elapsed + offset) % 2500 < 140;
        paint(blinkPixelFrame(identity, artwork, closed), `default:${closed}`, !closed, false, closed);
      } else {
        const phase = 3 + Math.floor(Math.max(0, elapsed - (changing ? PIXEL_TRANSITION_DURATION : 0)) / pixelActionStepDuration(action));
        paint(actionPixelFrame(identity, artwork, action, phase), `action:${phase % 8}`);
      }
    },
    finish() { elapsed = PIXEL_TRANSITION_DURATION; paint(goal, 'reduced', action === 'default'); },
  };
  paint(initial, 'initial', !changing && action === 'default', changing);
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
      rest.style.display = ''; overlay.style.display = 'none'; states.delete(svg);
      delete svg.dataset.pixelState; delete svg.dataset.pixelBlink;
    }
    bindings.delete(svg);
  };
  bindings.set(svg, cleanup);
  return cleanup;
}
