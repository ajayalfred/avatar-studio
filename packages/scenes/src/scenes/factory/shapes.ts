import {
  autoSteps,
  circleRing,
  cylinder,
  frustum,
  hull,
  open,
  roundedBox,
  rotation,
  poly,
  ringAt,
  rrect,
  run,
  seg,
  transformedPrism,
  type RigidTransform,
  type SolidPaths,
  type Vec2,
} from '../../hairline';
import {
  BELT_IN,
  BELT_INNER,
  BELT_OUT,
  COLLAR_H,
  COLLAR_R,
  DOOR,
  DOOR_OPEN,
  END_X,
  FLYWHEEL,
  GAUGE,
  HALL,
  HALL_R,
  HOPPER,
  HOUSING_H,
  LID_OPEN,
  LID_R,
  LID_T,
  PANEL,
  PIPE,
  SC,
  SILO,
  SILO_R,
  SLOT,
  STACKS,
  S,
  WALL_Y,
} from './layout';

/** A face on the front (−y) wall: ring (u, v) = (x, z), w = distance out from the wall. */
export const onFrontWall = (yWall: number): RigidTransform => ({
  point: ([u, v, w]) => [u, yWall - w, v],
  normal: ([a, b, c]) => [a, -c, b],
});

/** A face on the end (+x) wall: ring (u, v) = (y, z), w = distance out from the wall. */
export const onEndWall = (xWall: number): RigidTransform => ({
  point: ([u, v, w]) => [xWall + w, u, v],
  normal: ([a, b, c]) => [c, a, b],
});

export const FRONT = onFrontWall(WALL_Y);
export const END = onEndWall(END_X);
/** The silo's +x face, where the incline leaves it. */
export const SILO_FACE = onEndWall(SILO.x1);

export const wallPt = (T: RigidTransform, u: number, v: number, w: number): Vec2 => {
  const [x, y, z] = T.point([u, v, w]);
  return SC.P(x, y, z);
};

/** A round plate standing on a wall: silhouette + its thickness line. */
export const wallDisc = (T: RigidTransform, cu: number, cv: number, R: number, w0: number, w1: number, b = 0.8): SolidPaths =>
  transformedPrism(SC, circleRing(cu, cv, R, 40), circleRing(cu, cv, R - b, 40), w0, w1, T);

/** A rounded rectangular plate standing on a wall. */
export function wallBox(T: RigidTransform, u0: number, v0: number, u1: number, v1: number, r: number, w0: number, w1: number, b = 0.8): SolidPaths {
  const n = autoSteps(r);
  const inner = rrect(u0 + b, v0 + b, u1 - b, v1 - b, Math.max(0.3, r - b), n);
  return transformedPrism(SC, rrect(u0, v0, u1, v1, r, n), inner, w0, w1, T);
}

/** An arc of radius R on a wall plane, angles in degrees from straight up (negative is +u, screen-left on the front wall). */
export function wallArc(T: RigidTransform, cu: number, cv: number, R: number, a0: number, a1: number, w: number, n = 32): Vec2[] {
  const pts: Vec2[] = [];
  for (let k = 0; k <= n; k++) {
    const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
    pts.push(wallPt(T, cu - R * Math.sin(a), cv + R * Math.cos(a), w));
  }
  return pts;
}

/**
 * The incline: a stadium in the x–z plane, extruded across y; the crease runs
 * along its near top edge. Only the part outside the silo is drawn, from the
 * point where its axis meets the silo face.
 */
function slopedBelt(): { paths: SolidPaths; dash: string; dashLen: number } {
  const { b, r, y0, y1 } = BELT_IN, a0 = BELT_IN.a, sf = (SILO.x1 - a0[0]) / (b[0] - a0[0]);
  const a: [number, number] = [SILO.x1, a0[1] + sf * (b[1] - a0[1])];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
  const pts: Vec2[] = [];
  for (const [cx, cz] of [a, b])
    for (let k = 0; k < 24; k++) {
      const t = (k / 24) * Math.PI * 2;
      for (const y of [y0, y1]) pts.push(SC.P(cx + r * Math.cos(t), y, cz + r * Math.sin(t)));
    }
  const top = (c: [number, number], y: number) => SC.P(c[0] + r * nx, y, c[1] + r * nz);
  const ym = (y0 + y1) / 2, da = top(a, ym), db = top(b, ym);
  return {
    paths: { sil: poly(hull(pts)), crease: seg(top(a, y0 + 0.9), top(b, y0 + 0.9)) },
    dash: seg(da, db),
    dashLen: Math.hypot(db[0] - da[0], db[1] - da[1]),
  };
}

