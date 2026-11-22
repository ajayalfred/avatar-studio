/*
 * Pure isometric geometry for Hairline-style scenes.
 *
 * The first half is a typed port of the geometry in @lucasmarkes/hairline
 * (src/core/iso.ts, bundled in .agents/skills/hairline-create/kernel.js).
 * MIT License, Copyright (c) 2026 Lucas Marques. The functions keep the
 * kernel's names, signatures and output so its rules and examples apply as-is.
 * The second half adds typed helpers for React scenes built on the same math.
 *
 * World space: x/y on the ground, z up. Screen space: viewBox units.
 */

/** A screen point [sx, sy] in viewBox units. */
export type Vec2 = [number, number];
/** A world point [x, y, z]. */
export type Vec3 = [number, number, number];

/** One sample of a ring: a position on the ground and its outward normal. */
export interface RingSample {
  u: number;
  v: number;
  nu: number;
  nv: number;
}
export type Ring = RingSample[];

export interface Camera {
  /** Azimuth in radians. */
  az: number;
  /** sin(elevation); 0.5 is the 2:1 view. */
  k: number;
  /** Scale: viewBox units per world unit. */
  S: number;
  ox: number;
  oy: number;
}

export type Projector = (x: number, y: number, z: number) => Vec2;
export type FrontTest = (q: RingSample) => boolean;

/** A solid as two path strings: the bright-ish silhouette and one dim crease. */
export interface SolidPaths {
  sil: string;
  crease: string;
}

// ---------------------------------------------------------------------------
// Kernel port
// ---------------------------------------------------------------------------

export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const rad = (d: number): number => (d * Math.PI) / 180;
/** Two decimals. */
export const r2 = (n: number): number => Math.round(n * 100) / 100;

/** A closed path string. */
export const poly = (pts: Vec2[]): string =>
  pts.length === 0 ? '' : 'M' + pts.map((p) => r2(p[0]) + ' ' + r2(p[1])).join('L') + 'Z';
