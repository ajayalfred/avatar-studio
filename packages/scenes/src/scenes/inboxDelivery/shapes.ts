/*
 * Inbox Delivery: static path builders for the open containers (the letter
 * tray with its scooped front, the file box), the box's hand-hole and its
 * standing folders. Painted like Garden's raised beds: body and inside first,
 * contents, then the near walls as one opaque piece.
 */
import {
  fillet,
  hull,
  lerp,
  open,
  poly,
  ringAt,
  rrect,
  run,
  type Ring,
  type RingSample,
  type Vec2,
} from '../../hairline';
import { BOX, BOX_FLOOR, BOX_RIM, FOLDERS, SC, type ContainerSpec } from './layout';

/** A run of screen points ordered left to right. */
const LR = (pts: Vec2[]) => (pts.length > 1 && pts[0][0] > pts[pts.length - 1][0] ? pts.slice().reverse() : pts);

/** Adds samples along each straight side of a ring, so a rim can dip between its corners. */
function densify(ring: Ring, step: number): Ring {
  const out: Ring = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    out.push(a);
    const d = Math.hypot(b.u - a.u, b.v - a.v);
    if (d <= step || Math.abs(a.nu - b.nu) > 1e-9 || Math.abs(a.nv - b.nv) > 1e-9) return;
    const n = Math.ceil(d / step);
    for (let k = 1; k < n; k++) out.push({ u: lerp(a.u, b.u, k / n), v: lerp(a.v, b.v, k / n), nu: a.nu, nv: a.nv });
  });
  return out;
}

export interface ContainerPaths {
  /** The whole silhouette (back layer). */
  body: string;
  /** The rim's inside edge, filled: hides the far inner walls. */
  opening: string;
  /** Where the far inner walls meet the floor. */
  seam: string;
  /** The near walls as one opaque piece (front layer). */
  front: string;
  crease: string;
  rimNear: string;
  side: string;
}

export function containerPaths(c: ContainerSpec): ContainerPaths {
  const { P, front } = SC;
  const top = c.z0 + c.h, w = c.wall;
  const outer = densify(rrect(c.x0, c.y0, c.x1, c.y1, c.r, 6), 0.8);
  const inner = densify(rrect(c.x0 + w, c.y0 + w, c.x1 - w, c.y1 - w, c.r - w, 6), 0.8);
  const notch = c.notch;
  // The scoop: a smooth dip in the rim along the straight part of the −y wall.
  const rimZ = (q: RingSample) => {
    if (!notch || q.nv > -0.999) return top;
    const s = (q.u - notch.cx) / notch.half;
    return Math.abs(s) >= 1 ? top : top - notch.depth * Math.cos((Math.PI * s) / 2) ** 2;
  };
  const atRim = (ring: Ring) => ring.map((q) => P(q.u, q.v, rimZ(q)));
  const oRun = run(outer, front);
  const iF = LR(atRim(run(inner, front)));
  const oT = LR(atRim(oRun)), oB = LR(ringAt(P, oRun, c.z0));
  return {
    body: poly(hull(ringAt(P, outer, c.z0).concat(ringAt(P, outer, top)))),
    opening: poly(atRim(inner)),
    seam: open(ringAt(P, run(inner, (q) => !front(q)), c.z0 + c.floor)),
    front: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]),
    crease: open(oT),
    rimNear: open(iF),
    side: open([oT[0], ...oB, oT[oT.length - 1]]),
  };
}

/** A rounded slot near the top of the box's −y face: the hand-hole of a document box. */
export function handHolePath(): string {
  const cx = (BOX.x0 + BOX.x1) / 2, zc = BOX_RIM - 2.6;
  const ring = rrect(cx - 2.6, zc - 0.8, cx + 2.6, zc + 0.8, 0.8, 4);
  return poly(ring.map((q) => SC.P(q.u, BOX.y0, q.v)));
}

/** The box's standing folders, back to front: a panel across the box, below the rim, with a tab on top. */
export function folderPaths(): string[] {
  const y0 = BOX.y0 + BOX.wall + 0.5, y1 = BOX.y1 - BOX.wall - 0.5;
  const zt = BOX_RIM - 0.8, tab = 1.3;
  return FOLDERS.map(({ x, tab: ty }) => {
    // Corners in (y, z) on the plane x; the tab's foot is wider than its top.
    const yz: Vec2[] = [
      [y0, BOX_FLOOR],
      [y1, BOX_FLOOR],
      [y1, zt],
      [ty + 3.4, zt],
      [ty + 2.8, zt + tab],
      [ty + 0.6, zt + tab],
      [ty, zt],
      [y0, zt],
    ];
    const pts = yz.map(([y, z]) => SC.P(x, y, z));
    return poly(fillet(pts, [0.5, 0.5, 1.6, 0.6, 0.8, 0.8, 0.6, 1.6], 3));
  });
}
