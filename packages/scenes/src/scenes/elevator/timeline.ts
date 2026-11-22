/*
 * The elevator's whole performance as pure functions of loop time (ms).
 * Every MotionValue in the scene derives from these via the one scene clock.
 *
 *    0   rest at the ground floor, both riders in the car
 *  400   both riders crouch; the car rides two floors
 * 1880   arrives at floor 3, overshoots and settles in two lobes
 * 2100   Penny hops out; floor 3 dips under her landing (2730); Koda watches
 * 3050   car dips, rides one floor up with Koda
 * 4130   arrives at floor 4
 * 4350   Koda hops out onto the top deck (lands 4980), then bounces
 * 6300   Koda presses off the deck and hops back in
 * 7250   car dips, rides down one floor; Penny watches it come
 * 8330   arrives at floor 3
 * 8950   Penny presses off floor 3 and hops back in; both light up
 * 9900   car dips, rides down two floors
 * 11380  lands on the plinth with no overshoot; the riders squash
 * 11660  settled; rests across the seam
 */
import type { ExpressionMode } from '@omnitar/react';
import { cubicBezier, easeIn, easeInOut, easeOut } from 'framer-motion';
import { EASE_LIFT, clamp, lerp } from '../../hairline';

export const LOOP_MS = 12000;

/** Floor-to-floor height, plate thickness, and the top of each floor (the car's platform top when parked). */
export const FH = 32;
export const T = 2.4;
export const LEVEL = [0, 1, 2, 3].map((f) => T + f * FH);

type Ease = (t: number) => number;
/** [ms, value, ease of the segment that ends here]. */
type Key = [number, number, Ease?];

/** Piecewise keyframes, clamped at both ends. */
export function keys(t: number, k: Key[]): number {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    const [t1, v1, ease = easeInOut] = k[i];
    if (t <= t1) {
      const [t0, v0] = k[i - 1];
      return lerp(v0, v1, ease((t - t0) / (t1 - t0)));
    }
  }
  return k[k.length - 1][1];
}

// --- Car -------------------------------------------------------------------

const DIP_MS = 180;
const LOBE_MS = 150;
const SETTLE_MS = 280;
const REBOUND = 0.6;
const TRAVEL: Ease = cubicBezier(0.45, 0, 0.55, 1);

/** At the ground the platform rests on the plinth, so the first trip has no dip and the last no overshoot. */
interface Trip { at: number; from: number; to: number; travel: number; dip: number; overshoot: number }
const TRIPS: Trip[] = [
  { at: 400, from: 0, to: 2, travel: 1300, dip: 0, overshoot: 3.2 },
  { at: 3050, from: 2, to: 3, travel: 900, dip: 2, overshoot: 2.4 },
  { at: 7250, from: 3, to: 2, travel: 900, dip: 2, overshoot: 2.4 },
  { at: 9900, from: 2, to: 0, travel: 1300, dip: 2, overshoot: 0 },
];
const arrival = (tr: Trip) => tr.at + DIP_MS + tr.travel;

/** Each trip: a dip against the travel, slow-in/slow-out travel past the floor, and a two-lobe settle back onto it. */
const CAR_KEYS: Key[] = TRIPS.flatMap((tr) => {
  const dir = Math.sign(tr.to - tr.from), z0 = LEVEL[tr.from], z1 = LEVEL[tr.to], at = arrival(tr);
  const rebound = tr.overshoot > 0 ? REBOUND : 0;
  return [
    [tr.at, z0],
    [tr.at + DIP_MS, z0 - dir * tr.dip, easeInOut],
    [at, z1 + dir * tr.overshoot, TRAVEL],
    [at + LOBE_MS, z1 - dir * rebound, easeInOut],
    [at + SETTLE_MS, z1, easeInOut],
  ] as Key[];
});

/** Height of the car's platform top. */
export const carZ = (t: number): number => keys(t, CAR_KEYS);

/** The car's vertical acceleration in world units / s², for the riders' inertia; the wide step smooths it. */
export function carAccel(t: number): number {
  const h = 90;
  return ((carZ(t + h) - 2 * carZ(t) + carZ(t - h)) / (h * h)) * 1e6;
}

