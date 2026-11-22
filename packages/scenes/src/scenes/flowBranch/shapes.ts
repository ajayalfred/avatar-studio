/**
 * FlowBranch solids as pure path builders. Everything is a rounded solid:
 * one silhouette and one dim crease. Only the gate is rebuilt per frame.
 */
import {
  circleRing,
  hull,
  open,
  poly,
  ringAt,
  rotation,
  roundedBox,
  run,
  type RigidTransform,
  type SceneLike,
  type SolidPaths,
  type Vec2,
  type Vec3,
} from '../../hairline';
import {
  CUP_H,
  CUP_R0,
  CUP_R1,
  GATE,
  GATE_HALF,
  GATE_T,
  GATE_W,
  GATE_Z,
  HOPPER,
  HOPPER_H,
  HOPPER_R0,
  HOPPER_R1,
  HOPPER_Z0,
  RAIL_R,
  RAIL_T,
  RAIL_W,
  type RailSpec,
} from './layout';

const translate = ([dx, dy, dz]: Vec3): RigidTransform => ({
  point: ([x, y, z]) => [x + dx, y + dy, z + dz],
  normal: (n) => n,
});

/** Applies the transforms left to right. */
const chain = (...ts: RigidTransform[]): RigidTransform => ({
  point: (p) => ts.reduce((q, t) => t.point(q), p),
  normal: (n) => ts.reduce((q, t) => t.normal(q), n),
});

const deg = (r: number) => (r * 180) / Math.PI;

/** A rail: a long rounded bar, its top running from z0 at the head tip to z1 at the tail. */
export function railPaths(sc: SceneLike, r: RailSpec): SolidPaths {
  const drop = r.z0 - r.z1;
  const slant = Math.hypot(r.length, drop);
  return roundedBox(
    sc,
    { x0: 0, y0: -RAIL_W / 2, x1: slant, y1: RAIL_W / 2, z0: -RAIL_T, z1: 0 },
    {
      r: RAIL_R,
      b: 1,
      steps: 6,
      transform: chain(rotation('y', deg(Math.atan2(drop, r.length))), rotation('z', r.heading), translate([r.x, r.y, r.z0])),
    },
  );
}

/**
 * The gate's frame: local x along the teeter (+x is the A end), local z up
 * from its top face, pivoting about local y through its mid-thickness.
 * Positive `tilt` puts the A end down.
 */
export const gateFrame = (tilt: number): RigidTransform =>
  chain(rotation('y', tilt, [0, 0, -GATE_T / 2]), rotation('z', 45), translate([GATE[0], GATE[1], GATE_Z]));

/** The teeter: a flat pill with fully rounded ends. */
export const gatePaths = (sc: SceneLike, tilt: number): SolidPaths =>
  roundedBox(
    sc,
    { x0: -GATE_HALF, y0: -GATE_W / 2, x1: GATE_HALF, y1: GATE_W / 2, z0: -GATE_T, z1: 0 },
    { r: GATE_W / 2 - 0.05, b: 1, steps: 8, transform: gateFrame(tilt) },
  );

/** The pivot pin's end on the gate's near face. It sits on the axis, so it never moves. */
export const GATE_PIN: Vec3[] = Array.from({ length: 20 }, (_, k) => {
  const a = (k / 20) * Math.PI * 2;
  return gateFrame(0).point([1.1 * Math.cos(a), -GATE_W / 2 - 0.05, -GATE_T / 2 + 1.1 * Math.sin(a)]);
});

/** The hopper: a funnel standing on rail 1's head. Its one crease is the open mouth's inner lip. */
export function hopperPaths(sc: SceneLike): SolidPaths {
  const { P } = sc;
  const [cx, cy] = HOPPER;
  const z1 = HOPPER_Z0 + HOPPER_H;
  return {
    sil: poly(hull(ringAt(P, circleRing(cx, cy, HOPPER_R0, 32), HOPPER_Z0).concat(ringAt(P, circleRing(cx, cy, HOPPER_R1, 48), z1)))),
    crease: poly(ringAt(P, circleRing(cx, cy, HOPPER_R1 - 1.2, 48), z1)),
  };
}

/** A run of screen points ordered left to right. */
const LR = (pts: Vec2[]) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

export interface CupPaths {
  /** Painted before the ball: the body and the whole inner lip. */
  far: SolidPaths;
  /** Painted after the ball: the front wall that hides it once it is inside. */
  nearFill: string;
  nearLip: string;
  nearSil: string;
}

/** A cup that tapers to its foot, open at the top, built in two layers so a ball can drop inside. */
export function cupPaths(sc: SceneLike, [cx, cy]: [number, number]): CupPaths {
  const { P, front } = sc;
  const foot = circleRing(cx, cy, CUP_R0, 48);
  const top = circleRing(cx, cy, CUP_R1, 48);
  const lip = circleRing(cx, cy, CUP_R1 - 1.2, 48);
  const iF = LR(ringAt(P, run(lip, front), CUP_H));
  const oT = LR(ringAt(P, run(top, front), CUP_H));
  const oB = LR(ringAt(P, run(foot, front), 0));
  return {
    far: { sil: poly(hull(ringAt(P, foot, 0).concat(ringAt(P, top, CUP_H)))), crease: poly(ringAt(P, lip, CUP_H)) },
    nearFill: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]),
    nearLip: open(iF),
    nearSil: open([oT[0], ...oB, oT[oT.length - 1]]),
  };
}
