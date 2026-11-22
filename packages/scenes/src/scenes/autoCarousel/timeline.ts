/*
 * Schedule Carousel timeline. Every value is a pure function of loop time t
 * in seconds, so a frozen progress renders the same frame as playback.
 *
 * The platter makes exactly one turn per loop under a fixed hand, easing a
 * little slower each time a rider reaches the stop and a little faster
 * between, so the turn keeps a beat without ever stopping. Riders reach the
 * stop a third of a loop apart: the next one looks up as it slows in, the lamp
 * just outside the stop lights, then the rider crouches, hops, lands, and rides on.
 */
import type { ExpressionMode } from '@omnitar/react';
import type { Vec3 } from '../../hairline';
import { FEET_Z, HOP, RIDE_R, STOP_DIAL, onDial } from './layout';

export const LOOP_S = 10.5;
export const LOOP_MS = LOOP_S * 1000;
export const RIDERS = 3;
/** Each rider's turn at the stop, mid-way through its third, so the seam falls between turns. */
const VISITS = Array.from({ length: RIDERS }, (_, i) => ((i + 0.5) * LOOP_S) / RIDERS);
/** 0 turns at an even rate; toward 1 the platter all but pauses at the stop. */
const DWELL = 0.4;

const G = 372;
const AIR = Math.sqrt((8 * HOP) / G);
/** The lamp is fully lit 180ms before the crouch starts, so it reads as the cause. */
const LAMP_ON = -0.6;
const LAMP_RISE = 0.12;
const LAMP_OFF = AIR + 0.75;
const LAMP_FALL = 0.35;
const SHADOW = 0.25;

/** Reduced motion freezes on Mochi at the top of its hop, lamp lit. */
export const REDUCED_AT = (VISITS[0] + AIR / 2) / LOOP_S;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (s: number) => s * s * (3 - 2 * s);

type Key = readonly [tau: number, v: number];

/** Eases in and out between consecutive keys; holds the ends. Keys ascend. */
function keyed(tau: number, ks: readonly Key[]): number {
  if (tau <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [t1, v1] = ks[i];
    if (tau <= t1) {
      const [t0, v0] = ks[i - 1];
      return v0 + (v1 - v0) * smooth((tau - t0) / (t1 - t0 || 1));
    }
  }
  return ks[ks.length - 1][1];
}

/** Platter rotation in degrees: one full turn per loop, a multiple of 120 at each visit. */
export function spin(t: number): number {
  const u = (t - VISITS[0]) / LOOP_S;
  return 360 * u - ((360 * DWELL) / (2 * Math.PI * RIDERS)) * Math.sin(2 * Math.PI * RIDERS * u);
}

/** Rider i's dial angle; it reaches the stop at its own visit. */
export const riderDial = (i: number, t: number): number => STOP_DIAL + spin(t) - (360 / RIDERS) * i;

/** Seconds since rider i's visit, wrapped to [−LOOP_S/2, LOOP_S/2). */
function since(i: number, t: number): number {
  const d = (((t - VISITS[i]) % LOOP_S) + LOOP_S) % LOOP_S;
  return d >= LOOP_S / 2 ? d - LOOP_S : d;
}

/** scaleY about the feet round a visit (scaleX keeps the area): crouch, stretch off, squash on landing, settle. */
const SQUASH: Key[] = [
  [-0.3, 1], [-0.06, 0.85], [0, 1.08], [AIR / 2, 1], [AIR - 0.04, 1.04], [AIR, 1.04],
  [AIR + 0.06, 0.84], [AIR + 0.2, 1.04], [AIR + 0.34, 0.98], [AIR + 0.48, 1],
];

export interface Pose {
  feet: Vec3;
  /** scaleY about the feet. */
  sy: number;
  /** Degrees, clockwise on screen, about the feet: into the direction of travel. */
  lean: number;
  /** The avatar's own ground shadow, hidden while airborne. */
  shadow: number;
}

export function riderPose(i: number, t: number): Pose {
  const [x, y] = onDial(RIDE_R, riderDial(i, t));
  const tau = since(i, t);
  const s = tau / AIR;
  const flying = s > 0 && s < 1;
  return {
    feet: [x, y, FEET_Z + (flying ? 4 * HOP * s * (1 - s) : 0)],
    sy: keyed(tau, SQUASH),
    lean: flying ? 4 * Math.sin(Math.PI * s) : 0,
    shadow: flying ? SHADOW * (1 - clamp01(Math.min(tau, AIR - tau) / 0.08)) : SHADOW,
  };
}

/** Curious while slowing into the stop, happy through the hop and landing, neutral while riding on. */
export const riderFace = (i: number, t: number): ExpressionMode => {
  const tau = since(i, t);
  if (tau >= -1.1 && tau < -0.05) return 'curious';
  return tau >= -0.05 && tau < 1.6 ? 'happy' : 'neutral';
};

/** The lamp: on as a rider slows into the stop, held through its hop, eased off as it rides on. */
export function lampAt(t: number): number {
  let v = 0;
  for (let i = 0; i < RIDERS; i++) {
    const tau = since(i, t);
    if (tau <= LAMP_ON || tau >= LAMP_OFF) continue;
    v = Math.max(v, smooth(Math.min(1, (tau - LAMP_ON) / LAMP_RISE, (LAMP_OFF - tau) / LAMP_FALL)));
  }
  return v;
}
