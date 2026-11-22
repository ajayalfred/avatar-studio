export const orbVariants = [
  { id: 'azure', name: 'Azure', note: 'Clear & curious', heading: 'A spark of curiosity.', description: 'An icy center wrapped in a clear blue glow. The closest to the original little ball of light.', core: '#f3fcff', tint: '#c1ebfb', color: '#62b9e7', edge: '#2c8dcb', glow: '#69bff0', ink: '#173e4b' },
  { id: 'mint', name: 'Mint', note: 'Calm & attentive', heading: 'A calmer kind of energy.', description: 'A cool, pearly core and a soft sea-glass halo. Quiet company while something good takes shape.', core: '#f0fff9', tint: '#c0f2e2', color: '#66cbb6', edge: '#309d92', glow: '#77dbc2', ink: '#193e3c' },
  { id: 'lilac', name: 'Lilac', note: 'Soft & thoughtful', heading: 'A little lost in thought.', description: 'A luminous lavender orb with a milky center. A softer presence, with just a hint of stardust.', core: '#fcf7ff', tint: '#e4d7fb', color: '#b09ae3', edge: '#8170c4', glow: '#b7a2f0', ink: '#39304d' },
  { id: 'ember', name: 'Ember', note: 'Warm & spirited', heading: 'A small pocket of sunshine.', description: 'A warm peach glow with a honey-colored heart. Bright, friendly, and ready to celebrate the small wins.', core: '#fffced', tint: '#ffebbc', color: '#efba77', edge: '#d78e59', glow: '#f4bf86', ink: '#513c30' },
];

export const orbStates = [
  { id: 'idle', label: 'Idle', caption: 'Drift & discover', description: 'Drifts in a loose figure-eight, looks where it’s flying, and blinks.', duration: 7.8 },
  { id: 'listening', label: 'Listening', caption: 'A little closer', description: 'Moves in close and holds a steady hover, with a gentle pulse of light.', duration: 6 },
  { id: 'thinking', label: 'Thinking', caption: 'Ideas in orbit', description: 'Circles slowly and looks up while three little motes orbit its core.', duration: 7.2 },
  { id: 'done', label: 'Done', caption: 'A bright little victory', description: 'Dips, flies a loop, then lights up with a ring of sparks and happy eyes.', duration: 5.6 },
  { id: 'needs-you', label: 'Needs you', caption: 'A gentle nudge', description: 'Sways from side to side with wide eyes and sends out soft pulse rings.', duration: 6.4 },
  { id: 'paused', label: 'Paused', caption: 'Resting, still here', description: 'Sinks a little lower, dims to an ember, and breathes with its eyes shut.', duration: 7 },
];

const tau = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const defaults = { x: 0, y: 0, tilt: 0, scale: 1, glow: 1, light: 1, gazeX: 0, gazeY: 0, wide: 1, happy: 0, closed: 0, orbit: 0, rings: 0, sparks: 0, burst: 0 };

export function blendOrbFrames(from, to, amount) {
  return Object.fromEntries(Object.keys(defaults).map(key => [key, mix(from[key], to[key], amount)]));
}

export function sampleOrbState(state, seconds, phase = 0, reduced = false) {
  const spec = orbStates.find(item => item.id === state) || orbStates[0];
  const t = ((Math.max(0, seconds) % spec.duration) / spec.duration);
  const a = t * tau, p = phase * .65;
  const frame = { ...defaults };
  if (state === 'listening') {
    Object.assign(frame, { y: -5 + 2 * Math.sin(a + p), scale: 1.075 + .008 * Math.sin(a * 2), glow: .84 + .12 * Math.sin(a * 2), wide: 1.05 });
  } else if (state === 'thinking') {
    Object.assign(frame, { x: 11 * Math.cos(a + p), y: -4 + 7 * Math.sin(a + p), tilt: 2 * Math.sin(a + p), gazeX: 4 * Math.sin(a * .5), gazeY: -9, glow: .82 + .035 * Math.sin(a * 4), orbit: 1 });
  } else if (state === 'done') {
    const dip = smooth(t / .13) * (1 - smooth((t - .13) / .12));
    const loop = smooth((t - .22) / .45);
    const celebrate = smooth((t - .52) / .12) * (1 - smooth((t - .88) / .12));
    const burst = Math.max(0, Math.min(1, (t - .64) / .3));
    Object.assign(frame, { x: 48 * Math.sin(loop * tau), y: 15 * dip - 43 * (1 - Math.cos(loop * tau)), tilt: 8 * Math.sin(loop * tau), glow: .76 + .24 * celebrate, light: 1, happy: celebrate, rings: celebrate, sparks: celebrate, burst, scale: 1 + .035 * celebrate });
  } else if (state === 'needs-you') {
    Object.assign(frame, { x: 13 * Math.sin(a * 2 + p), y: -3 + 3 * Math.cos(a * 2 + p), tilt: 3 * Math.sin(a * 2 + p), gazeX: 4 * Math.sin(a * 2 + p), wide: 1.2, glow: .86 + .08 * Math.sin(a * 3), rings: .75 });
  } else if (state === 'paused') {
    Object.assign(frame, { y: 23 + 2 * Math.sin(a + p), scale: .89 + .012 * Math.sin(a + p), glow: .28 + .035 * Math.sin(a + p), light: .48, closed: 1 });
  } else {
    Object.assign(frame, { x: 16 * Math.sin(a + p), y: 8 * Math.sin(a * 2 + p), tilt: 2 * Math.sin(a + p), gazeX: 8 * Math.cos(a + p), gazeY: 3 * Math.cos(a * 2 + p), glow: .76 + .065 * Math.sin(a * 2 + p) });
  }
  if (reduced) {
    Object.assign(frame, { x: 0, y: state === 'paused' ? 23 : state === 'listening' ? -5 : 0, tilt: 0, scale: state === 'paused' ? .89 : state === 'listening' ? 1.075 : 1, gazeX: 0, happy: state === 'done' ? 1 : 0, rings: 0, sparks: 0 });
    frame.glow = state === 'paused' ? .28 : .8;
  }
  return frame;
}

export function sampleOrbPlayback(selection, seconds, phase = 0, reduced = false) {
  if (selection !== 'auto' || reduced) {
    const state = selection === 'auto' ? 'idle' : selection;
    return { state, frame: sampleOrbState(state, seconds, phase, reduced) };
  }
  const duration = orbStates.reduce((sum, state) => sum + state.duration, 0);
  let time = Math.max(0, seconds) % duration;
  let index = 0;
  while (time >= orbStates[index].duration && index < orbStates.length - 1) time -= orbStates[index++].duration;
  const state = orbStates[index], previous = orbStates[(index + orbStates.length - 1) % orbStates.length];
  let frame = sampleOrbState(state.id, time, phase);
  if (seconds >= .6 && time < .6) frame = blendOrbFrames(sampleOrbState(previous.id, previous.duration - .001, phase), frame, smooth(time / .6));
  return { state: state.id, frame };
}

export function orbEyePath(happy = 0, closed = 0, blink = 0) {
  const points = Array.from({ length: 48 }, (_, index) => {
    const angle = index / 48 * tau, c = Math.cos(angle), s = Math.sin(angle);
    const x = mix(9, 10, Math.max(happy, closed)) * c;
    let y = mix(17 * s, -7 * s * s + 3 * s, happy);
    y = mix(y, 5 * s * s + 1.5 * s, closed);
    y *= 1 - .94 * blink * (1 - closed);
    return `${index ? 'L' : 'M'}${x.toFixed(3)},${y.toFixed(3)}`;
  });
  return points.join('') + 'Z';
}