// --- Riders ----------------------------------------------------------------

const ANTIC_MS = 150;
const FLIGHT_MS = 480;
const HOP_H = 7;
/** Squash (scaleY) over one hop, from the anticipation start: crouch, stretch off, stretch falling, squash on landing, recover. */
const HOP_SQUASH: Key[] = [
  [0, 1],
  [ANTIC_MS, 0.88, easeOut],
  [ANTIC_MS + 70, 1.07, easeOut],
  [ANTIC_MS + 220, 1, easeInOut],
  [ANTIC_MS + FLIGHT_MS, 1.03, easeIn],
  [ANTIC_MS + FLIGHT_MS + 70, 0.9, easeOut],
  [ANTIC_MS + FLIGHT_MS + 190, 1.02, easeInOut],
  [ANTIC_MS + FLIGHT_MS + 300, 1, easeInOut],
];
const HOP_END = ANTIC_MS + FLIGHT_MS + 300;
/** ScaleY per unit of car acceleration, softly limited to ±SQUASH_MAX so hard stops ease rather than pin. */
const INERTIA = 3e-4;
const SQUASH_MAX = 0.07;
const inertia = (a: number) => 1 - SQUASH_MAX * Math.tanh((INERTIA * a) / SQUASH_MAX);

/** Both riders crouch before the first trip (it has no dip), and squash as the last one lands on the plinth. */
const LAND = arrival(TRIPS[3]);
const RIDE_KEYS: Key[] = [
  [400, 1],
  [560, 0.94, easeOut],
  [700, 1, easeInOut],
  [LAND, 1],
  [LAND + 70, 0.9, easeOut],
  [LAND + 190, 1.03, easeInOut],
  [LAND + 300, 1, easeInOut],
];

export interface RiderPlan {
  /** Where the rider stands in the car, and on its floor. */
  car: [number, number];
  spot: [number, number];
  floor: number;
  /** Anticipation start of the hop out, and of the hop back in. */
  out: number;
  back: number;
}

/** In the car Penny stands near its open back, screen-left of Koda, so she hops off up-left and clear of him. */
export const PENNY: RiderPlan = { car: [34, -7], spot: [47, 4], floor: 2, out: 2100, back: 8950 };
export const KODA: RiderPlan = { car: [28, -21], spot: [44, 16], floor: 3, out: 4350, back: 6300 };
const landsAt = (r: RiderPlan) => r.out + ANTIC_MS + FLIGHT_MS;

export interface Pose {
  x: number;
  y: number;
  z: number;
  /** ScaleY about the feet; scaleX keeps the volume. */
  ky: number;
  /** In the car (painted after its frame) rather than on the floor. Flips over the landing gap. */
  inCar: boolean;
}

// --- Floor loads -------------------------------------------------------------

/** A floor gives under a rider's landing, and presses down under a take-off's anticipation. */
interface Load { at: number; floor: number; kind: 'land' | 'launch' }
const LOADS: Load[] = [
  { at: landsAt(PENNY), floor: PENNY.floor, kind: 'land' },
  { at: landsAt(KODA), floor: KODA.floor, kind: 'land' },
  { at: KODA.back, floor: KODA.floor, kind: 'launch' },
  { at: PENNY.back, floor: PENNY.floor, kind: 'launch' },
];
const LAND_DIP = -1.6, LAND_IN = 90, LAND_OUT = 420;
const NEIGHBOUR = 0.35, NEIGHBOUR_MS = 50;
const PRESS = -1, PRESS_OUT = 300;

const landing = (dt: number) =>
  dt <= 0 || dt >= LAND_IN + LAND_OUT ? 0
  : dt < LAND_IN ? LAND_DIP * easeOut(dt / LAND_IN)
  : LAND_DIP * (1 - easeInOut((dt - LAND_IN) / LAND_OUT));
const launch = (dt: number) =>
  dt <= 0 || dt >= ANTIC_MS + PRESS_OUT ? 0
  : dt < ANTIC_MS ? PRESS * easeOut(dt / ANTIC_MS)
  : PRESS * (1 - EASE_LIFT((dt - ANTIC_MS) / PRESS_OUT));

