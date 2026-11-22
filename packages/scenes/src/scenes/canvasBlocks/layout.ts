/**
 * Canvas · Layout Blocks geometry: a rounded mat (the canvas) with a dot
 * grid, four low tiles, the two layouts they snap between, and where Otto
 * and Squircle stand. World units, z up. At az 135, +x runs toward the
 * viewer's lower left and +y toward the upper left, so the back row is +y.
 */
import { avatarHeight, corners, scene, type Bounds, type Rect, type Vec3 } from '../../hairline';

export const S = 2.65;
/** Avatar size in viewBox units. */
export const AV = 52;

export const Z_MAT = 4;
export const MAT: Bounds = { x0: -48, x1: 48, y0: -44, y1: 44, z0: 0, z1: Z_MAT };
export const MAT_R = 12;

export const A = 0;
export const B = 1;
export const C = 2;
export const D = 3;
/** Tile heights above the mat; uneven on purpose. */
export const HEIGHT = [8, 7, 7.5, 6.5];
export const BLOCK_R = 6;
export const BLOCK_B = 1.4;
/** How high B hops to clear the others, and how high the others lift to shift. */
export const LIFT_HOP = 13;
export const LIFT_SHIFT = 3;

/** Layout A, the sidebar icon: a 2×2 grid. Back row A (far end), B (near end); front row C, D. */
export const LAYOUT_A: Rect[] = [
  { x0: -42, x1: -2, y0: 2, y1: 38 },
  { x0: 2, x1: 42, y0: 2, y1: 38 },
  { x0: -42, x1: -2, y0: -38, y1: -2 },
  { x0: 2, x1: 42, y0: -38, y1: -2 },
];

/** Front-row thirds in layout B: the row's 84 units less two 4-unit gutters. */
const THIRD = (84 - 2 * 4) / 3;

/** Layout B: A spans the back row; C and D part and B drops into the front row between them. */
export const LAYOUT_B: Rect[] = [
  { x0: -42, x1: 42, y0: 2, y1: 38 },
  { x0: -THIRD / 2, x1: THIRD / 2, y0: -38, y1: -2 },
  { x0: -42, x1: -42 + THIRD, y0: -38, y1: -2 },
  { x0: 42 - THIRD, x1: 42, y0: -38, y1: -2 },
];

/** Otto stands on the ground behind A's far end; Squircle beyond the back row's near end. */
export const OTTO_X = -56;
export const OTTO_Y = 23;
export const SQUIRCLE_X = 63;
export const SQUIRCLE_Y = 17;
/** Where Squircle hops to before nudging A's near end. */
export const SQUIRCLE_NUDGE_X = 56;

/** A canvas dot grid on the mat, landing in the margins and gutters of layout A. */
const DOT_X = [-45, -30, -15, 0, 15, 30, 45];
const DOT_Y = [-41, -27.33, -13.67, 0, 13.67, 27.33, 41];
export const DOTS: Vec3[] = DOT_X.flatMap((x) => DOT_Y.map((y): Vec3 => [x, y, Z_MAT])).filter(
  ([x, y]) => !(Math.abs(x) === 45 && Math.abs(y) === 41),
);

const HEAD = avatarHeight(AV, S);
/** World offset along (1, 1, 0) that moves a point AV·0.4 viewBox units sideways on screen. */
const SIDE = (AV * 0.4) / (2 * S * Math.SQRT1_2);
const avatarBox = (x: number, y: number, lift: number): Vec3[] => [
  [x + SIDE, y + SIDE, 0],
  [x - SIDE, y - SIDE, 0],
  [x + SIDE, y + SIDE, lift + HEAD],
  [x - SIDE, y - SIDE, lift + HEAD],
];

/** Fitted to the mat, B at the top of its hop, A at full stretch, and both avatars mid-hop. */
export const SC = scene(135, S, [
  ...corners(MAT),
  ...corners({ ...LAYOUT_A[B], z0: Z_MAT, z1: Z_MAT + LIFT_HOP + HEIGHT[B] }),
  ...corners({ ...LAYOUT_B[A], x1: 46, z0: Z_MAT, z1: Z_MAT + HEIGHT[A] + 1 }),
  ...avatarBox(OTTO_X, OTTO_Y, 3.5),
  ...avatarBox(SQUIRCLE_X, SQUIRCLE_Y, 4.5),
]);
