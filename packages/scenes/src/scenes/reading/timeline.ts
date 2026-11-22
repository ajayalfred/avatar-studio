/*
 * Reading Nook: the beat sheet. Every pose is a pure function of loop time in
 * seconds, so one progress value drives the scene and any frame can be drawn alone.
 */
import { cubicBezier } from 'framer-motion';
import type { Vec3 } from '../../hairline/geometry';
import { CARRIED, CART, CART_BOOKS, CART_STATION, DEWEY_TIP, LANE_Y, SPINE_Y, UPPER, layoutUpper, shelvedTransform } from './model';

const LIFT = cubicBezier(0.32, 0.72, 0, 1);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const inOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
/** Gentler in-out for turns, so a flip never whips. */
const sine = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
const span = (t: number, t0: number, d: number) => clamp01((t - t0) / d);
/** A rise to 1 over `a` seconds from t0, then a fall back to 0 over `b`. */
const pulse = (t: number, t0: number, a: number, b: number) =>
  t < t0 || t > t0 + a + b ? 0 : t < t0 + a ? inOut((t - t0) / a) : 1 - inOut((t - t0 - a) / b);
/** A spring released from 1 with no velocity: 25% overshoot, settled by ~0.5s. */
const settle = (tau: number) => (tau < 0 ? 1 : tau > 0.7 ? 0 : Math.exp(-tau / 0.13) * Math.cos((2 * Math.PI * tau) / 0.36));
/** A tap: 0 at the hit, out and back with a decaying swing. */
const ring = (tau: number, period: number, decay: number) =>
  tau < 0 || tau > decay * 6 ? 0 : Math.exp(-tau / decay) * Math.sin((2 * Math.PI * tau) / period);

export const ROW = layoutUpper();
const SLOT_X = ROW.slots.map((s, k) => s.x0 + CARRIED[k].t / 2);

// ---------------------------------------------------------------------------
// The script: Dewey's hops, and the moments the books hang on
// ---------------------------------------------------------------------------

interface Hop { t0: number; t1: number; x0: number; x1: number; h: number; jump: boolean }
const hops: Hop[] = [];
const knock: number[] = [], pop: number[] = [], caught: number[] = [], launch: number[] = [], landed: number[] = [], arrive: number[] = [];
let clock = 0, at = CART_STATION;
const wait = (d: number) => void (clock += d);
const hop = (to: number, h: number, d: number, jump = false) => {
  hops.push({ t0: clock, t1: clock + d, x0: at, x1: to, h, jump });
  clock += d;
  at = to;
};
const travel = (to: number) => {
  const n = Math.max(1, Math.round(Math.abs(to - at) / 22)), from = at;
  for (let i = 1; i <= n; i++) hop(lerp(from, to, i / n), 5.5, 0.3 + 0.0045 * (Math.abs(to - from) / n));
};

const POP_S = 0.46;
const INSERT_S = 0.64;
const JUMP_H = 8;

wait(0.16);
hop(CART_STATION, 4.5, 0.32, true); // a knock beside the cart that pops the first book
for (let k = 0; k < 3; k++) {
  // Each landing beside the cart jolts it; the book leaves at the top of the jolt.
  knock[k] = clock;
  pop[k] = knock[k] + 0.07;
  caught[k] = pop[k] + POP_S;
  wait(caught[k] - clock + 0.2);
  travel(SLOT_X[k] + 3);
  arrive[k] = clock;
  wait(0.34); // look, then gather for the jump
  hop(at, JUMP_H, 0.5, true);
  launch[k] = clock - 0.25;
  landed[k] = launch[k] + INSERT_S;
  wait(0.12);
  travel(CART_STATION);
}
/** The return chute: while Dewey rests at the cart, the shelved books sink through the board and rise back into the tray. */
export const RESET = clock + 0.4;
wait(1.52);
export const LOOP_S = clock;
/** Chute order, nearest the cart first: the near gap (trip 2), then the middle (0), then the far (1). */
const CHUTE = [1, 2, 0];
const sinkStart = (k: number) => RESET + 0.06 * CHUTE[k];
/** A frame that tells the story alone: Dewey at the first gap, book on his head. */
export const REST_T = arrive[0] + 0.14;

// ---------------------------------------------------------------------------
// Dewey
// ---------------------------------------------------------------------------

export interface DeweyPose { x: number; z: number; sx: number; sy: number }

