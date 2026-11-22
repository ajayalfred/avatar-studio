/**
 * The one timeline, as pure functions of loop time t in seconds, so a frozen
 * progress renders the same frame as playback.
 *
 * Two mirrored phrases. Otto pushes A's far end: A squashes, then springs out
 * across the back row. The reflow spreads by distance from his push: C and D
 * lift, slim and part, and B, shoved out of the back row, hops over them and
 * drops into the gap. Half a loop later Squircle nudges A's near end and the
 * same reflow runs back from her, ending in layout A again.
 *
 * Every tile move is lift → glide → drop: a quick rise, a glide that springs
 * past its mark and settles, a fall under gravity, and a squash on landing.
 */
import type { ExpressionMode } from '@omnitar/react';
import { EASE_LIFT, type Rect, type Vec3 } from '../../hairline';
import {
  A,
  B,
  C,
  D,
  HEIGHT,
  LAYOUT_A,
  LAYOUT_B,
  LIFT_HOP,
  LIFT_SHIFT,
  OTTO_X,
  OTTO_Y,
  SQUIRCLE_NUDGE_X,
  SQUIRCLE_X,
  SQUIRCLE_Y,
} from './layout';

export const LOOP_S = 10.4;
export const LOOP_MS = LOOP_S * 1000;
const SPLIT = LOOP_S / 2;

/** Otto's hands meet A's far end; Squircle's meet its near end in the second half. */
const T_PUSH = 1.2;
const T_NUDGE = 6.7;
/** A squashes under the push this long before it springs. */
const PRESS_OUT = 0.32;
const PRESS_BACK = 0.25;
const PRESS_DEPTH = 3.5;
/** A's spring peaks (overshoots) this long after release. */
const A_PEAK = 0.34;

