import { FRONT, onFrontWall, wallPt } from '../../shapes';
import { ROOF_Z, WALL_Y } from '../../layout';
import {
  EASE_FALL,
  EASE_GLIDE,
  EASE_LIFT,
  autoSteps,
  poly,
  rrect,
  sampleKeys,
  seg,
  type Bounds,
  type MotionKey,
  type RigidTransform,
  type SolidPaths,
  type Vec2,
} from '../../../../hairline';

/*
 * Works: the window band on the long front wall and the drivetrain behind it.
 * Wall coordinates are (u, v) = (world x, world z) on a plane at world y; a
 * smaller y is nearer the viewer. The hall footprint and height, the hopper,
 * the feed, the output belt, the door and the dispatch box are shipped as they are.
 */

/** The horizontal window band, in wall coordinates. Its lintel is the 7 units of wall below the roof. */
export const WINDOW = { u0: -28, u1: 30, v0: 2.5, v1: 31, r: 2.5 };
/** The machinery planes, in world y: each stands behind the wall face (y = WALL_Y). */
export const PLANE_Y = { gears: WALL_Y + 5, cam: WALL_Y + 4.2, ram: WALL_Y + 3 };
export const GEAR_PLANE = onFrontWall(PLANE_Y.gears);
export const CAM_PLANE = onFrontWall(PLANE_Y.cam);
export const RAM_PLANE = onFrontWall(PLANE_Y.ram);

/** The screen point of a wall-coordinate point on a plane. */
export const at = (T: RigidTransform, u: number, v: number): Vec2 => wallPt(T, u, v, 0);
/** A closed polygon on a plane from wall-coordinate points. */
export const onPlane = (T: RigidTransform, pts: Vec2[]): string => poly(pts.map(([u, v]) => at(T, u, v)));
/** The window opening on the wall, closed. Everything behind the wall is clipped to it. */
export const WINDOW_PATH = poly(rrect(WINDOW.u0, WINDOW.v0, WINDOW.u1, WINDOW.v1, WINDOW.r, 4).map((q) => at(FRONT, q.u, q.v)));

/** A rounded flat plate on a plane: its outline, and one inset crease. */
export function plateOn(T: RigidTransform, u0: number, v0: number, u1: number, v1: number, r: number, b: number): SolidPaths {
  const n = autoSteps(r);
  return {
    sil: poly(rrect(u0, v0, u1, v1, r, n).map((q) => at(T, q.u, q.v))),
    crease: poly(rrect(u0 + b, v0 + b, u1 - b, v1 - b, Math.max(0.3, r - b), n).map((q) => at(T, q.u, q.v))),
  };
}

/** A circle on a plane, as points. */
export function circlePoints(u: number, v: number, R: number, n = 40): Vec2[] {
  const out: Vec2[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    out.push([u + R * Math.cos(a), v + R * Math.sin(a)]);
  }
  return out;
}

// ---------------------------------------------------------------- gears
/** Module (tooth pitch / π). Gears of 8 and 12 teeth mesh at the sum of their pitch radii: 5.6 + 8.4 = 14 units. */
export const MODULE = 1.4;
/** The gear row's height, world z. */
export const GEAR_V = 18;
/** Driver (turns 3 a loop, clockwise), idler (2 a loop, counter-clockwise) and cam gear (3, clockwise, shares the cam's shaft). */
export const DRIVER = { u: -16, teeth: 8 };
export const IDLER = { u: -2, teeth: 12 };
export const CAM_GEAR = { u: 12, teeth: 8 };

/** Tooth outline of a gear with one tooth centred on `phase`; rounded tips and flanks, one sample per 1/16 pitch. */
export function gearPoints(u: number, v: number, teeth: number, phase: number): Vec2[] {
  const pitch = (2 * Math.PI) / teeth, rp = (teeth * MODULE) / 2;
  const rTip = rp + MODULE, rRoot = rp - 1.25 * MODULE;
  const out: Vec2[] = [];
  for (let k = 0; k < teeth * 16; k++) {
    const a = (k / 16) * pitch;
    let f = a - phase;
    f -= pitch * Math.round(f / pitch);
    const m = Math.abs(f), tip = pitch / 8, base = pitch / 4;
    const s = m <= tip ? 1 : m >= base ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * (m - tip)) / (base - tip));
    const r = rRoot + (rTip - rRoot) * s;
    out.push([u + r * Math.cos(a), v + r * Math.sin(a)]);
  }
  return out;
}

