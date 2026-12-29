const clocks = new WeakMap();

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

export function subscribePixelMotion(entry) {
  const doc = entry.svg.ownerDocument;
  if (typeof doc.defaultView?.requestAnimationFrame !== 'function') {
    entry.finish();
    return () => {};
  }
  let clock = clocks.get(doc);
  if (!clock) clocks.set(doc, clock = createClock(doc));
  clock.add(entry);
  return () => clock.remove(entry);
}
