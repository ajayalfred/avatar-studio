/*
 * Schedule Carousel geometry, in world units. The platter turns about the z
 * axis. Places on it are given as dial angles in degrees, read on screen like
 * a clock lying flat: 0 is the platter's nearest point, 90 its left, 180 its
 * back and 270 its right, increasing clockwise. The stop is back-right at 225:
 * the fixed hand points there along the ground's isometric axis, so it reads
 * as lying flat, and the lamp stands just outside it.
 */
import { AVATAR_SIZE, avatarHeight, circ, groundEllipse, r2, rotation, scene, sceneScale, type Vec3 } from '../../hairline';

const S = sceneScale(2.2);
/** Avatar size in viewBox units. */
export const AV = AVATAR_SIZE;

export const PLATTER = { cx: 0, cy: 0, R: 68, z0: 0, z1: 6 };
export const PLATTER_CREASE = 3.5;
/** The spindle the hand turns on: low and narrow, so it never reads as a fourth seat. */
export const HUB = { cx: 0, cy: 0, R: 4.5, z0: PLATTER.z1, z1: PLATTER.z1 + 2.5 };
/** The riders' orbit. */
export const RIDE_R = 50;
/** A pedestal at the origin; each carriage translates it into place. */
export const PEDESTAL = { cx: 0, cy: 0, R: 8, z0: PLATTER.z1, z1: PLATTER.z1 + 5 };
export const FEET_Z = PEDESTAL.z1;
/** Hop height at the stop. */
export const HOP = 9;

const TICK_R = 60;
const TICK_COUNT = 12;
const TICK_DOT = 1.5;
/** Half a tick step, so no tick lands on a pedestal's radius. */
const TICK_PHASE = 15;

/** World (x, y) at dial angle `deg` and radius r. At az 135 the nearest direction is world −45°. */
export function onDial(r: number, deg: number): [number, number] {
  const a = ((deg - 45) * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
}

/** Where each rider takes its turn; the hand points here. */
export const STOP_DIAL = 225;

/** The fixed hour hand: a pill from the spindle toward the stop, riding just above the dial. It never turns. */
export const HAND = { x0: 0, x1: 30, y0: -1.4, y1: 1.4, z0: HUB.z1, z1: HUB.z1 + 1.2 };
export const HAND_T = rotation('z', STOP_DIAL - 45);

/** The station stands just outside the stop, far enough out that a passing rider never overlaps its base or post. */
const STATION_DIAL = STOP_DIAL;
const STATION_R = 96;
const [SX, SY] = onDial(STATION_R, STATION_DIAL);
export const STATION = {
  plinth: { cx: SX, cy: SY, R0: 7.5, R1: 6, z0: 0, z1: 5 },
  post: { cx: SX, cy: SY, R: 1.6, z0: 5, z1: 21 },
  housing: { cx: SX, cy: SY, R: 5.5, z0: 20, z1: 28 },
  cap: { cx: SX, cy: SY, R0: 5.5, R1: 3.2, z0: 28, z1: 31 },
};
const [TX, TY] = onDial(RIDE_R, STOP_DIAL);
/** Toward the viewer on the ground at az 135. */
const VIEW: [number, number] = [Math.SQRT1_2, -Math.SQRT1_2];
const toStop = Math.hypot(TX - SX, TY - SY);
const lookX = (TX - SX) / toStop + VIEW[0], lookY = (TY - SY) / toStop + VIEW[1];
const look = Math.hypot(lookX, lookY);
/** The lens, on the housing's face half-way between the stop and the viewer, so it sits inside the head's outline. */
export const LENS: Vec3 = [SX + (STATION.housing.R * lookX) / look, SY + (STATION.housing.R * lookY) / look, 24];

const HEAD = avatarHeight(AV, S);

/** Fitted to the platter, the station, every head round the orbit, and the hop's apex at the stop. */
export const SC = scene(135, S, [
  ...circ(PLATTER.R, 48).flatMap((q): Vec3[] => [[q.u, q.v, PLATTER.z0], [q.u, q.v, PLATTER.z1]]),
  ...circ(STATION.plinth.R0, 16).map((q): Vec3 => [SX + q.u, SY + q.v, 0]),
  [SX, SY, STATION.cap.z1],
  ...circ(RIDE_R, 24).map((q): Vec3 => [q.u, q.v, FEET_Z + HEAD]),
  [TX, TY, FEET_Z + HOP + HEAD],
]);

const { rx: TICK_RX, ry: TICK_RY } = groundEllipse(SC.C, TICK_DOT);

/** The dial's dot ticks, lying flat round the platter's edge, turned `deg` with it; they fall between pedestal radii. */
export function ticksPath(deg: number): string {
  let d = '';
  for (let k = 0; k < TICK_COUNT; k++) {
    const [x, y] = onDial(TICK_R, STOP_DIAL + deg + TICK_PHASE + (360 * k) / TICK_COUNT);
    const [cx, cy] = SC.P(x, y, PLATTER.z1);
    d += `M${r2(cx - TICK_RX)} ${r2(cy)}a${TICK_RX} ${TICK_RY} 0 1 0 ${r2(2 * TICK_RX)} 0a${TICK_RX} ${TICK_RY} 0 1 0 ${r2(-2 * TICK_RX)} 0Z`;
  }
  return d;
}
