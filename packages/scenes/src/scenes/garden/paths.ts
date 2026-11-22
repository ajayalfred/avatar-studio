/*
 * Garden Beds: path builders. Pure functions of the layout and a few animated
 * numbers (tilt, growth); the components only feed them MotionValues.
 */
import { easeInOut, easeOut } from 'framer-motion';
import {
  circ,
  clamp,
  hull,
  lerp,
  open,
  poly,
  r2,
  rad,
  ringAt,
  rotation,
  rrect,
  run,
  seg,
  transformedPrism,
  type SceneLike,
  type SolidPaths,
  type Vec2,
  type Vec3,
} from '../../hairline';
import { ARRIVE, BED, BED_XS, CAN, LEAF, PATH_Y, SC, SETTLE_AT, SPOTS, SPROUT_H, STATIONS, track } from './layout';

/** World unit vector that projects to pure screen-horizontal at az 135 (+ is screen-left). */
const U = Math.SQRT1_2;
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** A run of screen points ordered left to right. */
const LR = (pts: Vec2[]) => (pts.length > 1 && pts[0][0] > pts[pts.length - 1][0] ? pts.slice().reverse() : pts);

// ---------------------------------------------------------------------------
// Raised bed: an open box with a thick rounded rim, soil set just below it,
// and a plank seam round the outside. `back` paints before the sprouts, `front` after.
// ---------------------------------------------------------------------------

export interface BedPaths {
  body: string;
  opening: string;
  seam: string;
  front: string;
  crease: string;
  rimNear: string;
  side: string;
}

export function bedPaths(xb: number): BedPaths {
  const { P, front } = SC;
  const x0 = xb - BED.half, x1 = xb + BED.half, w = BED.wall;
  const outer = rrect(x0, BED.y0, x1, BED.y1, BED.r, 6);
  const inner = rrect(x0 + w, BED.y0 + w, x1 - w, BED.y1 - w, BED.r - w, 6);
  const oRun = run(outer, front);
  const iF = LR(ringAt(P, run(inner, front), BED.h));
  const oT = LR(ringAt(P, oRun, BED.h)), oB = LR(ringAt(P, oRun, 0));
  return {
    body: poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, BED.h)))),
    opening: poly(ringAt(P, inner, BED.h)),
    seam: open(ringAt(P, run(inner, (q) => !front(q)), BED.soil)),
    front: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]),
    crease: open(oT),
    rimNear: open(iF),
    side: open([oT[0], ...oB, oT[oT.length - 1]]),
  };
}

// ---------------------------------------------------------------------------
// Watering can: round body, a long spout rising toward the bed with a flared
// rose, and a loop handle on Clover's side. Drawn in the can's own frame and
// tilted about the middle of the body; the group carries it through the world.
// ---------------------------------------------------------------------------

const SPOUT_A: Vec3 = [0, 2.64, 1.92];
const SPOUT_B: Vec3 = [0, 11.04, 9.84];
const AXIS: Vec3 = (() => {
  const d: Vec3 = [SPOUT_B[0] - SPOUT_A[0], SPOUT_B[1] - SPOUT_A[1], SPOUT_B[2] - SPOUT_A[2]];
  const l = Math.hypot(...d);
  return [d[0] / l, d[1] / l, d[2] / l];
})();
const E1: Vec3 = [1, 0, 0];
const E2: Vec3 = [0, AXIS[2], -AXIS[1]];
const ROSE_TIP = add(SPOUT_B, AXIS, 1.32);
const HANDLE_C: Vec3 = [0, -CAN.r, 4.32];
/** Local projector: screen offset from the can's anchor. */
const LOCAL: SceneLike = { C: SC.C, P: SC.offset, front: SC.front };

const canTransform = (tilt: number) => rotation('x', -tilt, [0, 0, CAN.h / 2]);
/** A circle of radius r round the spout axis, centred on c. */
const ring3 = (c: Vec3, r: number, n = 16): Vec3[] =>
  Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    return add(add(c, E1, r * Math.cos(a)), E2, r * Math.sin(a));
  });
/** The handle's arc in the y–z plane, bulging toward −y. */
const arc = (r: number, n = 12): Vec3[] =>
  Array.from({ length: n + 1 }, (_, k) => {
    const a = rad(-75 + (150 * k) / n);
    return [0, HANDLE_C[1] - r * Math.cos(a), HANDLE_C[2] + r * Math.sin(a)];
  });

/** Where water leaves the rose, in the can's frame. */
export const roseOutlet = (tilt: number): Vec3 => canTransform(tilt).point(ROSE_TIP);

export interface CanPaths {
  spout: string;
  rose: string;
  body: SolidPaths;
  handle: string;
}

export function canPaths(tilt: number): CanPaths {
  const T = canTransform(tilt);
  const pr = (p: Vec3) => {
    const q = T.point(p);
    return SC.offset(q[0], q[1], q[2]);
  };
  const hullOf = (pts: Vec3[]) => poly(hull(pts.map(pr)));
  return {
    spout: hullOf([...ring3(SPOUT_A, 1.2), ...ring3(SPOUT_B, 0.72)]),
    rose: hullOf([...ring3(SPOUT_B, 0.84), ...ring3(ROSE_TIP, 1.92)]),
    body: transformedPrism(LOCAL, circ(CAN.r, 32), circ(CAN.r - 0.84, 32), 0, CAN.h, T),
    handle: poly([...arc(3.6), ...arc(2.4).reverse()].map(pr)),
  };
}

