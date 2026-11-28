import { bindBriefingArtwork } from './briefing-motion.js';

/** One clock, frozen on pause, offscreen, collapsed sections and hidden pages. */
export function createBriefingController(host, { onReducedMotion, bindArtwork = bindBriefingArtwork, environment = host.ownerDocument.defaultView } = {}) {
  const doc = host.ownerDocument;
  const media = environment.matchMedia?.('(prefers-reduced-motion: reduce)');
  const paint = bindArtwork(host);
  let frame = null, previous = null, elapsed = 0, paused = false, visible = true, destroyed = false;
  let reduced = media?.matches ?? false;
  const canPlay = () => !destroyed && !paused && !reduced && visible && !doc.hidden && !host.closest('[hidden]');
  function cancel() {
    if (frame !== null) environment.cancelAnimationFrame(frame);
    frame = null; previous = null;
  }
  function tick(now) {
    frame = null;
    if (!canPlay()) { previous = null; return; }
    if (previous !== null) elapsed += Math.max(0, now - previous);
    previous = now;
    paint(elapsed);
    frame = environment.requestAnimationFrame(tick);
  }
  function sync() {
    cancel();
    paint(elapsed, reduced);
    if (canPlay()) frame = environment.requestAnimationFrame(tick);
  }
  function motionChange() {
    reduced = media.matches;
    onReducedMotion?.(reduced);
    sync();
  }
  const observer = environment.IntersectionObserver ? new environment.IntersectionObserver(entries => {
    visible = entries[0]?.isIntersecting ?? false;
    sync();
  }, { threshold: 0 }) : null;
  observer?.observe(host);
  // Expanding a collapsed group must resume even without IntersectionObserver.
  const group = host.closest('.new-scenes-grid');
  const collapseObserver = group && environment.MutationObserver ? new environment.MutationObserver(sync) : null;
  collapseObserver?.observe(group, { attributes: true, attributeFilter: ['hidden'] });
  doc.addEventListener('visibilitychange', sync);
  media?.addEventListener?.('change', motionChange);
  onReducedMotion?.(reduced);
  sync();
  return {
    setPaused(value) { paused = value; sync(); },
    replay() { elapsed = 0; sync(); },
    destroy() {
      destroyed = true; cancel(); observer?.disconnect(); collapseObserver?.disconnect();
      doc.removeEventListener('visibilitychange', sync);
      media?.removeEventListener?.('change', motionChange);
    },
  };
}
