/*
 * Inbox Delivery: world layout, camera and the one timeline. Pure numbers, no React.
 *
 * Camera az 135: +x runs top-right → bottom-left, −y faces the viewer, and
 * paint order is ascending x − y. The desk runs along x with the tray on its
 * far (top-right) half and the file box on its near half; Penny's lane is in
 * front of it. Times are milliseconds into the loop.
 */
import { easeIn, easeInOut } from 'framer-motion';
import type { ExpressionMode } from '@omnitar/react';
import { AVATAR_SIZE, avatarHeight, clamp, corners, lerp, scene, sceneScale, windowAt, type Vec3 } from '../../hairline';

export const LOOP_MS = 11600;
export const S = sceneScale(3.6);
export const PENNY_SIZE = AVATAR_SIZE;

export const DESK = { x0: -38, x1: 30, y0: -4, y1: 20, z0: 4, z1: 6.5, r: 8, inset: 4 };
const TOP = DESK.z1;

export interface ContainerSpec {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  h: number;
  r: number;
  wall: number;
  floor: number;
  /** A scoop in the middle of the −y wall's rim, like a letter tray's. */
  notch?: { cx: number; half: number; depth: number };
}

export const TRAY: ContainerSpec = { x0: -30, x1: -6, y0: 0, y1: 16, z0: TOP, h: 5, r: 5, wall: 2, floor: 1, notch: { cx: -18, half: 4.6, depth: 2.2 } };
export const BOX: ContainerSpec = { x0: 6, x1: 22, y0: 2, y1: 14, z0: TOP, h: 7.5, r: 3.5, wall: 1.4, floor: 1 };
export const TRAY_RIM = TRAY.z0 + TRAY.h;
export const BOX_RIM = BOX.z0 + BOX.h;
export const BOX_FLOOR = BOX.z0 + BOX.floor;
export const BOX_MID_Y = (BOX.y0 + BOX.y1) / 2;
/** The one folder always at the back of the box (x, and where its tab sits along y); only its tab clears the rim. */
export const FOLDERS = [{ x: 9.2, tab: 4.4 }];
/** Where each filed sheet stands, in filing order; their tops clear the rim and fan apart. */
export const SLOT_X = [12.8, 15.4, 18.0];

/** The badge floats over the tray's top corner on screen (−x, +y), clear of the planes' approach. */
export const BADGE_AT: Vec3 = [TRAY.x0 + 3, TRAY.y1 - 1, TRAY_RIM + 3];
const BADGE_R = [0, 1.5, 2.15, 2.8];

export const LANE_Y = -16;
export const REST_X = -4;
export const TRAY_X = -12;
export const BOX_X = 4;

/** Folded dart (length along its heading, span, wing rise, keel drop, tail notch) and the sheet it opens into. */
export const PLANE = { L: 11, W: 8.4, dihedral: 2.6, keel: 2.2, notch: 2 };
export const SHEET = { hl: 4.6, hw: 3.4 };

/** Penny holds a sheet up at her left side to read it: screen px left of and above her feet. */
export const HOLD = { left: 0.42 * PENNY_SIZE, up: 0.58 * PENNY_SIZE };

// ---------------------------------------------------------------------------
// Planes
// ---------------------------------------------------------------------------

export const LAUNCH = [350, 1150, 1950];
export const FLIGHT_MS = 1000;
export const LAND = LAUNCH.map((t) => t + FLIGHT_MS);
/** Launch points, off the desk's top-right end and high. */
export const PLANE_START: Vec3[] = [
  [-54, -5, 24],
  [-58, 7, 28],
  [-52, 1, 22],
];
/** Lateral bow of each arc (world units). */
export const PLANE_SWAY = [5, -6, 3];
/** Each sheet's resting spot in the tray, stacked k = 0 at the bottom: [x, y, extra yaw°]. */
export const TRAY_REST: [number, number, number][] = [
  [-18.6, 8.4, -5],
  [-17.4, 7.6, 6],
  [-18.2, 8.6, -2],
];
export const restZ = (k: number) => TRAY.z0 + TRAY.floor + 0.2 + 0.45 * k;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** 0 → 1 over d from t0, eased in and out. */
export const ramp = (t: number, t0: number, d: number) => easeInOut(clamp((t - t0) / d, 0, 1));
/** Up over `a` from t0, then back down over `b`. */
export const pulse = (t: number, t0: number, a: number, b: number) =>
  t < t0 || t > t0 + a + b ? 0 : t < t0 + a ? easeInOut((t - t0) / a) : 1 - easeInOut((t - t0 - a) / b);
/** 1 between a and b, ramping in over rin and out over rout. */
export const plateau = (t: number, a: number, b: number, rin: number, rout: number) => ramp(t, a, rin) * (1 - ramp(t, b - rout, rout));
/** A tap: 0 at the hit, out and back with a decaying swing. */
const spring = (tau: number, period: number, decay: number) =>
  tau < 0 || tau > decay * 7 ? 0 : Math.exp(-tau / decay) * Math.sin((2 * Math.PI * tau) / period);