/** Three short falls from the rose to the soil, fanned a little; `tail`/`head` slide along each (0 rose → 1 soil). */
export function streamPath(tilt: number, lift: number, tail: number, head: number): string {
  if (head <= tail) return '';
  const o = roseOutlet(tilt);
  return [-2.4, 0, 2.4]
    .map((d) => {
      const from: Vec3 = [o[0] + d * 0.25 * U, o[1] + d * 0.25 * U, o[2]];
      const to: Vec3 = [o[0] + d * U, o[1] + d * U, BED.soil - lift];
      const a = mix(from, to, tail), b = mix(from, to, head);
      return seg(SC.offset(a[0], a[1], a[2]), SC.offset(b[0], b[1], b[2]));
    })
    .join('');
}

// ---------------------------------------------------------------------------
// Sprouts: a stem and two leaves. Heights fall off with distance from where
// the water lands (nearest tallest, with a floor), and they rise staggered by
// that distance, 50ms a step.
// ---------------------------------------------------------------------------

export interface SproutSpec {
  base: Vec3;
  lean: number;
  rest: number;
  hMax: number;
  grow: (t: number) => number;
  leaf: (t: number) => number;
}

const falloff = (d: number) => 0.45 + 0.55 * Math.exp(-((d / 9) ** 2));

/** Where the water lands in bed i, on the ground plane. */
export function pourPoint(i: number): [number, number] {
  const o = roseOutlet(CAN.pourTilt);
  return [STATIONS[i] + CAN.dx + o[0], PATH_Y + CAN.reachPour + o[1]];
}

type Spot = (typeof SPOTS)[number];
/** One planting, varied per bed so the row isn't a repeat: bed 2 mirrored, bed 3 set back with its buds reordered. */
const spotsFor = (i: number): Spot[] =>
  SPOTS.map(([dx, y, lean, rest], k): Spot =>
    i === 1 ? [-dx, y, -lean, rest] : i === 2 ? [dx, y + 2, lean, SPOTS[(k + 2) % SPOTS.length][3]] : [dx, y, lean, rest],
  );

function sproutSpec(i: number, [dx, y, lean, rest]: Spot, rank: number, dNear: number, d: number): SproutSpec {
  const g0 = ARRIVE[i] + 760 + rank * 50, l0 = g0 + 110;
  const s0 = SETTLE_AT + (i * SPOTS.length + rank) * 30;
  return {
    base: [BED_XS[i] + dx, y, BED.soil],
    lean,
    rest,
    hMax: SPROUT_H * falloff(d - dNear),
    // Rise with a little overshoot; the leaves open after the stem and overshoot more.
    grow: track([[g0, 0], [g0 + 455, 1.08, easeOut], [g0 + 700, 1], [s0, 1], [s0 + 520, 0, easeInOut]]),
    leaf: track([[l0, 0], [l0 + 420, 1.14, easeOut], [l0 + 640, 1], [s0 - 40, 1], [s0 + 400, 0, easeInOut]]),
  };
}

/** Per bed, back to front. */
export const SPROUTS: SproutSpec[][] = BED_XS.map((xb, i) => {
  const [px, py] = pourPoint(i);
  const spots = spotsFor(i);
  const dist = spots.map(([dx, y]) => Math.hypot(xb + dx - px, y - py));
  const order = dist.map((_, k) => k).sort((a, b) => dist[a] - dist[b]);
  return spots.map((spot, k) => sproutSpec(i, spot, order.indexOf(k), dist[order[0]], dist[k])).sort(
    (a, b) => SC.depth(a.base[0], a.base[1]) - SC.depth(b.base[0], b.base[1]),
  );
});

/** A leaf as an almond from base B to tip Q, width w × its length. */
function almond(B: Vec2, Q: Vec2, w: number): string {
  const mx = (B[0] + Q[0]) / 2, my = (B[1] + Q[1]) / 2;
  const nx = -(Q[1] - B[1]) * w, ny = (Q[0] - B[0]) * w;
  return `M${r2(B[0])} ${r2(B[1])}Q${r2(mx + nx)} ${r2(my + ny)} ${r2(Q[0])} ${r2(Q[1])}Q${r2(mx - nx)} ${r2(my - ny)} ${r2(B[0])} ${r2(B[1])}Z`;
}

/** grow 0 = the resting bud, 1 = full height; leaf 0 = folded up, 1 = open. Both may overshoot. */
export function sproutPaths(sp: SproutSpec, grow: number, leaf: number): { stem: string; leaves: string } {
  const [bx, by, bz] = sp.base;
  const lean = sp.lean * clamp(grow, 0, 1);
  const top: Vec3 = [bx + lean * U, by + lean * U, bz + lerp(sp.rest, sp.hMax, grow)];
  const T = SC.P(top[0], top[1], top[2]);
  const L = LEAF * lerp(0.6, 1, leaf), th = rad(lerp(78, 30, leaf));
  const leaves = [1, -1]
    .map((side) => {
      const tip = add(top, [side * U * Math.cos(th) * L, side * U * Math.cos(th) * L, Math.sin(th) * L]);
      return almond(T, SC.P(tip[0], tip[1], tip[2]), 0.38);
    })
    .join('');
  return { stem: seg(SC.P(bx, by, bz), T), leaves };
}
