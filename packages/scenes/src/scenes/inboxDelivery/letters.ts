/*
 * Inbox Delivery: the three letters. Each is one shape for its whole life: a
 * folded paper dart gliding in on a soft arc, unfolding into a sheet in the
 * tray, lifted to Penny's side, read, and dropped standing into the file box.
 * A pure function of loop time, so any frame can be drawn alone.
 *
 * Letter k lands k-th and lies k-th in the stack; Penny takes the top sheet
 * first, so letter k is picked and filed j = 2 − k th.
 */
import { easeIn, easeInOut, easeOut } from 'framer-motion';
import { EASE_LIFT, clamp, fillet, hull, lerp, poly, rad, seg, type Vec3 } from '../../hairline';
import {
  BOX_FLOOR,
  BOX_MID_Y,
  BOX_RIM,
  FILE,
  FILE_ARC,
  FILE_MS,
  FLIGHT_MS,
  HELD,
  HOLD,
  LANE_Y,
  LAUNCH,
  LIFT,
  LIFT_MS,
  PLANE,
  PLANE_START,
  PLANE_SWAY,
  S,
  SC,
  SHEET,
  SINK,
  SINK_MS,
  SLOT_X,
  TRAY_REST,
  TRAY_RIM,
  pennyPose,
  restZ,
  trayDipAt,
} from './layout';

export type Layer = 'tray' | 'held' | 'box';
export interface LetterShape {
  sil: string;
  crease: string;
  layer: Layer | null;
  opacity: number;
}
const HIDDEN: LetterShape = { sil: '', crease: '', layer: null, opacity: 0 };

