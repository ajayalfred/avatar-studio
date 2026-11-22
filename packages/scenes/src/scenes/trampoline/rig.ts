/**
 * The trampoline's geometry: a padded rim on eight splayed legs, a ring of
 * springs, and a mat with two stitched target rings that dips under each load.
 * The rim, legs and highlight arcs are built once; only the mat and springs
 * are rebuilt, and only when a dip changes.
 */
import {
  avatarHeight,
  AVATAR_SIZE,
  circ,
  circleRing,
  cylinder,
  hull,
  open,
  poly,
  ringAt,
  run,
  scene,
  sceneScale,
  seg,
  type Ring,
  type Scene,
  type SolidPaths,
  type Vec2,
  type Vec3,
} from '../../hairline';
import { CAST_AT, HEIGHTS } from './physics';

export const R_OUT = 73;
export const R_LIP = 63;
export const R_MAT = 55;
export const Z_BASE = 14;
export const Z_TOP = 21;
export const Z_MAT = 18;
/** Where the springs hook into the frame, under the pad's inner lip. */
const Z_HOOK = 19.2;
const LEG_TOP = 67;
const LEG_FOOT = 71;
const LEG_R = 2;
const CAP_R = 3.4;
const CAP_H = 1.8;
/** One leg every 45°, none on the screen's left or right extreme, so four show evenly under the front. */
const LEG_ANGLES = [-22.5, -67.5, 22.5, -112.5, 67.5, -157.5, 112.5, 157.5].map((d) => (d * Math.PI) / 180);
const SPRINGS = 32;
/** A target round Puff; Bean and Blob stand outside it, so the rings bend toward them instead of kinking under them. */
const RINGS = [14, 32];
/** Dense enough that the 2:1 ellipse's tips stay round while a dip skews them. */
const RING_STEPS = 96;
const EDGE_STEPS = 72;
/** How far round the pad the bright segment reaches either side of the leader. */
const ARC_HALF = (20 * Math.PI) / 180;

/** Avatar size in viewBox units. */
export const AV = AVATAR_SIZE;
export const SCALE = sceneScale(2);

/** Fitted to the rim, the leg feet, and every head at the top of the big bounce. */
export const SC = scene(135, SCALE, [
  ...circ(R_OUT, 48).flatMap((q): Vec3[] => [[q.u, q.v, Z_TOP], [q.u, q.v, Z_BASE]]),
  ...LEG_ANGLES.map((a): Vec3 => [(LEG_FOOT + CAP_R) * Math.cos(a), (LEG_FOOT + CAP_R) * Math.sin(a), 0]),
  ...CAST_AT.map(([x, y]): Vec3 => [x, y, Z_MAT + HEIGHTS[2] + avatarHeight(AV, SCALE)]),
]);

/** A run of screen points ordered left to right. */
const LR = (pts: Vec2[]) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

export interface RimPaths {
  legs: SolidPaths[];
  body: string;
  lip: string;
  seam: string;
  nearFill: string;
  nearCrease: string;
  nearLip: string;
  nearSil: string;
  /** The bright pad segment in front of each cast member: its lip and its crease, as one path. */
  arcs: string[];
}

/** Everything that never moves. `far` parts are painted before the avatars, `near` parts after. */
export function buildRim(sc: Scene): RimPaths {
  const { P, front, depth } = sc;
  const outer = circ(R_OUT, 96), lipRing = circ(R_LIP, 96);

  const legs = LEG_ANGLES.slice()
    .sort((a, b) => depth(Math.cos(a), Math.sin(a)) - depth(Math.cos(b), Math.sin(b)))
    .flatMap((a) => {
      const c = Math.cos(a), s = Math.sin(a);
      const top = ringAt(P, circleRing(LEG_TOP * c, LEG_TOP * s, LEG_R, 20), Z_BASE);
      const foot = ringAt(P, circleRing(LEG_FOOT * c, LEG_FOOT * s, LEG_R, 20), CAP_H);
      return [
        { sil: poly(hull(top.concat(foot))), crease: '' },
        cylinder(sc, { cx: LEG_FOOT * c, cy: LEG_FOOT * s, R: CAP_R, z0: 0, z1: CAP_H }, { b: 0.9, steps: 24 }),
      ];
    });

  const iF = LR(ringAt(P, run(lipRing, front), Z_TOP));
  const oT = LR(ringAt(P, run(outer, front), Z_TOP));
  const oB = LR(ringAt(P, run(outer, front), Z_BASE));

  const arcs = CAST_AT.map(([x, y]) => {
    const target = P(x, y, Z_MAT)[0];
    let best = 0, gap = Infinity;
    for (let k = 0; k < 720; k++) {
      const a = (k / 720) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      if (!front({ u: 0, v: 0, nu: c, nv: s })) continue;
      const d = Math.abs(P(R_LIP * c, R_LIP * s, Z_TOP)[0] - target);
      if (d < gap) { gap = d; best = a; }
    }
    const along = (R: number) => {
      const pts: Vec2[] = [];
      for (let k = 0; k <= 20; k++) {
        const a = best - ARC_HALF + (2 * ARC_HALF * k) / 20;
        pts.push(P(R * Math.cos(a), R * Math.sin(a), Z_TOP));
      }
      return open(pts);
    };
    return along(R_LIP) + along(R_OUT);
  });

  return {
    legs,
    body: poly(hull(ringAt(P, outer, Z_TOP).concat(ringAt(P, outer, Z_BASE)))),
    lip: poly(ringAt(P, lipRing, Z_TOP)),
    seam: open(ringAt(P, run(lipRing, (q) => !front(q)), Z_HOOK)),
    nearFill: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]),
    nearCrease: open(oT),
    nearLip: open(iF),
    nearSil: open([oT[0], ...oB, oT[oT.length - 1]]),
    arcs,
  };
}

