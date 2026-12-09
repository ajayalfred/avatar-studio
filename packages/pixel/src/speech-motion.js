// Same 1800ms / 28px / 110deg text sweep as the running workflow canvas card.
// Adapt its dark-surface highlight for the black bubble. Native Web Animations
// avoids another RAF; one shared observer/listener set owns each document.
const documents = new WeakMap();
const gradient = 'linear-gradient(110deg, var(--omni-speech-shimmer-base, #a6a6a6) calc(50% - 28px), color-mix(in oklch, var(--omni-speech-color, #fff), var(--omni-speech-shimmer-base, #a6a6a6) 50%) calc(50% - 14px), var(--omni-speech-color, #fff) 50%, color-mix(in oklch, var(--omni-speech-color, #fff), var(--omni-speech-shimmer-base, #a6a6a6) 50%) calc(50% + 14px), var(--omni-speech-shimmer-base, #a6a6a6) calc(50% + 28px))';

function createShimmerDocument(doc) {
  const win = doc.defaultView, entries = new Set(), targets = new WeakMap();
  const media = win?.matchMedia?.('(prefers-reduced-motion: reduce)');
  const observer = typeof win?.IntersectionObserver === 'function' ? new win.IntersectionObserver(changes => {
    for (const change of changes) {
      const entry = targets.get(change.target);
      if (entry) { entry.visible = change.isIntersecting; paint(entry); }
    }
  }, {rootMargin:'32px'}) : null;
  function paint(entry) {
    const enabled = entry.visible && !doc.hidden && !media?.matches && Boolean(entry.animation);
    if (enabled === entry.enabled) return;
    entry.enabled = enabled;
    entry.node.dataset.speechShimmer = enabled ? 'running' : 'static';
    entry.node.style.backgroundImage = enabled ? gradient : 'none';
    entry.node.style.webkitTextFillColor = enabled ? 'transparent' : 'currentColor';
    if (enabled) entry.animation.play(); else entry.animation?.pause();
  }
  const sync = () => { for (const entry of entries) paint(entry); };
  doc.addEventListener('visibilitychange',sync);
  if (media?.addEventListener) media.addEventListener('change',sync); else media?.addListener?.(sync);
  return {
    add(node,visibilityTarget) {
      const animation = typeof node.animate === 'function' ? node.animate(
        [{backgroundPosition:'100% 0'}, {backgroundPosition:'0 0'}],
        {duration:1800,iterations:Infinity,easing:'linear'}) : null;
      animation?.pause();
      const entry = {node,animation,visible:!observer,enabled:undefined};
      entries.add(entry); targets.set(visibilityTarget,entry); observer?.observe(visibilityTarget); paint(entry);
      return () => {
        if (!entries.delete(entry)) return;
        observer?.unobserve(visibilityTarget); targets.delete(visibilityTarget); animation?.cancel();
        node.style.backgroundImage = 'none'; node.style.webkitTextFillColor = 'currentColor';
        node.dataset.speechShimmer = 'static';
        if (entries.size) return;
        observer?.disconnect(); doc.removeEventListener('visibilitychange',sync);
        if (media?.removeEventListener) media.removeEventListener('change',sync); else media?.removeListener?.(sync);
        documents.delete(doc);
      };
    },
  };
}

export function bindSpeechShimmer(node,{visibilityTarget=node}={}) {
  const doc = node.ownerDocument;
  let shared = documents.get(doc);
  if (!shared) documents.set(doc,shared=createShimmerDocument(doc));
  return shared.add(node,visibilityTarget);
}