/** One segment between two screen points, as its own subpath. */
export const seg = (a: Vec2, b: Vec2): string => `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;
/** An open polyline string. */
export const open = (pts: Vec2[]): string =>
  pts.length < 2 ? '' : 'M' + pts.map((p) => r2(p[0]) + ' ' + r2(p[1])).join('L');

/** A camera: azimuth in degrees, k = sin(elevation), S = scale. Call `fit` before `proj`. */
export const Cam = (azDeg: number, k: number, S: number): Camera => ({ az: rad(azDeg), k, S, ox: 0, oy: 0 });

/** Returns P(x, y, z) → [sx, sy]. */
export function proj(C: Camera): Projector {
  const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);
  return (x, y, z) => {
    const X = x * c - y * s, Y = x * s + y * c;
    return [C.ox + C.S * X, C.oy + C.S * (Y * C.k - z * zf)];
  };
}

/** The world [x, y] under a screen point, on the plane at height z. */
export function unproj(C: Camera, sx: number, sy: number, z: number): [number, number] {
  const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);
  const X = (sx - C.ox) / C.S, Y = ((sy - C.oy) / C.S + z * zf) / C.k;
  return [X * c + Y * s, -X * s + Y * c];
}

/** Centres the screen box of the world points on (cx, cy). Never scales: choose S by trying values. */
export function fit(C: Camera, pts: Vec3[], cx: number, cy: number): void {
  C.ox = 0;
  C.oy = 0;
  const P = proj(C);
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  for (const p of pts) {
    const q = P(p[0], p[1], p[2]);
    a = Math.min(a, q[0]);
    b = Math.max(b, q[0]);
    c = Math.min(c, q[1]);
    d = Math.max(d, q[1]);
  }
  C.ox = cx - (a + b) / 2;
  C.oy = cy - (c + d) / 2;
}

/** A rounded rectangle as a ring; n steps round each corner (each corner gives n + 1 samples). */
export function rrect(u0: number, v0: number, u1: number, v1: number, r: number, n = 4): Ring {
  r = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));
  const out: Ring = [];
  const corners: [number, number, number][] = [
    [u1 - r, v1 - r, 0],
    [u0 + r, v1 - r, 90],
    [u0 + r, v0 + r, 180],
    [u1 - r, v0 + r, 270],
  ];
  for (const [cu, cv, a0] of corners)
    for (let k = 0; k <= n; k++) {
      const a = rad(a0 + (90 * k) / n), ca = Math.cos(a), sa = Math.sin(a);
      out.push({ u: cu + r * ca, v: cv + r * sa, nu: ca, nv: sa });
    }
  return out;
}

/** A circle of radius R around the origin, as a ring of n samples. */
export function circ(R: number, n = 96): Ring {
  const out: Ring = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    out.push({ u: R * ca, v: R * sa, nu: ca, nv: sa });
  }
  return out;
}

/** The convex hull of screen points (monotone chain). */
export function hull(input: Vec2[]): Vec2[] {
  const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const x = (o: Vec2, a: Vec2, b: Vec2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Vec2[] = [], up: Vec2[] = [];
  for (const p of pts) {
    while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  lo.pop();
  up.pop();
  return lo.concat(up);
}

/** The ring's points, projected at height z. */
export const ringAt = (P: Projector, ring: Ring, z: number): Vec2[] => ring.map((q) => P(q.u, q.v, z));

/** Returns front(sample): whether a ring sample's outward normal faces the camera. */
export const facing = (C: Camera): FrontTest => {
  const s = Math.sin(C.az), c = Math.cos(C.az);
  return (q) => q.nu * s + q.nv * c >= -1e-6;
};

/** The one cyclic run of samples that pass keep. */
export function run(ring: Ring, keep: (q: RingSample) => boolean): Ring {
  const n = ring.length;
  let s = -1;
  for (let i = 0; i < n; i++)
    if (keep(ring[i]) && !keep(ring[(i + n - 1) % n])) {
      s = i;
      break;
    }
  if (s < 0) return keep(ring[0]) ? ring.slice() : [];
  const out: Ring = [];
  for (let k = 0; k < n && keep(ring[(s + k) % n]); k++) out.push(ring[(s + k) % n]);
  return out;
}

/** A solid standing from z0 to z1: silhouette = hull of both rings, crease = front run of `inner` at the top. */
export function prism(P: Projector, front: FrontTest, ring: Ring, inner: Ring | null, z0: number, z1: number): SolidPaths {
  return {
    sil: poly(hull(ringAt(P, ring, z1).concat(ringAt(P, ring, z0)))),
    crease: inner ? open(ringAt(P, run(inner, front), z1)) : '',
  };
}

/** [ring, inner]: a rounded footprint and its crease ring, inset by b (keep b under half the shorter side). */
export const rings = (x0: number, y0: number, x1: number, y1: number, r: number, b: number): [Ring, Ring] => [
  rrect(x0, y0, x1, y1, r),
  rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.3, r - b)),
];

/** [left, right, nearest] samples of a ring on screen: where dashed drops fall from. */
export function extremes(P: Projector, ring: Ring): [RingSample, RingSample, RingSample] {
  const pr = ring.map((q) => P(q.u, q.v, 0));
  let a = 0, b = 0, c = 0;
  pr.forEach((p, k) => {
    if (p[0] < pr[a][0]) a = k;
    if (p[0] > pr[b][0]) b = k;
    if (p[1] > pr[c][1]) c = k;
  });
  return [ring[a], ring[b], ring[c]];
}

/** Rounds every vertex of a closed polygon; radii has one entry per vertex. */
export function fillet(pts: Vec2[], rs: number[], n = 4): Vec2[] {
  const m = pts.length, out: Vec2[] = [];
  for (let i = 0; i < m; i++) {
    const a = pts[(i + m - 1) % m], p = pts[i], b = pts[(i + 1) % m];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const t = Math.min(rs[i], la / 2, lb / 2);
    const p1: Vec2 = [p[0] + ((a[0] - p[0]) / la) * t, p[1] + ((a[1] - p[1]) / la) * t];
    const p2: Vec2 = [p[0] + ((b[0] - p[0]) / lb) * t, p[1] + ((b[1] - p[1]) / lb) * t];
    for (let k = 0; k <= n; k++) {
      const s = k / n, w = 1 - s;
      out.push([w * w * p1[0] + 2 * w * s * p[0] + s * s * p2[0], w * w * p1[1] + 2 * w * s * p[1] + s * s * p2[1]]);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Scene helpers
// ---------------------------------------------------------------------------

export const DEFAULT_VIEW_W = 400;
export const DEFAULT_VIEW_H = 280;
export const DEFAULT_VIEWBOX = `0 0 ${DEFAULT_VIEW_W} ${DEFAULT_VIEW_H}`;
/** Paths run top-right → bottom-left along +x at this azimuth. */
export const DEFAULT_AZ = 135;
export const DEFAULT_K = 0.5;
/** Optical centre of a 400 × 280 tile (Hairline centres 400 × 320 figures at 200, 166). */
export const DEFAULT_CENTER: Vec2 = [200, 145];

/** Everything a scene needs to draw: the fitted camera, its projector, its front test, and depth/offset helpers. */
export interface Scene {
  C: Camera;
  P: Projector;
  front: FrontTest;
  /** Paint-order key for a ground point: larger is nearer. Paint in ascending order. */
  depth: (x: number, y: number) => number;
  /** Screen delta (viewBox units) of a world delta. Linear, so it composes with transforms. */
  offset: (dx: number, dy?: number, dz?: number) => Vec2;
}

/** The parts of a Scene that geometry helpers read. */
export type SceneLike = Pick<Scene, 'C' | 'P' | 'front'>;

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface Bounds extends Rect {
  z0: number;
  z1: number;
}

/** Paint-order key for camera C: x·sin(az) + y·cos(az). At az 45 that is ∝ x + y; at az 135 it is ∝ x − y. */
export const depthOf = (C: Camera) => {
  const s = Math.sin(C.az), c = Math.cos(C.az);
  return (x: number, y: number): number => x * s + y * c;
};

/** The direction toward the viewer in world space (unnormalised). Its horizontal part is what `facing` tests. */
export const viewDir = (C: Camera): Vec3 => [Math.sin(C.az), Math.cos(C.az), C.k / Math.sqrt(1 - C.k * C.k)];

/** Builds a fitted camera in one call. Include the most extreme pose (lifted parts, avatar heads) in fitPoints. */
export function scene(
  azDeg: number,
  S: number,
  fitPoints: Vec3[],
  cx: number = DEFAULT_CENTER[0],
  cy: number = DEFAULT_CENTER[1],
  k: number = DEFAULT_K,
): Scene {
  const C = Cam(azDeg, k, S);
  fit(C, fitPoints, cx, cy);
  const P = proj(C);
  const o = P(0, 0, 0);
  return {
    C,
    P,
    front: facing(C),
    depth: depthOf(C),
    offset: (dx, dy = 0, dz = 0) => {
      const q = P(dx, dy, dz);
      return [q[0] - o[0], q[1] - o[1]];
    },
  };
}

/** The 8 corners of a box, for `fit`. */
export const corners = ({ x0, y0, x1, y1, z0, z1 }: Bounds): Vec3[] => [
  [x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0],
  [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1],
];

/** World height (z units) that spans `px` viewBox units on screen at scale S. */
export const zForScreenPx = (px: number, S: number, k: number = DEFAULT_K): number => px / (S * Math.sqrt(1 - k * k));

/** Library-wide multiplier on every scene's camera scale: below 1 draws the line art smaller in its tile. */
export const LINE_ART_SCALE = 0.85;
/** A scene's camera scale S, given the value it was composed at. */
export const sceneScale = (S: number): number => S * LINE_ART_SCALE;
/** Every avatar in every scene is composed at this size, in viewBox units; hosts can resize them live with `avatarSize` on the gallery. */
export const AVATAR_SIZE = 48;

/** World height of an avatar of `size` viewBox units standing on the ground (it rises 0.86 × size above its feet). */
export const avatarHeight = (size: number, S: number, k: number = DEFAULT_K): number => zForScreenPx(0.86 * size, S, k);

/** Steps per corner so a round stays smooth on screen: 4 for small radii, up to 16 for big rounds. */
export const autoSteps = (r: number): number => clamp(Math.ceil(r / 1.5), 4, 16);

/** A ring moved by (du, dv). Normals are unchanged. */
export const translateRing = (ring: Ring, du: number, dv: number): Ring =>
  ring.map((q) => ({ u: q.u + du, v: q.v + dv, nu: q.nu, nv: q.nv }));

/** A circle centred on (cx, cy) with at least 20 samples. */
export const circleRing = (cx: number, cy: number, R: number, steps = 32): Ring =>
  translateRing(circ(R, Math.max(20, steps)), cx, cy);

/** Keeps a crease inset valid: under half the shorter side, so the crease never turns inside out. */
const safeInset = (b: number, w: number, h: number) => clamp(b, 0, Math.max(0, Math.min(w, h) / 2 - 0.2));

export interface RoundOptions {
  /** Corner radius (world units). Cut to half the shorter side. */
  r?: number;
  /** Crease inset (world units, 0.6–2.2 typical). */
  b?: number;
  /** Steps per corner; defaults to `autoSteps(r)`. */
  steps?: number;
}

/** [ring, inner] for a rounded footprint, like `rings` but with steps scaled to the radius. */
export function roundedRings(rect: Rect, { r = 4, b = 1.2, steps }: RoundOptions = {}): [Ring, Ring] {
  const { x0, y0, x1, y1 } = rect;
  const n = steps ?? autoSteps(r);
  const bb = safeInset(b, x1 - x0, y1 - y0);
  return [rrect(x0, y0, x1, y1, r, n), rrect(x0 + bb, y0 + bb, x1 - bb, y1 - bb, Math.max(0.3, r - bb), n)];
}

/** A rotation (and translation about a pivot) applied to points and normals. */
export interface RigidTransform {
  point: (p: Vec3) => Vec3;
  normal: (n: Vec3) => Vec3;
}

export const IDENTITY: RigidTransform = { point: (p) => p, normal: (n) => n };

/** Rotation by `deg` about a world axis through `pivot`. Use for hinged lids, tipping parts, swinging arms. */
export function rotation(axis: 'x' | 'y' | 'z', deg: number, pivot: Vec3 = [0, 0, 0]): RigidTransform {
  const a = rad(deg), c = Math.cos(a), s = Math.sin(a);
  const rot = ([x, y, z]: Vec3): Vec3 =>
    axis === 'x' ? [x, y * c - z * s, y * s + z * c]
    : axis === 'y' ? [x * c + z * s, y, -x * s + z * c]
    : [x * c - y * s, x * s + y * c, z];
  return {
    point: ([x, y, z]) => {
      const q = rot([x - pivot[0], y - pivot[1], z - pivot[2]]);
      return [q[0] + pivot[0], q[1] + pivot[1], q[2] + pivot[2]];
    },
    normal: rot,
  };
}

/**
 * `prism` for a solid moved by a rigid transform: silhouette = hull of both
 * transformed rings; crease = the visible face's inset ring, on the run whose
 * side walls face the viewer. With IDENTITY it matches `prism` exactly.
 */
export function transformedPrism(sc: SceneLike, ring: Ring, inner: Ring | null, z0: number, z1: number, T: RigidTransform): SolidPaths {
  const { P, C } = sc;
  const V = viewDir(C);
  const dot = (n: Vec3) => n[0] * V[0] + n[1] * V[1] + n[2] * V[2];
  const at = (q: RingSample, z: number) => {
    const p = T.point([q.u, q.v, z]);
    return P(p[0], p[1], p[2]);
  };
  const pts = ring.map((q) => at(q, z1)).concat(ring.map((q) => at(q, z0)));
  if (!inner) return { sil: poly(hull(pts)), crease: '' };
  const zc = dot(T.normal([0, 0, 1])) >= 0 ? z1 : z0;
  const keep = (q: RingSample) => dot(T.normal([q.nu, q.nv, 0])) >= -1e-6;
  return { sil: poly(hull(pts)), crease: open(run(inner, keep).map((q) => at(q, zc))) };
}

/** A rounded box: one silhouette and one crease, inset b inside the top. Pass `transform` to tilt it. */
export function roundedBox(sc: SceneLike, bounds: Bounds, opts: RoundOptions & { transform?: RigidTransform } = {}): SolidPaths {
  const [ring, inner] = roundedRings(bounds, opts);
  return opts.transform
    ? transformedPrism(sc, ring, inner, bounds.z0, bounds.z1, opts.transform)
    : prism(sc.P, sc.front, ring, inner, bounds.z0, bounds.z1);
}

/**
 * A thin plate: the silhouette plus one line for its thickness (the top's
 * front edge), not a second solid. Keep z1 − z0 small (1–6 units).
 */
export function plate(sc: SceneLike, bounds: Bounds, { r = 6, steps }: Omit<RoundOptions, 'b'> = {}): SolidPaths {
  const ring = rrect(bounds.x0, bounds.y0, bounds.x1, bounds.y1, r, steps ?? autoSteps(r));
  return prism(sc.P, sc.front, ring, ring, bounds.z0, bounds.z1);
}

export interface CylinderSpec {
  cx: number;
  cy: number;
  R: number;
  z0: number;
  z1: number;
}

/** A cylinder: silhouette + one crease ring inset b inside its top. At least 20 samples round. */
export function cylinder(
  sc: SceneLike,
  { cx, cy, R, z0, z1 }: CylinderSpec,
  { b, steps = 32, transform }: { b?: number; steps?: number; transform?: RigidTransform } = {},
): SolidPaths {
  const inset = clamp(b ?? R * 0.15, 0.3, Math.max(0.3, R - 0.3));
  const ring = circleRing(cx, cy, R, steps), inner = circleRing(cx, cy, R - inset, steps);
  return transform ? transformedPrism(sc, ring, inner, z0, z1, transform) : prism(sc.P, sc.front, ring, inner, z0, z1);
}

/**
 * Rule 09's tapered solid: a foot ring at z0 and a smaller top ring at z1.
 * `inner` is the top inset by the crease distance.
 */
export function tapered(P: Projector, front: FrontTest, foot: Ring, top: Ring, inner: Ring, z0: number, z1: number): SolidPaths {
  return {
    sil: poly(hull(ringAt(P, foot, z0).concat(ringAt(P, top, z1)))),
    crease: open(ringAt(P, run(inner, front), z1)),
  };
}

/** A tapered rounded box (cabin, roof, plinth with a draft): foot rect at z0, top rect at z1. */
export function taperedBox(
  sc: SceneLike,
  foot: Rect,
  top: Rect,
  z0: number,
  z1: number,
  { r = 4, rTop, b = 1.2, steps }: RoundOptions & { rTop?: number } = {},
): SolidPaths {
  const rt = rTop ?? r;
  const n = steps ?? autoSteps(Math.max(r, rt));
  const bb = safeInset(b, top.x1 - top.x0, top.y1 - top.y0);
  const footRing = rrect(foot.x0, foot.y0, foot.x1, foot.y1, r, n);
  const topRing = rrect(top.x0, top.y0, top.x1, top.y1, rt, n);
  const inner = rrect(top.x0 + bb, top.y0 + bb, top.x1 - bb, top.y1 - bb, Math.max(0.3, rt - bb), n);
  return tapered(sc.P, sc.front, footRing, topRing, inner, z0, z1);
}

/** A round tapered solid (cup, lampshade, cone stump): radius R0 at z0, R1 at z1. */
export function frustum(
  sc: SceneLike,
  { cx, cy, R0, R1, z0, z1 }: { cx: number; cy: number; R0: number; R1: number; z0: number; z1: number },
  { b, steps = 32 }: { b?: number; steps?: number } = {},
): SolidPaths {
  const inset = clamp(b ?? R1 * 0.15, 0.3, Math.max(0.3, R1 - 0.3));
  return tapered(
    sc.P,
    sc.front,
    circleRing(cx, cy, R0, steps),
    circleRing(cx, cy, R1, steps),
    circleRing(cx, cy, R1 - inset, steps),
    z0,
    z1,
  );
}

/** One segment between two world points. */
export const seg3 = (P: Projector, a: Vec3, b: Vec3): string => seg(P(a[0], a[1], a[2]), P(b[0], b[1], b[2]));

/** An open polyline through world points (or closed with `close`). */
export const path3 = (P: Projector, pts: Vec3[], close = false): string => {
  const s = pts.map((p) => P(p[0], p[1], p[2]));
  return close ? poly(s) : open(s);
};

/** Radii of a dot of world radius r lying flat on the ground. */
export const groundEllipse = (C: Camera, r: number): { rx: number; ry: number } => ({ rx: r2(r * C.S), ry: r2(r * C.S * C.k) });
