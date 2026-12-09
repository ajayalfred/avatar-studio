// Eyes-only reinterpretations of every Flat 2D facial expression. Each eye is
// projected onto an invisible sphere; turning changes its contour, not just x/y.
export const FELT_EXPRESSIONS = ['look', 'happy', 'curious', 'focused', 'thinking', 'wink', 'aha', 'listening', 'reassure'];
export const FELT_EXPRESSION_SECONDS = 5.2;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const ease = value => value * value * (3 - 2 * value);
const mix = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const POSES = {
  // Half-width, half-height, tilt, lift. Every contour is a real capsule;
  // closed expressions have straight horizontal middles and rounded ends.
  default: [[18.5, 23, 0, 0], [18.5, 23, 0, 0]],
  look: [[18.5, 23, 0, 0], [18.5, 23, 0, 0]],
  happy: [[20, 3.8, 0, 1], [20, 3.8, 0, 1]],
  curious: [[18, 22, -0.08, -1], [20.5, 25, 0.08, -5]],
  focused: [[19.5, 11, 0.08, 2], [19.5, 11, -0.08, 2]],
  thinking: [[18, 18, -0.06, 0], [18, 23, 0.06, -3]],
  wink: [[18.5, 23, 0, 0], [20, 3.6, 0, 0]],
  aha: [[20.5, 26, 0, -2], [20.5, 26, 0, -2]],
  listening: [[18, 24, -0.04, -1], [18, 24, -0.04, -1]],
  reassure: [[19.5, 5.5, 0, 0], [19.5, 5.5, 0, 0]],
};

function targetGaze(expression, t, phase) {
  if (expression === 'thinking') return [0.10 + 0.06 * Math.sin(t * 0.8), 0.10];
  if (expression === 'focused') return [0.10 * Math.sin(t * 1.1), -0.05];
  if (expression === 'listening') return [-0.08, 0.018 * Math.sin(t * 2)];
  if (expression === 'aha') return [0, 0.035];
  // A 230ms spherical glance followed by a hold, rather than a slow creep.
  const stops = [[0, 0], [0.17, -0.04], [0.02, 0.08], [-0.16, -0.05], [0, 0]];
  const progress = (t / 1.25 + phase) % stops.length;
  const index = Math.floor(progress), fraction = ease(clamp((progress % 1) / 0.184, 0, 1));
  return stops[index].map((value, axis) => mix(value, stops[(index + 1) % stops.length][axis], fraction));
}

function project(x, y, yaw, pitch) {
  const radius = 164, z = Math.sqrt(Math.max(0, radius * radius - x * x - y * y));
  const turnedX = x * Math.cos(yaw) + z * Math.sin(yaw);
  const turnedZ = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [turnedX, y * Math.cos(pitch) - turnedZ * Math.sin(pitch)];
}

export function feltFaceState({ time = 0, index = 0, expression, strength, gaze, blink, reduced = false } = {}) {
  const phase = (index * 0.61803398875) % 1;
  const local = time + phase * FELT_EXPRESSION_SECONDS;
  const progress = local % FELT_EXPRESSION_SECONDS;
  const age = progress - 0.45;
  const current = expression || FELT_EXPRESSIONS[(Math.floor(local / FELT_EXPRESSION_SECONDS) + index * 4) % FELT_EXPRESSIONS.length];
  // Wink: 75ms close, 85ms hold, 130ms reopen. Never inherit the several-
  // second hold that lets a listening/thinking expression read clearly.
  const envelope = current === 'wink'
    ? ease(clamp(age / 0.075, 0, 1)) * (1 - ease(clamp((age - 0.16) / 0.13, 0, 1)))
    : ease(clamp(age / 0.18, 0, 1)) * (1 - ease(clamp((age - 3.2) / 0.24, 0, 1)));
  const weight = strength ?? (reduced ? 0 : envelope);
  const restGaze = targetGaze('look', time, phase);
  const moodGaze = targetGaze(current, time, phase);
  const [yaw, pitch] = reduced ? [0, 0] : gaze || restGaze.map((value, axis) => mix(value, moodGaze[axis], weight));
  const blinkPhase = (time + phase * 2.8) % (2.55 + phase * 0.8);
  const close = blink ?? (reduced || blinkPhase > 0.15 ? 0 : Math.sin(blinkPhase / 0.15 * Math.PI) ** 2);
  return { current, weight, yaw, pitch, close, phase, age };
}

export function feltEyePose(options = {}) {
  const { current, weight, yaw, pitch, close } = feltFaceState(options);
  const gloss = [];
  const eyes = POSES.default.map((neutral, eye) => {
    const pose = neutral.map((value, i) => mix(value, (POSES[current] || POSES.default)[eye][i], weight));
    const rx = mix(pose[0], 20.5, close), ry = mix(pose[1], 3.6, close);
    const tilt = mix(pose[2], 0, close), lift = mix(pose[3], 0, close);
    const radius = Math.min(rx, ry);
    gloss.push(ease(clamp((ry / rx - 0.25) / 0.55, 0, 1)));
    const points = Array.from({ length: 64 }, (_, i) => {
      const angle = i / 64 * TAU, u = Math.cos(angle), v = Math.sin(angle);
      // Two semicircles joined by straight sides, becoming a horizontal pill
      // when closed. Spherical projection then turns the complete capsule.
      const px = radius * u + (rx - radius) * Math.sign(u);
      const py = radius * v + (ry - radius) * Math.sign(v);
      const x = (eye === 0 ? -33 : 33) + px * Math.cos(tilt) - py * Math.sin(tilt);
      const y = lift + px * Math.sin(tilt) + py * Math.cos(tilt);
      return project(x, y, yaw, pitch);
    });
    return points.map((point, i) => `${i ? 'L' : 'M'}${point.map(value => value.toFixed(3)).join(' ')}`).join('') + 'Z';
  });
  return { eyes, gloss, expression: weight < 0.02 ? 'default' : current, yaw, pitch, weight };
}
