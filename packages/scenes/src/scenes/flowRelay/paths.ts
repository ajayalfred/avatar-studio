/*
 * Flow Relay: path builders. Static parts (rails) are built once; the token
 * is drawn in its own frame (origin = centre of its base) and recomputed only
 * while its turn or a mark's draw-on changes.
 */
import {
  open,
  poly,
  r2,
  rotation,
  rrect,
  run,
  transformedPrism,
  viewDir,
  type SceneLike,
  type SolidPaths,
  type Vec2,
  type Vec3,
} from '../../hairline';
import { NODE, NODE_X, RAIL, SC, TOKEN } from './layout';

/** A run of screen points ordered left to right. */
const LR = (pts: Vec2[]) => (pts.length > 1 && pts[0][0] > pts[pts.length - 1][0] ? pts.slice().reverse() : pts);

/** The first fraction f (by length) of a polyline. */
function partial(pts: Vec2[], f: number): Vec2[] {
  if (f <= 0 || pts.length < 2) return [];
  if (f >= 1) return pts;
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = f * lens.reduce((s, l) => s + l, 0);
  const out: Vec2[] = [pts[0]];
  for (let i = 0; i < lens.length; i++) {
    if (left >= lens[i]) {
      out.push(pts[i + 1]);
      left -= lens[i];
      continue;
    }
    const k = left / lens[i];
    out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]);
    break;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Rails: a flat-topped bar between two nodes, its ends cut by the node circles
// so its top meets each node's top flush. Painted after the node behind it
// (its seam with that node shows) and before the node in front (which covers
// its far end). Like a plate, its one dim line is the top's front edge; the
// groove down the middle is the slot the token rides in.
// ---------------------------------------------------------------------------

export interface RailPaths extends SolidPaths {
  /** The whole groove, node rim to node rim. */
  groovePath: string;
  /** Groove from x0 to x1 (world), for the lit segment. */
  groove: (x0: number, x1: number) => string;
}

export function railPaths(k: number): RailPaths {
  const { P } = SC;
  const xa = NODE_X[k], xb = NODE_X[k + 1], w = RAIL.half, H = NODE.h, R = NODE.R;
  const arc = (xc: number, side: 1 | -1, from: number, to: number, z: number, n = 8): Vec3[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const y = from + ((to - from) * i) / n;
      return [xc + side * Math.sqrt(R * R - y * y), y, z];
    });
  const xaN = xa + Math.sqrt(R * R - w * w), xbN = xb - Math.sqrt(R * R - w * w);
  // Outline: the seam with node A across the top, down the junction, along the
  // near foot, up at node B, across node B's arc and back along the far top edge.
  const outline: Vec3[] = [
    ...arc(xa, 1, w, -w, H),
    [xaN, -w, 0],
    [xbN, -w, 0],
    ...arc(xb, -1, -w, w, H),
  ];
  return {
    sil: poly(outline.map((p) => P(p[0], p[1], p[2]))),
    crease: open([P(xaN, -w, H), P(xbN, -w, H)]),
    groovePath: open([P(xa + R, 0, H), P(xb - R, 0, H)]),
    groove: (x0, x1) => open([P(x0, 0, H), P(x1, 0, H)]),
  };
}

// ---------------------------------------------------------------------------
// Token: a rounded cube. Marks, one per step: a lid seam round the walls, a
// ribbon band over the top and down a face, a tick on the other face.
// ---------------------------------------------------------------------------

const LOCAL: SceneLike = { C: SC.C, P: SC.offset, front: SC.front };
const V = viewDir(SC.C);
const facing = (n: Vec3) => n[0] * V[0] + n[1] * V[1] + n[2] * V[2] > 1e-3;

const { a, h, r, b } = TOKEN;
const RING = rrect(-a, -a, a, a, r, 6);
const INNER = rrect(-a + b, -a + b, a - b, a - b, r - b, 6);
const SEAM_Z = h - 2.4;
const BAND = 1.5;

type Seg3 = { from: Vec3; to: Vec3; n: Vec3 };
/** Up the −y face, over the top, down the +y face (hidden unless turned), in the plane x = bx. */
const bandSegs = (bx: number): Seg3[] => [
  { from: [bx, -a, 0], to: [bx, -a, h], n: [0, -1, 0] },
  { from: [bx, -a, h], to: [bx, a, h], n: [0, 0, 1] },
  { from: [bx, a, h], to: [bx, a, 0], n: [0, 1, 0] },
];
const BANDS = [bandSegs(-BAND), bandSegs(BAND)];
/** A tick across ~70% of the +x face (screen lower-left): short stroke down, long stroke up to the right. */
const TICK: Vec3[] = [
  [a, 3.4, 5.4],
  [a, 1.2, 2.2],
  [a, -3.8, 7.4],
];

export interface TokenPaths {
  body: SolidPaths;
  seam: string;
  ribbon: string;
  tick: string;
}

export function tokenPaths(angle: number, seam: number, ribbon: number, tick: number): TokenPaths {
  const T = rotation('z', angle);
  const pr = (p: Vec3): Vec2 => {
    const q = T.point(p);
    return SC.offset(q[0], q[1], q[2]);
  };
  const shows = (n: Vec3) => facing(T.normal(n));

  const seamPts = LR(run(RING, (q) => shows([q.nu, q.nv, 0])).map((q) => pr([q.u, q.v, SEAM_Z])));

  const ribbonPath =
    ribbon <= 0
      ? ''
      : BANDS.map((segs) => {
          const total = segs.reduce((s, g) => s + Math.hypot(g.to[0] - g.from[0], g.to[1] - g.from[1], g.to[2] - g.from[2]), 0);
          let left = ribbon * total;
          let d = '';
          for (const g of segs) {
            if (left <= 0) break;
            const len = Math.hypot(g.to[0] - g.from[0], g.to[1] - g.from[1], g.to[2] - g.from[2]);
            const k = Math.min(1, left / len);
            left -= len;
            if (!shows(g.n)) continue;
            const end: Vec3 = [g.from[0] + (g.to[0] - g.from[0]) * k, g.from[1] + (g.to[1] - g.from[1]) * k, g.from[2] + (g.to[2] - g.from[2]) * k];
            d += open([pr(g.from), pr(end)]);
          }
          return d;
        }).join('');

  return {
    body: transformedPrism(LOCAL, RING, INNER, 0, h, T),
    seam: open(partial(seamPts, seam)),
    ribbon: ribbonPath,
    tick: shows([1, 0, 0]) ? open(partial(TICK.map(pr), tick)) : '',
  };
}

/** Screen position of the token's base centre. */
export const tokenAnchor = (x: number, lift: number): Vec2 => {
  const p = SC.P(x, 0, NODE.h + lift);
  return [r2(p[0]), r2(p[1])];
};
