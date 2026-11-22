/*
 * Canvas · Mural Board: which of two flying tiles is in front. Pure geometry.
 *
 * The returns overlap, so up to four tiles share the air at different flip
 * angles. Centre depth gets them wrong (an upright tile just off the board is
 * behind one swinging past in front of it, whatever their ground depths), so
 * test where they actually overlap: take a screen point inside both
 * silhouettes and see which tile's plane the view ray meets nearer the camera.
 */
import { hull, rad, rotation, rrect, unproj, viewDir, type Vec2, type Vec3 } from '../../hairline';
import { SC, TILE } from './layout';

const RING = rrect(-TILE.w / 2, -TILE.h / 2, TILE.w / 2, TILE.h / 2, TILE.r, 4);
const VIEW = viewDir(SC.C);

/** A flying tile: its back-face centre and flip angle. */
export interface TileAt {
  c: Vec3;
  theta: number;
}

/** The tile's screen silhouette (convex). */
function silhouette({ c, theta }: TileAt): Vec2[] {
  const T = rotation('x', theta);
  return hull(
    RING.flatMap((q) =>
      [0, TILE.t].map((h) => {
        const p = T.point([q.u, q.v, h]);
        return SC.P(c[0] + p[0], c[1] + p[1], c[2] + p[2]);
      }),
    ),
  );
}

const signedArea = (q: Vec2[]) => q.reduce((s, a, k) => s + a[0] * q[(k + 1) % q.length][1] - q[(k + 1) % q.length][0] * a[1], 0) / 2;

/** The overlap of two convex polygons (Sutherland–Hodgman). */
function intersect(subject: Vec2[], clipper: Vec2[]): Vec2[] {
  const sgn = Math.sign(signedArea(clipper));
  let out = subject;
  for (let k = 0; k < clipper.length && out.length > 0; k++) {
    const a = clipper[k], b = clipper[(k + 1) % clipper.length];
    const side = (p: Vec2) => sgn * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    const cross = (p: Vec2, q: Vec2): Vec2 => {
      const sp = side(p), sq = side(q), f = sp / (sp - sq);
      return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
    };
    const inp = out;
    out = [];
    inp.forEach((p, m) => {
      const q = inp[(m + 1) % inp.length];
      if (side(q) >= 0) {
        if (side(p) < 0) out.push(cross(p, q));
        out.push(q);
      } else if (side(p) >= 0) out.push(cross(p, q));
    });
  }
  return out;
}

/** How far toward the camera the view ray through screen point s meets the tile's mid-plane. */
function nearnessAt({ c, theta }: TileAt, s: Vec2): number {
  const n: Vec3 = [0, -Math.sin(rad(theta)), Math.cos(rad(theta))];
  const p: Vec3 = [c[0] + (n[0] * TILE.t) / 2, c[1] + (n[1] * TILE.t) / 2, c[2] + (n[2] * TILE.t) / 2];
  const [x0, y0] = unproj(SC.C, s[0], s[1], 0);
  const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return dot([p[0] - x0, p[1] - y0, p[2]], n) / dot(VIEW, n);
}

/** −1 if a is behind b where they overlap, 1 if in front, 0 if they do not overlap on screen. */
export function compareTiles(a: TileAt, b: TileAt): number {
  const shared = intersect(silhouette(a), silhouette(b));
  if (shared.length < 3 || Math.abs(signedArea(shared)) < 0.5) return 0;
  const s: Vec2 = [shared.reduce((v, p) => v + p[0], 0) / shared.length, shared.reduce((v, p) => v + p[1], 0) / shared.length];
  return Math.sign(nearnessAt(a, s) - nearnessAt(b, s));
}

/**
 * Back to front for tiles in the air: every overlapping pair in occlusion
 * order, the rest in the given order. Kahn's sort; a cycle (none occur here)
 * falls back to the given order.
 */
export function backToFront(ids: number[], at: (i: number) => TileAt): number[] {
  if (ids.length < 2) return ids;
  const before = new Map(ids.map((i) => [i, new Set<number>()]));
  for (let x = 0; x < ids.length; x++)
    for (let y = x + 1; y < ids.length; y++) {
      const k = compareTiles(at(ids[x]), at(ids[y]));
      if (k < 0) before.get(ids[y])!.add(ids[x]);
      else if (k > 0) before.get(ids[x])!.add(ids[y]);
    }
  const out: number[] = [];
  const left = ids.slice();
  while (left.length > 0) {
    const next = left.findIndex((i) => [...before.get(i)!].every((j) => out.includes(j)));
    if (next < 0) return ids;
    out.push(left.splice(next, 1)[0]);
  }
  return out;
}
