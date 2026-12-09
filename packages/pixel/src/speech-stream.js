// Word-at-a-time reveal. All speakers in a document share one timeout; streams
// pause offscreen/hidden and reduced motion shows complete, readable messages.
const documents = new WeakMap();
export const SPEECH_WORD_INTERVAL = 160;

function createStreamDocument(doc) {
  const win = doc.defaultView, entries = new Set(), targets = new WeakMap();
  const media = win?.matchMedia?.('(prefers-reduced-motion: reduce)');
  let timer = null;
  const pending = entry => entry.visible && !doc.hidden && entry.state.count < entry.ends.length;
  function paint(entry) {
    if (media?.matches) entry.state.count = entry.ends.length;
    entry.node.textContent = entry.message.slice(0,entry.ends[entry.state.count-1] ?? 0);
    entry.node.dataset.speechStream = entry.state.count >= entry.ends.length ? 'complete' : 'streaming';
  }
  function schedule() {
    const needed = [...entries].some(pending);
    if (!needed && timer !== null) { win.clearTimeout(timer); timer = null; }
    if (needed && timer === null) timer = win.setTimeout(tick,SPEECH_WORD_INTERVAL);
  }
  function tick() {
    timer = null;
    for (const entry of entries) if (pending(entry)) { entry.state.count++; paint(entry); }
    schedule();
  }
  const observer = typeof win?.IntersectionObserver === 'function' ? new win.IntersectionObserver(changes => {
    for (const change of changes) {
      const entry = targets.get(change.target);
      if (entry) entry.visible = change.isIntersecting;
    }
    schedule();
  }, {rootMargin:'32px'}) : null;
  const sync = () => { for (const entry of entries) paint(entry); schedule(); };
  doc.addEventListener('visibilitychange',sync);
  if (media?.addEventListener) media.addEventListener('change',sync); else media?.addListener?.(sync);
  return {
    add(node,message,ends,state) {
      const entry = {node,message,ends,state,visible:!observer};
      entries.add(entry); targets.set(node,entry); observer?.observe(node); paint(entry); schedule();
      return () => {
        if (!entries.delete(entry)) return;
        observer?.unobserve(node); targets.delete(node);
        if (entries.size) { schedule(); return; }
        if (timer !== null) win.clearTimeout(timer);
        observer?.disconnect(); doc.removeEventListener('visibilitychange',sync);
        if (media?.removeEventListener) media.removeEventListener('change',sync); else media?.removeListener?.(sync);
        documents.delete(doc);
      };
    },
  };
}

export function bindSpeechStream(node,message,{enabled=true,state={},identity}={}) {
  const ends = [...message.matchAll(/\s*\S+\s*/gu)].map(match=>match.index+match[0].length);
  const continues = state.identity === identity && typeof state.message === 'string' && message.startsWith(state.message);
  state.count = continues ? Math.min(state.count,ends.length) : Math.min(1,ends.length);
  state.message = message; state.identity = identity;
  if (!enabled) {
    state.count = ends.length; node.textContent = message; node.dataset.speechStream = 'complete';
    return;
  }
  const doc = node.ownerDocument;
  let shared = documents.get(doc);
  if (!shared) documents.set(doc,shared=createStreamDocument(doc));
  return shared.add(node,message,ends,state);
}
