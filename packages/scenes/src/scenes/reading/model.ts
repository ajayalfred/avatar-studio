/*
 * Reading Nook: world layout and path builders. Pure, no React.
 *
 * Camera az 135: +x runs top-right → bottom-left, −y faces the viewer, and
 * paint order is ascending x − y. The shelf's open face is the y = 0 plane.
 */
import {
  avatarHeight,
  AVATAR_SIZE,
  corners,
  cylinder,
  frustum,
  hull,
  open,
  plate,
  poly,
  rad,
  ringAt,
  rotation,
  rrect,
  run,
  scene,
  sceneScale,
  seg,
  transformedPrism,
  viewDir,
  type RigidTransform,
  type Ring,
  type Scene,
  type SolidPaths,
  type Vec2,
  type Vec3,
} from '../../hairline/geometry';

export const S = sceneScale(2.6);
export const DEWEY_SIZE = AVATAR_SIZE;
export const OTTO_SIZE = AVATAR_SIZE;
/** Height of Dewey's tip above his feet, in world z (the teardrop's point sits 2% below the canvas top). */
export const DEWEY_TIP = avatarHeight(DEWEY_SIZE, S) * (0.84 / 0.86);

// Shelf: a rounded case, open on its y = 0 face, two compartments.
export const SHELF = { x0: 0, x1: 76, d: 14, h: 46, r: 7, wall: 4, board: 22 };
export const UPPER = { x0: SHELF.wall, x1: SHELF.x1 - SHELF.wall, z0: SHELF.board + 2, z1: SHELF.h - SHELF.wall };
export const LOWER = { x0: SHELF.wall, x1: SHELF.x1 - SHELF.wall, z0: SHELF.wall, z1: SHELF.board - 2 };
/** Spines sit this far inside the open face. */
export const SPINE_Y = 1.5;

// Cart: a rounded tray of books on four wheels, beside the shelf's near end.
export const CART = { x0: 86, x1: 106, y0: -3, y1: 10, zb: 5, zr: 11.5, r: 4.5, wt: 1.8, wheel: 2.5 };
export const LANE_Y = -17;
export const CART_STATION = 88;

// The nook: Otto on a stack of books under a floor lamp, past the shelf's far end.
export const STACK_AT: Vec3 = [-8, -40, 0];
export const LAMP = { cx: -2, cy: -22 };

export interface BookSpec {
  /** Thickness (x when standing), depth (y, spine at 0), height (z). */
  t: number;
  d: number;
  h: number;
}

/** A book standing on a shelf: its foot at x0, spine at y0, floor z0, leaning `lean`° (+ toward +x). */
export interface ShelvedBook extends BookSpec {
  x0: number;
  y0: number;
  z0: number;
  lean: number;
}

// The upper row, −x to +x. A number marks one of the three gaps Dewey fills: its trip order.
const UPPER_ROW: (Omit<ShelvedBook, 'x0' | 'y0' | 'z0' | 'lean'> & { dy?: number } | number)[] = [
  { t: 3.6, d: 9.5, h: 12.5 }, { t: 3.0, d: 8.5, h: 11 }, { t: 4.2, d: 10.0, h: 13 }, { t: 3.4, d: 8.5, h: 11.8, dy: 0.8 },
  1, // slot 1: far
  { t: 3.8, d: 9.5, h: 12.2 }, { t: 3.2, d: 9.0, h: 10.8 }, { t: 4.4, d: 10.0, h: 13.2, dy: 0.6 }, { t: 3.6, d: 9.5, h: 12.4 },
  0, // slot 0: middle
  { t: 3.4, d: 9.0, h: 11.4 }, { t: 4.0, d: 9.5, h: 12.8 }, { t: 3.2, d: 8.5, h: 11.2, dy: 0.8 }, { t: 3.8, d: 10.0, h: 12.6 },
  2, // slot 2: near
  { t: 3.4, d: 9.0, h: 11.9 }, { t: 3.0, d: 8.5, h: 11.3 },
];
/** The three books Dewey carries, in trip order. */
export const CARRIED: BookSpec[] = [
  { t: 3.8, d: 9.5, h: 12.6 },
  { t: 3.4, d: 9.0, h: 11.8 },
  { t: 4.0, d: 9.5, h: 12.2 },
];
const SLOT_GAP = 0.3;

export interface UpperRow {
  books: ShelvedBook[];
  /** For each slot (trip order): index into `books` of the shelved book, its rest neighbour that leans in, and its x. */
  slots: { book: number; leaner: number; x0: number }[];
}

