import { feltMotionPose } from './motion.js';

// A single gallery clock, retaining active time across theme/visibility changes.
export function bindFeltGallery(root) {
  const document = root.ownerDocument, host = document.defaultView;
  const media = host.matchMedia('(prefers-reduced-motion: reduce)');
  const entries = [...root.querySelectorAll('[data-felt-avatar]')].map(svg => ({
    svg, eyes: [...svg.querySelectorAll('[data-felt-eye]')], gloss: [...svg.querySelectorAll('[data-felt-eye-gloss]')],
    puppet: svg.querySelector('[data-felt-puppet]'), index: Number(svg.dataset.feltIndex),
    ground: Number(svg.dataset.feltGround ?? 125), visible: true, elapsed: 0,
  }));
  const bySvg = new Map(entries.map(entry => [entry.svg, entry]));
  let raf = null, previous = null, destroyed = false;
  function paint() {
    for (const entry of entries) {
      if (!entry.visible) continue;
      const pose = feltMotionPose({ time: entry.elapsed / 1000, index: entry.index, ground: entry.ground, reduced: media.matches });
      entry.eyes.forEach((eye, i) => eye.setAttribute('d', pose.eyes[i]));
      entry.gloss.forEach((eye, i) => {
        eye.setAttribute('d', pose.eyes[i]);
        eye.setAttribute('opacity', pose.gloss[i]);
      });
      entry.puppet?.setAttribute('transform', pose.body);
      entry.svg.dataset.feltExpression = pose.expression;
    }
  }
  function schedule() {
    if (destroyed || raf !== null || document.hidden || media.matches || !entries.some(entry => entry.visible)) return;
    raf = host.requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = null;
    if (destroyed || document.hidden || media.matches || !entries.some(entry => entry.visible)) { previous = null; return; }
    if (previous !== null) {
      const delta = Math.min(50, now - previous);
      for (const entry of entries) if (entry.visible) entry.elapsed += delta;
    }
    previous = now;
    paint();
    schedule();
  }
  function resume() {
    if (raf !== null) host.cancelAnimationFrame(raf);
    raf = null; previous = null;
    paint(); schedule();
  }
  const observer = typeof host.IntersectionObserver === 'function' ? new host.IntersectionObserver(changes => {
    for (const change of changes) bySvg.get(change.target).visible = change.isIntersecting;
    if (!entries.some(entry => entry.visible)) {
      if (raf !== null) host.cancelAnimationFrame(raf);
      raf = null; previous = null;
    }
    schedule();
  }, { rootMargin: '64px' }) : null;
  entries.forEach(entry => observer?.observe(entry.svg));
  document.addEventListener('visibilitychange', resume);
  media.addEventListener('change', resume);
  paint(); schedule();
  return () => {
    destroyed = true;
    if (raf !== null) host.cancelAnimationFrame(raf);
    observer?.disconnect();
    document.removeEventListener('visibilitychange', resume);
    media.removeEventListener('change', resume);
  };
}