const RISE = 0.24;
/** The glide starts as the rise eases out; the drop starts this many peaks in, when the spring is within 2%. */
const GLIDE_AT = 0.6 * RISE;
const DROP_AT = 1.36;
/** 50ms per 14 world units of distance from the cause. */
const STAGGER = 0.05 / 14;
/** World units per s²; every tile falls under it, close to the avatars' hops. */
const G = 260;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (s: number) => {
  const c = clamp01(s);
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

const ZETA = 0.67;
const ZETA_C = Math.sqrt(1 - ZETA * ZETA);
/** A spring released from rest: crosses 1 at ~0.74·peak, overshoots ~6% at `peak`, within 2% by ~1.36·peak. */
function spring(tau: number, peak: number): number {
  if (tau <= 0) return 0;
  const wd = Math.PI / peak, a = (ZETA * wd) / ZETA_C;
  return 1 - Math.exp(-a * tau) * (Math.cos(wd * tau) + (a / wd) * Math.sin(wd * tau));
}
/** A parabolic hop of height h over [t0, t0 + d]. */
const hop = (t: number, t0: number, d: number, h: number) => {
  const s = (t - t0) / d;
  return s <= 0 || s >= 1 ? 0 : 4 * h * s * (1 - s);
};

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

// ---------------------------------------------------------------------------
// Tiles
// ---------------------------------------------------------------------------

interface Move {
  from: Rect;
  to: Rect;
  start: number;
  lift: number;
  /** Seconds from the glide's start to its overshoot; longer for longer travel. */
  peak: number;
  drop: number;
  /** Peak landing squash (share of height). */
  squash: number;
}

const center = (r: Rect): [number, number] => [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2];
const dist = (p: [number, number], q: [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]);

/** One move per tile, each starting late by its distance from the cause. A's entry is unused. */
function reflow(from: Rect[], to: Rect[], at: number, cause: [number, number]): Move[] {
  return from.map((f, i) => {
    const lift = i === B ? LIFT_HOP : LIFT_SHIFT;
    return {
      from: f,
      to: to[i],
      start: at + dist(center(f), cause) * STAGGER,
      lift,
      peak: 0.2 + 0.004 * dist(center(f), center(to[i])),
      drop: Math.sqrt((2 * lift) / G),
      squash: 0.09 * Math.sqrt(lift),
    };
  });
}

const BACK_ROW_Y = (LAYOUT_A[A].y0 + LAYOUT_A[A].y1) / 2;
const OUT = reflow(LAYOUT_A, LAYOUT_B, T_PUSH, [LAYOUT_A[A].x0, BACK_ROW_Y]);
const BACK = reflow(LAYOUT_B, LAYOUT_A, T_NUDGE, [LAYOUT_B[A].x1, BACK_ROW_Y]);
const dropAt = (m: Move) => m.start + GLIDE_AT + DROP_AT * m.peak;
const landAt = (m: Move) => dropAt(m) + m.drop;

export interface BlockState extends Rect {
  /** Lift of the tile's base above the mat. */
  z: number;
  /** Current height. */
  h: number;
}

function moveAt(m: Move, i: number, t: number): BlockState {
  const tau = t - m.start;
  if (tau <= 0) return { ...m.from, z: 0, h: HEIGHT[i] };
  const u = spring(tau - GLIDE_AT, m.peak);
  const fall = clamp01((tau - GLIDE_AT - DROP_AT * m.peak) / m.drop);
  const z = m.lift * EASE_LIFT(clamp01(tau / RISE)) * (1 - fall * fall);
  const sigma = tau - GLIDE_AT - DROP_AT * m.peak - m.drop;
  const squash = sigma > 0 && sigma < 0.7 ? m.squash * Math.exp(-sigma / 0.09) * Math.sin((2 * Math.PI * sigma) / 0.22) : 0;
  // The squash spreads the footprint a little, as if the tile kept its volume.
  const x0 = lerp(m.from.x0, m.to.x0, u), x1 = lerp(m.from.x1, m.to.x1, u);
  const y0 = lerp(m.from.y0, m.to.y0, u), y1 = lerp(m.from.y1, m.to.y1, u);
  const sx = ((x1 - x0) * 0.5 * squash) / 2, sy = ((y1 - y0) * 0.5 * squash) / 2;
  return { x0: x0 - sx, x1: x1 + sx, y0: y0 - sy, y1: y1 + sy, z, h: HEIGHT[i] * (1 - squash) };
}

const A_HEIGHT: Key[] = [
  [0, HEIGHT[A]],
  [T_PUSH, HEIGHT[A]],
  [T_PUSH + PRESS_OUT, HEIGHT[A] + 0.9],
  [T_PUSH + PRESS_OUT + 0.12, HEIGHT[A] - 1.1],
  [T_PUSH + PRESS_OUT + 0.38, HEIGHT[A] + 0.3],
  [T_PUSH + PRESS_OUT + 0.62, HEIGHT[A] - 0.1],
  [T_PUSH + PRESS_OUT + 0.85, HEIGHT[A]],
  [T_NUDGE, HEIGHT[A]],
  [T_NUDGE + PRESS_BACK, HEIGHT[A] + 0.7],
  [T_NUDGE + PRESS_BACK + 0.12, HEIGHT[A] - 0.8],
  [T_NUDGE + PRESS_BACK + 0.36, HEIGHT[A] + 0.25],
  [T_NUDGE + PRESS_BACK + 0.6, HEIGHT[A] - 0.05],
  [T_NUDGE + PRESS_BACK + 0.8, HEIGHT[A]],
  [LOOP_S, HEIGHT[A]],
];

/** A keeps its far end; its near end squashes in under each push, then springs to the other layout. */
function aAt(t: number): BlockState {
  const short = LAYOUT_A[A].x1, long = LAYOUT_B[A].x1;
  let x1 = short;
  if (t >= T_PUSH && t < SPLIT) {
    x1 =
      t < T_PUSH + PRESS_OUT
        ? lerp(short, short - PRESS_DEPTH, smooth((t - T_PUSH) / PRESS_OUT))
        : lerp(short - PRESS_DEPTH, long, spring(t - T_PUSH - PRESS_OUT, A_PEAK));
  } else if (t >= SPLIT) {
    if (t < T_NUDGE) x1 = long;
    else if (t < T_NUDGE + PRESS_BACK) x1 = lerp(long, long - PRESS_DEPTH, smooth((t - T_NUDGE) / PRESS_BACK));
    else x1 = lerp(long - PRESS_DEPTH, short, spring(t - T_NUDGE - PRESS_BACK, A_PEAK));
  }
  return { ...LAYOUT_A[A], x1, z: 0, h: keyed(t, A_HEIGHT) };
}

/** Tile i at loop time t. */
export function blockAt(i: number, t: number): BlockState {
  if (i === A) return aAt(t);
  return t < SPLIT ? moveAt(OUT[i], i, t) : moveAt(BACK[i], i, t);
}

// ---------------------------------------------------------------------------
// Highlight: one hand-off per phrase. A holds it through the push and spring;
// B takes it as it starts to drop and keeps it through the rest.
// ---------------------------------------------------------------------------

const EVENTS: [number, number][] = [
  [T_PUSH - 0.08, A],
  [dropAt(OUT[B]), B],
  [T_NUDGE - 0.08, A],
  [dropAt(BACK[B]), B],
];
const HI_FADE = 0.06;

export function highlightAt(i: number, t: number): number {
  const n = EVENTS.length;
  let k = n - 1;
  for (let j = 0; j < n; j++) if (EVENTS[j][0] <= t) k = j;
  if (EVENTS[k][1] !== i) return 0;
  const on = EVENTS[k][0] <= t ? EVENTS[k][0] : EVENTS[k][0] - LOOP_S;
  const next = EVENTS[(k + 1) % n][0];
  const off = next > t ? next : next + LOOP_S;
  return smooth(Math.min((t - on) / HI_FADE, (off - t) / HI_FADE));
}

/** When each layout has fully settled: the last landing of each reflow. */
const SETTLE_OUT = Math.max(...[B, C, D].map((i) => landAt(OUT[i])));
const SETTLE_BACK = Math.max(...[B, C, D].map((i) => landAt(BACK[i])));

// ---------------------------------------------------------------------------
// Avatars
// ---------------------------------------------------------------------------

export interface Pose {
  feet: Vec3;
  /** scaleY about the feet (scaleX keeps the area). */
  sy: number;
  /** Degrees, clockwise on screen, about the feet. */
  lean: number;
  /** The avatar's own ground shadow, hidden while airborne. */
  shadow: number;
}

const SHADOW = 0.25;
const HOP_S = 0.34;
const APPROACH_S = 0.35;
const HOME_S = 0.42;
const airShadow = (hops: [number, number][], t: number) => {
  for (const [t0, d] of hops) if (t > t0 && t < t0 + d) return SHADOW * (1 - clamp01(Math.min(t - t0, t0 + d - t) / 0.06));
  return SHADOW;
};
/** Crouch before a hop, stretch on the way up, squash on landing. */
const hopSquash = (t0: number, d: number): Key[] => [
  [t0 - 0.12, 1],
  [t0, 0.88],
  [t0 + 0.06, 1.08],
  [t0 + d - 0.04, 1.03],
  [t0 + d + 0.04, 0.9],
  [t0 + d + 0.18, 1],
];

// Otto pushes toward +x (screen lower left), so leaning in is a negative angle.
const OTTO_HOPS: [number, number][] = [[SETTLE_OUT + 0.05, HOP_S], [SETTLE_BACK + 0.12, HOP_S]];
const RELEASE = T_PUSH + PRESS_OUT;
const OTTO_XS: Key[] = [
  [0, OTTO_X],
  [T_PUSH - 0.1, OTTO_X],
  [T_PUSH + 0.02, OTTO_X + 4],
  [RELEASE, OTTO_X + 4],
  [RELEASE + 0.1, OTTO_X + 5.2],
  [T_PUSH + 1.1, OTTO_X],
  [LOOP_S, OTTO_X],
];
const OTTO_LEAN: Key[] = [
  [0, 0],
  [T_PUSH - 0.6, 0],
  [T_PUSH - 0.1, 7],
  [T_PUSH + 0.02, -12],
  [RELEASE, -14],
  [RELEASE + 0.1, -17],
  [T_PUSH + 0.75, -7],
  [T_PUSH + 1.15, 0],
  [LOOP_S, 0],
];
const OTTO_SY: Key[] = [
  [0, 1],
  [T_PUSH - 0.6, 1],
  [T_PUSH - 0.1, 0.92],
  [T_PUSH + 0.02, 1.06],
  [T_PUSH + 0.15, 1],
  [RELEASE, 0.96],
  [RELEASE + 0.1, 1.04],
  [T_PUSH + 0.6, 1],
  ...hopSquash(...OTTO_HOPS[0]),
  ...hopSquash(...OTTO_HOPS[1]),
  [LOOP_S, 1],
];

export function ottoPose(t: number): Pose {
  const z = OTTO_HOPS.reduce((s, [t0, d]) => s + hop(t, t0, d, 3.5), 0);
  return { feet: [keyed(t, OTTO_XS), OTTO_Y, z], sy: keyed(t, OTTO_SY), lean: keyed(t, OTTO_LEAN), shadow: airShadow(OTTO_HOPS, t) };
}

// Squircle hops up to A's near end, nudges it toward −x (screen upper right,
// a positive lean), and hops home once the layout has settled.
const APPROACH = T_NUDGE - 1.3;
const HOME = SETTLE_BACK + 0.05;
const SQ_HOPS: [number, number][] = [[SETTLE_OUT + 0.12, HOP_S], [APPROACH, APPROACH_S], [HOME, HOME_S]];
const SQ_HEIGHTS = [3, 3, 4.5];
const SQ_XS: Key[] = [
  [0, SQUIRCLE_X],
  [APPROACH, SQUIRCLE_X],
  [APPROACH + APPROACH_S, SQUIRCLE_NUDGE_X],
  [T_NUDGE - 0.1, SQUIRCLE_NUDGE_X],
  [T_NUDGE, SQUIRCLE_NUDGE_X - 2],
  [T_NUDGE + PRESS_BACK + 0.1, SQUIRCLE_NUDGE_X - 2.6],
  [T_NUDGE + 0.9, SQUIRCLE_NUDGE_X],
  [HOME, SQUIRCLE_NUDGE_X],
  [HOME + HOME_S, SQUIRCLE_X],
  [LOOP_S, SQUIRCLE_X],
];
const SQ_LEAN: Key[] = [
  [0, 0],
  [APPROACH, 0],
  [APPROACH + APPROACH_S / 2, 4],
  [APPROACH + APPROACH_S, 0],
  [T_NUDGE - 0.55, 0],
  [T_NUDGE - 0.1, -6],
  [T_NUDGE, 9],
  [T_NUDGE + PRESS_BACK, 10],
  [T_NUDGE + PRESS_BACK + 0.1, 13],
  [T_NUDGE + 0.6, 6],
  [T_NUDGE + 1.0, 0],
  [HOME, 0],
  [HOME + HOME_S / 2, -4],
  [HOME + HOME_S, 0],
  [LOOP_S, 0],
];
const SQ_SY: Key[] = [
  [0, 1],
  ...hopSquash(...SQ_HOPS[0]),
  ...hopSquash(...SQ_HOPS[1]),
  [T_NUDGE - 0.55, 1],
  [T_NUDGE - 0.1, 0.93],
  [T_NUDGE, 1.05],
  [T_NUDGE + 0.15, 1],
  [T_NUDGE + PRESS_BACK, 0.97],
  [T_NUDGE + PRESS_BACK + 0.1, 1.03],
  [T_NUDGE + 0.6, 1],
  ...hopSquash(...SQ_HOPS[2]),
  [LOOP_S, 1],
];

export function squirclePose(t: number): Pose {
  const z = SQ_HOPS.reduce((s, [t0, d], k) => s + hop(t, t0, d, SQ_HEIGHTS[k]), 0);
  return { feet: [keyed(t, SQ_XS), SQUIRCLE_Y, z], sy: keyed(t, SQ_SY), lean: keyed(t, SQ_LEAN), shadow: airShadow(SQ_HOPS, t) };
}

const within = (t: number, a: number, b: number) => t >= a && t < b;

export function ottoFace(t: number): ExpressionMode {
  if (within(t, T_PUSH - 0.6, T_PUSH + 0.7)) return 'focused';
  if (within(t, T_PUSH + 0.7, SETTLE_OUT)) return 'curious';
  if (within(t, SETTLE_OUT, SETTLE_OUT + 1.3)) return 'happy';
  if (within(t, APPROACH, SETTLE_BACK + 0.07)) return 'curious';
  if (within(t, SETTLE_BACK + 0.07, SETTLE_BACK + 1.35)) return 'happy';
  return 'auto';
}

export function squircleFace(t: number): ExpressionMode {
  if (within(t, T_PUSH - 0.6, SETTLE_OUT + 0.07)) return 'curious';
  if (within(t, SETTLE_OUT + 0.07, SETTLE_OUT + 1.35)) return 'happy';
  if (within(t, APPROACH, T_NUDGE + 0.6)) return 'focused';
  if (within(t, T_NUDGE + 0.6, SETTLE_BACK)) return 'curious';
  if (within(t, SETTLE_BACK, SETTLE_BACK + 1.3)) return 'happy';
  return 'auto';
}

/** Reduced motion: A at full stretch, C and D landed and parted, B hanging lit over the open slot. */
export const REDUCED_AT = 2.16 / LOOP_S;
