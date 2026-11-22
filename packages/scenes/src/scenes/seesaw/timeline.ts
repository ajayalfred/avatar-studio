/*
 * Seesaw Park timeline. Every pose is a pure function of loop time t in
 * seconds, so a frozen progress renders the same frame as playback.
 *
 * One rally per loop: Otto tests the plank, kicks off, each landing slams
 * the plank and launches the other rider, the energy dies away, and the loop
 * rests. Everyone shares one gravity, so heights set the airtimes.
 */
import type { ExpressionMode } from '@omnitar/react';
import type { Vec3 } from '../../hairline';
import { MOCHI_FEET, TILT, feetAt, type Side } from './parts';

export const LOOP_S = 8.0;
export const LOOP_MS = LOOP_S * 1000;

const G = 198;
const airtime = (h: number) => Math.sqrt((8 * h) / G);
const SLAM = 0.22;
const SOFT_SLAM = 0.3;

/** Otto's small test push: his end lifts 2.5° and drops back. */
const TEST = 0.42;
const TEST_D = 0.26;
/** Otto pushes off the ground; his end swings up until Pip's end lands. */
const KICK = 1.228;
/** Pip's end hits the ground and Otto flies. */
const L1 = 1.568;
const F1 = { side: 1 as Side, t0: L1, h: 34, T: airtime(34) };
const L2 = F1.t0 + F1.T;
const F2 = { side: -1 as Side, t0: L2 + SLAM, h: 22, T: airtime(22) };
const L3 = F2.t0 + F2.T;
const F3 = { side: 1 as Side, t0: L3 + SLAM, h: 13, T: airtime(13) };
const L4 = F3.t0 + F3.T;
const F4 = { side: -1 as Side, t0: L4 + SOFT_SLAM, h: 6, T: airtime(6) };
const L5 = F4.t0 + F4.T;
const FLIGHTS = [F1, F2, F3, F4];
/** Landings that launch the other rider; each lights the pivot. */
const LANDINGS = [L1, L2, L3, L4];
/** Faces return to auto one at a time after the last landing. */
const RALLY_END = L5 + 0.5;

/** Reduced motion freezes on Otto's first apex. */
export const REDUCED_AT = (F1.t0 + F1.T / 2) / LOOP_S;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (s: number) => s * s * (3 - 2 * s);
const span = (t: number, t0: number, d: number) => clamp01((t - t0) / d);

type Key = readonly [t: number, v: number];

/** Eases in and out between consecutive keys; holds the ends. Keys ascend in t. */
function keyed(t: number, ks: readonly Key[]): number {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [t1, v1] = ks[i];
    if (t <= t1) {
      const [t0, v0] = ks[i - 1];
      return v0 + (v1 - v0) * smooth((t - t0) / (t1 - t0 || 1));
    }
  }
  return ks[ks.length - 1][1];
}

/** The end bouncing off the ground: damped, one-sided rebounds in degrees. */
const rebound = (tau: number, amp: number) =>
  tau <= 0 ? 0 : amp * Math.exp(-tau / 0.26) * Math.abs(Math.sin((Math.PI * tau) / 0.24));
const kickEase = (s: number) => {
  const a = 0.35, v = 1 / (1 - a / 2);
  return s < a ? (v * s * s) / (2 * a) : v * (s - a / 2);
};
const slamEase = (s: number) => 0.4 * s + 0.6 * s * s;
const softEase = (s: number) => 0.2 * s + 2.4 * s * s - 1.6 * s * s * s;

/** Plank tilt in degrees: +TILT is Otto's end down, −TILT is Pip's. */
export function tilt(t: number): number {
  if (t >= TEST && t < TEST + TEST_D) return TILT - 2.5 * Math.sin((Math.PI * (t - TEST)) / TEST_D);
  if (t < KICK) return TILT;
  if (t < L1) return TILT - 2 * TILT * kickEase(span(t, KICK, L1 - KICK));
  if (t < L2) return -TILT + rebound(t - L1, 5);
  if (t < L2 + SLAM) return -TILT + 2 * TILT * slamEase(span(t, L2, SLAM));
  if (t < L3) return TILT - rebound(t - L2 - SLAM, 6);
  if (t < L3 + SLAM) return TILT - 2 * TILT * slamEase(span(t, L3, SLAM));
  if (t < L4) return -TILT + rebound(t - L3 - SLAM, 5);
  if (t < L4 + SOFT_SLAM) return -TILT + 2 * TILT * softEase(span(t, L4, SOFT_SLAM));
  return TILT - rebound(t - L4 - SOFT_SLAM, 2.5) - rebound(t - L5, 1.5);
}