const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** ka·a + kb·b. */
const comb = (a: Vec3, ka: number, b: Vec3, kb: number): Vec3 => [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
const bez2 = (a: Vec3, c: Vec3, b: Vec3, u: number): Vec3 => mix(mix(a, c, u), mix(c, b, u), u);
const bez3 = (p: Vec3[], u: number): Vec3 => {
  const a = mix(p[0], p[1], u), b = mix(p[1], p[2], u), c = mix(p[2], p[3], u);
  return mix(mix(a, b, u), mix(b, c, u), u);
};
const dbez3 = (p: Vec3[], u: number): Vec3 => {
  const a = mix(add(p[1], p[0], -1), add(p[2], p[1], -1), u), b = mix(add(p[2], p[1], -1), add(p[3], p[2], -1), u);
  return mix(a, b, u);
};

const Z: Vec3 = [0, 0, 1];
/** World unit vector that projects to pure screen-horizontal at az 135 (+ is screen-left). */
const UH: Vec3 = [Math.SQRT1_2, Math.SQRT1_2, 0];

/** A letter's own frame: origin, heading f, side s (up is f × s). */
interface Frame {
  o: Vec3;
  f: Vec3;
  s: Vec3;
}
const frame = (o: Vec3, f: Vec3, s: Vec3): Frame => {
  const F = norm(f);
  return { o, f: F, s: norm(add(s, F, -dot(s, F))) };
};
const blend = (a: Frame, b: Frame, t: number, o: Vec3 = mix(a.o, b.o, t)): Frame => frame(o, mix(a.f, b.f, t), mix(a.s, b.s, t));

// The outline in the letter's frame, as five points that a fold of 1 puts on
// the dart (nose, right tip, tail notch, left tip, nose) and 0 on the open
// sheet (front-right, back-right, back-centre, back-left, front-left).
const { L, W, dihedral, keel, notch } = PLANE;
const { hl, hw } = SHEET;
const DART: Vec3[] = [[L / 2, 0, 0], [-L / 2, -W / 2, dihedral], [-L / 2 + notch, 0, 0], [-L / 2, W / 2, dihedral], [L / 2, 0, 0]];
const OPEN: Vec3[] = [[hl, -hw, 0], [-hl, -hw, 0], [-hl, 0, 0], [-hl, hw, 0], [hl, hw, 0]];
const KEEL: [Vec3, Vec3] = [[0, 0, 0], [-L * 0.12, 0, -keel]];
/** The centre fold: the dart's spine, still a crease line down the opened sheet. */
const SPINE: [Vec3, Vec3][] = [
  [[hl, 0, 0], [L / 2, 0, 0]],
  [[-hl, 0, 0], [-L / 2 + notch, 0, 0]],
];

/** Once it is out of the tray, a read sheet's marks are lines of writing: three bars at 30/50/70% down, the last one short. */
const BARS: [Vec3, Vec3][] = [
  [0.3, 0.6],
  [0.5, 0.6],
  [0.7, 0.4],
].map(([down, len]): [Vec3, Vec3] => {
  const f = hl * (1 - 2 * down), s0 = 0.6 * hw;
  return [[f, s0, 0], [f, s0 - len * 2 * hw, 0]];
});

function shapeAt(F: Frame, fold: number, bars = false): { sil: string; crease: string; minZ: number } {
  const up = cross(F.f, F.s);
  const world = (p: Vec3): Vec3 => add(add(add(F.o, F.f, p[0]), F.s, p[1]), up, p[2]);
  const pts = [...DART.map((d, i) => mix(OPEN[i], d, fold)), mix(KEEL[0], KEEL[1], fold)].map(world);
  const h = hull(pts.map((p) => SC.P(p[0], p[1], p[2])));
  const line = ([a, b]: [Vec3, Vec3]) => seg(SC.P(a[0], a[1], a[2]), SC.P(b[0], b[1], b[2]));
  return {
    sil: poly(fillet(h, h.map(() => 1.4), 3)),
    crease: bars
      ? BARS.map(([a, b]) => line([world(a), world(b)])).join('')
      : line(SPINE.map(([o, d]) => world(mix(o, d, fold))) as [Vec3, Vec3]),
    minZ: Math.min(...pts.map((p) => p[2])),
  };
}

// ---------------------------------------------------------------------------
// Frames for each part of a letter's life
// ---------------------------------------------------------------------------

/** Where letter k's sheet lies in the tray, and the way it faces (along its arrival, nudged). */
function restPose(k: number): { at: Vec3; yaw: number } {
  const [x, y, nudge] = TRAY_REST[k], s0 = PLANE_START[k];
  return { at: [x, y, restZ(k)], yaw: Math.atan2(y - s0[1], x - s0[0]) + rad(nudge) };
}
const REST = [0, 1, 2].map(restPose);

const restFrame = (k: number, t: number): Frame => {
  const { at, yaw } = REST[k];
  return frame([at[0], at[1], at[2] + trayDipAt(t)], [Math.cos(yaw), Math.sin(yaw), 0], [-Math.sin(yaw), Math.cos(yaw), 0]);
};

/** A cubic glide: a gentle drop, a lateral bow, and a shallow final approach just above the sheet's spot. */
const ARCS: Vec3[][] = [0, 1, 2].map((k) => {
  const s0 = PLANE_START[k], end = add(REST[k].at, Z, 1.2);
  const d = norm([end[0] - s0[0], end[1] - s0[1], 0]), side: Vec3 = [-d[1], d[0], 0];
  return [s0, add(add(mix(s0, end, 0.35), Z, -1), side, PLANE_SWAY[k]), add(add(end, d, -14), Z, 5), end];
});

function flightFrame(k: number, tau: number): Frame {
  const u = 1.3 * tau - 0.3 * tau * tau;
  const f = norm(dbez3(ARCS[k], u)), s = norm(cross(Z, f)), up = cross(f, s);
  // A soft sway that levels out for the landing.
  const roll = rad(8 * Math.sin(2 * Math.PI * (1.1 * tau + 0.3 * k)) * (1 - tau));
  return frame(bez3(ARCS[k], u), f, comb(s, Math.cos(roll), up, Math.sin(roll)));
}

/** Upright at Penny's left side, facing the viewer, with a slow sway; it trails her hops by a beat. */
const HOLD_LAG = 60;
function heldFrame(t: number): Frame {
  const x = pennyPose(t).x, lift = pennyPose(t - HOLD_LAG).lift;
  const o = add(add([x, LANE_Y, lift], UH, HOLD.left / S), Z, HOLD.up / (S * Math.sqrt(0.75)));
  const a = rad(4 * Math.sin((2 * Math.PI * t) / 1000));
  return frame(o, comb(Z, Math.cos(a), UH, Math.sin(a)), comb(UH, Math.cos(a), Z, -Math.sin(a)));
}

/** Standing in the box across its width, bottom on the floor. */
const slotFrame = (j: number): Frame => frame([SLOT_X[j], BOX_MID_Y, BOX_FLOOR + hl + 0.05], Z, [0, 1, 0]);

// ---------------------------------------------------------------------------
// The whole life
// ---------------------------------------------------------------------------

const FLATTEN_LEAD = 160;
const FLATTEN_MS = 420;

/** Lifted up out of the tray and over its near wall to Penny's side, turning upright on the way. */
function pickFrame(k: number, t: number): Frame {
  const j = 2 - k;
  const u = EASE_LIFT(clamp((t - LIFT[j]) / LIFT_MS[j], 0, 1));
  const a = restFrame(k, t), b = heldFrame(t);
  return blend(a, b, u, bez2(a.o, add(mix(a.o, b.o, 0.5), Z, 12), b.o, u));
}

/** When each picked sheet first clears the tray's rim: from then on it is drawn in Penny's layer. */
const CLEAR_AT = [0, 1, 2].map((k) => {
  const j = 2 - k;
  for (let t = LIFT[j]; t < HELD[j]; t += 5) if (shapeAt(pickFrame(k, t), 0).minZ > TRAY_RIM + trayDipAt(t) + 0.4) return t;
  return LIFT[j] + LIFT_MS[j] / 2;
});

export function letterShape(k: number, t: number): LetterShape {
  const j = 2 - k;
  if (t < LAUNCH[k] || t >= SINK[j] + SINK_MS) return HIDDEN;

  if (t < LIFT[j]) {
    // In flight, then unfolding into the tray as it touches down.
    const land = LAUNCH[k] + FLIGHT_MS;
    const q = easeOut(clamp((t - (land - FLATTEN_LEAD)) / FLATTEN_MS, 0, 1));
    const tau = clamp((t - LAUNCH[k]) / FLIGHT_MS, 0, 1);
    const F = q >= 1 ? restFrame(k, t) : q <= 0 ? flightFrame(k, tau) : blend(flightFrame(k, tau), restFrame(k, t), q);
    const { sil, crease } = shapeAt(F, 1 - q);
    return { sil, crease, layer: 'tray', opacity: easeOut(clamp((t - LAUNCH[k]) / 200, 0, 1)) };
  }

  // The fold gives way to lines of writing as it clears the rim, masked by the lift.
  if (t < HELD[j]) {
    const clear = t >= CLEAR_AT[k];
    return { ...shapeAt(pickFrame(k, t), 0, clear), layer: clear ? 'held' : 'tray', opacity: 1 };
  }

  if (t < FILE[j]) return { ...shapeAt(heldFrame(t), 0, true), layer: 'held', opacity: 1 };

  const slot = slotFrame(j);
  if (t < FILE[j] + FILE_MS) {
    // Up and over the box's near wall, turning to stand across it, then dropped in.
    const w = (t - FILE[j]) / FILE_MS;
    const above = add(slot.o, Z, BOX_RIM - BOX_FLOOR + 1.5);
    let F: Frame;
    if (w < FILE_ARC) {
      const u = easeInOut(w / FILE_ARC), from = heldFrame(FILE[j]);
      F = blend(from, slot, u, bez2(from.o, add(mix(from.o, above, 0.5), Z, 10), above, u));
    } else F = frame(mix(above, slot.o, easeIn((w - FILE_ARC) / (1 - FILE_ARC))), slot.f, slot.s);
    return { ...shapeAt(F, 0, true), layer: w < FILE_ARC ? 'held' : 'box', opacity: 1 };
  }

  // Filed; at the end of the loop it slides down behind the near wall and dissolves on the way.
  const u = clamp((t - SINK[j]) / SINK_MS, 0, 1);
  const sink = easeInOut(u);
  const opacity = 1 - easeInOut(clamp((u - 0.3) / 0.7, 0, 1));
  return { ...shapeAt(frame(add(slot.o, Z, -4.5 * sink), slot.f, slot.s), 0, true), layer: 'box', opacity };
}
