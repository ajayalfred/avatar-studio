import { feltEyePose, feltFaceState } from './eyes.js';

const round = value => Number(value.toFixed(5));
const ease = value => value * value * (3 - 2 * value);

// Front-facing softness only: seconds, vertical lift, Y stretch, overall size.
// Gaze belongs to the eyes; the body has no yaw, pitch, roll or shear channel.
const TRACKS = {
  curious: [[0, 0, 1, 1], [.28, -3, 1.02, 1.035], [1.15, -3, 1.02, 1.035],
    [1.42, 1, .98, 1.01], [1.8, 0, 1, 1]],
  happy: [[0, 0, 1, 1], [.14, 0, .89, 1], [.32, -25, 1.09, 1],
    [.52, -7, 1.02, 1], [.65, 0, .90, 1], [.84, -16, 1.065, 1],
    [1.08, 0, .94, 1], [1.28, -4, 1.025, 1], [1.55, 0, 1, 1]],
  thinking: [[0, 0, 1, 1], [.3, -2, 1.015, 1], [1, -2, 1.015, 1],
    [1.25, 1, .985, 1], [1.7, 0, 1, 1]],
  focused: [[0, 0, 1, 1], [.3, -3, 1.015, 1.045], [1.8, -3, 1.015, 1.045],
    [2.1, 1, .985, 1.01], [2.45, 0, 1, 1]],
  wink: [[0, 0, 1, 1], [.08, 1, .97, 1], [.2, -2, 1.025, 1],
    [.38, 0, .985, 1], [.56, 0, 1, 1]],
  aha: [[0, 0, 1, 1], [.13, 0, .90, 1], [.32, -23, 1.10, 1.035],
    [.56, -11, 1.035, 1.035], [.77, 0, .94, 1], [.99, -4, 1.03, 1],
    [1.27, 0, 1, 1]],
  listening: [[0, 0, 1, 1], [.3, -2, 1.015, 1.02], [.78, -2, 1.015, 1.02],
    [.94, 2, .965, 1.02], [1.13, -2, 1.02, 1.02], [1.67, -2, 1.02, 1.02],
    [1.85, 1, .98, 1.01], [2.06, -1, 1.01, 1.01], [2.55, 0, 1, 1]],
  reassure: [[0, 0, 1, 1], [.2, 3, .96, 1], [.43, -3, 1.025, 1],
    [.72, 2, .975, 1], [.96, -2, 1.015, 1], [1.25, 1, .99, 1], [1.55, 0, 1, 1]],
};

function gesture(current, age) {
  const track = TRACKS[current];
  if (!track || age <= 0 || age >= track.at(-1)[0]) return [0, 1, 1];
  const index = track.findIndex(stop => stop[0] >= age);
  const a = track[index - 1], b = track[index];
  const weight = ease((age - a[0]) / (b[0] - a[0]));
  return a.slice(1).map((value, i) => value + (b[i + 1] - value) * weight);
}

export function feltMotionPose(options = {}) {
  const face = feltEyePose(options);
  if (options.reduced) return { ...face, body: 'matrix(1 0 0 1 0 0)' };
  const { time = 0, ground = 125 } = options;
  const target = feltFaceState({ ...options, time: Math.max(0, time - .10) });
  const [lift, stretch, size] = gesture(target.current, target.age);
  const breath = Math.sin(time * 2.1 + target.phase * Math.PI * 2);
  const softStretch = stretch + breath * .007;
  const sx = size / Math.sqrt(softStretch), sy = size * softStretch;
  const y = lift - breath * 1.6 + ground * (1 - sy);
  return { ...face, body: `matrix(${[sx, 0, 0, sy, 0, y].map(round).join(' ')})` };
}
