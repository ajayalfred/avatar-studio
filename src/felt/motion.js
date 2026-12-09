import { feltEyePose, feltFaceState } from './eyes.js';

const round = value => Number(value.toFixed(5));

// An orthographic spherical rig: eyes lead a glance and the stuffed body
// follows a quarter-second later, with subtle pitch, roll and soft settling.
export function feltMotionPose(options = {}) {
  const face = feltEyePose(options);
  if (options.reduced) return { ...face, body: 'matrix(1 0 0 1 0 0)' };
  const { time = 0 } = options;
  const target = feltFaceState({ ...options, time: Math.max(0, time - 0.26) });
  const phase = target.phase * Math.PI * 2;
  const mood = name => target.current === name ? target.weight : 0;
  const breath = Math.sin(time * 1.05 + phase);
  const yaw = target.yaw * 1.15 + Math.sin(time * 0.74 + phase) * 0.028;
  const pitch = target.pitch * 0.85 + Math.sin(time * 0.83 + phase) * 0.025;
  const roll = (-target.yaw * 15 + mood('curious') * Math.sin(time * 0.85 + phase) * 4.5
    + mood('happy') * Math.sin(time * 1.65 + phase) * 2.8 - mood('thinking') * 2.6
    + mood('listening') * 2.4) * Math.PI / 180;
  const squash = 1 + breath * 0.005;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const cr = Math.cos(roll), sr = Math.sin(roll);
  const a = (cr * cy - sr * sp * sy) / squash;
  const b = (sr * cy + cr * sp * sy) / squash;
  const c = -sr * cp * squash, d = cr * cp * squash;
  const x = Math.sin(yaw) * 25;
  const y = Math.sin(pitch) * 18 - breath * 2.1 - mood('aha') * 4;
  return { ...face, body: `matrix(${[a, b, c, d, x, y].map(round).join(' ')})` };
}
