/*
 * The tower's geometry: world constants, the fitted camera, and the few path
 * builders the shared primitives don't cover (stretching posts, the sheave).
 *
 * At az 135 paint order is ascending x − y. The floors (y ≥ 2) sit wholly
 * behind the shaft (y ≤ −3). The lift is a cantilever: its rails, its frame
 * (two stiles, a mid bar, the top bar) and its rope all stand at the car's
 * far end (small x), so they are always behind the riders and nothing on the
 * car crosses them. Car parts are built with the platform top at z 0 and
 * moved as a group.
 */
import {
  avatarHeight,
  AVATAR_SIZE,
  corners,
  cylinder,
  hull,
  open,
  poly,
  scene,
  sceneScale,
  seg,
  type Bounds,
  type SolidPaths,
  type Vec2,
  type Vec3,
} from '../../hairline';
import { KODA, LEVEL, T } from './timeline';

export const S = sceneScale(1.66);
export const AVATAR = AVATAR_SIZE;
const CENTER: Vec2 = [200, 142];

export const PLINTH: Bounds = { x0: 0, y0: -32, x1: 66, y1: 48, z0: -3.6, z1: 0 };
export const FLOOR = { x0: 4, y0: 2, x1: 62, y1: 44 };
export const floorPlate = (f: number): Bounds => ({ ...FLOOR, z0: LEVEL[f] - T, z1: LEVEL[f] });
/** Corner posts in paint order (x − y: −30, 2, 18, 50). */
export const POSTS: [number, number][] = [[9, 39], [9, 7], [57, 39], [57, 7]];
const POST_R = 1.8;
/** Floor n is numbered by n dots near the far end of its landing. */
export const floorDots = (f: number): Vec3[] => Array.from({ length: f + 1 }, (_, k) => [14 + k * 3.4, 5.6, LEVEL[f]]);

/** The rope hangs on x = FX, y = SY: the middle of the car's far frame. */
const FX = 16.2;
const SY = -15;
const YB = -5.2;
const YF = -24.8;
const post = (cx: number, cy: number, w: number, z0: number, z1: number): Bounds => ({
  x0: cx - w / 2, x1: cx + w / 2, y0: cy - w / 2, y1: cy + w / 2, z0, z1,
});

// The car, relative to its platform top; its open back faces the floors across a 5-unit landing gap.
export const CH = 35;
export const PLATFORM: Bounds = { x0: 14, y0: -27, x1: 48, y1: -3, z0: -T, z1: 0 };
export const STILE_BACK = post(FX, YB, 2.8, 0, CH);
export const STILE_FRONT = post(FX, YF, 2.8, 0, CH);
export const MID_BAR: Bounds = { x0: FX - 1, x1: FX + 1, y0: YF + 1.4, y1: YB - 1.4, z0: CH / 2 - 1, z1: CH / 2 + 1 };
export const TOP_BAR: Bounds = { x0: FX - 1.8, x1: FX + 1.8, y0: YF - 1.8, y1: YB + 1.8, z0: CH, z1: CH + 3 };

// The shaft: two rails just behind the frame, a head beam over them, and the sheave on top.
export const ZTOP = LEVEL[3] + CH + 6;
export const RAIL_BACK = post(12.1, YB, 2.6, 0, ZTOP);
export const RAIL_FRONT = post(12.1, YF, 2.6, 0, ZTOP);
export const HEAD: Bounds = { x0: 9.6, x1: 18.8, y0: YF - 3, y1: YB + 3, z0: ZTOP, z1: ZTOP + 3.6 };
const SHEAVE_R = 5;
const SHEAVE_W = 1.4;
/** The sheave stands in the y–z plane; the rope leaves its front side at y = SY. */
const SHEAVE: Vec3 = [FX, SY + SHEAVE_R, HEAD.z1 + SHEAVE_R];

const HOP_APEX = 7;

/** Floors only ever dip under their riders, so the top deck at rest bounds the tower. */
export const SC = scene(135, S, [
  ...corners(PLINTH),
  ...corners(floorPlate(3)),
  ...corners(HEAD),
  [SHEAVE[0], SHEAVE[1], SHEAVE[2] + SHEAVE_R],
  [KODA.spot[0], KODA.spot[1], LEVEL[3] + HOP_APEX + avatarHeight(AVATAR, S)],
], CENTER[0], CENTER[1]);

/** The posts between floor f and f + 1, stretched to the plates' current lifts. `pick` selects by index into POSTS. */
export function postPaths(f: number, liftLo: number, liftHi: number, pick: number[]): SolidPaths {
  const z0 = LEVEL[f] + liftLo, z1 = LEVEL[f + 1] - T + liftHi;
  const parts = pick.map((i) => cylinder(SC, { cx: POSTS[i][0], cy: POSTS[i][1], R: POST_R, z0, z1 }, { steps: 24 }));
  return { sil: parts.map((p) => p.sil).join(''), crease: parts.map((p) => p.crease).join('') };
}

/** A point on the sheave's disc at angle a and radius r, on the face at x. */
const onSheave = (a: number, r: number, x: number): Vec2 =>
  SC.P(x, SHEAVE[1] + r * Math.cos(a), SHEAVE[2] + r * Math.sin(a));
const NEAR_X = SHEAVE[0] + SHEAVE_W;
const ring = (r: number, x: number) => Array.from({ length: 28 }, (_, k) => onSheave((k / 28) * 2 * Math.PI, r, x));

/** The sheave: a thick disc with a groove ring on its near face and a hub. */
export const SHEAVE_PATHS: SolidPaths = {
  sil: poly(hull(ring(SHEAVE_R, NEAR_X).concat(ring(SHEAVE_R, SHEAVE[0] - SHEAVE_W)))),
  crease: poly(ring(SHEAVE_R - 1, NEAR_X)) + poly(ring(1.2, NEAR_X)),
};

/** Three spokes; the wheel turns with the rope, so the angle is the car's travel over the radius. */
export const spokesPath = (carZ: number): string => {
  const a0 = -(carZ - LEVEL[0]) / SHEAVE_R;
  return [0, 1, 2]
    .map((k) => a0 + (k * 2 * Math.PI) / 3)
    .map((a) => seg(onSheave(a, 1.2, NEAR_X), onSheave(a, SHEAVE_R - 1, NEAR_X)))
    .join('');
};

/** The rope: off the sheave's front side down to the top bar, and a stub off its back side into the beam. */
export const ropeTop = SC.P(FX, SY, SHEAVE[2]);
export const ropeBottomY = (carZ: number): number => SC.P(FX, SY, carZ + TOP_BAR.z1)[1];
export const ROPE_STUB = open([SC.P(FX, SY + 2 * SHEAVE_R, SHEAVE[2]), SC.P(FX, SY + 2 * SHEAVE_R, HEAD.z1)]);

/** Screen y of a world height change: the car and the plates move as whole groups by this. */
export const riseY = (dz: number): number => SC.offset(0, 0, dz)[1];
