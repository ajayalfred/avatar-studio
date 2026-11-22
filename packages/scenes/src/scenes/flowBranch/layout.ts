/**
 * FlowBranch layout: every world number in one place.
 *
 * World x/y on the ground, z up. At az 135, +x runs top-right → bottom-left
 * and nearer is larger x − y. Two screen-aligned helper axes keep the fork
 * symmetric: û = (1, 1)/√2 points screen-left, v̂ = (1, −1)/√2 points at the
 * viewer (screen-down). `ab(a, b)` turns those into world x/y.
 *
 * The run, top to bottom: a funnel hopper on rail 1's head (top-right);
 * rail 1 falls down-left to a round turn pad on a mast; the ball rolls off
 * the pad's front edge onto the gate, a teeter pinned to the front of the
 * mast and lying across the screen. Its low end rests on the head of branch
 * A (down-left, Hugo's cup) or branch B (down-right, Faye's cup).
 */
import { AVATAR_SIZE, avatarHeight, circ, scene, sceneScale, type Vec3 } from '../../hairline';

const SQ = Math.SQRT1_2;
/** World [x, y] for a point `a` along û (screen-left) and `b` along v̂ (toward the viewer). */
export const ab = (a: number, b: number): [number, number] => [(a + b) * SQ, (a - b) * SQ];

export const BALL_R = 3.4;

export const RAIL_W = 7;
export const RAIL_T = 2.5;
export const RAIL_R = 3;
export const POST_R = 2.2;

/** A straight rail: its head tip at (x, y), running `length` along `heading` (degrees, 0 = +x), top falling z0 → z1. */
export interface RailSpec {
  x: number;
  y: number;
  heading: number;
  length: number;
  z0: number;
  z1: number;
}

/** Ground point `s` along a rail from its head tip. */
export function railXY(r: RailSpec, s: number): [number, number] {
  const h = (r.heading * Math.PI) / 180;
  return [r.x + s * Math.cos(h), r.y + s * Math.sin(h)];
}
export const railTop = (r: RailSpec, s: number): number => r.z0 + ((r.z1 - r.z0) * s) / r.length;

// ── The gate: a teeter lying along û, pinned to the front of the pad's post ─
export const GATE: [number, number] = [0, 0];
/** Top of the teeter at its pivot. */
export const GATE_Z = 28;
export const GATE_HALF = 15;
export const GATE_W = 7.5;
export const GATE_T = 2.5;
/** Rest tilt in degrees; positive puts the A end (screen-left) down. */
export const GATE_TILT = 14;
const TILT_RAD = (GATE_TILT * Math.PI) / 180;
/** Top of the teeter's low end at rest. */
export const GATE_LOW_Z = GATE_Z - GATE_HALF * Math.sin(TILT_RAD);
/** Underside of the teeter's low tip at rest: the branch head sits just below it. */
const GATE_TIP_FLOOR = GATE_LOW_Z - GATE_T * Math.cos(TILT_RAD);

// ── The turn pad behind the gate, at the top of its own post ───────────────
export const PAD_AB: [number, number] = [0, -13];
export const PAD: [number, number] = ab(PAD_AB[0], PAD_AB[1]);
export const PAD_R = 9;
export const PAD_Z = 35;
export const PAD_T = 3;
/** Radius of the ball's turn across the pad (from heading +x to heading v̂). */
export const PAD_TURN_R = 8;

// ── Rail 1 and the hopper on its head ──────────────────────────────────────
const RAIL1_SLOPE = 0.13;
/** Hopper centre, 55 units up-rail of the pad centre. */
export const HOPPER: [number, number] = [PAD[0] - 55, PAD[1]];
const RAIL1_X0 = HOPPER[0] - 5;
const RAIL1_X1 = PAD[0] - PAD_R + 1;
export const RAIL1: RailSpec = {
  x: RAIL1_X0,
  y: PAD[1],
  heading: 0,
  length: RAIL1_X1 - RAIL1_X0,
  z0: PAD_Z + RAIL1_SLOPE * (RAIL1_X1 - RAIL1_X0),
  z1: PAD_Z,
};
/** Where the hopper's axis meets rail 1, from the rail's head tip. */
export const HOPPER_S = HOPPER[0] - RAIL1_X0;
export const HOPPER_Z0 = railTop(RAIL1, HOPPER_S);
export const HOPPER_H = 11;
export const HOPPER_R0 = 4.2;
export const HOPPER_R1 = 9.5;