/** Lays the upper row out from the −x wall; each gap's +x neighbour leans into it until its top touches. */
export function layoutUpper(): UpperRow {
  const books: ShelvedBook[] = [];
  const slots: UpperRow['slots'] = [];
  let x = UPPER.x0 + 1.2;
  for (const item of UPPER_ROW) {
    if (typeof item === 'number') {
      const c = CARRIED[item];
      slots[item] = { book: books.length, leaner: books.length + 1, x0: x + SLOT_GAP };
      books.push({ ...c, x0: x + SLOT_GAP, y0: SPINE_Y, z0: UPPER.z0, lean: 0 });
      x += c.t + SLOT_GAP * 2;
    } else {
      books.push({ t: item.t, d: item.d, h: item.h, x0: x, y0: SPINE_Y + (item.dy ?? 0), z0: UPPER.z0, lean: 0 });
      x += item.t;
    }
  }
  for (const s of slots) {
    const b = books[s.leaner];
    const w = b.x0 - s.x0 + SLOT_GAP;
    b.lean = -Math.asin(Math.min(0.6, w / b.h)) * (180 / Math.PI);
  }
  endLean(books[books.length - 1], -9);
  return { books, slots };
}

/** The lower row: packed, with one lean where it runs out. Never moves. */
export function layoutLower(): ShelvedBook[] {
  const spec: [number, number, number][] = [
    [4.2, 10.5, 13.2], [3.4, 9.5, 11.8], [3.8, 10, 12.8], [4.6, 10.5, 13.6], [3.2, 9.5, 11.4], [3.6, 10, 12.6],
    [4.0, 10.5, 13.3], [3.0, 9.5, 11.2], [4.4, 10.5, 13.5], [3.6, 9.5, 12.2], [3.2, 10, 12.7], [4.2, 10.5, 13],
  ];
  let x = LOWER.x0 + 1.2;
  const row = spec.map(([t, d, h], i) => {
    const b = { t, d, h, x0: x, y0: SPINE_Y + (i % 4 === 1 ? 0.7 : 0), z0: LOWER.z0, lean: 0 };
    x += t;
    return b;
  });
  endLean(row[row.length - 1], -12);
  return row;
}

/** The book where a row runs out: its foot slides out so its top rests on its neighbour. */
function endLean(b: ShelvedBook, lean: number) {
  b.lean = lean;
  b.x0 += b.h * Math.sin((-lean * Math.PI) / 180);
}

// ---------------------------------------------------------------------------
// Transforms
// ---------------------------------------------------------------------------

export const translate = (dx: number, dy: number, dz: number): RigidTransform => ({
  point: ([x, y, z]) => [x + dx, y + dy, z + dz],
  normal: (n) => n,
});

/** Applies the transforms left to right. */
export const chain = (...ts: RigidTransform[]): RigidTransform => ({
  point: (p) => ts.reduce((q, t) => t.point(q), p),
  normal: (n) => ts.reduce((q, t) => t.normal(q), n),
});

/** A standing book's transform: foot at (x0, y0, z0), leaning about the bottom edge on the side it leans to. */
export function shelvedTransform(b: ShelvedBook, lean = b.lean): RigidTransform {
  const place = translate(b.x0, b.y0, b.z0);
  if (Math.abs(lean) < 1e-3) return place;
  return chain(place, rotation('y', lean, [lean > 0 ? b.x0 + b.t : b.x0, 0, b.z0]));
}

/** A free book about its own centre: `flip` 0 stands it up, 90 lays it on its cover; `yaw` turns it on the floor. */
export function freeTransform(b: BookSpec, centre: Vec3, flip: number, yaw = 0): RigidTransform {
  return chain(
    translate(-b.t / 2, -b.d / 2, -b.h / 2),
    rotation('y', flip),
    rotation('z', yaw),
    translate(centre[0], centre[1], centre[2]),
  );
}

// ---------------------------------------------------------------------------
// Books
// ---------------------------------------------------------------------------

/** A rounded rectangle with its own radius per side of v: the spine (v0) is round, the fore-edge (v1) nearly square. */
function bookRing(t: number, d: number): Ring {
  const rs = t * 0.46, rf = 0.6, n = 4;
  const out: Ring = [];
  const cs: [number, number, number, number][] = [
    [t - rf, d - rf, 0, rf],
    [rf, d - rf, 90, rf],
    [rs, rs, 180, rs],
    [t - rs, rs, 270, rs],
  ];
  for (const [cu, cv, a0, r] of cs)
    for (let k = 0; k <= n; k++) {
      const a = rad(a0 + (90 * k) / n), ca = Math.cos(a), sa = Math.sin(a);
      out.push({ u: cu + r * ca, v: cv + r * sa, nu: ca, nv: sa });
    }
  return out;
}

const ringCache = new Map<string, Ring>();
const ringFor = (b: BookSpec) => {
  const key = `${b.t}:${b.d}`;
  let r = ringCache.get(key);
  if (!r) ringCache.set(key, (r = bookRing(b.t, b.d)));
  return r;
};