/** A spring released from 1: ~20% overshoot, settled by ~0.6s. */
const settle = (tau: number) => (tau < 0 ? 1 : tau > 900 ? 0 : Math.exp(-tau / 120) * Math.cos((2 * Math.PI * tau) / 380));

// ---------------------------------------------------------------------------
// Penny's script: hop-steps along the lane, and the moments the sheets hang on
// ---------------------------------------------------------------------------

interface Hop {
  t0: number;
  t1: number;
  x0: number;
  x1: number;
  h: number;
}
const STEP_H = 2.0;
const HAPPY_H = 3.2;
const REACH_MS = [200, 150, 150];
export const LIFT_MS = [300, 260, 260];
const READ_MS = [840, 600, 600];
const HAPPY_MS = [300, 210, 210];
export const FILE_MS = 400;
/** Share of the file move spent arcing over the box; then the sheet drops in. */
export const FILE_ARC = 0.6;

const hops: Hop[] = [];
export const REACH: number[] = [];
export const LIFT: number[] = [];
export const HELD: number[] = [];
export const HAPPY: number[] = [];
export const FILE: number[] = [];
let clock = LAND[2] + 80;
let at = REST_X;
const hop = (to: number, h: number, d: number) => {
  hops.push({ t0: clock, t1: clock + d, x0: at, x1: to, h });
  clock += d;
  at = to;
};
/** One bound per 16 units: the tray ↔ box leg is a single hop. */
const walk = (to: number) => {
  const dist = Math.abs(to - at), n = Math.max(1, Math.round(dist / 16)), from = at;
  for (let i = 1; i <= n; i++) hop(lerp(from, to, i / n), STEP_H, 220 + 6 * (dist / n));
};

walk(TRAY_X);
for (let j = 0; j < 3; j++) {
  REACH[j] = clock;
  clock += REACH_MS[j];
  LIFT[j] = clock;
  clock += LIFT_MS[j];
  HELD[j] = clock;
  clock += READ_MS[j];
  HAPPY[j] = clock;
  hop(at, HAPPY_H, HAPPY_MS[j]);
  walk(BOX_X);
  FILE[j] = clock;
  clock += FILE_MS;
  walk(j < 2 ? TRAY_X : REST_X);
}
/** Penny is back beside the empty tray. */
export const SETTLED = clock;
/** Once she has settled, the filed sheets slide down out of sight, back to front, while the tray is bright. */
export const SINK = [0, 1, 2].map((j) => SETTLED + 120 + 80 * j);
export const SINK_MS = 520;

export interface PennyPose {
  x: number;
  /** Feet above the ground (world z). */
  lift: number;
  /** scaleY about the feet; scaleX keeps the area. */
  sy: number;
  /** Degrees, clockwise on screen, about the feet. */
  lean: number;
  /** Her own ground shadow, faded while her feet are off the ground. */
  shadow: number;
}

export function pennyPose(t: number): PennyPose {
  let x = REST_X, lift = 0, squash = 0;
  hops.forEach((h, i) => {
    if (t >= h.t0 && t <= h.t1) {
      const u = (t - h.t0) / (h.t1 - h.t0);
      x = lerp(h.x0, h.x1, u);
      lift = h.h * 4 * u * (1 - u);
    } else if (t > h.t1) x = h.x1;
    const k = h.h > STEP_H ? 1.6 : 1;
    // A hop straight out of a landing gathers in the landing itself.
    if (i === 0 || h.t0 - hops[i - 1].t1 > 120) squash += 0.06 * k * pulse(t, h.t0 - 100 * k, 80 * k, 30);
    squash -= 0.04 * k * pulse(t, h.t0, 40, (h.t1 - h.t0) * 0.45);
    squash += 0.06 * k * pulse(t, h.t1 - 10, 50, 150);
  });
  let lean = 0;
  for (let j = 0; j < 3; j++) {
    // Anticipation: crouch and lean toward the tray, then rise with the sheet.
    squash += 0.1 * pulse(t, REACH[j], REACH_MS[j], LIFT_MS[j] * 0.5);
    squash -= 0.05 * pulse(t, LIFT[j] + LIFT_MS[j] * 0.3, 80, LIFT_MS[j]);
    lean -= 8 * pulse(t, REACH[j], REACH_MS[j], LIFT_MS[j] + 150);
    // Reading: a lean toward the sheet at her side.
    lean -= 3 * plateau(t, HELD[j], HAPPY[j], 200, 150);
    // Filing: a reach up toward the box.
    lean -= 6 * pulse(t, FILE[j], 160, 320);
    squash -= 0.04 * pulse(t, FILE[j], 160, 300);
  }
  return {
    x,
    lift,
    sy: 1 - clamp(squash, -0.1, 0.15),
    lean,
    shadow: 0.25 * (1 - easeInOut(clamp(lift / 1.2, 0, 1))),
  };
}

