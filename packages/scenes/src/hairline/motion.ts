/*
 * The library's motion language: shared tokens and small pure helpers.
 *
 * Units: time in ms, distances in viewBox px (screen space, so a value reads
 * the same in every tile whatever the scene's camera scale), scales as
 * factors, angles in degrees clockwise on screen. A tile shows the 400-wide
 * viewBox at about 250px, so 1 viewBox px ≈ 0.6 screen px.
 */
import { easeIn, easeInOut, easeOut } from 'framer-motion';
import { DEFAULT_K, clamp, lerp, r2 } from './geometry';
import { EASE_LIFT, windowAt } from './useSceneClock';

// ---------------------------------------------------------------------------
// Easing family. Discrete beats use EASE_LIFT (./useSceneClock).
// ---------------------------------------------------------------------------

/** A callable easing curve on [0, 1]. framer's `Easing` also admits bezier arrays and names, which can't be called. */
export type EaseFn = (u: number) => number;

/** Continuous glides only: a ride, a walk, a slide along a rail. */
export const EASE_GLIDE: EaseFn = easeInOut;
/** Falls only: speeding up under gravity into a contact. */
export const EASE_FALL: EaseFn = easeIn;
/** The rising half of a ballistic move (the mirror of EASE_FALL). Prefer `hopLift` for whole hops. */
export const EASE_RISE: EaseFn = easeOut;

/** How far EASE_SETTLE runs past its mark, as a share of the move. */
export const SETTLE_OVERSHOOT = 0.06;

/**
 * A discrete beat that runs past its mark by `overshoot` and settles back in
 * one lobe: a fast start like EASE_LIFT, exactly 1 with zero speed at the end.
 * `overshoot` 0 gives a plain cubic ease-out.
 */
export function settleEase(overshoot: number = SETTLE_OVERSHOOT): EaseFn {
  // Back-out 1 + (c+1)s³ + c·s² with s = u − 1 peaks at 4c³ / 27(c+1)²; solve that for c.
  const target = clamp(overshoot, 0, 0.5);
  let lo = 0;
  let hi = 10;
  for (let i = 0; i < 40; i++) {
    const c = (lo + hi) / 2;
    if ((4 * c ** 3) / (27 * (c + 1) ** 2) < target) lo = c;
    else hi = c;
  }
  const c = (lo + hi) / 2;
  return (u) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const s = u - 1;
    return 1 + (c + 1) * s * s * s + c * s * s;
  };
}

/** Arrive and settle: 6% past the mark at about 62% of the beat, then home. */
export const EASE_SETTLE: EaseFn = settleEase();

// ---------------------------------------------------------------------------
// Keyframes
// ---------------------------------------------------------------------------

/** [ms, value, ease of the segment arriving at this key]. The ease defaults to EASE_GLIDE. */
export type MotionKey = readonly [ms: number, value: number, ease?: EaseFn];