// ---------------------------------------------------------------- cam and press
/** One lobe per half turn (two per turn), so the press strikes once for every blob. u runs 0 → 1 across a lobe: 0 is the strike's contact. */
export const LOBE: MotionKey[] = [
  [0, 0],
  [0.07, 0.18, EASE_LIFT],
  [0.17, 0, EASE_GLIDE],
  [0.6, 1, EASE_GLIDE],
  [0.78, 1.08, EASE_GLIDE],
  [0.9, 1, EASE_LIFT],
  [1, 0, EASE_FALL],
];
export const lobe = (u: number): number => sampleKeys(u, LOBE);

/** The cam's radius: R0 at contact, lift at the top of the lobe. */
export const CAM = { R0: 1.8, lift: 2.4 };
/** The striker head: its base sits `base` above the gear centre at rest, and it is `w` wide. */
export const HEAD = { base: 4.6, h: 2, w: 6.6, rodW: 2.2 };

/** A cam outline at lobe phase `phase` (the angle of the lobe's start). */
export function camPoints(u: number, v: number, phase: number, n = 96): Vec2[] {
  const out: Vec2[] = [];
  for (let k = 0; k < n; k++) {
    const b = (k / n) * Math.PI * 2;
    const f = (b - phase) / Math.PI;
    const r = CAM.R0 + CAM.lift * lobe(f - Math.floor(f));
    out.push([u + r * Math.cos(b), v + r * Math.sin(b)]);
  }
  return out;
}

/** The ram: a rod riding the cam's rim and a striker head above it, both on the cam plane. */
export function ramPlates(rodL: number, headL: number): { rod: SolidPaths; head: SolidPaths } {
  const cu = CAM_GEAR.u;
  const rodBottom = GEAR_V + CAM.R0 + CAM.lift * rodL;
  const headBottom = GEAR_V + HEAD.base + CAM.lift * headL;
  return {
    rod: plateOn(RAM_PLANE, cu - HEAD.rodW / 2, rodBottom, cu + HEAD.rodW / 2, headBottom + 0.5, 0.6, 0.5),
    head: plateOn(RAM_PLANE, cu - HEAD.w / 2, headBottom, cu + HEAD.w / 2, headBottom + HEAD.h, 0.8, 0.5),
  };
}

// ---------------------------------------------------------------- transfer
/** The short inner transfer: a belt under the gears that runs toward the output door, clipped at the window's right edge. */
export const BELT = { u0: -26, u1: 28, v0: 4, v1: 7.4, r: 1.2 };
export const BELT_V = 5.7;
export const BELT_PLATE = plateOn(GEAR_PLANE, BELT.u0, BELT.v0, BELT.u1, BELT.v1, BELT.r, 0.8);
/** Its dash line, and the screen units per world unit along it. */
export const BELT_DASH = seg(at(GEAR_PLANE, BELT.u0 + 1, BELT_V), at(GEAR_PLANE, BELT.u1 - 1, BELT_V));
export const BELT_SPW = (() => {
  const a = at(GEAR_PLANE, BELT.u0 + 1, BELT_V), b = at(GEAR_PLANE, BELT.u1 - 1, BELT_V);
  return Math.hypot(b[0] - a[0], b[1] - a[1]) / (BELT.u1 - BELT.u0 - 2);
})();

// ---------------------------------------------------------------- roof
/** One clean equipment housing on the flat roof, under the hopper's side and clear of the door. */
export const ROOF_HOUSING: Bounds = { x0: -8, y0: -15, x1: 14, y1: -4, z0: ROOF_Z, z1: 44 };
/** The single stack, with its collar. */
export const STACK = { cx: 26, cy: 10, R: 3.2, collar: 4.1, z0: ROOF_Z, z1: 58 };
