/*
 * Canvas · Mural Board: world layout and camera. Pure numbers, no React.
 *
 * World: the board stands upright along x (top-right → bottom-left at az 135)
 * on two legs and two feet, its face at y = 0 turned toward the viewer (−y).
 * The floor in front of it holds the tile stack, with Ziggy and Bibi either
 * side of it on the screen-horizontal line through the stack.
 *
 * Ground points are placed on screen-aligned axes where it helps: u runs left,
 * w runs toward the viewer. At az 135, x = (u + w) / √2, y = (u − w) / √2,
 * and paint order (x − y) is simply w.
 */
import { AVATAR_SIZE, avatarHeight, corners, rrect, scene, sceneScale, zForScreenPx, type Vec2, type Vec3 } from '../../hairline';

export const S = sceneScale(3.5);
export const AVATAR = AVATAR_SIZE;

const uw = (u: number, w: number): Vec2 => [(u + w) / Math.SQRT2, (u - w) / Math.SQRT2];

/** A tile: u along x, v up the board (or along y when lying flat), t thick. */
export const TILE = { w: 22, h: 15, t: 2, r: 3 };
const GAP = 3;
const MARGIN = 3;
const HALF_W = TILE.w + GAP / 2 + MARGIN;

/** The board slab: face at y = 0, back at y = t. */
export const BOARD = { x0: -HALF_W, x1: HALF_W, z0: 7, z1: 7 + 2 * TILE.h + GAP + 2 * MARGIN, t: 3, r: 6 };

/** Slot centres on the face, in send order: top-left, top-right, bottom-left, bottom-right (screen; left is +x). */
const COL_X = TILE.w / 2 + GAP / 2;
const ROW_Z = [BOARD.z1 - MARGIN - TILE.h / 2, BOARD.z0 + MARGIN + TILE.h / 2];
export const SLOTS: Vec3[] = [
  [COL_X, 0, ROW_Z[0]],
  [-COL_X, 0, ROW_Z[0]],
  [COL_X, 0, ROW_Z[1]],
  [-COL_X, 0, ROW_Z[1]],
];
/** [column, row] on screen, for the stagger by distance. */
export const GRID: Vec2[] = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];

export const FOOT = { hx: 2.6, y0: -1, y1: 6, h: 2.6 };
export const LEG = { R: 1.3, y: BOARD.t / 2 };
export const LEG_XS = [-17, 17];

/** The stack sits on the floor centred under the board on screen; tile i lies at level 3 − i, so tile 0 is on top. */
const STACK_UW: Vec2 = [1.2, 30];
export const STACK_AT = uw(...STACK_UW);
const NUDGE: Vec2[] = [
  [-0.3, -0.2],
  [0.4, 0.5],
  [-0.5, 0.3],
  [0.6, -0.4],
];
export const STACKED: Vec3[] = NUDGE.map(([dx, dy], i) => [STACK_AT[0] + dx, STACK_AT[1] + dy, (3 - i) * TILE.t]);

/** Ziggy stands screen-left of the stack, Bibi screen-right, at the stack's depth. */
const SIDE = 24;
export const ZIGGY_AT: Vec3 = [...uw(STACK_UW[0] + SIDE, STACK_UW[1]), 0];
export const BIBI_AT: Vec3 = [...uw(STACK_UW[0] - SIDE, STACK_UW[1]), 0];

/** Highest the cheer lifts an avatar, in viewBox units. */
export const CHEER_LIFT = 11;

// ---------------------------------------------------------------------------
// Camera: fitted to the drawn rounds (not their sharp bounding corners, which
// would centre the figure high): the board, its feet, each stacked tile from
// its landing dip to its top, and both avatars at the top of the cheer hop
// (canvas width either side of the feet).
// ---------------------------------------------------------------------------

/** World units a tile sinks below its stack level as it lands home, before settling. */
export const HOME_DIP = 0.5;
const boardRound = rrect(BOARD.x0, BOARD.z0, BOARD.x1, BOARD.z1, BOARD.r, 8);
const tileRound = rrect(-TILE.w / 2, -TILE.h / 2, TILE.w / 2, TILE.h / 2, TILE.r, 4);

function spriteFit([x, y]: Vec3): Vec3[] {
  const u = (x + y) / Math.SQRT2, w = (x - y) / Math.SQRT2;
  const top = avatarHeight(AVATAR, S) + zForScreenPx(CHEER_LIFT, S);
  const half = AVATAR / 2 / S;
  return [
    [...uw(u + half, w), top],
    [...uw(u - half, w), top],
    [...uw(u + half, w), 0],
    [...uw(u - half, w), 0],
  ];
}

const FIT: Vec3[] = [
  ...boardRound.flatMap((q): Vec3[] => [
    [q.u, 0, q.v],
    [q.u, BOARD.t, q.v],
  ]),
  ...LEG_XS.flatMap((x) => corners({ x0: x - FOOT.hx, y0: FOOT.y0, x1: x + FOOT.hx, y1: FOOT.y1, z0: 0, z1: FOOT.h })),
  ...STACKED.flatMap(([x, y, z]) =>
    tileRound.flatMap((q): Vec3[] => [
      [x + q.u, y + q.v, z - HOME_DIP],
      [x + q.u, y + q.v, z + TILE.t],
    ]),
  ),
  ...spriteFit(ZIGGY_AT),
  ...spriteFit(BIBI_AT),
];

/** Centred on the tile's true middle: the figure fills it, so the usual optical drop would clip the stack's margin. */
export const SC = scene(135, S, FIT, 200, 140);
