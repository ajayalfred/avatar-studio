import { transitionPixelFrame } from './poses.js';
import { blinkOffset, isPixelBlinkClosed, pixelActionStepDuration, pixelActionInitialStep } from './activities.js';
import { christmasFlickPose } from './christmas.js';
import { PIXEL_EMOTION_STEP_DURATION, pixelEmotionPhase } from './emotions.js';
import { pixelLoopStep } from './loop-timing.js';
import { motionSceneFrame, motionFramePaths, motionExpressionPaths, motionCuePaths, regridForeground } from './motion-density.js';

const clocks = new WeakMap(), bindings = new WeakMap(), states = new WeakMap();
export const PIXEL_TRANSITION_DURATION = 650;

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

export function setPixelEmotion(svg, emotion = 'default') {
  bindings.get(svg)?.setEmotion(emotion);
}

export function setPixelDensity(svg, density) {
  bindings.get(svg)?.setDensity(density);
}

export function bindPixelAction(svg, artwork, identity, action = 'default', instance = '', transition = 'dissolve', emotion = 'default', density) {
  bindings.get(svg)?.(true);
  const initialStep = pixelActionInitialStep(action);
  const sceneFrame = (phase, scene = action) => motionSceneFrame(identity, artwork, density, scene, phase);
  const retained = states.get(svg);
  const same = retained?.artwork === artwork && retained.seed === identity.seed;
  const initial = same ? regridForeground(retained.frame, artwork.tile, retained.density, density) : sceneFrame(0, 'default');
  const changing = same ? retained.action !== action || retained.transitioning : action !== 'default';
  let plan = { ...sceneFrame(initialStep), initial };
  const rest = svg.querySelector('[data-pixel-rest]'), blink = svg.querySelector('[data-pixel-blink]'), overlay = svg.querySelector('[data-pixel-action]');
  const paths = new Map([...overlay.querySelectorAll('[data-action-role]')].map(path => [path.dataset.actionRole, path]));
  const blinkPaths = new Map([...blink.querySelectorAll('[data-blink-role]')].map(path => [path.dataset.blinkRole, path]));
  const cue = svg.querySelector('[data-pixel-emotion-prop]');
  const cuePaths = new Map([...(cue?.querySelectorAll('[data-emotion-role]') || [])].map(path => [path.dataset.emotionRole, path]));
  const offset = blinkOffset(`${identity.seed}:${instance}`);
  let current, previous, previousBlink, previousCue, elapsed = 0, baseElapsed = same ? retained.baseElapsed : 0;
  let emotionElapsed = same && retained.emotion === emotion ? retained.emotionElapsed || 0 : 0;
  const eyesClosed = () => isPixelBlinkClosed(baseElapsed, offset);
  function staticMotion() {
    const win = svg.ownerDocument.defaultView;
    return typeof win?.requestAnimationFrame !== 'function' || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }
  function refreshPortrait() {
    const still = staticMotion();
    paintBackground(!still && eyesClosed(), still);
  }
  function paintCue(still) {
    if (!cue) return;
    const rate = density?.authored ? 2 : 1;
    const phase = emotion !== 'sleeping' ? null : still ? 3
      : pixelLoopStep(emotionElapsed, PIXEL_EMOTION_STEP_DURATION / rate, 8 * rate) / rate;
    if (previousCue === phase) return;
    previousCue = phase;
    cue.style.display = phase === null ? 'none' : '';
    const framePaths = phase === null ? {} : motionCuePaths(identity, artwork, density, phase);
    for (const [role, path] of cuePaths) path.setAttribute('d', framePaths[role] || '');
  }
  function paintBackground(closed, still = false) {
    const expressing = emotion !== 'default';
    const phase = expressing ? still ? 3 : pixelEmotionPhase(emotionElapsed, emotion) : 0;
    rest.style.display = closed || expressing ? 'none' : '';
    blink.style.display = closed || expressing ? '' : 'none';
    svg.dataset.pixelBlink = closed ? 'closed' : 'open';
    svg.dataset.pixelEmotion = emotion;
    paintCue(still);
    const key = `${emotion}:${phase}:${closed}`;
    if (previousBlink === key) return;
    previousBlink = key;
    if (closed || expressing) {
      const framePaths = motionExpressionPaths(identity, artwork, density, emotion, phase, closed);
      for (const [role, path] of blinkPaths) path.setAttribute('d', framePaths[role] || '');
    }
  }
  function paint(createFrame, key, transitioning = false, visible = true) {
    // Retain only the foreground for interruption/rebinding. The independently
    // blinking portrait always stays in its original mounted SVG layers.
    const changed = previous !== key;
    if (changed) current = createFrame();
    states.set(svg, { artwork, density, seed: identity.seed, action, frame: current, transitioning, baseElapsed, emotion, emotionElapsed });
    overlay.style.display = visible ? '' : 'none';
    overlay.style.opacity = '1';
    svg.dataset.pixelState = transitioning ? 'transition' : action;
    svg.dataset.pixelTransition = transition;
    if (!changed) return;
    previous = key;
    const framePaths = motionFramePaths(current);
    for (const [role, path] of paths) path.setAttribute('d', framePaths[role] || '');
  }
  function paintScene() {
    if (changing && elapsed < PIXEL_TRANSITION_DURATION) {
      const phase = Math.round(elapsed / PIXEL_TRANSITION_DURATION * 12) / 12;
      paint(() => transitionPixelFrame(plan, phase, transition, 1 / (density?.step ?? 1)), `transition:${phase}`, true);
    } else if (action === 'default') {
      paint(() => sceneFrame(0), 'default', false, false);
    } else if (action === 'christmas' && density?.authored) {
      const time = elapsed - (changing ? PIXEL_TRANSITION_DURATION : 0);
      const pose = christmasFlickPose(time);
      paint(() => sceneFrame(pose), pose);
    } else {
      const time = elapsed - (changing ? PIXEL_TRANSITION_DURATION : 0);
      const phase = initialStep + pixelLoopStep(time, pixelActionStepDuration(action), 8);
      paint(() => sceneFrame(phase), `action:${phase % 8}`);
    }
  }
  const entry = {
    svg, visible: true,
    step(delta) {
      elapsed += delta;
      baseElapsed += delta;
      emotionElapsed += delta;
      paintBackground(eyesClosed());
      paintScene();
    },
    finish() {
      elapsed = PIXEL_TRANSITION_DURATION; paintBackground(false, true);
      paint(() => sceneFrame(3), 'reduced', false, action !== 'default');
    },
  };
  paintBackground(eyesClosed());
  paint(() => initial, 'initial', changing, changing || action !== 'default');
  const unsubscribe = subscribePixelMotion(entry);
  let disposed = false;
  const cleanup = (preserve = false) => {
    if (disposed) return;
    disposed = true;
    unsubscribe();
    if (!preserve) {
      rest.style.display = ''; blink.style.display = 'none'; overlay.style.display = 'none'; states.delete(svg);
      if (cue) cue.style.display = 'none';
      delete svg.dataset.pixelState; delete svg.dataset.pixelBlink; delete svg.dataset.pixelTransition; delete svg.dataset.pixelEmotion;
    }
    bindings.delete(svg);
  };
  cleanup.setEmotion = next => {
    if (emotion === next) return;
    emotion = next;
    emotionElapsed = 0;
    refreshPortrait();
  };
  cleanup.setDensity = next => {
    if (density === next) return;
    const old = density;
    density = next;
    plan = { ...sceneFrame(initialStep), initial: regridForeground(plan.initial, artwork.tile, old, density) };
    previousBlink = undefined;
    previousCue = undefined;
    previous = undefined;
    refreshPortrait();
    if (staticMotion()) paint(() => sceneFrame(3), 'reduced', false, action !== 'default');
    else paintScene();
  };
  bindings.set(svg, cleanup);
  return cleanup;
}