// The mat: each load pulls a tent from its own spot out to the rim, plus a
// little of the edge near it, so the springs beside a landing stretch.
const LOADS = CAST_AT.map(([x, y]) => {
  const r = Math.hypot(x, y) / R_MAT;
  return { x, y, a: Math.atan2(y, x), near: 0.22 * r, all: 0.1 * (1 - r) };
});

/** The share of load j's dip at the edge, at angle a. */
function edgeShare(j: number, a: number): number {
  const L = LOADS[j];
  let d = Math.abs(a - L.a) % (2 * Math.PI);
  if (d > Math.PI) d = 2 * Math.PI - d;
  return L.all + L.near * Math.exp(-(d * d) / 0.72);
}

/** Rounds the bottom of each dent, about the width of a foot. */
const FOOT = 6;

/** 1 under load j, 0 at the edge, falling off along the ray from the load. */
function tent(j: number, px: number, py: number): number {
  const L = LOADS[j], dx = px - L.x, dy = py - L.y, len = Math.hypot(dx, dy);
  if (len < 1e-6) return 1;
  const ux = dx / len, uy = dy / len, cu = L.x * ux + L.y * uy;
  const reach = -cu + Math.sqrt(Math.max(0, cu * cu - (L.x * L.x + L.y * L.y) + R_MAT * R_MAT));
  const t = Math.min(1, (Math.hypot(len, FOOT) - FOOT) / (Math.hypot(reach, FOOT) - FOOT));
  return (1 - t) ** 2;
}

/**
 * How much of each load's tent the target rings take. Bean and Blob stand
 * close to the outer ring, so at full share it pinches under them; it bows at 0.7.
 * The mat edge, springs and feet always take the full dip.
 */
const RING_SHARE = [0.7, 1, 0.7];

/** The dip the target rings follow at a point on the mat. */
function surfaceDip(dips: number[], px: number, py: number): number {
  const a = Math.atan2(py, px);
  let d = 0;
  for (let j = 0; j < dips.length; j++) {
    if (dips[j] === 0) continue;
    const e = edgeShare(j, a);
    d += dips[j] * (e + (1 - e) * RING_SHARE[j] * tent(j, px, py));
  }
  return d;
}

const edgeDip = (dips: number[], a: number) => dips.reduce((d, D, j) => d + D * edgeShare(j, a), 0);

export interface MatPaths {
  edge: string;
  rings: string;
  farSprings: string;
  nearSprings: string;
}

/** The mat and springs for the current dips, one per cast member. Repeated dips return the same paths. */
export function matBuilder(sc: Scene): (dips: number[]) => MatPaths {
  const { P, front } = sc;
  const rings: Ring[] = RINGS.map((r) => circ(r, RING_STEPS));
  let key = '';
  let last: MatPaths | null = null;
  return (dips) => {
    const k = dips.map((d) => d.toFixed(2)).join(',');
    if (last && k === key) return last;
    key = k;
    const edge: Vec2[] = [];
    for (let n = 0; n < EDGE_STEPS; n++) {
      const a = (n / EDGE_STEPS) * Math.PI * 2;
      edge.push(P(R_MAT * Math.cos(a), R_MAT * Math.sin(a), Z_MAT - edgeDip(dips, a)));
    }
    const ringD = rings.map((ring) => poly(ring.map((q) => P(q.u, q.v, Z_MAT - surfaceDip(dips, q.u, q.v))))).join('');
    let far = '', near = '';
    for (let n = 0; n < SPRINGS; n++) {
      const a = ((n + 0.5) / SPRINGS) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const d = seg(P(R_MAT * c, R_MAT * s, Z_MAT - edgeDip(dips, a)), P(R_LIP * c, R_LIP * s, Z_HOOK));
      if (front({ u: 0, v: 0, nu: c, nv: s })) near += d;
      else far += d;
    }
    last = { edge: poly(edge), rings: ringD, farSprings: far, nearSprings: near };
    return last;
  };
}
