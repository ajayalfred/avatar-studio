/*
 * Flow Relay: the one timeline. Every function takes milliseconds into the
 * loop. The seam is sequential: the finished token lifts and shrinks away at
 * node 3, the board is empty at the wrap, then a new token grows in over node 1.
 *
 * Easing: EASE_LIFT for discrete beats, easeInOut for the two glides and
 * settles, easeOut / easeIn for rises and falls under one gravity.
 */
import { easeIn, easeInOut, easeOut, type Easing } from 'framer-motion';
import type { ExpressionMode } from '@omnitar/react';
import { EASE_LIFT, clamp, lerp } from '../../hairline';
import { FLOURISH_PX, NODE, NODE_X, TOKEN, TOKEN_RISE } from './layout';

export const LOOP_MS = 10800;
/** The composed still: the wrapped token leaving node 2, lit groove ahead, Otto alert. */
export const REDUCED_FRAME = 6200 / LOOP_MS;

type Key = [ms: number, value: number, ease?: Easing];

/** Piecewise keyframes over loop time; each key's ease shapes the segment arriving at it. */
export function track(keys: Key[]): (t: number) => number {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, ease = easeInOut] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1];
        return t1 === t0 ? v1 : lerp(v0, v1, ease((t - t0) / (t1 - t0)));
      }
    }
    return keys[keys.length - 1][1];
  };
}

// ---------------------------------------------------------------------------
// Token: grows in over node 1 and drops, Brio taps it (lid seam), glides rail
// 1, Tilda wraps it (hop + quarter turn, ribbon), glides rail 2, Otto ticks
// it, and it lifts and shrinks away.
// ---------------------------------------------------------------------------

const [X1, X2, X3] = NODE_X;
/** [start, end] of each glide along a rail. */
export const GLIDES: [number, number][] = [
  [2300, 3700],
  [5900, 7300],
];
export const TAP_AT = 1150;
export const WRAP_AT = 4200;
export const TICK_AT = 7800;
/** The finished token has shrunk to nothing; the board stays empty until the wrap. */
export const TOKEN_GONE = 10600;

export const tokenXAt = track([
  [0, X1],
  [2150, X1],
  [GLIDES[0][0], X1 - 1.2, EASE_LIFT],
  [GLIDES[0][1], X2 + 0.8, easeInOut],
  [GLIDES[0][1] + 200, X2, EASE_LIFT],
  [5750, X2],
  [GLIDES[1][0], X2 - 1.2, EASE_LIFT],
  [GLIDES[1][1], X3 + 0.8, easeInOut],
  [GLIDES[1][1] + 200, X3, EASE_LIFT],
]);

/** Height above the deck: drops in with a little bounce, hops while wrapped, lifts when done. */
export const tokenLiftAt = track([
  [0, TOKEN_RISE],
  [300, TOKEN_RISE],
  [700, 0, easeIn],
  [840, 0.7, easeOut],
  [980, 0, easeIn],
  [4100, 0],
  [4465, 4.5, easeOut],
  [4830, 0, easeIn],
  [10000, 0],
  [10500, TOKEN_RISE, EASE_LIFT],
]);

/** Uniform scale about the base centre: grows in with an overshoot, shrinks away at the end. */
export const tokenScaleAt = track([
  [0, 0],
  [220, 1.06, EASE_LIFT],
  [300, 1, EASE_LIFT],
  [10250, 1],
  [TOKEN_GONE, 0, easeIn],
]);

/** Vertical squash about the token's base at each contact. */
export const tokenSquashAt = track([
  [700, 1],
  [750, 0.9, EASE_LIFT],
  [900, 1.03],
  [1040, 1],
  [TAP_AT, 1],
  [TAP_AT + 70, 0.86, EASE_LIFT],
  [TAP_AT + 250, 1.06],
  [TAP_AT + 410, 1],
  [GLIDES[0][1], 1],
  [GLIDES[0][1] + 60, 0.93, EASE_LIFT],
  [GLIDES[0][1] + 250, 1],
  [4830, 1],
  [4880, 0.9, EASE_LIFT],
  [5060, 1.03],
  [5200, 1],
  [GLIDES[1][1], 1],
  [GLIDES[1][1] + 60, 0.93, EASE_LIFT],
  [GLIDES[1][1] + 250, 1],
  [TICK_AT, 1],
  [TICK_AT + 70, 0.88, EASE_LIFT],
  [TICK_AT + 230, 1.05],
  [TICK_AT + 400, 1],
]);

/** Quarter turn about z while Tilda wraps it; ends square so the loop's later frames are unrotated. */
export const tokenSpinAt = track([
  [4150, -90],
  [4800, 0, EASE_LIFT],
]);

