import type { Rect, Vec3 } from '../../../../hairline';
import { ROOF_Z, WALL_Y } from '../../layout';

/*
 * Refined Factory: the machinery's world plan. The camera (SC), hall footprint, hopper, silo, input
 * and output belts, door, housing and dispatch box are the shipped ones, re-exported unchanged. Only
 * the roof teeth, stacks, front-wall machinery, presses and the drive belt linking them are new.
 */
export { BELT_OUT, DISPATCH, DISPATCH_R, END_X, HALL, ROOF_Z, S, SC, WALL_Y } from '../../layout';

/** Sawtooth bays: the same three, a gentler slope (12 run, 10 rise) so the roof reads lower and sleeker. */
export const TOOTH_Z = 48;
export const TEETH: { foot: Rect; top: Rect }[] = [-18, 0, 18].map((x0) => ({
  foot: { x0, y0: -8, x1: x0 + 18, y1: 12 },
  top: { x0: x0 + 12, y0: -8, x1: x0 + 18, y1: 12 },
}));

/** Two slimmer stacks behind the bays; each breathes smoke with its nearest press. */
export const STACKS = [
  { cx: -10, cy: 18, z1: 62 },
  { cx: 10, cy: 18, z1: 57 },
];
export const STACK_R = 3.6;
export const COLLAR = { R: 4.5, H: 2.2 };

/** Roof beacon on the last ridge. */
export const BEACON = { cx: 33, cy: 2, z0: TOOTH_Z };

/** The flywheel, gauge and control panel stand on the front wall; the wheel's face is 3 units out. */
export const FACE_W = 3;
export const FACE_Y = WALL_Y - FACE_W;
export const WHEEL = { cx: -17, cz: 19, R: 9 };
export const GAUGE = { cx: 0, cz: 21, R: 5.6 };
export const PANEL = { x0: 9, x1: 25, z0: 3, z1: 25 };
/** Five chaser dots down a column, intake at the top, the door end at the bottom. */
export const DOT_X = 17;
export const DOT_Z = [22, 17.8, 13.6, 9.4, 5.2];
export const LED = { x: 11, z: 22 };

/** Four presses on the roof, in a row along the drive belt. */
export const PISTON_X = [-4, 8, 20, 32];
export const PISTON_Y = -16;
export const SLEEVE_Z = 44.5;
export const CAP_Z = 45.3;
export const CAP_H = 2.6;
export const PISTON_MID = 6.2;
export const PISTON_AMP = 5;

/**
 * The drive belt: off the top of the wheel, along the wheel's face, up the wall at the first press, then
 * along the roof row. The presses sit on it, so the belt shows between them.
 */
const BELT_Z = WHEEL.cz + WHEEL.R + 0.4;
const ROOF_BELT_Z = ROOF_Z + 0.5;
const BEND_X = PISTON_X[0];
export const DRIVE: Vec3[] = [
  [WHEEL.cx, FACE_Y, BELT_Z],
  [BEND_X, FACE_Y, BELT_Z],
  [BEND_X, FACE_Y, ROOF_BELT_Z],
  [BEND_X, PISTON_Y, ROOF_BELT_Z],
  [PISTON_X[3] + 2, PISTON_Y, ROOF_BELT_Z],
];

const legLength = (a: Vec3, b: Vec3) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const toBend = legLength(DRIVE[0], DRIVE[1]) + legLength(DRIVE[1], DRIVE[2]) + legLength(DRIVE[2], DRIVE[3]);
/** Belt travel per wheel turn. One cam rides the belt per turn, and it leaves the wheel's top at each intake. */
export const TURN_LEN = 2 * Math.PI * WHEEL.R;
/** Beats after an intake until the cam reaches each press: belt distance over one turn. */
export const CAM_BEATS = PISTON_X.map((x) => (toBend + (x - BEND_X)) / TURN_LEN);
/** The press nearest each stack, whose stroke the stack's smoke answers. */
export const STACK_PRESS = STACKS.map((s) =>
  PISTON_X.reduce((best, x, i) => (Math.abs(x - s.cx) < Math.abs(PISTON_X[best] - s.cx) ? i : best), 0),
);