/** How far floor f has moved under its riders' loads; a landing also nudges the floors either side. The ground plate stays put. */
export function liftAt(f: number, t: number): number {
  if (f === 0) return 0;
  let v = 0;
  for (const l of LOADS) {
    const d = Math.abs(f - l.floor);
    const at = (dt: number) => (l.kind === 'land' ? landing(dt) : launch(dt));
    const wrap = (t0: number) => at(t - t0) + at(t + LOOP_MS - t0);
    if (d === 0) v += wrap(l.at);
    else if (d === 1 && l.kind === 'land') v += NEIGHBOUR * wrap(l.at + NEIGHBOUR_MS);
  }
  return v;
}

// --- Poses -------------------------------------------------------------------

/** The middle of the landing gap: the car's open back edge is at y −3, the floor's front edge at y 2. */
const GAP_Y = -0.5;
const glide = (u: number) => lerp(u, easeInOut(u), 0.35);

export function riderPose(r: RiderPlan, t: number): Pose {
  const inside = (tt: number) => ({ x: r.car[0], y: r.car[1], z: carZ(tt) });
  const onFloor = (tt: number) => ({ x: r.spot[0], y: r.spot[1], z: LEVEL[r.floor] + liftAt(r.floor, tt) });
  const offOut = r.out + ANTIC_MS, offBack = r.back + ANTIC_MS;
  let p: { x: number; y: number; z: number };
  let flying = false;
  if (t < offOut || t >= offBack + FLIGHT_MS) p = inside(t);
  else if (t >= offOut + FLIGHT_MS && t < offBack) p = onFloor(t);
  else {
    const goingOut = t < offOut + FLIGHT_MS;
    const u = clamp((t - (goingOut ? offOut : offBack)) / FLIGHT_MS, 0, 1);
    const [a, b] = goingOut ? [inside(t), onFloor(t)] : [onFloor(t), inside(t)];
    const g = glide(u);
    p = { x: lerp(a.x, b.x, g), y: lerp(a.y, b.y, g), z: lerp(a.z, b.z, u) + HOP_H * 4 * u * (1 - u) };
    flying = true;
  }
  const inCar = p.y < GAP_Y;
  const hop = (t0: number) => (t >= t0 && t <= t0 + HOP_END ? keys(t - t0, HOP_SQUASH) : 1);
  const ride = inCar && !flying ? inertia(carAccel(t)) * keys(t, RIDE_KEYS) : 1;
  return { ...p, ky: hop(r.out) * hop(r.back) * ride, inCar };
}

// --- Faces -------------------------------------------------------------------

type Window = [number, number, ExpressionMode];
const faceIn = (windows: Window[], t: number): ExpressionMode =>
  windows.find(([a, b]) => t >= a && t < b)?.[2] ?? 'neutral';

/** Penny: pleased on landing, watches the car come down for her, pleased again from her take-off back to Koda. */
const PENNY_FACES: Window[] = [
  [landsAt(PENNY) + 30, 6200, 'happy'],
  [TRIPS[2].at + 50, PENNY.back + ANTIC_MS, 'look'],
  [PENNY.back + ANTIC_MS, 11500, 'happy'],
];
/** Koda: watches Penny hop off, pleased on the deck, pleased when she rejoins. */
const KODA_FACES: Window[] = [
  [PENNY.out + ANTIC_MS, 3300, 'curious'],
  [landsAt(KODA) + 20, KODA.back - 50, 'happy'],
  [PENNY.back + ANTIC_MS + FLIGHT_MS + 40, 11800, 'happy'],
];
export const pennyFace = (t: number) => faceIn(PENNY_FACES, t);
export const kodaFace = (t: number) => faceIn(KODA_FACES, t);

/** Koda's one body gesture, fired by ref after his landing squash. */
export const KODA_BOUNCE_MS = KODA.out + HOP_END - 30;

/** Reduced motion freezes here: Koda on the deck, Penny on floor 3, the car parked at the top. */
export const REST_MS = 5900;
