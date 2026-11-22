/*
 * Canvas · Mural Board: path builders. Static strings for the board, and
 * functions of the one animated number that reshapes a tile: its flip angle.
 */
import {
  circ,
  open,
  path3,
  poly,
  rotation,
  rrect,
  transformedPrism,
  translateRing,
  type Ring,
  type SceneLike,
  type SolidPaths,
  type Vec2,
  type Vec3,
} from '../../hairline';
import { BOARD, SC, SLOTS, TILE } from './layout';

// ---------------------------------------------------------------------------
// Board: a thin rounded slab stood upright. Built flat in (x, z) with its
// thickness on the local z axis, then turned 90° about x so the face lands at
// y = 0 facing the viewer. The crease is the face's top and near-end edge.
// ---------------------------------------------------------------------------

const UPRIGHT = rotation('x', 90);
const boardRing = rrect(BOARD.x0, BOARD.z0, BOARD.x1, BOARD.z1, BOARD.r, 8);

export const BOARD_PATHS: SolidPaths = transformedPrism(SC, boardRing, boardRing, -BOARD.t, 0, UPRIGHT);

/** The faint 2 × 2 layout: each slot's outline on the face, as dim creases. */
export const SLOT_PATHS: string = SLOTS.map(([x, , z]) =>
  path3(
    SC.P,
    rrect(x - TILE.w / 2, z - TILE.h / 2, x + TILE.w / 2, z + TILE.h / 2, TILE.r, 4).map((q): Vec3 => [q.u, 0, q.v]),
    true,
  ),
).join('');

/** The board's screen box, for the frame wipe. */
const BOARD_BOX = (() => {
  const pts = boardRing.flatMap((q) => [SC.P(q.u, 0, q.v), SC.P(q.u, BOARD.t, q.v)]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
})();

/**
 * The clip that wipes the frame's bright copy on, left to right, as f goes
 * 0 → 1: its trailing edge stays pinned left of the board and its slanted
 * leading edge runs past the right, so at 1 the whole outline is lit.
 */
export function frameWipe(f: number): string {
  const { left, right, top, bottom } = BOARD_BOX;
  const x0 = left - 4, k = (bottom - top) * 0.18;
  const lead = x0 - k + f * (right + 4 - x0 + 2 * k);
  return poly([
    [x0, top - 4],
    [Math.max(x0, lead + k), top - 4],
    [Math.max(x0, lead - k), bottom + 4],
    [x0, bottom + 4],
  ]);
}

// ---------------------------------------------------------------------------
// Tiles: a rounded slab in its own frame (u along x, v up the face, thickness
// on local z), drawn about its back-face centre and flipped by theta about x.
// Glyphs are strokes on the front face in (gx, gy): gx is screen-right on the
// board (−u), gy is up (v). Strokes only, no text.
// ---------------------------------------------------------------------------

const LOCAL: SceneLike = { C: SC.C, P: SC.offset, front: SC.front };
const TILE_RING = rrect(-TILE.w / 2, -TILE.h / 2, TILE.w / 2, TILE.h / 2, TILE.r, 4);

type Glyph = { pts: Vec2[]; closed: boolean }[];
const ringPts = (ring: Ring): Vec2[] => ring.map((q) => [q.u, q.v]);
const box = (x0: number, y0: number, x1: number, y1: number, r: number) => ({ pts: ringPts(rrect(x0, y0, x1, y1, r, 2)), closed: true });
const line = (a: Vec2, b: Vec2) => ({ pts: [a, b], closed: false });

/** Chart, doc, profile card, table: one per tile, in send order, each at least 2 units inside the tile's edge. */
const GLYPHS: Glyph[] = [
  [box(-7.0, -4.8, -3.4, 0.5, 0.6), box(-1.8, -4.8, 1.8, 4.9, 0.6), box(3.4, -4.8, 7.0, 2.3, 0.6)],
  [line([-7.5, 3.6], [7.5, 3.6]), line([-7.5, 0.2], [7.5, 0.2]), line([-7.5, -3.2], [3.0, -3.2])],
  [
    { pts: ringPts(translateRing(circ(3.3, 28), -4.6, 0.4)), closed: true },
    line([0.4, 2.1], [7.9, 2.1]),
    line([0.4, -1.4], [5.6, -1.4]),
  ],
  [
    box(-7.8, -5.0, 7.8, 5.0, 1),
    line([-7.8, 1.7], [7.8, 1.7]),
    line([-7.8, -1.7], [7.8, -1.7]),
    line([-1.8, 5.0], [-1.8, -5.0]),
  ],
];

export interface TilePaths extends SolidPaths {
  glyph: string;
}

/** Tile i's silhouette, crease and glyph at flip angle theta, as screen offsets from its back-face centre. */
export function tilePaths(i: number, theta: number): TilePaths {
  const T = rotation('x', theta);
  const solid = transformedPrism(LOCAL, TILE_RING, TILE_RING, 0, TILE.t, T);
  const on = ([gx, gy]: Vec2): Vec2 => {
    const p = T.point([-gx, gy, TILE.t]);
    return SC.offset(p[0], p[1], p[2]);
  };
  const glyph = GLYPHS[i].map(({ pts, closed }) => (closed ? poly(pts.map(on)) : open(pts.map(on)))).join('');
  return { ...solid, glyph };
}
