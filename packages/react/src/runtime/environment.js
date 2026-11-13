// One browser RAF and two environment subscriptions per document, acquired lazily.
// Importing the package is safe on the server.
const environments = new WeakMap();
export function acquireEnvironment(ownerDocument) {
  let entry = environments.get(ownerDocument);
  if (!entry) {
    entry = createEnvironment(ownerDocument.defaultView, ownerDocument);
    environments.set(ownerDocument, entry);
  }
  return entry.acquire();
}
export function createEnvironment(host, ownerDocument) {
  const media = host.matchMedia('(prefers-reduced-motion: reduce)');
  const visibility = new Set(), preference = new Set(), callbacks = new Map();
  let references = 0, frame = null, serial = 0, heldTime = null;
  const now = () => heldTime ?? host.performance.now();
  function batch(fn) {
    const previous = heldTime;
    heldTime = now();
    try { return fn(); } finally { heldTime = previous; }
  }
  function schedule() {
    if (frame === null && callbacks.size) frame = host.requestAnimationFrame(flush);
  }
  function flush(time) {
    frame = null;
    const due = [...callbacks];
    batch(() => {
      for (const [id, cb] of due) {
        if (!callbacks.delete(id)) continue;
        cb(time);
      }
    });
    schedule();
  }
  const onVisibility = () => batch(() => [...visibility].forEach(fn => fn()));
  const onPreference = () => batch(() => [...preference].forEach(fn => fn()));
  const environment = {
    performance: { now },
    document: {
      get hidden() { return ownerDocument.hidden; },
      addEventListener(type, fn) { if (type === 'visibilitychange') visibility.add(fn); },
      removeEventListener(type, fn) { if (type === 'visibilitychange') visibility.delete(fn); },
    },
    window: { matchMedia: () => ({
      get matches() { return media.matches; },
      addEventListener(type, fn) { if (type === 'change') preference.add(fn); },
      removeEventListener(type, fn) { if (type === 'change') preference.delete(fn); },
    }) },
    requestAnimationFrame(cb) { const id = ++serial; callbacks.set(id, cb); schedule(); return id; },
    cancelAnimationFrame(id) {
      callbacks.delete(id);
      if (!callbacks.size && frame !== null) { host.cancelAnimationFrame(frame); frame = null; }
    },
    setTimeout: (fn, delay) => host.setTimeout(fn, delay),
    clearTimeout: id => host.clearTimeout(id),
    batch,
  };
  return {
    acquire() {
      if (references++ === 0) {
        ownerDocument.addEventListener('visibilitychange', onVisibility);
        media.addEventListener('change', onPreference);
      }
      let released = false;
      return { environment, release() {
        if (released) return;
        released = true;
        if (--references === 0) {
          ownerDocument.removeEventListener('visibilitychange', onVisibility);
          media.removeEventListener('change', onPreference);
          if (frame !== null) host.cancelAnimationFrame(frame);
          frame = null; callbacks.clear(); visibility.clear(); preference.clear();
        }
      } };
    },
    inspect: () => ({ references, scheduled: callbacks.size, frame, visibility: visibility.size, preference: preference.size }),
  };
}
