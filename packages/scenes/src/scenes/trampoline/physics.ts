/**
 * The trampoline's one timeline, as pure functions of loop time in ms.
 *
 * A phrase is a wind-up, three bounces that build (small, medium, big) and a
 * stuck landing that settles. The loop is two phrases: the wave runs out from
 * Bean, then back from Blob, so the last to land always marks who starts next.
 *
 * Each avatar's feet follow one C1-continuous track: parabolic flights under
 * one gravity, quarter-sine dips into the mat whose depth matches the landing
 * speed, a free-mat overshoot after each takeoff and a damped settle after the
 * last landing. Followers run the leader's track late by their distance from
 * the leader.
 */
import type { Expression, ExpressionMode } from '@omnitar/react';

export const LOOP_MS = 11200;
export const PHRASE_MS = LOOP_MS / 2;

export const BEAN = 0;
export const PUFF = 1;
export const BLOB = 2;
/** Where each avatar stands on the mat (world x, y), back to front. Uneven on purpose. */
export const CAST_AT: [number, number][] = [[-40, -8], [-2, 6], [40, -2]];

/** World units per s². */
const G = 300;
/** Apex height of each bounce in a phrase. */
export const HEIGHTS = [9, 15, 26];
const SPEED = HEIGHTS.map((h) => Math.sqrt(2 * G * h));

/** The mat under someone standing still. */
export const D_REST = 1.2;
const D_WIND = 6;
const WIND_AT = 0.6;
const SINK = 0.42;
const DOWN = 0.13;
const LAND = 0.12;
const SETTLE = 1.2;
const MAT_W = (2 * Math.PI) / 0.28;
const MAT_TAU = 0.09;
const SET_W = Math.PI / (2 * 0.17);
const SET_TAU = 0.26;
/** 50ms per 14-unit step of distance from the leader. */
const STAGGER_MS_PER_UNIT = 50 / 14;
/** play('jump-spin') peaks 600ms in; firing this early puts the spin on the apex of a 0.83s flight. */
const SPIN_LEAD = 0.184;

export interface Sample {
  /** Feet height above the flat mat (negative inside a dip). */
  z: number;
  /** Vertical speed, up positive. */
  vz: number;
  /** The mat's dip at this avatar's spot (negative when it overshoots up). */
  dip: number;
  contact: boolean;
}

interface Seg {
  t0: number;
  dur: number;
  f: (s: number) => Sample;
}

const STAND: Sample = { z: -D_REST, vz: 0, dip: D_REST, contact: true };
const SEGS: Seg[] = [];
const TAKEOFF: number[] = [];
const TOUCHDOWN: number[] = [];
let cursor = WIND_AT;
const push = (dur: number, f: Seg['f']) => {
  SEGS.push({ t0: cursor, dur, f });
  cursor += dur;
};
const inMat = (dip: number, vz: number): Sample => ({ z: -dip, vz, dip, contact: true });

/** Up from depth D to the flat mat, leaving it at speed v. */
const rebound = (D: number, v: number) => {
  const w = v / D;
  push(Math.PI / (2 * w), (s) => inMat(D * Math.cos(w * s), D * w * Math.sin(w * s)));
};
/** Down from the flat mat at speed v, stopping at the bottom after c seconds. Returns the depth. */
const land = (v: number, c: number) => {
  const D = (2 * v * c) / Math.PI, w = Math.PI / (2 * c);
  push(c, (s) => inMat(D * Math.sin(w * s), -D * w * Math.cos(w * s)));
  return D;
};
const flight = (v: number) =>
  push((2 * v) / G, (s) => ({
    z: v * s - (G * s * s) / 2,
    vz: v - G * s,
    dip: -(v / MAT_W) * Math.exp(-s / MAT_TAU) * Math.sin(MAT_W * s),
    contact: false,
  }));

// Anticipation: a slow sink into the mat, then a quick release.
push(SINK, (s) => {
  const A = D_WIND - D_REST, u = s / SINK;
  return inMat(D_REST + (A * (1 - Math.cos(Math.PI * u))) / 2, (-A * Math.PI * Math.sin(Math.PI * u)) / (2 * SINK));
});
rebound(D_WIND, SPEED[0]);
for (let k = 0; k < 3; k++) {
  TAKEOFF.push(cursor);
  flight(SPEED[k]);
  TOUCHDOWN.push(cursor);
  if (k < 2) rebound(land(SPEED[k], DOWN), SPEED[k + 1]);
}
const D_LAND = land(SPEED[2], LAND);
// The stuck landing rides the mat back up, overshoots, and settles on the standing dip.
push(SETTLE, (s) => {
  const A = D_LAND - D_REST, e = Math.exp(-s / SET_TAU), c = Math.cos(SET_W * s), n = Math.sin(SET_W * s);
  return inMat(D_REST + A * e * (c + n / (SET_TAU * SET_W)), A * e * n * (SET_W + 1 / (SET_TAU * SET_TAU * SET_W)));
});
const TRACK_END = cursor;