/** Pivot highlight: on at each landing, held while the plank takes the load, then handed back. */
export function glow(t: number): number {
  let v = 0;
  for (const L of LANDINGS) {
    const tau = t - L;
    if (tau < 0 || tau > 0.62) continue;
    v = Math.max(v, tau < 0.04 ? tau / 0.04 : tau < 0.3 ? 1 : 1 - smooth((tau - 0.3) / 0.32));
  }
  return v;
}

/** Rest mark on Otto's seat: lit after the rally settles, across the seam, handed to the pivot at L1. */
export const seatGlow = (t: number): number =>
  t >= L5 + 0.6 ? smooth(span(t, L5 + 0.6, 0.3)) : t < L1 - 0.04 ? 1 : 1 - span(t, L1 - 0.04, 0.04);

/** scaleY over the loop (scaleX keeps the area). Squash on every contact, stretch with speed. */
const OTTO_SQUASH: Key[] = [
  [0, 1], [0.30, 1], [0.40, 0.92], [0.47, 1.06], [0.62, 1.02], [0.68, 0.93], [0.80, 1], [1.18, 0.84], [KICK, 0.84], [KICK + 0.07, 1.1], [L1 - 0.06, 1.04], [L1, 1.04],
  [L1 + 0.05, 1.12], [F1.t0 + F1.T / 2, 1], [L2 - 0.04, 1.07], [L2, 1.07],
  [L2 + 0.045, 0.8], [L2 + 0.16, 0.95], [L2 + SLAM + 0.035, 0.86], [L2 + SLAM + 0.14, 1.05], [L2 + SLAM + 0.26, 0.98], [L2 + SLAM + 0.36, 1],
  [L3 - 0.3, 1], [L3, 0.96], [L3 + SLAM - 0.03, 0.88], [L3 + SLAM, 0.88],
  [L3 + SLAM + 0.05, 1.1], [F3.t0 + F3.T / 2, 1], [L4 - 0.035, 1.05], [L4, 1.05],
  [L4 + 0.045, 0.86], [L4 + 0.18, 0.97], [L4 + SOFT_SLAM + 0.03, 0.92], [L4 + SOFT_SLAM + 0.14, 1.03], [L4 + SOFT_SLAM + 0.25, 1],
  [LOOP_S, 1],
];
const PIP_SQUASH: Key[] = [
  [0, 1], [TEST + TEST_D - 0.06, 1], [TEST + TEST_D + 0.02, 0.97], [TEST + TEST_D + 0.12, 1], [KICK, 1], [L1 - 0.05, 1.04], [L1, 1.04], [L1 + 0.047, 0.84], [L1 + 0.16, 1.05], [L1 + 0.28, 0.98], [L1 + 0.38, 1],
  [L2 - 0.3, 1], [L2, 0.96], [L2 + SLAM - 0.03, 0.88], [L2 + SLAM, 0.88],
  [L2 + SLAM + 0.05, 1.12], [F2.t0 + F2.T / 2, 1], [L3 - 0.03, 1.07], [L3, 1.07],
  [L3 + 0.045, 0.8], [L3 + 0.16, 0.95], [L3 + SLAM + 0.035, 0.86], [L3 + SLAM + 0.14, 1.05], [L3 + SLAM + 0.26, 0.98], [L3 + SLAM + 0.36, 1],
  [L4 - 0.3, 1], [L4, 0.98], [L4 + SOFT_SLAM - 0.03, 0.92], [L4 + SOFT_SLAM, 0.92],
  [L4 + SOFT_SLAM + 0.045, 1.05], [F4.t0 + F4.T / 2, 1], [L5 - 0.02, 1.02], [L5, 1.02],
  [L5 + 0.045, 0.92], [L5 + 0.15, 1.02], [L5 + 0.26, 1],
  [LOOP_S, 1],
];

