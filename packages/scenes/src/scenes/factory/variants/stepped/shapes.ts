import {
  cylinder,
  frustum,
  open,
  plate,
  poly,
  rrect,
  roundedBox,
  seg,
  type RigidTransform,
  type SolidPaths,
  type Vec2,
} from '../../../../hairline';
import { FRONT, onFrontWall, wallBox, wallPt } from '../../shapes';
import {
  ANNEX,
  ANNEX_R,
  BAND,
  BAND_AT,
  BAND_H,
  BAND_R,
  CHIMNEYS,
  CHIMNEY_R,
  CRATE,
  DOCK,
  DOCKS,
  FLARE_H,
  FLARE_R,
  PANE_WALK,
  PLINTH,
  PLINTH_R,
  RAIL_Z,
  REAR,
  REAR_R,
  REAR_WIN,
  ROLL,
  SC,
  TIER_TOP,
  VENT,
} from './layout';

/** A closed rounded outline on a wall plane (u, v), offset w out of it. */
export const wallOutline = (T: RigidTransform, u0: number, v0: number, u1: number, v1: number, r: number, w = 0.05): string =>
  poly(rrect(u0, v0, u1, v1, r, 3).map((q) => wallPt(T, q.u, q.v, w)));

/** One straight mullion or slat on a wall plane. */
export const wallLine = (T: RigidTransform, u0: number, v0: number, u1: number, v1: number, w = 0.05): string =>
  seg(wallPt(T, u0, v0, w), wallPt(T, u1, v1, w));

const ANNEX_FACE = onFrontWall(ANNEX.y0);
const REAR_FACE = onFrontWall(REAR.y0);

// ---------------------------------------------------------------- plinth, hall, rear tier
export const PLINTH_PATHS: SolidPaths = plate(SC, PLINTH, { r: PLINTH_R });
export const REAR_PATHS: SolidPaths = roundedBox(SC, REAR, { r: REAR_R, b: 1.4 });

/** Front band: a rounded outline with one vertical and one horizontal mullion, so six panes read as a grid. */
const cw = (BAND.u1 - BAND.u0) / BAND.cols;
const ch = (BAND.v1 - BAND.v0) / BAND.rows;
export const BAND_LINES: string =
  wallOutline(FRONT, BAND.u0, BAND.v0, BAND.u1, BAND.v1, 1.2) +
  Array.from({ length: BAND.cols - 1 }, (_, k) => wallLine(FRONT, BAND.u0 + (k + 1) * cw, BAND.v0, BAND.u0 + (k + 1) * cw, BAND.v1)).join('') +
  Array.from({ length: BAND.rows - 1 }, (_, k) => wallLine(FRONT, BAND.u0, BAND.v0 + (k + 1) * ch, BAND.u1, BAND.v0 + (k + 1) * ch)).join('');

/** The chaser's lit outline for pane j: its cell, inset so it sits inside the mullions. */
export function paneCell(j: number): string {
  const [c, r] = PANE_WALK[j];
  const u0 = BAND.u0 + c * cw, v0 = BAND.v0 + r * ch;
  return wallOutline(FRONT, u0 + 0.8, v0 + 0.8, u0 + cw - 0.8, v0 + ch - 0.8, 0.8);
}
export const PANE_CELLS: string[] = PANE_WALK.map((_, j) => paneCell(j));

/** The rolled-up door's frame and its three slats. */
export const ROLL_LINES: string =
  wallOutline(FRONT, ROLL.u0, ROLL.v0, ROLL.u1, ROLL.v1, 0.8) +
  [1, 2, 3].map((k) => {
    const v = ROLL.v0 + (k * (ROLL.v1 - ROLL.v0)) / 4;
    return wallLine(FRONT, ROLL.u0 + 0.6, v, ROLL.u1 - 0.6, v);
  }).join('');
/** The drum that holds the rolled door, standing proud of the wall above it. */
export const DRUM_PATHS: SolidPaths = wallBox(FRONT, ROLL.u0 - 0.6, ROLL.v1, ROLL.u1 + 0.6, ROLL.v1 + ROLL.drumH, 0.9, 0, 1.0, 0.6);

