/**
 * FlowBranch's one timeline, as pure functions of loop time in ms.
 *
 * Two rolls per loop. Roll 0: the gate leans left, the ball runs to cup A and
 * Hugo hops. The gate then flips (a rattle off its stop, a swing, rebounds
 * off the other stop) and roll 1 runs right to Faye's cup B; whoever the gate
 * turns toward goes "aha". The second flip puts the gate back where it
 * started, so the loop is seamless.
 *
 * The one bright stroke follows whatever holds the ball (hopper, rail 1, the
 * pad, the gate, the branch, the cup), then the gate while it flips, then the
 * hopper at rest until the next release.
 */
import type { ExpressionMode } from '@omnitar/react';
import { GATE_TILT } from './layout';
import { G, RUNS, sampleRun, type Part, type Sample } from './track';

export const ROLL_MS = 5600;
export const LOOP_MS = 2 * ROLL_MS;
/** Each roll's release, after a beat of rest with the hopper lit. */
const RELEASE = 600;
/** The gate flips this long after the catch. */
const FLIP_DELAY = 720;

const handoff = (k: 0 | 1, part: Part) => RELEASE + RUNS[k].handoffs.find(([, p]) => p === part)![0];
const CATCH = [0, 1].map((k) => RELEASE + RUNS[k as 0 | 1].catchMs);
const FLIP_AT = CATCH.map((c) => c + FLIP_DELAY);

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (s: number) => s * s * (3 - 2 * s);

// ── The ball ───────────────────────────────────────────────────────────────

/** The ball at loop time ms, or null while it is inside the hopper or lying in a cup. */
export function ballAt(ms: number): Sample | null {
  const k = ms < ROLL_MS ? 0 : 1;
  return sampleRun(k, ms - k * ROLL_MS - RELEASE);
}

// ── The gate ───────────────────────────────────────────────────────────────

const WIND_MS = 220;
const SWING_MS = 230;
const SETTLE_MS = 560;
const FLIP_MS = WIND_MS + SWING_MS + SETTLE_MS;
/** How far the rattle lifts the low end off its stop before letting go (degrees). */
const RATTLE = 1.4;
/** Rebound off the new stop: about 3.5° then 1.1°, never past it. */
const REBOUND = 6;

/**
 * A flip from `from` × GATE_TILT to the other side, tau ms in. Both branch
 * heads are hard stops, so the tilt never exceeds GATE_TILT: the wind-up
 * rattles up off the old stop, the swing falls onto the new one, and it
 * rebounds off it like the ball in a cup.
 */
function flip(tau: number, from: 1 | -1): number {
  if (tau < WIND_MS) {
    const u = tau / WIND_MS;
    return from * (GATE_TILT - RATTLE * Math.abs(Math.sin((2 * Math.PI * tau) / 70)) * Math.sin(Math.PI * u));
  }
  if (tau < WIND_MS + SWING_MS) {
    const u = (tau - WIND_MS) / SWING_MS, a = from * GATE_TILT;
    return a + (-from * GATE_TILT - a) * u * u;
  }
  const s = (tau - WIND_MS - SWING_MS) / 1000;
  return -from * (GATE_TILT - REBOUND * Math.exp(-s / 0.1) * Math.abs(Math.sin((2 * Math.PI * s) / 0.22)));
}

/** Gate tilt in degrees: positive leans left (toward cup A). */
export function gateTilt(ms: number): number {
  for (const k of [0, 1] as const) {
    const t0 = k * ROLL_MS + FLIP_AT[k];
    if (ms >= t0 && ms < t0 + FLIP_MS) return flip(ms - t0, k === 0 ? 1 : -1);
  }
  return ms >= FLIP_AT[0] + FLIP_MS && ms < ROLL_MS + FLIP_AT[1] ? -GATE_TILT : GATE_TILT;
}

// ── The highlight ──────────────────────────────────────────────────────────

export type Lit = 'hopper' | 'rail1' | 'pad' | 'gate' | 'branchA' | 'branchB' | 'cupA' | 'cupB';
export const LIT: Lit[] = ['hopper', 'rail1', 'pad', 'gate', 'branchA', 'branchB', 'cupA', 'cupB'];

const lit = (k: 0 | 1, part: Part): Lit =>
  part === 'branch' ? (k ? 'branchB' : 'branchA') : part === 'cup' ? (k ? 'cupB' : 'cupA') : part;

/** [start ms, part]: each part is lit until the next one starts; the last (the hopper) wraps round to the first. */
const HANDOVERS: [number, Lit][] = ([0, 1] as const).flatMap((k): [number, Lit][] => [
  ...RUNS[k].handoffs.filter(([, p]) => p !== 'hopper').map(([t, p]): [number, Lit] => [k * ROLL_MS + RELEASE + t, lit(k, p)]),
  [k * ROLL_MS + FLIP_AT[k] - 60, 'gate'],
  [k * ROLL_MS + FLIP_AT[k] + FLIP_MS - 150, 'hopper'],
]);
/** Crossfade at each hand-over, so the bright total is always one. */
const XF = 100;

function lit01(t: number, a: number, b: number): number {
  return smooth(clamp01((t - a) / XF + 0.5)) * smooth(clamp01((b - t) / XF + 0.5));
}