/** A book: its silhouette and one crease, the hinge groove beside the spine on whichever cover faces the viewer. */
export function bookPaths(sc: Scene, b: BookSpec, T: RigidTransform): SolidPaths {
  const sil = transformedPrism(sc, ringFor(b), null, 0, b.h, T).sil;
  const V = viewDir(sc.C);
  const facing = (n: Vec3) => {
    const m = T.normal(n);
    return m[0] * V[0] + m[1] * V[1] + m[2] * V[2];
  };
  const plus = facing([1, 0, 0]), minus = facing([-1, 0, 0]);
  const a = plus > 0.08 ? b.t : minus > 0.08 ? 0 : null;
  if (a === null) return { sil, crease: '' };
  const v = b.t * 0.46 + 1.1, P = (p: Vec3) => { const q = T.point(p); return sc.P(q[0], q[1], q[2]); };
  return { sil, crease: seg(P([a, v, 1.3]), P([a, v, b.h - 1.3])) };
}

/**
 * The screen outline of a book's world box cut by one plane: grown a little on
 * every other side so its own stroke is not clipped, '' when nothing is left.
 */
function portion(sc: Scene, b: BookSpec, T: RigidTransform, axis: 1 | 2, cut: number, keep: 'below' | 'above'): string {
  const pts: Vec3[] = [];
  for (const x of [0, b.t]) for (const y of [0, b.d]) for (const z of [0, b.h]) pts.push(T.point([x, y, z]));
  const g = 0.7;
  const lo = [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i])) - g), hi = [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i])) + g);
  if (keep === 'below') hi[axis] = Math.min(hi[axis] - g, cut);
  else lo[axis] = Math.max(lo[axis] + g, cut);
  if (hi[axis] <= lo[axis]) return '';
  const box: Vec3[] = [];
  for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) box.push([x, y, z]);
  return poly(hull(box.map((p) => sc.P(p[0], p[1], p[2]))));
}

/** The part of a free book still in front of the open face (y ≤ 0); '' once it is all inside. */
export const frontPortion = (sc: Scene, b: BookSpec, T: RigidTransform) => portion(sc, b, T, 1, 0, 'below');

/** The part of a book above a floor at z; '' once it has sunk through. */
export const portionAbove = (sc: Scene, b: BookSpec, T: RigidTransform, z: number) => portion(sc, b, T, 2, z, 'above');

/** A clip that hides nothing, for books at rest. */
export const NO_CLIP = 'M-400 -400H800V700H-400Z';

// ---------------------------------------------------------------------------
// Shelf
// ---------------------------------------------------------------------------

/** Lays a ring drawn in the (x, z) plane onto the plane y = yy. */
const onPlane = (sc: Scene, ring: Ring, yy: number): Vec2[] => ring.map((q) => sc.P(q.u, yy, q.v));

export function shelfPaths(sc: Scene) {
  const { x0, x1, d, h, r } = SHELF;
  const profile = rrect(x0, 0, x1, h, r, 8);
  // The profile extruded from the open face (y = 0) back to y = d: rotation x 90 maps (u, v, w) → (u, −w, v).
  const caseSolid = transformedPrism(sc, profile, rrect(x0 + 1.6, 1.6, x1 - 1.6, h - 1.6, r - 1.6, 8), -d, 0, rotation('x', 90));
  const holes = [UPPER, LOWER].map((c) => rrect(c.x0, c.z0, c.x1, c.z1, 3.5, 5));
  return {
    body: caseSolid.sil,
    crease: caseSolid.crease,
    /** Where the far wall meets the floor, sides and ceiling of each compartment. */
    backs: holes.map((ring) => poly(onPlane(sc, ring, d - 1.6))).join(''),
    /** The whole case as one opaque plate with the two openings cut out (evenodd): it hides whatever is inside. */
    face: caseSolid.sil + holes.map((ring) => poly(onPlane(sc, ring, 0))).join(''),
    rims: holes.map((ring) => poly(onPlane(sc, ring, 0))).join(''),
    upperHole: poly(onPlane(sc, holes[0], 0)),
    /** Everything off the case (evenodd): where nothing of the shelf can hide a book. */
    outside: NO_CLIP + caseSolid.sil,
  };
}

// ---------------------------------------------------------------------------
// Cart (Riffle's tray, on wheels)
// ---------------------------------------------------------------------------

const LR = (pts: Vec2[]) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