// ── Branches: from just past each teeter tip to the lip of its cup ─────────
const BRANCH_LEN = 41;
/** Gap between a teeter tip and its branch's head. */
const BRANCH_GAP = 0.6;
export const CUP_H = 13;
export const CUP_R0 = 6.4;
export const CUP_R1 = 8;
export const CUP_FLOOR = 0.8;
/** The rail's tail rests on the cup's rim and reaches this far inside it. */
const RAIL_OVER_RIM = 3;
const BRANCH_Z0 = GATE_TIP_FLOOR - 0.3;
const BRANCH_Z1 = CUP_H + RAIL_T;

/** Teeter tip on each side: +1 is A (screen-left), −1 is B (screen-right). */
export const tipXY = (side: 1 | -1): [number, number] => ab(side * GATE_HALF, 0);

function branch(side: 1 | -1): RailSpec {
  const [tx, ty] = tipXY(side);
  return side > 0
    ? { x: tx + BRANCH_GAP, y: ty, heading: 0, length: BRANCH_LEN, z0: BRANCH_Z0, z1: BRANCH_Z1 }
    : { x: tx, y: ty - BRANCH_GAP, heading: -90, length: BRANCH_LEN, z0: BRANCH_Z0, z1: BRANCH_Z1 };
}
export const BRANCH_A = branch(1);
export const BRANCH_B = branch(-1);

const cupAt = (r: RailSpec): [number, number] => railXY(r, r.length - RAIL_OVER_RIM + CUP_R1);
export const CUP_A = cupAt(BRANCH_A);
export const CUP_B = cupAt(BRANCH_B);

// ── Posts: each stands under what it holds ─────────────────────────────────
export interface PostSpec {
  cx: number;
  cy: number;
  z1: number;
}
const BRANCH_POST_S = 4;
const branchPost = (r: RailSpec): PostSpec => {
  const [cx, cy] = railXY(r, BRANCH_POST_S);
  return { cx, cy, z1: railTop(r, BRANCH_POST_S) - RAIL_T };
};
/** The pad's post doubles as the mast the gate is pinned to: it stands directly behind the pivot. */
export const POSTS = {
  hopper: { cx: HOPPER[0], cy: HOPPER[1], z1: HOPPER_Z0 - RAIL_T },
  mast: { cx: PAD[0], cy: PAD[1], z1: PAD_Z - PAD_T },
  a: branchPost(BRANCH_A),
  b: branchPost(BRANCH_B),
} satisfies Record<string, PostSpec>;

// ── Cast: Hugo beside cup A, Faye beside cup B ─────────────────────────────
export const AV = AVATAR_SIZE;
const CAST_DA = 17;
const CAST_DB = -10;
const castAt = (cup: [number, number], side: 1 | -1): Vec3 => {
  const a = (cup[0] + cup[1]) * SQ, b = (cup[0] - cup[1]) * SQ;
  const [x, y] = ab(a + side * CAST_DA, b + CAST_DB);
  return [x, y, 0];
};
export const HUGO_AT = castAt(CUP_A, 1);
export const FAYE_AT = castAt(CUP_B, -1);
/** Highest hop, for the camera fit. */
export const HOP_MAX = 7;

// ── Camera ─────────────────────────────────────────────────────────────────
export const SCALE = sceneScale(2.3);

const ringPoints = (cx: number, cy: number, R: number, z: number): Vec3[] =>
  circ(R, 24).map((q): Vec3 => [cx + q.u, cy + q.v, z]);

/** Fitted to the hopper's mouth, both cups, every post foot, and both heads at the top of a hop. */
export const SC = scene(135, SCALE, [
  ...ringPoints(HOPPER[0], HOPPER[1], HOPPER_R1, HOPPER_Z0 + HOPPER_H),
  ...ringPoints(RAIL1.x, RAIL1.y, RAIL_W / 2, RAIL1.z0),
  ...ringPoints(CUP_A[0], CUP_A[1], CUP_R1, 0),
  ...ringPoints(CUP_B[0], CUP_B[1], CUP_R1, 0),
  ...[HUGO_AT, FAYE_AT].flatMap(([x, y]): Vec3[] => [
    [x, y, 0],
    [x, y, HOP_MAX + avatarHeight(AV, SCALE)],
  ]),
]);