/** Squash (+) and stretch (−) at time t: hops, the reach up for a falling book, and taking its weight. */
function squashAt(t: number): number {
  let squash = 0;
  hops.forEach((h, i) => {
    const k = h.jump ? 1.4 : 1;
    // A hop straight out of a landing gathers in the landing itself.
    if (i === 0 || h.t0 - hops[i - 1].t1 > 0.15) squash += 0.1 * k * pulse(t, h.t0 - 0.15 * k, 0.11 * k, 0.07); // gather
    squash -= 0.07 * k * pulse(t, h.t0 - 0.01, 0.07, (h.t1 - h.t0) * 0.45); // stretch on take-off
    squash += 0.09 * k * pulse(t, h.t1 - 0.01, 0.05, 0.16); // land
  });
  caught.forEach((c) => {
    squash -= 0.04 * pulse(t, c - 0.16, 0.12, 0.04); // reach
    squash += 0.08 * pulse(t, c - 0.01, 0.05, 0.22); // catch
  });
  return squash;
}

export function dewey(t: number): DeweyPose {
  let x = CART_STATION, z = 0;
  for (const h of hops) {
    if (t >= h.t0 && t <= h.t1) {
      const u = (t - h.t0) / (h.t1 - h.t0);
      x = lerp(h.x0, h.x1, u);
      z = h.h * 4 * u * (1 - u);
    } else if (t > h.t1) x = h.x1;
  }
  // The first knock gathers across the seam, so the previous loop's tail carries it.
  const squash = Math.max(-0.1, Math.min(0.15, squashAt(t) + squashAt(t - LOOP_S)));
  return { x, z, sy: 1 - squash, sx: 1 + squash * 0.6 };
}

const tipZ = (p: DeweyPose) => p.z + DEWEY_TIP * p.sy;

// ---------------------------------------------------------------------------
// The book in flight
// ---------------------------------------------------------------------------

export type Layer = 'cart' | 'carried' | 'entering';
export interface Flight { k: number; centre: Vec3; flip: number; layer: Layer }

const FLAT = -90;
const restCentre = (k: number): Vec3 => {
  const b = CART_BOOKS[k];
  return shelvedTransform(b).point([b.t / 2, b.d / 2, b.h / 2]);
};
const bez = (a: Vec3, c: Vec3, b: Vec3, u: number): Vec3 =>
  [0, 1, 2].map((i) => (1 - u) * (1 - u) * a[i] + 2 * u * (1 - u) * c[i] + u * u * b[i]) as Vec3;
/** Vertical extent of a book rotated `flip` about y. */
const zExtent = (k: number, flip: number) => {
  const b = CARRIED[k], a = (flip * Math.PI) / 180;
  return b.h * Math.abs(Math.cos(a)) + b.t * Math.abs(Math.sin(a));
};

/** On Dewey's head: trails him by a beat, lifts a hair and pitches on each landing. */
function carried(k: number, t: number): { centre: Vec3; flip: number } {
  const b = CARRIED[k], lag = dewey(t - 0.035), p = dewey(t);
  let bounce = 0, wob = 0;
  for (const h of hops) {
    const tau = t - h.t1;
    if (tau < 0 || tau > 0.6 || h.t1 < caught[k]) continue;
    const dir = Math.sign(h.x1 - h.x0);
    bounce += 0.9 * Math.max(0, ring(tau, 0.3, 0.09));
    wob += 7 * dir * ring(tau, 0.26, 0.11);
  }
  if (t >= caught[k]) {
    const tau = t - caught[k];
    bounce += 1.1 * Math.max(0, ring(tau, 0.3, 0.1));
    wob += 6 * ring(tau, 0.28, 0.12);
  }
  return { centre: [lag.x, LANE_Y, tipZ(p) + b.t / 2 + 0.25 + bounce], flip: FLAT + wob };
}