/** 0 → 1 draw-on of each step's mark. */
export const seamAt = track([
  [1180, 0],
  [1560, 1, EASE_LIFT],
]);
export const ribbonAt = track([
  [WRAP_AT, 0],
  [4830, 1, EASE_LIFT],
]);
export const tickAt = track([
  [7790, 0],
  [8100, 1, EASE_LIFT],
]);

// ---------------------------------------------------------------------------
// The one highlight, handed down the chain: node 1 → a lit segment running
// ahead of the token on rail 1 → node 2 → rail 2 → node 3 → the tick.
// ---------------------------------------------------------------------------

/** Length of the lit groove segment ahead of the token (world units). */
export const LIT_SEG = 16;
const railStart = (k: number) => NODE_X[k] + NODE.R;
const railEnd = (k: number) => NODE_X[k + 1] - NODE.R;

/** When the token's leading face reaches the end of rail k: the lit segment is used up and the next node lights. */
function handover(k: number): number {
  let [a, b] = GLIDES[k];
  for (let i = 0; i < 32; i++) {
    const m = (a + b) / 2;
    if (tokenXAt(m) + TOKEN.a >= railEnd(k)) b = m;
    else a = m;
  }
  return b;
}
const HANDOVER = [handover(0), handover(1)];

/** Highlight windows in ms. Node 1 lights at the drop's contact; node 3 hands over to the tick as it draws. */
export const NODE_HI: [number, number][] = [
  [700, GLIDES[0][0]],
  [HANDOVER[0], GLIDES[1][0]],
  [HANDOVER[1], TICK_AT + 60],
];
export const RAIL_HI: [number, number][] = [
  [GLIDES[0][0], HANDOVER[0]],
  [GLIDES[1][0], HANDOVER[1]],
];
/** The finished tick is the bright mark until the token is gone. */
export const TICK_HI: [number, number] = [TICK_AT, TOKEN_GONE];

/** [x0, x1] of the lit groove on rail k, running ahead of the token, or null. */
export function litSpanAt(k: number, t: number): [number, number] | null {
  const [t0, t1] = RAIL_HI[k];
  if (t < t0 || t > t1) return null;
  const front = tokenXAt(t) + TOKEN.a;
  const x0 = Math.max(front, railStart(k));
  const x1 = Math.min(front + LIT_SEG, railEnd(k));
  return x1 > x0 + 0.05 ? [x0, x1] : null;
}

// ---------------------------------------------------------------------------
// Cast. lean: degrees about the feet, + leans right (toward the token, which
// sits below-right of each avatar and arrives from the upper right).
// sy: vertical squash about the feet. lift: screen px up. reach: world units
// toward the node (−y), so each step is a touch.
// ---------------------------------------------------------------------------

export interface Pose {
  lean: number;
  sy: number;
  lift: number;
  reach: number;
}

/** Downstream reactions spread by distance from the cause, this far apart. */
export const STAGGER_MS = 50;
const REACH = 2.5;

/** A small attentive bob. */
const perk = (t0: number) => track([[t0, 1], [t0 + 80, 0.95, EASE_LIFT], [t0 + 220, 1.03], [t0 + 360, 1]]);

/** A hand-built hop taking off at t0: crouch, a parabolic arc of `px`, land and settle. Air time follows one gravity. */
function hop(t0: number, px: number) {
  const air = 620 * Math.sqrt(px / FLOURISH_PX);
  const crouch = track([[t0 - 130, 1], [t0, 0.88, EASE_LIFT]]);
  const land = track([[t0 + air, 0.9], [t0 + air + 110, 1.03, EASE_LIFT], [t0 + air + 220, 1]]);
  return (t: number): { lift: number; sy: number } => {
    if (t < t0) return { lift: 0, sy: crouch(t) };
    if (t < t0 + air) {
      const u = (t - t0) / air;
      return { lift: px * 4 * u * (1 - u), sy: lerp(1.08, 1, clamp(u / 0.4, 0, 1)) };
    }
    return { lift: 0, sy: land(t) };
  };
}

/** Reach in over [a0, a1] (holding to h), back over [h, b1]. */
const reachKeys = (a0: number, a1: number, h: number, b1: number): Key[] => [
  [a0, 0],
  [a1, REACH, EASE_LIFT],
  [h, REACH],
  [b1, 0, easeInOut],
];

const product = (fs: ((t: number) => number)[]) => (t: number) => fs.reduce((v, f) => v * f(t), 1);

/** Expression keyed off the clock: [from ms, mode][], the first entry from 0. */
const faces = (keys: [number, ExpressionMode][]) => (t: number): ExpressionMode => {
  let mode = keys[0][1];
  for (const [at, m] of keys) if (t >= at) mode = m;
  return mode;
};

