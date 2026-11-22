import { AVATAR_SIZE, avatarHeight, corners, scene, sceneScale, type Bounds, type Rect, type Vec3 } from '../../hairline';

/*
 * World plan of the sealed factory. +x runs top-right → bottom-left on screen
 * (feed silo → incline → hall → output belt → dispatch box), −y faces the
 * viewer (the long front wall), z is up. Paint order at az 135 is ascending x − y.
 */

export const S = sceneScale(2.1);

export const ROOF_Z = 38;
export const HALL: Bounds = { x0: -40, y0: -24, x1: 40, y1: 24, z0: 0, z1: ROOF_Z };
export const HALL_R = 8;
/** The long front wall, facing the viewer. */
export const WALL_Y = HALL.y0;
/** The output end wall. */
export const END_X = HALL.x1;

/** Sawtooth bays: each slope rises toward +x to a ridge strip, steep face at x1. */
export const TOOTH_Z = 52;
export const TEETH: { foot: Rect; top: Rect }[] = [-18, 0, 18].map((x0) => ({
  foot: { x0, y0: -8, x1: x0 + 18, y1: 12 },
  top: { x0: x0 + 14, y0: -8, x1: x0 + 18, y1: 12 },
}));

export const STACKS = [
  { cx: -10, cy: 18, z1: 66 },
  { cx: 10, cy: 18, z1: 60 },
];
export const STACK_R = 4.2;
export const COLLAR_R = 5.2;
export const COLLAR_H = 3;

export const HOPPER = { cx: -30, cy: 0, R0: 6, R1: 10, mouth: 8.6, z1: 50 };
export const LID_R = 10.6;
export const LID_T = 1.2;
/** The flap stays propped open: the stream never waits for it. */
export const LID_OPEN = 70;

export const PISTON_X = [-4, 8, 20, 32];
export const PISTON_Y = -16;
export const SLEEVE_Z = 44.5;
export const CAP_Z = 45.3;
export const CAP_H = 2.6;
export const PISTON_MAX = 11.5;

/** Sits on the last ridge strip, above the output door. */
export const BEACON = { cx: 34, cy: 2, z0: TOOTH_Z };

/** The feed silo at the foot of the incline; the belt and its blobs leave through a slot in its +x face. */
export const SILO: Bounds = { x0: -97, y0: -10, x1: -76, y1: 10, z0: 0, z1: 34 };
export const SILO_R = 6;
export const SLOT = { u0: -8, u1: 8, v0: 12, v1: 31 };

/** Incline into the hopper: roller centres [x, z], belt half-thickness r, width y0..y1. The foot roller is inside the silo. */
export const BELT_IN = { a: [-86, 6] as [number, number], b: [-40, 54] as [number, number], r: 2.5, y0: -5, y1: 5 };
export const BELT_OUT: Bounds = { x0: END_X + 0.5, y0: -7, x1: 110, y1: 7, z0: 0, z1: 5 };
/** The same belt running back into the building, seen only through the open doorway; its near end tucks under the outer belt. */
export const BELT_INNER: Bounds = { x0: 16, y0: -7, x1: END_X + 4, y1: 7, z0: 0, z1: 5 };
/** Where finished avatars leave: the output belt runs into it and its near walls hide them. */
export const DISPATCH: Bounds = { x0: BELT_OUT.x1 - 10, y0: -12, x1: BELT_OUT.x1 + 7, y1: 12, z0: 0, z1: 30 };
export const DISPATCH_R = 5;

/** Tall enough for an avatar riding the belt, with the housing still under the roof line. */
export const DOOR = { u0: -14, u1: 14, top: 34.2 };
/** The roll-up door stays up: its bottom edge, world z. */
export const DOOR_OPEN = 33;
/** The drum housing over the door. */
export const HOUSING_H = 3.4;
export const FLYWHEEL = { cx: -16, cz: 18, R: 10 };
export const GAUGE = { cx: 3, cz: 22, R: 6.2 };
export const PIPE = { y: WALL_Y - 1.7, z: 31, R: 1.6, x0: -30, x1: 30, riserX: 3 };
export const PANEL = { x0: 10, x1: 28, z0: 8, z1: 24 };
/** Panel dots, screen-left to screen-right (+x is screen-left, so x falls). */
export const DOT_X = [26, 22.5, 19, 15.5, 12];
export const DOT_Z = 19.5;
export const STATUS = { x: 26, z: 12.5 };

/** Avatars start deep inside (hidden), feet on the belt, and ride out along x. */
export const AVATAR_AT: Vec3 = [12, 0, BELT_OUT.z1];

export const SC = scene(135, S, [
  ...corners(SILO),
  ...corners({ x0: -78, y0: -5, x1: -37, y1: 5, z0: 12, z1: 58 }),
  [-60, 0, 46],
  ...corners(HALL),
  [-30, 4, 71],
  [-40, 8, 66],
  [-20, 8, 66],
  ...corners({ x0: -15.5, y0: 12.5, x1: -4.5, y1: 23.5, z0: ROOF_Z, z1: 66 }),
  ...corners({ x0: 4.5, y0: 12.5, x1: 15.5, y1: 23.5, z0: ROOF_Z, z1: 60 }),
  [-22, 18, 84],
  [-2, 18, 78],
  ...corners({ x0: -8, y0: -20, x1: 36, y1: -12, z0: ROOF_Z, z1: 61 }),
  [BEACON.cx, BEACON.cy, 64],
  ...corners(BELT_OUT),
  ...corners(DISPATCH),
  [DISPATCH.x0 - 8, 0, BELT_OUT.z1 + avatarHeight(AVATAR_SIZE, S)],
]);