export function flight(t: number): Flight | null {
  for (let k = 0; k < 3; k++) {
    if (t < pop[k] || t >= landed[k]) continue;
    const b = CARRIED[k];
    if (t < caught[k]) {
      const u = (t - pop[k]) / POP_S;
      const rest = restCentre(k), a: Vec3 = [rest[0], rest[1], rest[2] + cartLift(pop[k])];
      const end: Vec3 = [CART_STATION, LANE_Y, tipZ(dewey(caught[k])) + b.t / 2 + 0.25];
      const centre = bez(a, [a[0], a[1], a[2] + 18], end, u);
      const flip = lerp(CART_BOOKS[k].lean, FLAT, sine((u - 0.06) / 0.88));
      const inside = centre[2] - zExtent(k, flip) / 2 < CART.zr + cartLift(t) + 0.4;
      return { k, centre, flip, layer: inside ? 'cart' : 'carried' };
    }
    if (t < launch[k]) return { k, ...carried(k, t), layer: 'carried' };
    // Off the head at the top of Dewey's jump, up and over the shelf lip, then pushed home.
    const tau = (t - launch[k]) / INSERT_S, off = carried(k, launch[k]), from = off.centre;
    const zHome = UPPER.z0 + b.h / 2, yHome = SPINE_Y + b.d / 2;
    const zKeys: [number, number][] = [[0, from[2]], [0.38, zHome + 3.2], [0.74, zHome], [1, zHome]];
    let z = zHome;
    for (let i = 1; i < zKeys.length; i++)
      if (tau <= zKeys[i][0]) {
        const [u0, z0] = zKeys[i - 1], [u1, z1] = zKeys[i];
        z = lerp(z0, z1, inOut((tau - u0) / (u1 - u0)));
        break;
      }
    const centre: Vec3 = [lerp(from[0], SLOT_X[k], inOut(clamp01(tau / 0.6))), lerp(from[1], yHome, inOut(tau)), z];
    const flip = lerp(off.flip, 0, sine((tau - 0.02) / 0.6));
    const clear = centre[2] - zExtent(k, flip) / 2 > tipZ(dewey(t)) + 1.2;
    return { k, centre, flip, layer: clear || tau > 0.5 ? 'entering' : 'carried' };
  }
  return null;
}

// ---------------------------------------------------------------------------
// The shelf row, the cart, and the reset
// ---------------------------------------------------------------------------

const PART = [0, 5.5, 3, 1.4];
const STEP = 0.045;

/** Lean of upper-row book i: gap neighbours part as a book comes, then settle back in a wave once it lands. */
export function lean(i: number, t: number): number {
  let a = ROW.books[i].lean;
  ROW.slots.forEach((s, k) => {
    const d = i - s.book, n = Math.abs(d);
    if (n === 0) {
      if (t >= landed[k]) a += 4.5 * ring(t - landed[k], 0.34, 0.13);
      return;
    }
    if (n > 3) return;
    // The gap's +x neighbour starts leaning into it; it stands up first, then everyone settles to upright.
    const leaner = i === s.leaner, from = leaner ? ROW.books[i].lean : 0, part = Math.sign(d) * PART[n];
    const p0 = launch[k] - 0.12 + n * STEP, s0 = landed[k] + n * STEP, relax = sinkStart(k) + 0.3;
    let v = from;
    if (t >= p0) v = lerp(from, part, LIFT(span(t, p0, 0.7)));
    if (t >= s0) v = part * settle(t - s0);
    if (leaner && t >= relax) v = lerp(0, from, LIFT(span(t, relax, 0.5)));
    a += v - from;
  });
  return a;
}

/** How far shelved book k has sunk into the board: all the way until it lands, then down the chute at the reset. */
export function shelvedSink(k: number, t: number): number {
  const full = CARRIED[k].h + 0.6;
  return t < landed[k] ? full : full * inOut(span(t, sinkStart(k), 0.5));
}

/** The cart's jolt each time Dewey lands beside it. */
export function cartLift(t: number): number {
  let z = 0;
  for (const tk of knock) z += 1.4 * pulse(t, tk + 0.01, 0.06, 0.16);
  return z;
}

/** Cart book k: in the tray until it pops, below the tray floor until the chute brings it back up. */
export function cartBook(k: number, t: number): { sink: number; lean: number } {
  const full = CART_BOOKS[k].h + 1;
  const sink = t < pop[k] ? 0 : full * (1 - LIFT(span(t, RESET + 0.25 + 0.06 * k, 0.55)));
  // Each knock also rattles the books still in the tray, outward from Dewey.
  let rattle = 0;
  for (let j = 0; j < k; j++) rattle += (1.8 / (k - j)) * ring(t - knock[j] - 0.04 * (k - j), 0.2, 0.07);
  return { sink, lean: CART_BOOKS[k].lean + rattle };
}

/** The one bright book: the next to go, then the one in hand, handed on as each settles. */
export function highlightWindow(k: number): [number, number] {
  const handoff = (j: number) => landed[j] + 0.42;
  return k === 0 ? [RESET + 0.6, handoff(0)] : k === 1 ? [handoff(0), handoff(1)] : [handoff(1), RESET + 0.1];
}

/** Dewey is pleased with the last book, through the payoff and the reset, then his own face returns. */
export const HAPPY_T = landed[2] + 0.1;
const HAPPY_END = (HAPPY_T + 2.0) % LOOP_S;
export const deweyFace = (t: number): 'happy' | 'auto' =>
  (HAPPY_END < HAPPY_T ? t >= HAPPY_T || t < HAPPY_END : t >= HAPPY_T && t < HAPPY_END) ? 'happy' : 'auto';
