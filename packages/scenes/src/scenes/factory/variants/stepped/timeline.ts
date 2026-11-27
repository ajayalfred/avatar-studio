import { EASE_RISE } from '../../../../hairline';
import { RIM_P, T, frac } from '../../timeline';

/*
 * Stepped's clock. Every value is a pure function of progress on periods that divide the 6T loop.
 * RIM_P is when colour 0's blob tips into the hopper; every intake beat is RIM_P + kT, and the
 * machinery answers each one. Nothing here reads time, randomness or the DOM.
 */

// ---------------------------------------------------------------- the one bright stroke
/** Colour 0's ladder: it tips in at the hopper, then the chimney, the vent and the door, one station per beat. */
const HI0 = RIM_P - T / 2;
const station = (i: number): [number, number] => [frac(HI0 + i * T), frac(HI0 + (i + 1) * T)];
export const HI = {
  hopper: station(0),
  chimney: station(1),
  vent: station(2),
  door: station(3),
} as const;

// ---------------------------------------------------------------- the window chaser
/** Pane j lights for beat j, the six beats of the loop: one dim pane at a time, stepping on each intake. */
export const PANE_FADE = 0.2 * T;
export const paneSpan = (j: number): [number, number] => [frac(RIM_P + j * T), frac(RIM_P + (j + 1) * T)];

// ---------------------------------------------------------------- smoke
/** A puff lives 1.6T; each slot repeats every `period`, so a slot never overlaps itself. */
const LIFE = 1.6 * T;

export interface PuffSlot {
  /** Progress at which the slot's puff leaves the mouth. */
  t0: number;
  period: number;
  /** Rise and drift in world units over the puff's life. */
  rise: number;
  drift: number;
  /** Peak scale. */
  swell: number;
  /** The mouth this slot leaves from (index into MOUTHS). */
  mouth: number;
}

/** The vent answers every intake; each chimney answers every other one, so the stacks breathe with the stream. */
export const PUFF_SLOTS: PuffSlot[] = [
  { t0: frac(RIM_P + 0.2 * T), period: 2 * T, rise: 12, drift: -5, swell: 1.1, mouth: 2 },
  { t0: frac(RIM_P + 1.2 * T), period: 2 * T, rise: 12, drift: -5, swell: 1.1, mouth: 2 },
  { t0: frac(RIM_P + 0.6 * T), period: 2 * T, rise: 14, drift: -6, swell: 0.9, mouth: 0 },
  { t0: frac(RIM_P + 1.6 * T), period: 2 * T, rise: 14, drift: -6, swell: 0.9, mouth: 1 },
];

export interface PuffState {
  dx: number;
  dz: number;
  scale: number;
}

/**
 * Swells from its mouth, drifts on a steady breeze and rises on a slowing curve, so the cloud lifts off the
 * stack and settles as it thins. Scale 0 when the slot is empty.
 */
export function puffState({ t0, period, rise, drift, swell }: PuffSlot, p: number): PuffState {
  const age = frac((p - t0) / period) * period;
  if (age >= LIFE) return { dx: 0, dz: 0, scale: 0 };
  const a = age / LIFE;
  return { dx: drift * a, dz: rise * EASE_RISE(a), scale: swell * Math.sin(Math.PI * Math.pow(a, 0.7)) };
}