/** Otto's flourish is play('jump-spin'): its flight runs 24–76% of 1200ms; the scene adds a lift arc under it. */
export const OTTO_SPIN_AT = 8150;
const SPIN_FLIGHT: [number, number] = [OTTO_SPIN_AT + 290, OTTO_SPIN_AT + 910];
const ottoFlight = (t: number) => {
  const [a, b] = SPIN_FLIGHT;
  if (t <= a || t >= b) return 0;
  const u = (t - a) / (b - a);
  return FLOURISH_PX * 4 * u * (1 - u);
};

// Brio, node 1: leans in as the token lands, reaches in and taps it, watches it go.
const brioLean = track([[600, 0], [1000, 7, EASE_LIFT], [TAP_AT - 30, 10, EASE_LIFT], [1450, 4, EASE_LIFT], [2250, 4], [3000, -6], [3800, 0]]);
const brioSquash = track([[600, 1], [1000, 0.94, EASE_LIFT], [TAP_AT - 30, 0.88, EASE_LIFT], [1300, 1.05, EASE_LIFT], [1500, 1]]);
const brioReach = track(reachKeys(900, 1120, 1200, 1600));
const brioHop = hop(SPIN_FLIGHT[0] + 2 * STAGGER_MS, 4);
export const brioPose = (t: number): Pose => {
  const h = brioHop(t);
  return { lean: brioLean(t), sy: brioSquash(t) * h.sy, lift: h.lift, reach: brioReach(t) };
};
export const brioFace = faces([[0, 'neutral'], [600, 'focused'], [TAP_AT, 'happy'], [2600, 'neutral'], [8300, 'happy'], [10750, 'neutral']]);

// Tilda, node 2: perks at Brio's tap, leans in, catches, reaches in to wrap (two strokes), nudges it on.
const tildaLean = track([
  [2850, 0], [3500, 10, EASE_LIFT], [3760, 6, EASE_LIFT],
  [4150, 10], [4400, 1], [4650, 10], [4900, 3],
  [5600, 3], [5850, 10, EASE_LIFT], [6200, -5, EASE_LIFT], [7000, 0],
]);
const tildaSquash = product([
  perk(TAP_AT + STAGGER_MS),
  track([
    [2850, 1], [3500, 0.95, EASE_LIFT], [3760, 1.04, EASE_LIFT], [3950, 1],
    [4150, 0.96], [4400, 1.02], [4650, 0.96], [4900, 1.01], [5050, 1],
    [5600, 1], [5850, 0.92, EASE_LIFT], [6050, 1.05], [6250, 1],
  ]),
]);
const tildaReach = track([
  ...reachKeys(3950, 4150, 4850, 5100),
  ...reachKeys(5600, 5800, 5900, 6150),
  // Steps back as the token glides past her.
  [6350, -2.5, EASE_LIFT],
  [6650, -2.5],
  [7000, 0, easeInOut],
]);
const tildaHop = hop(SPIN_FLIGHT[0] + STAGGER_MS, 6);
export const tildaPose = (t: number): Pose => {
  const h = tildaHop(t);
  return { lean: tildaLean(t), sy: tildaSquash(t) * h.sy, lift: h.lift, reach: tildaReach(t) };
};
export const tildaFace = faces([[0, 'neutral'], [TAP_AT + STAGGER_MS, 'curious'], [2850, 'focused'], [4900, 'happy'], [7000, 'neutral'], [8350, 'happy'], [10700, 'neutral']]);

// Otto, node 3: perks at each upstream step, leans in, receives, reaches in to stamp the tick, flourishes.
const ottoLean = track([
  [6300, 0], [7000, 10, EASE_LIFT], [GLIDES[1][1] + 60, 5, EASE_LIFT],
  [7700, 6], [TICK_AT + 20, 10, EASE_LIFT], [8100, 2, EASE_LIFT], [8250, 0],
]);
const ottoSquash = product([
  perk(TAP_AT + 2 * STAGGER_MS),
  perk(WRAP_AT + STAGGER_MS),
  track([
    [6300, 1], [7000, 0.95, EASE_LIFT], [GLIDES[1][1] + 60, 1.04, EASE_LIFT], [7550, 1],
    [7700, 1], [TICK_AT + 20, 0.9, EASE_LIFT], [8000, 1.04], [8150, 1],
  ]),
]);
const ottoReach = track(reachKeys(7550, 7780, 7820, 8120));
export const ottoPose = (t: number): Pose => ({ lean: ottoLean(t), sy: ottoSquash(t), lift: ottoFlight(t), reach: ottoReach(t) });
export const ottoFace = faces([[0, 'neutral'], [TAP_AT + 2 * STAGGER_MS, 'curious'], [6300, 'focused'], [TICK_AT, 'happy'], [10650, 'neutral']]);
