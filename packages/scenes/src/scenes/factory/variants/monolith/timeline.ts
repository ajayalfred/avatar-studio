import { EASE_FALL, EASE_GLIDE, EASE_LIFT, EASE_SETTLE, HI_FADE_MS, sampleKeys, type MotionKey } from '../../../../hairline';
import { LOOP_MS, RIM_P, SINK_D, T, T_MS, blobTimeAtDistance, frac } from '../../timeline';
import { PRESS } from './layout';

/*
 * Every beat keys to the shipped stream. The press stamps once per blob, on
 * the beat colour 0's blob reaches the hopper's mouth; the rotor turns at one
 * constant speed; the one bright stroke follows colour 0 through the station
 * order (press, rotor, door). All values are pure functions of progress on
 * periods that divide the loop (T, 3T).
 */

/** Progress at which colour 0's blob reaches the hopper's mouth. The press contacts there, once per T. */
export const PRESS_P = frac(blobTimeAtDistance(SINK_D) / (LOOP_MS / 1000));

const UP = PRESS.H_UP;
/**
 * Head height above the bed, ms from contact. A 300ms breath at rest, a short
 * anticipation rise, a 100ms drop, a contact dwell, one rebound lobe, a smaller
 * second lobe, and a settle back to rest that runs just past it.
 */
export const PRESS_KEYS: readonly MotionKey[] = [
  [-520, UP],
  [-220, UP],
  [-100, UP + 2.2, EASE_GLIDE],
  [0, 0, EASE_FALL],
  [70, 0],
  [250, 2.8, EASE_LIFT],
  [470, 0.9, EASE_FALL],
  [1100, UP, EASE_SETTLE],
  [2680, UP],
];

/** Head lift (world z units) at progress p: one stamp per T, phased to PRESS_P. The local time wraps at the rest hold, so the seam is invisible. */
export const pressLift = (p: number): number => {
  const t = ((frac((p - PRESS_P) / T) * T_MS + 520) % T_MS) - 520;
  return sampleKeys(t, PRESS_KEYS);
};

/** Rotor angle in degrees: two full turns per loop, so one turn per 3T (about 37.5°/s), and the seam matches. */
export const rotorAngle = (p: number): number => 720 * p;

/** The one bright stroke: press stamp, then rotor, then the door as colour 0's avatar emerges (RIM_P + 3T). */
export const HI_WINDOWS = {
  press: [frac(PRESS_P - 0.1 * T), frac(PRESS_P + 0.25 * T)] as const,
  rotor: [frac(PRESS_P + 0.4 * T), frac(PRESS_P + 1.4 * T)] as const,
  door: [frac(RIM_P + 2.5 * T), frac(RIM_P + 3.5 * T)] as const,
};
export const HI_FADE = HI_FADE_MS / LOOP_MS;