/** A pipe lying along x: hull of its two end circles, one dim line along its upper front. */
function pipeX(x0: number, x1: number, y: number, z: number, R: number): SolidPaths {
  const pts: Vec2[] = [];
  for (const x of [x0, x1])
    for (let k = 0; k < 24; k++) {
      const t = (k / 24) * Math.PI * 2;
      pts.push(SC.P(x, y + R * Math.cos(t), z + R * Math.sin(t)));
    }
  return { sil: poly(hull(pts)), crease: seg(SC.P(x0 + 0.6, y - 0.6 * R, z + 0.6 * R), SC.P(x1 - 0.6, y - 0.6 * R, z + 0.6 * R)) };
}

/** A cloud: the outer outline of a cluster of circles, centred on its box, in viewBox units at scale 1. */
function cloud(): string {
  const C = [[0, 0, 3.4], [-3.2, 1.1, 2.4], [3.1, 1.2, 2.5], [0.9, -2.3, 2.5], [-1.7, -1.6, 2.1]];
  const pts: Vec2[] = [];
  C.forEach(([cx, cy, r], i) => {
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * Math.PI * 2, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      if (C.every(([ox, oy, or], j) => j === i || Math.hypot(x - ox, y - oy) >= or)) pts.push([x, y]);
    }
  });
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
  pts.sort((p, q) => Math.atan2(p[1] - my, p[0] - mx) - Math.atan2(q[1] - my, q[0] - mx));
  return poly(pts.map(([x, y]) => [(x - mx) * S, (y - my) * S]));
}

/** The lid's hinge axis (world point on it): just above the hopper's back rim. */
export const HINGE: [number, number, number] = [HOPPER.cx, HOPPER.cy + LID_R - 0.4, HOPPER.z1 + 0.7];

const beltIn = slopedBelt();
const hall = roundedBox(SC, HALL, { r: HALL_R, b: 1.6 });
const hallFootprint = rrect(HALL.x0, HALL.y0, HALL.x1, HALL.y1, HALL_R, autoSteps(HALL_R));
const hopperBody = frustum(SC, { cx: HOPPER.cx, cy: HOPPER.cy, R0: HOPPER.R0, R1: HOPPER.R1, z0: 38, z1: HOPPER.z1 });
const mouthRing = circleRing(HOPPER.cx, HOPPER.cy, HOPPER.mouth, 48);
const OUT_DASH_X0 = BELT_OUT.x0 + 1, OUT_DASH_X1 = BELT_OUT.x1 - 2;
const beltOutA = SC.P(OUT_DASH_X0, 0, BELT_OUT.z1), beltOutB = SC.P(OUT_DASH_X1, 0, BELT_OUT.z1);
const beltOutDashLen = Math.hypot(beltOutB[0] - beltOutA[0], beltOutB[1] - beltOutA[1]);
/** Screen units per world unit along the output belt's dash line. */
const beltOutSpw = beltOutDashLen / (OUT_DASH_X1 - OUT_DASH_X0);
// The inner dash line starts a whole number of dash periods (4) before the outer one, so both stay in phase.
const INNER_DASH_X0 = OUT_DASH_X0 - (4 * Math.floor(((OUT_DASH_X0 - BELT_INNER.x0 - 1) * beltOutSpw) / 4)) / beltOutSpw;

/** The column under the hopper's front lip: anything inside it is behind the near wall, so the blob is clipped to the rest. */
function lipClip(): string {
  const lip = ringAt(SC.P, run(mouthRing, SC.front), HOPPER.z1);
  if (lip[0][0] < lip[lip.length - 1][0]) lip.reverse();
  const R = lip[0][0], L = lip[lip.length - 1][0];
  return poly([[-400, -400], [800, -400], [800, 800], [R, 800], ...lip, [L, 800], [-400, 800]]);
}