export function pennyFace(t: number): ExpressionMode {
  for (let j = 2; j >= 0; j--) {
    if (t >= HAPPY[j]) return t < (j < 2 ? REACH[j + 1] : SETTLED + 300) ? 'happy' : 'auto';
    if (t >= REACH[j]) return 'focused';
  }
  return t >= LAND[0] + 120 ? 'curious' : 'auto';
}

// ---------------------------------------------------------------------------
// Tray and badge
// ---------------------------------------------------------------------------

/** World z offset of the tray: a damped dip as each plane lands, a little deeper as it fills. */
export const trayDipAt = (t: number) => LAND.reduce((z, a, k) => z - (1 + 0.2 * k) * spring(t - (a - 40), 320, 110), 0);

/** Badge radius (world): pops up a size per arrival, steps down per pick, swells and vanishes on the last. */
export function badgeRadiusAt(t: number): number {
  let r = 0;
  LAND.forEach((a, k) => {
    if (t >= a + 60) r += (BADGE_R[k + 1] - BADGE_R[k]) * (1 - settle(t - a - 60));
  });
  for (let j = 0; j < 2; j++) if (t >= LIFT[j] + 60) r -= (BADGE_R[3 - j] - BADGE_R[2 - j]) * (1 - settle(t - LIFT[j] - 60));
  const last = LIFT[2] + 60;
  if (t >= last) r = (r + 0.3 * pulse(t, last, 90, 90)) * (1 - easeIn(clamp((t - last - 90) / 240, 0, 1)));
  return Math.max(0, r);
}

// ---------------------------------------------------------------------------
// The one bright stroke: plane in flight → tray on landing → sheet being read → box when filed
// ---------------------------------------------------------------------------

type Win = [number, number];
const TRAY_HI_MS = 300;
const IN_BOX = FILE_MS * FILE_ARC;
export const PLANE_HI: Win[] = LAUNCH.map((l, k) => [k === 0 ? l : LAND[k - 1] + TRAY_HI_MS, LAND[k]]);
/** Each landing, then the empty tray from the last filing round the seam to the first launch. */
export const TRAY_HI: Win[] = [
  ...LAND.map((a): Win => [a, Math.min(a + TRAY_HI_MS, a === LAND[2] ? REACH[0] : Infinity)]),
  [FILE[2] + IN_BOX + 400, LAUNCH[0]],
];
export const SHEET_HI: Win[] = [0, 1, 2].map((j) => [REACH[j], FILE[j] + IN_BOX]);
export const BOX_HI: Win[] = FILE.map((f) => [f + IN_BOX, f + IN_BOX + 400]);
export const HI_FADE_MS = 120;

/** The brightest of a set of ms windows at loop time t (start > end wraps the seam). */
export const windowsAt = (t: number, wins: Win[]) =>
  wins.reduce((v, [a, b]) => Math.max(v, windowAt(t / LOOP_MS, a / LOOP_MS, b / LOOP_MS, HI_FADE_MS / LOOP_MS)), 0);

/** Reduced motion: the third plane gliding in, bright, over a tray that holds two sheets and a badge. */
export const REDUCED_FRAME = (LAUNCH[2] + 700) / LOOP_MS;

// ---------------------------------------------------------------------------
// Camera: the desk, the box with its folders, Penny's head at each station
// (with the happy hop), the badge, the filing arc and the planes' launch points.
// ---------------------------------------------------------------------------

const head = avatarHeight(PENNY_SIZE, S);
const fitPoints: Vec3[] = [
  ...corners({ x0: DESK.x0, y0: DESK.y0, x1: DESK.x1, y1: DESK.y1, z0: 0, z1: DESK.z1 }),
  ...corners({ x0: BOX.x0, y0: BOX.y0, x1: BOX.x1, y1: BOX.y1, z0: BOX.z0, z1: BOX_RIM + 3 }),
  [BADGE_AT[0], BADGE_AT[1], BADGE_AT[2] + 3],
  ...[REST_X, TRAY_X, BOX_X].flatMap((x): Vec3[] => [
    [x, LANE_Y, HAPPY_H + head],
    [x, LANE_Y - 3, 0],
  ]),
  [SLOT_X[1], BOX_MID_Y, BOX_RIM + 1.5 + 2 * SHEET.hl + 2],
  ...PLANE_START.flatMap(([x, y, z]): Vec3[] => [
    [x - 5, y - 5, z + 3],
    [x + 5, y + 5, z - 3],
  ]),
];
/** Centred a little right of and above the tile's centre, so the resting desk sits nearer the middle. */
export const SC = scene(135, S, fitPoints, 222, 140);