export function cartPaths(sc: Scene) {
  const { x0, x1, y0, y1, zb, zr, r, wt, wheel } = CART;
  const { P, front } = sc;
  const outer = rrect(x0, y0, x1, y1, r, 6), inner = rrect(x0 + wt, y0 + wt, x1 - wt, y1 - wt, r - wt, 6);
  const iFront = run(inner, front), iBack = run(inner, (q) => !front(q));
  const iF = LR(ringAt(P, iFront, zr)), oT = LR(ringAt(P, run(outer, front), zr)), oB = LR(ringAt(P, run(outer, front), zb));
  // The far rim, joined to the near run's ends so the inner rim reads as one unbroken loop.
  const farRim = open(ringAt(P, [iFront[iFront.length - 1], ...iBack, iFront[0]], zr));
  // Wheels: discs in the x–z plane (rotation x 90 maps (u, v, w) → (u, −w, v)), back pair first.
  const wheels = [
    [x0 + 4, y1 - 2.5], [x1 - 4, y1 - 2.5], [x0 + 4, y0 + 2.5], [x1 - 4, y0 + 2.5],
  ].map(([cx, cy]) =>
    cylinder(sc, { cx, cy: 0, R: wheel, z0: -1, z1: 1 }, { b: 0.7, transform: chain(rotation('x', 90), translate(0, cy, wheel)) }),
  );
  return {
    wheels,
    body: poly(hull(ringAt(P, outer, zr).concat(ringAt(P, outer, zb)))),
    farRim,
    floorSeam: open(ringAt(P, iBack, zb + 1.6)),
    near: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]),
    nearTop: open(oT),
    nearRim: open(iF),
  };
}

/** The cart's three books, standing in its tray (trip order picks the one nearest Dewey first). */
export const CART_BOOKS: ShelvedBook[] = CARRIED.map((b, i) => ({
  ...b,
  x0: CART.x0 + 3.2 + i * 4.7,
  y0: CART.y0 + CART.wt + 0.2,
  z0: CART.zb + 1,
  lean: [-3, 2, -4][i],
}));

// ---------------------------------------------------------------------------
// Lamp and the reading stack
// ---------------------------------------------------------------------------

export function lampPaths(sc: Scene) {
  const { cx, cy } = LAMP;
  return {
    base: cylinder(sc, { cx, cy, R: 6.5, z0: 0, z1: 2.2 }, { b: 1.2 }),
    stem: cylinder(sc, { cx, cy, R: 0.8, z0: 2.2, z1: 42 }, { b: 0.3, steps: 20 }),
    shade: frustum(sc, { cx, cy, R0: 9.5, R1: 5.2, z0: 38, z1: 49 }, { b: 1.1 }),
    /** A pull chain under the shade's near rim; its bead sits at (cx + 3.4, cy − 3.4, 33). */
    chain: seg(sc.P(cx + 3.4, cy - 3.4, 39), sc.P(cx + 3.4, cy - 3.4, 33.6)),
  };
}

const STACK: (BookSpec & { yaw: number; flipSpine?: boolean })[] = [
  { t: 4.2, d: 13, h: 18.5, yaw: 4 },
  { t: 3.6, d: 12, h: 16.5, yaw: -9, flipSpine: true },
  { t: 3.2, d: 11, h: 15, yaw: 6 },
];

export function stackPaths(sc: Scene) {
  let z = STACK_AT[2];
  return STACK.map((b) => {
    const T = freeTransform(b, [STACK_AT[0], STACK_AT[1], z + b.t / 2], 90, b.yaw + (b.flipSpine ? 180 : 0));
    z += b.t;
    return bookPaths(sc, b, T);
  });
}

export const STACK_TOP = STACK.reduce((z, b) => z + b.t, STACK_AT[2]);

export const RUG = { cx: -8, cy: -34, R: 18 };

export function rugPaths(sc: Scene) {
  const { cx, cy, R } = RUG;
  return plate(sc, { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, z0: 0, z1: 0.9 }, { r: R });
}

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------

/** Fitted to the shelf, the cart with its books, the lamp, Otto and his page, and Dewey's head at the top of a hop. */
export const SC: Scene = scene(135, S, [
  ...corners({ x0: SHELF.x0, y0: 0, x1: SHELF.x1, y1: SHELF.d, z0: 0, z1: SHELF.h }),
  ...corners({ x0: CART.x0, y0: CART.y0, x1: CART.x1, y1: CART.y1, z0: 0, z1: CART.zr + 8 }),
  [LAMP.cx - 10, LAMP.cy - 10, 0], [LAMP.cx + 10, LAMP.cy + 10, 49], [LAMP.cx - 10, LAMP.cy + 10, 49], [LAMP.cx + 10, LAMP.cy - 10, 0],
  [STACK_AT[0] - 10, STACK_AT[1] - 10, 0],
  [STACK_AT[0] - 13, STACK_AT[1] - 13, 22], // the page Otto reads overflows to his right
  [STACK_AT[0], STACK_AT[1], STACK_TOP + avatarHeight(OTTO_SIZE, S)],
  [CART_STATION, LANE_Y - 4, 0],
  [CART_STATION, LANE_Y, DEWEY_TIP + 10],
  [14, LANE_Y, DEWEY_TIP + 10],
]);
