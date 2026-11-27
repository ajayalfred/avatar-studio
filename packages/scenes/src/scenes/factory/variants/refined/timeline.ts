import { EASE_FALL, EASE_GLIDE, EASE_LIFT, EASE_SETTLE, sampleKeys, type MotionKey } from '../../../../hairline';
import { RIM_P, T, T_MS, frac } from '../../timeline';
import { CAM_BEATS, PISTON_AMP, PISTON_MID, STACK_PRESS, STACKS } from './layout';

/*
 * Every machine runs on the intake beat. Colour 0's blob tips into the hopper at RIM_P, and one blob
 * follows every T, so `beatOf` is the phase of the machine's one clock (period T). The wheel turns once
 * per beat, its cam rides the drive belt to each press, the gauge answers the landing, and the smoke answers
 * the presses. Puffs use a 2T period and the panel's chaser a T period, so all of it closes at the loop seam.
 */

/** Beats since the last intake, in [0, 1). The blob lands in the mouth at beat 0. */
export const beatOf = (p: number): number => frac((p - RIM_P) / T);
/** Milliseconds since the last intake, in [0, T_MS). */
export const msSinceIntake = (p: number): number => beatOf(p) * T_MS;

// ---------------------------------------------------------------- presses
/** Ms after the cam reaches a press: the anticipation dip, contact at the top, a two-lobe settle, a dwell, then the fall. */
export const CONTACT_MS = 440;
const CAM: MotionKey[] = [
  [0, 0],
  [200, -0.12, EASE_GLIDE],
  [CONTACT_MS, 1, EASE_LIFT],
  [540, 1.15, EASE_GLIDE],
  [660, 0.9, EASE_GLIDE],
  [780, 1, EASE_SETTLE],
  [1080, 1, EASE_GLIDE],
  [1700, 0, EASE_FALL],
  [T_MS, 0],
];
/** Press i's cap lift above its rest height, in world units: one cam stroke per beat, starting when the cam reaches press i. */
export const pressLift = (p: number, i: number): number => {
  const ms = frac(beatOf(p) - CAM_BEATS[i]) * T_MS;
  return PISTON_MID + PISTON_AMP * sampleKeys(ms, CAM);
};

// ---------------------------------------------------------------- flywheel and belt
/**
 * One turn per beat at constant speed, counter-clockwise on screen, so the wheel's top moves along the belt
 * (toward +x). The crank pin is on top at each intake.
 */
export const wheelDeg = (p: number): number => -360 * beatOf(p);
/** Belt dashes move a whole number of dash periods (4) per loop, so the seam is invisible. 22 periods per beat. */
const DASH_PERIOD = 4;
const DASH_PER_BEAT = 22;
export const DASH_PER_LOOP = 6 * DASH_PER_BEAT * DASH_PERIOD;
export const beltOffset = (p: number): number => -p * DASH_PER_LOOP;

// ---------------------------------------------------------------- gauge
/** The needle kicks up as the blob lands (120ms after the intake), overshoots, dips, and settles: two lobes. */
const NEEDLE: MotionKey[] = [
  [0, 0],
  [120, 0],
  [230, 1, EASE_LIFT],
  [520, -0.28, EASE_GLIDE],
  [900, 0, EASE_SETTLE],
  [T_MS, 0],
];
const NEEDLE_REST = -26;
const NEEDLE_SWING = 46;
/** Needle angle in degrees clockwise on the dial, high pressure to the right. */
export const needleDeg = (p: number): number => NEEDLE_REST + NEEDLE_SWING * sampleKeys(msSinceIntake(p), NEEDLE);

// ---------------------------------------------------------------- panel and status light
/** The status light blinks once per intake, 40ms after the blob lands. */
export const ledOn = (p: number): boolean => {
  const ms = msSinceIntake(p);
  return ms >= 40 && ms < 480;
};
/**
 * The chaser. Three blobs are in process at once, one per beat, at ages b, b+1 and b+2 beats. A blob of
 * age a sits at station floor(5a/3) of the five dots, so the chaser lights each station a blob occupies.
 */
export function litDots(p: number): boolean[] {
  const b = beatOf(p), lit = [false, false, false, false, false];
  for (let j = 0; j < 3; j++) lit[Math.floor((5 * (b + j)) / 3)] = true;
  return lit;
}

// ---------------------------------------------------------------- smoke
const PUFF_LAG_MS = 60;
/** A puff lives 1.6T and each stack puffs once per T, so two overlapping slots per stack, each on a 2T period. */
const PUFF_LIFE = 1.6 * T;
const PUFF_PERIOD = 2 * T;
/** Puff slots: stack s, slot j. A stack puffs 60ms after its nearest press makes contact, alternating slots each beat. */
export const PUFF_SLOTS = STACKS.flatMap((_, s) =>
  [0, 1].map((j) => ({
    stack: s,
    t0: frac(RIM_P + (CAM_BEATS[STACK_PRESS[s]] + (CONTACT_MS + PUFF_LAG_MS) / T_MS + j) * T),
  })),
);
export interface PuffState {
  dx: number;
  dz: number;
  scale: number;
}
/** Rises and drifts at a constant rate, swells from the mouth, then dissipates by shrinking. Null when the slot is empty. */
export function puffAt(p: number, t0: number): PuffState | null {
  const age = frac((p - t0) / PUFF_PERIOD) * PUFF_PERIOD;
  if (age >= PUFF_LIFE) return null;
  const a = age / PUFF_LIFE;
  return { dx: -9 * a, dz: 15 * a, scale: 0.9 * Math.sin(Math.PI * Math.pow(a, 0.7)) };
}

// ---------------------------------------------------------------- the one highlight
/** Colour 0's blob follows the bright stroke, one station per beat, centred on each: hopper, press, beacon, door. */
export const HI_WINDOWS = [0, 1, 2, 3].map((i) => [frac(RIM_P + (i - 0.5) * T), frac(RIM_P + (i + 0.5) * T)] as const);