/** Piecewise keyframes over time; holds the first and last values. Keys ascend in ms. */
export function sampleKeys(t: number, keys: readonly MotionKey[]): number {
  if (keys.length === 0) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, ease = EASE_GLIDE] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      return t1 === t0 ? v1 : lerp(v0, v1, ease((t - t0) / (t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
}

// ---------------------------------------------------------------------------
// Gravity and hops
// ---------------------------------------------------------------------------

/** The one library gravity, in viewBox px / s². */
export const GRAVITY_PX = 520;

/** Air time (ms) of a hop that peaks `heightPx` above its take-off, under GRAVITY_PX. */
export const hopAir = (heightPx: number): number => 1000 * Math.sqrt((8 * Math.max(0, heightPx)) / GRAVITY_PX);

/** Apex (viewBox px) of a hop that lasts `airMs` under GRAVITY_PX; the inverse of `hopAir`. */
export const hopHeight = (airMs: number): number => (GRAVITY_PX * (Math.max(0, airMs) / 1000) ** 2) / 8;

/** Height (px) at share `u` of a hop's air time: the parabola gravity draws. 0 outside (0, 1). */
export const hopLift = (u: number, heightPx: number): number => (u <= 0 || u >= 1 ? 0 : 4 * heightPx * u * (1 - u));

/** GRAVITY_PX in world z units / s² for a scene at scale S, for flights computed in world space. */
export const gravityWorld = (S: number, k: number = DEFAULT_K): number => GRAVITY_PX / (S * Math.sqrt(1 - k * k));

// ---------------------------------------------------------------------------
// Squash and stretch: scaleY about the feet, scaleX = volumeX(scaleY)
// ---------------------------------------------------------------------------

export const SQUASH = {
  /** Crouch before a hop or launch. */
  anticipation: 0.86,
  /** A test push, a perk, a step-off. */
  soft: 0.94,
  /** Leaving the ground. */
  stretch: 1.08,
  /** The last frames of a fall, just before contact. */
  fall: 1.04,
  /** Absorbing an incoming load: a caught object, a rider pressed into a seat. */
  catch: 0.92,
  /** Hard limits for any squash or stretch. */
  min: 0.8,
  max: 1.12,
} as const;

/** scaleX that keeps the volume of a body scaled by `sy` vertically (its depth scales with x). */
export const volumeX = (sy: number): number => 1 / Math.sqrt(sy);

/** Landing squash for a hop `heightPx` high: deeper with impact speed, 0.92 for small hops down to 0.80. */
export const landSquash = (heightPx: number): number =>
  1 - clamp(0.036 * Math.sqrt(Math.max(0, heightPx)), 1 - SQUASH.catch, 1 - SQUASH.min);

/** Contact to squash peak. */
export const IMPACT_MS = 60;

export const HOP_TIMING = {
  /** The crouch starts this long before take-off. */
  crouchMs: 200,
  /** The push-off: crouch → stretch over the last pushMs before take-off. */
  pushMs: 60,
  /** Contact → rest. */
  settleMs: 300,
} as const;

/** Squash → rebound (a quarter of the squash) → rest, after a contact at `atMs`. For landings and catches. */
export function impactKeys(atMs: number, sy: number, settleMs: number = HOP_TIMING.settleMs): MotionKey[] {
  return [
    [atMs, 1],
    [atMs + IMPACT_MS, sy, EASE_LIFT],
    [atMs + 0.6 * settleMs, 1 + 0.25 * (1 - sy)],
    [atMs + settleMs, 1],
  ];
}

export interface HopOptions {
  /** Crouch depth. Default SQUASH.anticipation. */
  crouch?: number;
  /** Take-off stretch. Default SQUASH.stretch. */
  stretch?: number;
  /** Landing squash. Default landSquash(heightPx). */
  land?: number;
  crouchMs?: number;
  pushMs?: number;
  settleMs?: number;
}

/** scaleY keys for one hop, in ms from take-off: crouch → stretch → round at the apex → fall stretch → squash → settle. */
export function hopKeys(heightPx: number, o: HopOptions = {}): MotionKey[] {
  const air = hopAir(heightPx);
  const { crouchMs = HOP_TIMING.crouchMs, pushMs = HOP_TIMING.pushMs, settleMs = HOP_TIMING.settleMs } = o;
  return [
    [-crouchMs, 1],
    [-pushMs, o.crouch ?? SQUASH.anticipation, EASE_LIFT],
    [0, o.stretch ?? SQUASH.stretch],
    [air / 2, 1],
    [air, SQUASH.fall],
    ...impactKeys(air, o.land ?? landSquash(heightPx), settleMs).slice(1),
  ];
}

export interface HopPose {
  /** viewBox px above the feet. */
  lift: number;
  /** scaleY about the feet; pair it with volumeX(sy). */
  sy: number;
  airborne: boolean;
}

/** One hop `tMs` from take-off. Pass precomputed `hopKeys` to avoid rebuilding them every frame. */
export function hopPose(tMs: number, heightPx: number, keys: readonly MotionKey[] = hopKeys(heightPx)): HopPose {
  const u = tMs / hopAir(heightPx);
  return { lift: hopLift(u, heightPx), sy: sampleKeys(tMs, keys), airborne: u > 0 && u < 1 };
}

export interface FeetPose {
  /** Screen px right. */
  dx?: number;
  /** Screen px up. */
  lift?: number;
  /** Degrees clockwise. */
  lean?: number;
  /** scaleY; scaleX follows volumeX. */
  sy?: number;
}

const f4 = (n: number) => Math.round(n * 1e4) / 1e4;

/**
 * SVG `transform` attribute for a group around an avatar drawn with its feet at
 * screen (fx, fy): moves it, then leans and squashes it about the feet. Set it
 * as an attribute; a CSS transform would pivot on the bounding box.
 */
export function feetTransform(fx: number, fy: number, { dx = 0, lift = 0, lean = 0, sy = 1 }: FeetPose = {}): string {
  return `translate(${r2(fx + dx)} ${r2(fy - lift)}) rotate(${r2(lean)}) scale(${f4(volumeX(sy))} ${f4(sy)}) translate(${r2(-fx)} ${r2(-fy)})`;
}

/** Omnitar's light-theme ground-shadow opacity at rest. */
export const AVATAR_SHADOW = 0.25;

/** Ground-shadow opacity: gone by 3px of lift, and dimmed to 60% past a 2.5° lean, where the ellipse visibly tilts. */
export const avatarShadow = (liftPx: number, leanDeg = 0): number =>
  AVATAR_SHADOW * (1 - clamp(liftPx / 3, 0, 1)) * lerp(1, 0.6, clamp(Math.abs(leanDeg) - 1.5, 0, 1));

// ---------------------------------------------------------------------------
// Lean
// ---------------------------------------------------------------------------

export const LEAN = {
  /** Drift into the direction of travel while airborne. */
  air: 4,
  /** Into a walk or ride. */
  travel: 5,
  /** Toward what the avatar watches. */
  look: 6,
  /** Past upright on arrival, against the travel lean. */
  brake: 2,
  /** Hard cap, even mid-action. */
  max: 10,
} as const;

export const capLean = (deg: number): number => clamp(deg, -LEAN.max, LEAN.max);

// ---------------------------------------------------------------------------
// The one highlight
// ---------------------------------------------------------------------------

/** How long each owner fades in and out, inside its own window. */
export const HI_FADE_MS = 160;
/** The fade when a hand-off lands on an impact, so the light arrives with the hit. */
export const HI_SNAP_MS = 40;

/**
 * Intensities of the highlight's owners at `tMs`. windows[i] = [startMs, endMs]
 * (end < start wraps the seam). Each owner fades inside its own window, so
 * back-to-back windows hand off through a dark dip of 2 × fadeMs and two owners
 * are never lit together. Windows must not overlap.
 */
export function highlightChain(
  tMs: number,
  windows: readonly (readonly [number, number])[],
  loopMs: number,
  fadeMs: number = HI_FADE_MS,
): number[] {
  const p = tMs / loopMs;
  return windows.map(([a, b]) => windowAt(p, a / loopMs, b / loopMs, fadeMs / loopMs));
}

// ---------------------------------------------------------------------------
// Holds, stagger, readability
// ---------------------------------------------------------------------------

/** Minimum holds, in ms. */
export const HOLD = {
  /** The cause is fully shown this long before its effect starts. */
  causeLead: 180,
  /** Stillness before a release. */
  breath: 300,
  /** A look or reaction lands. */
  read: 400,
  /** The resolved frame that carries the scene's message; aim for 1200–1900. */
  payoff: 800,
  /** Composed rest across the loop seam when it sits in a matched rest; continuously periodic scenes are exempt. */
  seamRest: 600,
} as const;

/** The longest designed stillness; past it (or past a quarter of the loop) a hold reads as dead air. */
export const STILL_MAX_MS = 2500;

/** Delay per step of distance from the cause. */
export const STAGGER_MS = 50;
/** World units in one stagger step when distance is measured on the ground. */
export const STAGGER_STEP_WORLD = 14;

/** Delay (ms) for an item `distance` from the cause; `step` is the distance one stagger step covers. */
export const staggerMs = (distance: number, step = 1, msPerStep: number = STAGGER_MS): number =>
  (Math.abs(distance) / step) * msPerStep;

/** The smallest move (viewBox px) that still reads on a ~250px tile, about 1.5 screen px. */
export const READABLE_PX = 2.5;

// ---------------------------------------------------------------------------
// Seam-safe cycles
// ---------------------------------------------------------------------------

/** The period nearest `targetMs` that divides `loopMs` a whole number of times. */
export const seamPeriod = (loopMs: number, targetMs: number): number => loopMs / Math.max(1, Math.round(loopMs / targetMs));

/** A sine in [−1, 1] on seamPeriod(loopMs, periodMs), so it closes exactly at the seam. `phase` is in cycles. */
export const loopWave = (tMs: number, loopMs: number, periodMs: number, phase = 0): number =>
  Math.sin(2 * Math.PI * (tMs / seamPeriod(loopMs, periodMs) + phase));

/** Idle breathing on a still avatar: scaleY amplitude, and the period before it is snapped to the loop. */
export const BREATH = { amp: 0.03, periodMs: 4000 } as const;

export interface BreathOptions {
  /** 0 → 1: fade it in only while the avatar is still, and out before its next beat. */
  weight?: number;
  /** In cycles, to keep two avatars from breathing in sync. */
  phase?: number;
  periodMs?: number;
}

/** [scaleX, scaleY] of an idle breath at `tMs`: each cycle starts and ends at rest; the inhale widens a little too. */
export function breathe(tMs: number, loopMs: number, { weight = 1, phase = 0, periodMs = BREATH.periodMs }: BreathOptions = {}): [number, number] {
  const b = clamp(weight, 0, 1) * (0.5 - 0.5 * loopWave(tMs, loopMs, periodMs, phase + 0.25));
  return [1 + 0.45 * BREATH.amp * b, 1 + BREATH.amp * b];
}