function track(tau: number): Sample {
  if (tau < WIND_AT || tau >= TRACK_END) return STAND;
  for (const g of SEGS) if (tau < g.t0 + g.dur) return g.f(tau - g.t0);
  return STAND;
}

const dist = (a: number, b: number) => Math.hypot(CAST_AT[a][0] - CAST_AT[b][0], CAST_AT[a][1] - CAST_AT[b][1]);
const LEADER = [BEAN, BLOB];
/** Seconds each avatar runs behind the leader, per phrase. */
const DELAY = LEADER.map((lead) => CAST_AT.map((_, i) => (dist(i, lead) * STAGGER_MS_PER_UNIT) / 1000));

/** Where avatar i is at loop time tMs. */
export function sampleAvatar(i: number, tMs: number): Sample {
  const p = tMs < PHRASE_MS ? 0 : 1;
  return track((tMs - p * PHRASE_MS) / 1000 - DELAY[p][i]);
}

/** Absolute loop times (ms) for a moment on the leader's track, per phrase, for avatar i. */
const at = (i: number, s: number) => [0, 1].map((p) => p * PHRASE_MS + (DELAY[p][i] + s) * 1000);

/** Each phrase's last stuck landing, [ms, avatar]: it hands the bright pad to the next phrase's leader. */
const HANDOVERS: [number, number][] = [
  [at(BLOB, TOUCHDOWN[2])[0], BLOB],
  [at(BEAN, TOUCHDOWN[2])[1], BEAN],
];

/** Who owns the highlight: the leader of the phrase under way, from the last stuck landing of the one before. */
export function lander(tMs: number): number {
  let who = HANDOVERS[HANDOVERS.length - 1][1];
  for (const [t, i] of HANDOVERS) {
    if (t > tMs) break;
    who = i;
  }
  return who;
}

const SPIN_MS = at(PUFF, TAKEOFF[2] - SPIN_LEAD)[1];
/** Progress at which Puff starts its one jump-spin: the big bounce of Blob's return wave. */
export const SPIN_AT = SPIN_MS / LOOP_MS;

const toP = (ms: number) => ms / LOOP_MS;
const HAPPY = (i: number, phrase: number) => toP(at(i, TOUCHDOWN[2] + LAND + 0.15)[phrase]);
/** Leaders focus 200ms before their wind-up and let go on their own stuck landing. */
const FOCUS = (i: number, phrase: number): [number, number] => [toP(at(i, WIND_AT - 0.2)[phrase]), toP(at(i, TOUCHDOWN[2])[phrase])];
/** Long enough to read, short of the library's 4.4s expression. */
const HAPPY_HOLD = toP(1900);

/** Clock-keyed faces, [start, end, expression] in progress (end < start wraps); `auto` outside them. */
const FACES: [number, number, Expression][][] = [
  [[...FOCUS(BEAN, 0), 'focused'], [HAPPY(BEAN, 1), FOCUS(BEAN, 0)[0], 'happy']],
  [[HAPPY(PUFF, 1), (HAPPY(PUFF, 1) + HAPPY_HOLD) % 1, 'happy']],
  [[HAPPY(BLOB, 0), FOCUS(BLOB, 1)[0], 'happy'], [...FOCUS(BLOB, 1), 'focused']],
];

/** Avatar i's expression prop at progress q. Bean and Blob hold neutral between beats so random smiles don't blur the planned ones. */
export function expressionAt(i: number, q: number): ExpressionMode {
  for (const [a, b, name] of FACES[i]) if (b < a ? q >= a || q < b : q >= a && q < b) return name;
  return i === PUFF ? 'auto' : 'neutral';
}

/** Reduced motion: Blob at the bottom of the second dip, Bean high, Puff just off the mat. */
export const REDUCED_FRAME = at(BLOB, TOUCHDOWN[1] + DOWN)[0] / LOOP_MS;

/**
 * Squash in the mat, stretch with speed, about the feet: [scaleX, scaleY].
 * The jump-spin brings its own squash and stretch, so Puff's is damped while it plays.
 */
export function squashOf(i: number, tMs: number, sm: Sample): [number, number] {
  const stretch = 0.11 * Math.min(1, Math.abs(sm.vz) / SPEED[2]);
  const squash = sm.contact ? Math.max(-0.05, Math.min(0.22, 0.02 * sm.dip)) : 0;
  let gain = 1;
  if (i === PUFF) {
    const u = (tMs - SPIN_MS) / 100, v = (SPIN_MS + 1300 - tMs) / 100;
    if (u > 0 && v > 0) gain = 1 - 0.65 * Math.min(1, u, v);
  }
  const sy = 1 + gain * ((1 + stretch) * (1 - squash) - 1);
  return [1 / Math.sqrt(sy), sy];
}