/** How bright `part` is at loop time ms, 0–1. */
export function litAt(part: Lit, ms: number): number {
  let v = 0;
  for (let i = 0; i < HANDOVERS.length; i++) {
    const [a, who] = HANDOVERS[i];
    if (who !== part) continue;
    const b = i + 1 < HANDOVERS.length ? HANDOVERS[i + 1][0] : LOOP_MS + HANDOVERS[0][0];
    v += lit01(ms, a, b) + lit01(ms + LOOP_MS, a, b);
  }
  return Math.min(1, v);
}

// ── The cast ───────────────────────────────────────────────────────────────

/** Two hops after the catch: [ms after the catch, height]. */
const HOPS: [lead: number, h: number][] = [[60, 7], [380, 2.5]];
const airtime = (h: number) => 2000 * Math.sqrt((2 * h) / G);

type Key = readonly [ms: number, v: number];

/** Eases between consecutive keys; holds the ends. */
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

export interface Pose {
  /** Feet height in world units. */
  lift: number;
  /** scaleY about the feet; scaleX keeps the area. */
  sy: number;
  /** Degrees clockwise about the feet. */
  lean: number;
  airborne: boolean;
}

/**
 * A catcher: perks up and leans toward the gate when it turns their way
 * (the "aha" in the body, since the face is small), leans toward the cup
 * while the ball comes down their branch, crouches as it lands, hops twice.
 */
function catcher(k: 0 | 1, lean: number) {
  const c = CATCH[k], come = k * ROLL_MS + handoff(k, 'branch');
  const at = (ms: number) => k * ROLL_MS + ms;
  // The flip that turns the gate toward this catcher: Faye's is roll 0's, Hugo's is roll 1's.
  const T = k ? FLIP_AT[0] : ROLL_MS + FLIP_AT[1], s = Math.sign(lean);
  const AHA_SQUASH: Key[] = [[T + 260, 1], [T + 340, 1.07], [T + 450, 0.95], [T + 560, 1.01], [T + 660, 1]];
  const AHA_LEAN: Key[] = [[T + 260, 0], [T + 420, 4 * s], [T + 900, 4 * s], [T + 1100, 0]];
  const CATCH_SQUASH: Key[] = [
    [at(c - 60), 1], [at(c + 50), 0.86], [at(c + 60), 0.88], [at(c + 95), 1.1], [at(c + 180), 1], [at(c + 280), 1.04],
    [at(c + 300), 1.02], [at(c + 335), 0.9], [at(c + 375), 0.95], [at(c + 395), 1.05], [at(c + 450), 1], [at(c + 515), 1.02],
    [at(c + 530), 1], [at(c + 560), 0.94], [at(c + 630), 1.02], [at(c + 720), 1],
  ];
  const CATCH_LEAN: Key[] = [[come - 200, 0], [come + 160, lean], [at(c - 60), lean], [at(c + 60), 0]];
  const SQUASH = k ? [...AHA_SQUASH, ...CATCH_SQUASH] : [...CATCH_SQUASH, ...AHA_SQUASH];
  const LEAN = k ? [...AHA_LEAN, ...CATCH_LEAN] : [...CATCH_LEAN, ...AHA_LEAN];
  return (ms: number): Pose => {
    let lift = 0;
    for (const [lead, h] of HOPS) {
      const u = (ms - at(c + lead)) / airtime(h);
      if (u > 0 && u < 1) lift = 4 * h * u * (1 - u);
    }
    return { lift, sy: keyed(ms, SQUASH), lean: keyed(ms, LEAN), airborne: lift > 0 };
  };
}

export const hugoPose = catcher(0, 6);
export const fayePose = catcher(1, -6);

/**
 * Hugo watches the gate send the ball his way, focuses as it comes down, is
 * delighted until the gate turns, and goes "aha" when it turns back to him.
 * Faces stay `neutral` between beats: `auto` would cycle at random.
 */
export function hugoFace(ms: number): ExpressionMode {
  if (ms >= ROLL_MS + FLIP_AT[1] + WIND_MS && ms < ROLL_MS + FLIP_AT[1] + FLIP_MS + 300) return 'aha';
  if (ms >= handoff(0, 'gate') && ms < handoff(0, 'branch')) return 'curious';
  if (ms >= handoff(0, 'branch') && ms < CATCH[0]) return 'focused';
  if (ms >= CATCH[0] && ms < FLIP_AT[0] + FLIP_MS) return 'happy';
  return 'neutral';
}

/** Faye sees the gate turn toward her, watches her roll, and is delighted until the gate turns back. */
export function fayeFace(ms: number): ExpressionMode {
  const r = ms - ROLL_MS;
  if (ms >= FLIP_AT[0] + WIND_MS && ms < FLIP_AT[0] + FLIP_MS + 300) return 'aha';
  if (r >= handoff(1, 'gate') && r < handoff(1, 'branch')) return 'curious';
  if (r >= handoff(1, 'branch') && r < CATCH[1]) return 'focused';
  if (r >= CATCH[1] && r < FLIP_AT[1] + FLIP_MS) return 'happy';
  return 'neutral';
}

/** Reduced motion: roll 0, the ball clear of the pad on the gate's left half, rolling left, the gate lit. */
export const REDUCED_FRAME = (handoff(0, 'gate') + 500) / LOOP_MS;