export interface Pose {
  feet: Vec3;
  /** scaleY about the feet. */
  sy: number;
  /** Degrees, clockwise on screen, about the feet. */
  lean: number;
  /** The avatar's own ground shadow, hidden while airborne. */
  shadow: number;
}

const SHADOW = 0.25;

function riderPose(side: Side, t: number, squash: readonly Key[]): Pose {
  const sy = keyed(t, squash);
  const f = FLIGHTS.find((q) => q.side === side && t >= q.t0 && t < q.t0 + q.T);
  if (!f) return { feet: feetAt(tilt(t), side), sy, lean: 0, shadow: SHADOW };
  const s = (t - f.t0) / f.T;
  return {
    // The flier's end holds its up stop; the arc bows toward the pivot and back.
    feet: feetAt(-side * TILT, side, 0.12 * f.h * Math.sin(Math.PI * s), 4 * f.h * s * (1 - s)),
    sy,
    lean: side * 3 * Math.sin(2 * Math.PI * s),
    shadow: SHADOW * (1 - clamp01(Math.min(t - f.t0, f.t0 + f.T - t) / 0.08)),
  };
}

export const ottoPose = (t: number) => riderPose(1, t, OTTO_SQUASH);
export const pipPose = (t: number) => riderPose(-1, t, PIP_SQUASH);

/** Mochi answers each landing a beat late: a crouch, then one hop under the riders' gravity. */
const CLAPS: Key[] = [[L1 + 0.12, 0.8], [L2 + 0.12, 1], [L3 + 0.12, 1], [L4 + 0.12, 0.6]];
/** Mochi's tallest hop (k = 1), in world units. */
export const MOCHI_HOP = 3.6;
const MOCHI_SQUASH: Key[] = [
  [0, 1],
  ...CLAPS.flatMap(([c, k]): Key[] => {
    const T = airtime(MOCHI_HOP * k);
    return [
      [c - 0.06, 1], [c, 1 - 0.1 * k], [c + 0.05, 1 + 0.07 * k], [c + 0.05 + T / 2, 1],
      [c + 0.02 + T, 1 + 0.03 * k], [c + 0.09 + T, 1 - 0.08 * k], [c + 0.21 + T, 1],
    ];
  }),
  [LOOP_S, 1],
];
/** Mochi leans toward whoever flies next: each turn starts at a landing and settles 0.35s later. */
const TURN = 0.35;
const MOCHI_LEAN: Key[] = [
  [0, 0], [1.2, 0], [L1 + 0.03, -4],
  [L2, -4], [L2 + TURN, 4],
  [L3, 4], [L3 + TURN, -4],
  [L4, -4], [L4 + TURN, 2.5],
  [L5, 2.5], [L5 + TURN, 0],
  [LOOP_S, 0],
];
const hop = (tau: number, d: number, h: number) => (tau <= 0 || tau >= d ? 0 : 4 * h * (tau / d) * (1 - tau / d));

export function mochiPose(t: number): Pose {
  let lift = 0;
  for (const [c, k] of CLAPS) lift += hop(t - c - 0.05, airtime(MOCHI_HOP * k), MOCHI_HOP * k);
  const [x, y, z] = MOCHI_FEET;
  return { feet: [x, y, z + lift], sy: keyed(t, MOCHI_SQUASH), lean: keyed(t, MOCHI_LEAN), shadow: SHADOW };
}

export const ottoFace = (t: number): ExpressionMode => (t >= 0.4 && t < L1 ? 'focused' : t >= L1 && t < RALLY_END ? 'happy' : 'auto');
export const pipFace = (t: number): ExpressionMode => (t >= L1 + 0.05 && t < L5 + 0.3 ? 'happy' : 'auto');
export const mochiFace = (t: number): ExpressionMode => (t >= L1 + 0.12 && t < L5 + 0.7 ? 'happy' : 'auto');

/** Feet at the top of every flight, for the camera fit. */
export const flightApexes = (): { side: Side; feet: Vec3 }[] =>
  FLIGHTS.map((f) => ({ side: f.side, feet: feetAt(-f.side * TILT, f.side, 0.12 * f.h, f.h) }));
