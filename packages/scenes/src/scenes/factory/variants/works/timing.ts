import { LOOP_MS, RIM_P, T, frac } from '../../timeline';
import { lobe } from './plan';

/*
 * Works' clock. Every value is a pure function of progress p, on periods that
 * divide the 6T loop, so the seam is invisible. RIM_P is when colour 0's blob
 * tips into the hopper; the press strikes on that beat and on each T after it.
 * Gear angles are in radians, and each shaft's turn count per loop is an integer.
 */

const TAU = Math.PI * 2;
const LOOP_S = LOOP_MS / 1000;

/** Driver: three turns a loop, clockwise. Teeth move at 8 × 3 = 24 per loop. */
export const angleDriver = (p: number): number => -3 * TAU * (p - RIM_P);
/** Idler: two turns a loop, the other way. Teeth move at 12 × 2 = 24 per loop, so the mesh holds. */
export const angleIdler = (p: number): number => Math.PI / 12 + 2 * TAU * (p - RIM_P);
/** Cam gear, on the cam's shaft: three turns a loop, clockwise, like the driver. */
export const angleCam = (p: number): number => Math.PI / 2 - 3 * TAU * (p - RIM_P);

/** Lobe phase of the cam's top contact, 0 at each strike. The cam's two lobes make one strike per T. */
const strike = (p: number): number => frac((p - RIM_P) / T);
/** The striker trails the rod by 80ms: overlapping action, within the 40–120ms band. */
export const RAM_LAG = 0.08 / LOOP_S;
export const rodLift = (p: number): number => lobe(strike(p));
export const headLift = (p: number): number => lobe(strike(p - RAM_LAG));

/** Transfer belt travel in viewBox units: 60 dash periods (4 units each) a loop, so the seam closes. */
export const DASH_PERIODS = 60;
export const beltTravel = (p: number, spw: number): number => (p * 4 * DASH_PERIODS) / spw;

/** One highlight, following colour 0 through four stations: hopper, press, transfer, door. */
const HI0 = RIM_P - T / 2;
const beat = (i: number): [number, number] => [frac(HI0 + i * T), frac(HI0 + (i + 1) * T)];
export const HI = { hopper: beat(0), press: beat(1), transfer: beat(2), door: beat(3) };
