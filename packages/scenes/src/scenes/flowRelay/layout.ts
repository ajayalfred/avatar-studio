/*
 * Flow Relay: world layout and camera. Pure numbers, no React.
 *
 * World: three round nodes stand in a row along +x, which runs top-right →
 * bottom-left at az 135, joined by flush rails. Each avatar stands beside its
 * node, on the +y side (away from the viewer) and a little downstream, so the
 * token passes in front of it without covering its face.
 */
import { AVATAR_SIZE, avatarHeight, corners, scene, sceneScale, zForScreenPx, type Bounds, type Vec3 } from '../../hairline';

export const S = sceneScale(2.65);
export const AVATAR = AVATAR_SIZE;

/** Node centres on the x axis (y = 0): first step top-right, last bottom-left. */
export const NODE_X = [-56, 0, 56] as const;
/** Low rounded cylinders; rail tops are flush with their tops so the token glides at one height. */
export const NODE = { R: 13, h: 5, steps: 48 };
/** Rails: half-width; a groove runs down the middle of the top. */
export const RAIL = { half: 4.5 };
/** The token: a rounded cube sitting on the node / rail tops. */
export const TOKEN = { a: 6.5, h: 8.5, r: 3, b: 1.2 };
/** Each avatar's feet: behind its node and just downstream, so its face stays clear of the token. */
export const STAND_Y = 17;
export const STAND_DX = 10;
export const STANDS: Vec3[] = NODE_X.map((x): Vec3 => [x + STAND_DX, STAND_Y, 0]);

export const BOARD: Bounds & { r: number } = { x0: -77, y0: -20, x1: 77, y1: 32, z0: -3, z1: 0, r: 16 };

/** Height the token appears at over node 1 and lifts to before it leaves node 3. */
export const TOKEN_RISE = 6;
/** Otto's flourish lift in screen px, plus the jump-spin's own little jump. */
export const FLOURISH_PX = 10;

const head = avatarHeight(AVATAR, S) + zForScreenPx(FLOURISH_PX + 6, S);
const fitPoints: Vec3[] = [
  ...corners(BOARD),
  ...STANDS.map(([x, y]): Vec3 => [x, y, head]),
  [NODE_X[0], 0, NODE.h + TOKEN_RISE + TOKEN.h],
  [NODE_X[2], 0, NODE.h + TOKEN_RISE + TOKEN.h],
];
export const SC = scene(135, S, fitPoints);
