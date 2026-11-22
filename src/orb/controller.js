import { blendOrbFrames, orbEyePath, sampleOrbPlayback } from './design.js';

const tau = Math.PI * 2;
const ease = t => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };

export function paintOrb(parts, pose, time, phase, blink = 0, reduced = false) {
  const set = (name, attrs) => { for (const [key, value] of Object.entries(attrs)) parts[name]?.setAttribute(key, String(value)); };
  set('flight', { transform: `translate(${(200 + pose.x).toFixed(3)} ${(190 + pose.y).toFixed(3)}) rotate(${pose.tilt.toFixed(3)}) scale(${pose.scale.toFixed(4)})` });
  set('halo', { opacity: pose.glow.toFixed(3) });
  set('light', { opacity: pose.light.toFixed(3) });
  set('gaze', { transform: `translate(${pose.gazeX.toFixed(3)} ${(pose.gazeY - 2).toFixed(3)})` });
  const eye = orbEyePath(pose.happy, pose.closed, blink);
  for (const [side, x] of [['left', -22], ['right', 22]]) set(`eye-${side}`, { d: eye, transform: `translate(${x} 0) scale(${pose.wide.toFixed(3)})` });
  for (let i = 0; i < 6; i++) {
    const a = time * .5 + phase + i * 1.6;
    const x = [-99, -57, -12, 43, 82, 66][i], y = [54, 91, 110, 94, 65, 113][i];
    set(`dust-${i}`, { cx: (x + (reduced ? 0 : 4 * Math.sin(a))).toFixed(3), cy: (y + (reduced ? 0 : 5 * Math.cos(a))).toFixed(3), opacity: ((.13 + .13 * Math.sin(a) ** 2) * Math.min(1, pose.glow)).toFixed(3) });
  }
  for (let i = 0; i < 3; i++) {
    const angle = (reduced ? 0 : time * 1.25) + phase + i * tau / 3;
    const depth = Math.sin(angle), x = 95 * Math.cos(angle), y = -10 + 37 * depth;
    const attrs = { cx: x.toFixed(3), cy: y.toFixed(3), r: (3.4 + .5 * depth).toFixed(3) };
    set(`mote-back-${i}`, { ...attrs, opacity: depth < 0 ? (.56 * pose.orbit).toFixed(3) : 0 });
    set(`mote-front-${i}`, { ...attrs, opacity: depth >= 0 ? (.9 * pose.orbit).toFixed(3) : 0 });
    const progress = (time / 2.6 + i / 3) % 1;
    set(`ring-${i}`, { r: (82 + progress * 74).toFixed(3), opacity: (pose.rings * .24 * Math.sin(Math.PI * progress) ** 2).toFixed(3) });
  }
  for (let i = 0; i < 8; i++) {
    const angle = i * tau / 8, radius = 84 + pose.burst * 52;
    const length = 3 + (1 - pose.burst) * 5;
    set(`spark-${i}`, { d: `M${(Math.sin(angle) * radius).toFixed(3)},${(-Math.cos(angle) * radius).toFixed(3)}l${(Math.sin(angle) * length).toFixed(3)},${(-Math.cos(angle) * length).toFixed(3)}`, opacity: (pose.sparks * Math.sin(Math.PI * pose.burst) * .8).toFixed(3) });
  }
}

// One clock for this gallery; each orb retains its own blink deadline and phase.
export function createOrbController(root, { random = Math.random } = {}) {
  const document = root.ownerDocument, window = document.defaultView;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const avatars = [...root.querySelectorAll('[data-orb-agent]')].map((svg, i) => ({
    svg, mode: svg.dataset.orbMode, phase: i * 1.73,
    parts: Object.fromEntries([...svg.querySelectorAll('[data-orb-part]')].map(node => [node.dataset.orbPart, node])),
    nextBlink: 1.3 + random() * 1.8, blinkStart: null, pose: null, from: null,
  }));
  let active = false, destroyed = false, raf = null, last = null, elapsed = 0, start = 0, selection = 'auto';
  const running = () => active && !document.hidden && !media.matches && !destroyed;
  function render() {
    const reduced = media.matches;
    for (const avatar of avatars) {
      const selected = avatar.mode === 'selected';
      const sample = sampleOrbPlayback(selected ? selection : avatar.mode, selected ? elapsed - start : elapsed, avatar.phase, reduced);
      let pose = sample.frame;
      if (selected && avatar.from && !reduced) pose = blendOrbFrames(avatar.from, pose, ease((elapsed - start) / .52));
      if (elapsed - start >= .52) avatar.from = null;
      let blink = 0;
      if (!reduced && active && !document.hidden && pose.closed < .8) {
        if (avatar.blinkStart === null && elapsed >= avatar.nextBlink) avatar.blinkStart = elapsed;
        if (avatar.blinkStart !== null) {
          const progress = (elapsed - avatar.blinkStart) / .19;
          if (progress < 1) blink = Math.sin(Math.PI * progress) ** 2;
          else { avatar.blinkStart = null; avatar.nextBlink = elapsed + 2.2 + random() * 1.2; }
        }
      }
      avatar.svg.dataset.orbState = sample.state;
      paintOrb(avatar.parts, pose, reduced ? 0 : elapsed, avatar.phase, blink, reduced);
      avatar.pose = pose;
    }
  }
  function tick(now) {
    raf = null;
    if (!running()) return;
    if (last !== null) elapsed += Math.max(0, now - last) / 1000;
    last = now;
    render();
    raf = window.requestAnimationFrame(tick);
  }
  function sync() {
    if (destroyed) return;
    if (raf !== null) window.cancelAnimationFrame(raf);
    raf = null; last = null;
    avatars.forEach(avatar => { avatar.blinkStart = null; avatar.nextBlink = elapsed + 1.3 + random() * 1.8; });
    root.dataset.orbRunning = String(running());
    if (active && !document.hidden) {
      render();
      if (running()) raf = window.requestAnimationFrame(tick);
    }
  }
  document.addEventListener('visibilitychange', sync);
  media.addEventListener('change', sync);
  return {
    setActive(value) { if (active !== value) { active = value; sync(); } },
    setState(value) {
      if (selection === value || destroyed) return;
      avatars.forEach(avatar => { avatar.from = avatar.pose; });
      selection = value; start = elapsed;
      if (active && !document.hidden) render();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (raf !== null) window.cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', sync);
      media.removeEventListener('change', sync);
      root.dataset.orbRunning = 'false';
    },
  };
}