/** The rear tier's one two-pane window: a frame and a single mullion, on its front face. */
export const REAR_WINDOW: string =
  wallOutline(REAR_FACE, REAR_WIN.u0, REAR_WIN.v0, REAR_WIN.u1, REAR_WIN.v1, 0.8) +
  wallLine(REAR_FACE, (REAR_WIN.u0 + REAR_WIN.u1) / 2, REAR_WIN.v0, (REAR_WIN.u0 + REAR_WIN.u1) / 2, REAR_WIN.v1);

// ---------------------------------------------------------------- stacks
export interface StackPaths {
  shaft: SolidPaths;
  bands: SolidPaths[];
  flare: SolidPaths;
}

/** Each chimney: a slim shaft, two bands it would really have, and a flared mouth. */
export const STACK_PATHS: StackPaths[] = CHIMNEYS.map(({ cx, cy, top }) => {
  const h = top - TIER_TOP;
  return {
    shaft: cylinder(SC, { cx, cy, R: CHIMNEY_R, z0: TIER_TOP, z1: top - FLARE_H }, { b: 0.5 }),
    bands: BAND_AT.map((f) => cylinder(SC, { cx, cy, R: BAND_R, z0: TIER_TOP + f * h, z1: TIER_TOP + f * h + BAND_H }, { b: 0.6 })),
    flare: frustum(SC, { cx, cy, R0: CHIMNEY_R, R1: FLARE_R, z0: top - FLARE_H, z1: top }, { b: 0.5 }),
  };
});

/** Where each puff leaves its mouth: chimney A, chimney B, then the vent. */
export const MOUTHS: Vec2[] = [
  ...CHIMNEYS.map(({ cx, cy, top }) => SC.P(cx, cy, top + 1)),
  SC.P(VENT.cx, VENT.cy, VENT.z1 + VENT.lipH + 0.5),
];

// ---------------------------------------------------------------- vent, crate, annex
export const VENT_PATHS = {
  body: cylinder(SC, { cx: VENT.cx, cy: VENT.cy, R: VENT.R, z0: VENT.z0, z1: VENT.z1 }, { b: 0.5 }),
  lip: frustum(SC, { cx: VENT.cx, cy: VENT.cy, R0: VENT.R, R1: VENT.lipR, z0: VENT.z1, z1: VENT.z1 + VENT.lipH }, { b: 0.5 }),
};
export const CRATE_PATHS: SolidPaths = roundedBox(SC, CRATE, { r: 0.8, b: 0.6 });
export const ANNEX_PATHS: SolidPaths = roundedBox(SC, ANNEX, { r: ANNEX_R, b: 0.9 });

/** The annex's two dock doors (a frame and a slat each) and its railing: posts and two rails on the visible roof edges. */
const fy = ANNEX.y0 + 0.4, rx = ANNEX.x1 - 0.4;
/** n evenly spaced values from a to b, inclusive. */
const spread = (a: number, b: number, n: number): number[] => Array.from({ length: n }, (_, k) => a + ((b - a) * k) / (n - 1));
const posts = spread(ANNEX.x0 + 1, ANNEX.x1 - 1, 5).map((x) => seg(SC.P(x, fy, ANNEX.z1), SC.P(x, fy, RAIL_Z)));
const sidePosts = spread(ANNEX.y0 + 1, ANNEX.y1 - 1, 3).map((y) => seg(SC.P(rx, y, ANNEX.z1), SC.P(rx, y, RAIL_Z)));
export const ANNEX_LINES: string =
  DOCKS.map((d) => wallOutline(ANNEX_FACE, d.u0, DOCK.v0, d.u1, DOCK.v1, 0.6) + wallLine(ANNEX_FACE, d.u0 + 0.8, 4, d.u1 - 0.8, 4)).join('') +
  open([SC.P(ANNEX.x0 + 1, fy, RAIL_Z), SC.P(ANNEX.x1 - 1, fy, RAIL_Z)]) +
  open([SC.P(rx, ANNEX.y0 + 1, RAIL_Z), SC.P(rx, ANNEX.y1 - 1, RAIL_Z)]) +
  posts.join('') +
  sidePosts.join('');