export const PATHS = {
  hall,
  beltIn: beltIn.paths,
  beltInDash: beltIn.dash,
  beltInDashLen: beltIn.dashLen,
  beltOutDash: seg(beltOutA, beltOutB),
  beltOutSpw,
  beltInnerDash: seg(SC.P(INNER_DASH_X0, 0, BELT_INNER.z1), SC.P(BELT_OUT.x0, 0, BELT_INNER.z1)),
  /** The screen-left jamb's inner edge, receding 4 units into the wall. */
  jambReturn: open([wallPt(END, DOOR.u1, 0, 0), wallPt(END, DOOR.u1, 0, -4), wallPt(END, DOOR.u1, DOOR.top, -4)]),
  /** Hinge barrel along the hopper's back rim: the lid turns about its axis. */
  hinge: pipeX(HOPPER.cx - 4.5, HOPPER.cx + 4.5, HINGE[1], HINGE[2], 1.2),
  hopper: { sil: hopperBody.sil, crease: poly(ringAt(SC.P, mouthRing, HOPPER.z1)) },
  blobClip: lipClip(),
  collars: STACKS.map(({ cx, cy, z1 }) => ({
    sil: cylinder(SC, { cx, cy, R: COLLAR_R, z0: z1 - COLLAR_H, z1 }).sil,
    crease: poly(ringAt(SC.P, circleRing(cx, cy, COLLAR_R - 1.1, 40), z1)),
  })),
  mouths: STACKS.map(({ cx, cy, z1 }) => SC.P(cx, cy, z1 + 1)),
  pipe: pipeX(PIPE.x0, PIPE.x1, PIPE.y, PIPE.z, PIPE.R),
  gauge: wallDisc(FRONT, GAUGE.cx, GAUGE.cz, GAUGE.R, 3.4, 4.6, 0.7),
  gaugeArc: open(wallArc(FRONT, GAUGE.cx, GAUGE.cz, 4.7, -70, 70, 4.65)),
  gaugePin: wallPt(FRONT, GAUGE.cx, GAUGE.cz, 4.7),
  flywheel: wallDisc(FRONT, FLYWHEEL.cx, FLYWHEEL.cz, FLYWHEEL.R, 2, 4, 1),
  flywheelRim: poly(wallArc(FRONT, FLYWHEEL.cx, FLYWHEEL.cz, FLYWHEEL.R - 1.8, 0, 360, 4.05, 48).slice(0, 48)),
  flywheelHub: wallDisc(FRONT, FLYWHEEL.cx, FLYWHEEL.cz, 2.4, 4, 5.2, 0.6),
  panel: wallBox(FRONT, PANEL.x0, PANEL.z0, PANEL.x1, PANEL.z1, 2, 0, 1.4),
  housing: wallBox(END, DOOR.u0 - 1.6, DOOR.top, DOOR.u1 + 1.6, DOOR.top + HOUSING_H, 2, 0, 3),
  jambs: [DOOR.u0 - 0.6, DOOR.u1 + 0.6].map((u) => seg(wallPt(END, u, 0, 0.05), wallPt(END, u, DOOR.top, 0.05))).join(''),
  cloud: cloud(),
  /** Propped open on its hinge. */
  lid: cylinder(
    SC,
    { cx: HOPPER.cx, cy: HOPPER.cy, R: LID_R, z0: HOPPER.z1, z1: HOPPER.z1 + LID_T },
    { b: 1, steps: 40, transform: rotation('x', -LID_OPEN, HINGE) },
  ),
  /** The rolled-up door's bottom bar, peeking under the housing. */
  doorStrip: wallBox(END, DOOR.u0, DOOR_OPEN, DOOR.u1, DOOR.top + 0.4, 1.2, 0, 0.8, 0.6),
  silo: roundedBox(SC, SILO, { r: SILO_R, b: 1.4 }),
  siloSlot: poly(rrect(SLOT.u0, SLOT.v0, SLOT.u1, SLOT.v1, 2, 4).map((q) => wallPt(SILO_FACE, q.u, q.v, 0.05))),
};

/** Fixed opening in the end wall, shared by the interior belt and output avatar clip. */
export const OPENING = poly([
  SC.P(END_X, DOOR.u0, 0),
  SC.P(END_X, DOOR.u1, 0),
  SC.P(END_X, DOOR.u1, DOOR_OPEN),
  SC.P(END_X, DOOR.u0, DOOR_OPEN),
]);

/** Only the factory volume nearer than the avatar can hide it. The wall clears continuously as it exits. */
export function outputWallOccluder(xa: number): string {
  const depth = SC.depth(xa, 0);
  const near: Vec2[] = [];
  for (let i = 0; i < hallFootprint.length; i++) {
    const a = hallFootprint[i], b = hallFootprint[(i + 1) % hallFootprint.length];
    const da = SC.depth(a.u, a.v) - depth, db = SC.depth(b.u, b.v) - depth;
    if (da >= 0) near.push([a.u, a.v]);
    if ((da >= 0) !== (db >= 0)) {
      const t = da / (da - db);
      near.push([a.u + (b.u - a.u) * t, a.v + (b.v - a.v) * t]);
    }
  }
  if (near.length < 3) return '';
  return poly(hull(near.flatMap(([x, y]) => [SC.P(x, y, HALL.z0), SC.P(x, y, HALL.z1)])));
}
