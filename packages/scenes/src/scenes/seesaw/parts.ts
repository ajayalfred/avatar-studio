/*
 * Seesaw Park geometry: the tilting plank and everything riding it, the
 * fulcrum, the bench and the lawn. World units; the plank runs along x and
 * pivots about the y axis at PIVOT, so tilt > 0 puts Otto's end (+x) down.
 */
import {
  fillet,
  path3,
  r2,
  rotation,
  roundedBox,
  transformedPrism,
  type Bounds,
  type Ring,
  type SceneLike,
  type SolidPaths,
  type Vec2,
  type Vec3,
} from '../../hairline';

/** +1 is Otto's end (near, bottom-left), −1 is Pip's end (far, top-right). */
export type Side = 1 | -1;

export const TILT = 15;
export const PIVOT_Z = 15.2;
const PIVOT: Vec3 = [0, 0, PIVOT_Z];
const HALF_LENGTH = 58;
const PLANK: Bounds = { x0: -HALF_LENGTH, y0: -6, x1: HALF_LENGTH, y1: 6, z0: PIVOT_Z, z1: PIVOT_Z + 3 };
const SEAT_TOP = PLANK.z1 + 3;
const SEAT_U = 47;
const HANDLE_U = 30;

export const tiltAbout = (deg: number) => rotation('y', deg, PIVOT);

export const plankPaths = (sc: SceneLike, deg: number): SolidPaths =>
  roundedBox(sc, PLANK, { r: 5.5, b: 1.2, transform: tiltAbout(deg) });

export const seatPaths = (sc: SceneLike, deg: number, side: Side): SolidPaths =>
  roundedBox(
    sc,
    { x0: side > 0 ? 40 : -54, x1: side > 0 ? 54 : -40, y0: -5, y1: 5, z0: PLANK.z1, z1: SEAT_TOP },
    { r: 3.5, b: 1, transform: tiltAbout(deg) },
  );

/** An inverted-U grip bar standing across the plank, inboard of the seat. */
export function handlePath(sc: SceneLike, deg: number, side: Side): string {
  const T = tiltAbout(deg), u = side * HANDLE_U, top = PLANK.z1 + 7.5, R = 4.5;
  const pts: Vec3[] = [[u, -R, PLANK.z1]];
  for (let k = 0; k <= 10; k++) {
    const a = Math.PI * (1 - k / 10);
    pts.push([u, R * Math.cos(a), top + R * Math.sin(a)]);
  }
  pts.push([u, R, PLANK.z1]);
  return path3(sc.P, pts.map(T.point));
}

/** Feet on the seat at this tilt, pulled `drift` toward the pivot and raised `lift` in world z. */
export function feetAt(deg: number, side: Side, drift = 0, lift = 0): Vec3 {
  const p = tiltAbout(deg).point([side * SEAT_U, 0, SEAT_TOP]);
  return [p[0] - side * drift, p[1], p[2] + lift];
}

/** A closed convex outline in the (u, v) plane as a ring, with outward normals; `inset` moves it inward. */
function outlineRing(pts: Vec2[], inset = 0): Ring {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const du = b[0] - a[0], dv = b[1] - a[1], len = Math.hypot(du, dv) || 1;
    const nu = dv / len, nv = -du / len;
    return { u: p[0] - nu * inset, v: p[1] - nv * inset, nu, nv };
  });
}

const WEDGE_HALF = 9;
const WEDGE_OUTLINE = fillet([[-14, 0], [14, 0], [0, 17.6]], [2.5, 2.5, 6], 5);

/** The fulcrum: a rounded triangle stood upright across the plank and extruded along y. */
export const wedgePaths = (sc: SceneLike): SolidPaths =>
  transformedPrism(sc, outlineRing(WEDGE_OUTLINE), outlineRing(WEDGE_OUTLINE, 1.2), -WEDGE_HALF, WEDGE_HALF, rotation('x', 90));

/** The axle's end, a ring on the fulcrum's front face just under the plank. */
export const PIN: Vec3[] = Array.from({ length: 24 }, (_, k) => {
  const a = (k / 24) * Math.PI * 2;
  return [2 * Math.cos(a), -WEDGE_HALF, 12.4 + 2 * Math.sin(a)];
});

export const LAWN_CENTER: Vec2 = [-4, 14];
export const LAWN_R = 74;
export const LAWN: Bounds = {
  x0: LAWN_CENTER[0] - LAWN_R,
  y0: LAWN_CENTER[1] - LAWN_R,
  x1: LAWN_CENTER[0] + LAWN_R,
  y1: LAWN_CENTER[1] + LAWN_R,
  z0: -6,
  z1: 0,
};

/** Points round the lawn's rim, top and bottom, for the camera fit. */
export const lawnRim = (): Vec3[] =>
  Array.from({ length: 48 }, (_, k): Vec3[] => {
    const a = (k / 48) * Math.PI * 2, x = LAWN_CENTER[0] + LAWN_R * Math.cos(a), y = LAWN_CENTER[1] + LAWN_R * Math.sin(a);
    return [[x, y, LAWN.z0], [x, y, LAWN.z1]];
  }).flat();

export const BENCH = {
  back: { x0: -54, y0: 46, x1: -26, y1: 48.5, z0: 7, z1: 21 },
  legA: { x0: -50, y0: 37.5, x1: -46, y1: 44.5, z0: 0, z1: 9 },
  legB: { x0: -34, y0: 37.5, x1: -30, y1: 44.5, z0: 0, z1: 9 },
  seat: { x0: -53, y0: 36, x1: -27, y1: 46, z0: 9, z1: 11.5 },
} satisfies Record<string, Bounds>;
export const MOCHI_FEET: Vec3 = [-40, 41, BENCH.seat.z1];

const TUFT_AT: Vec2[] = [[40, 44], [12, 56], [46, -18], [-32, -24]];

/** A few grass blades fanning up from ground points, drawn in screen space. */
export function tuftsPath(sc: SceneLike): string {
  return TUFT_AT.map(([x, y]) => {
    const [bx, by] = sc.P(x, y, 0);
    const q = (dx: number, cx: number, cy: number, ex: number, ey: number) =>
      `M${r2(bx + dx)} ${r2(by)}Q${r2(bx + cx)} ${r2(by - cy)} ${r2(bx + ex)} ${r2(by - ey)}`;
    return q(-1, -2, 3, -4.5, 4.5) + q(0, 0, 4, 1, 6.5) + q(1.5, 2.5, 2.5, 4.5, 3.5);
  }).join('');
}
