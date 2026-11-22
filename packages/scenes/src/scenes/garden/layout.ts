/*
 * Garden Beds: world layout, camera and the one timeline. Pure numbers, no React.
 *
 * World: beds stand in a row along +x, which runs top-right → bottom-left at
 * az 135. The path (and the stones on it) lies in front of them at y = PATH_Y,
 * the side that faces the viewer. Times are milliseconds into the loop.
 */
import { easeIn, easeInOut, easeOut, type Easing } from 'framer-motion';
import { EASE_LIFT, AVATAR_SIZE, avatarHeight, clamp, corners, lerp, scene, sceneScale, type Vec3 } from '../../hairline';

export const LOOP_MS = 11000;
/** The composed still: Clover pouring on the middle bed, Sol beside the first. */
export const REDUCED_FRAME = 0.44;
export const S = sceneScale(2.8);
export const CLOVER_SIZE = AVATAR_SIZE;
export const SOL_SIZE = AVATAR_SIZE;

export const BED_XS = [-42, 0, 42];
export const BED = { half: 15, y0: 0, y1: 30, h: 10, r: 6, wall: 2.5, soil: 8 };
export const PATH_Y = -15;
export const STATIONS = BED_XS.map((x) => x - 6);
export const STONE = { hx: 8, hy: 7, h: 1.6, r: 7 };
/** Where both avatars come in, faded: just inside the right edge at S 2.8. */
const ENTRY_X = -84;
const EXIT_X = 78;

/** Sprouts per bed: [dx from bed centre, y, lean, rest height]. Uneven on purpose. */
export const SPOTS: [number, number, number, number][] = [
  [-6, 9, -0.6, 2.6],
  [5, 11, 0.5, 2.0],
  [-1, 17, 0.3, 3.0],
  [8, 21, -0.4, 1.8],
  [-7, 23, 0.6, 2.4],
];
export const SPROUT_H = 11;
export const LEAF = 4.2;

/** Watering can, in its own frame: origin under the body, spout toward +y (the bed). */
export const CAN = { r: 4.2, h: 8.5, dx: 6, reachWalk: 8, reachPour: 11, liftWalk: 6, liftPour: 12.5, pourTilt: 30 };

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

/** Clover arrives at each bed's stone; she pours, then leaves DWELL later. */
export const ARRIVE = [900, 3500, 6100];
const DWELL = 1850;
const LEAVE = ARRIVE.map((t) => t + DWELL);
const GONE = 8700;
/** The sprouts settle back from here, a wave from the first bed to the last; still from SETTLED. */
export const SETTLE_AT = 9600;
const SETTLED = 10540;
export const CAN_LAG = 80;
export const CAN_BOB_LAG = 120;
/**
 * The one bright mark, all loop long: the rim of the bed Clover is heading to
 * or watering. It hands over as she leaves each bed; the first bed's window
 * wraps the seam, so the rest frame already says where to look.
 */
export const BED_HI: [number, number][] = [
  [SETTLED / LOOP_MS, LEAVE[0] / LOOP_MS],
  [LEAVE[0] / LOOP_MS, LEAVE[1] / LOOP_MS],
  [LEAVE[1] / LOOP_MS, SETTLED / LOOP_MS],
];

type Key = [ms: number, value: number, ease?: Easing];
const linear: Easing = (t) => t;

/** Piecewise keyframes over loop time; each key's ease shapes the segment arriving at it. */
export function track(keys: Key[]): (t: number) => number {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, ease = easeInOut] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1];
        return t1 === t0 ? v1 : lerp(v0, v1, ease((t - t0) / (t1 - t0)));
      }
    }
    return keys[keys.length - 1][1];
  };
}

const perBed = (keys: (t: number) => Key[]) => ARRIVE.flatMap(keys);
/** Squash with the area kept: x widens as y shortens. */
export const widthFor = (sy: number) => 1 + (1 - sy) * 0.67;

export const cloverXAt = track([
  [0, ENTRY_X],
  [ARRIVE[0], STATIONS[0], easeOut],
  [LEAVE[0], STATIONS[0], linear],
  [ARRIVE[1], STATIONS[1]],
  [LEAVE[1], STATIONS[1], linear],
  [ARRIVE[2], STATIONS[2]],
  [LEAVE[2], STATIONS[2], linear],
  [GONE, EXIT_X, easeIn],
]);
export const cloverOpacityAt = track([[0, 0], [350, 1, easeOut], [8350, 1], [GONE, 0, easeIn]]);

const WALKS: [number, number, Easing][] = [
  [0, ARRIVE[0], easeOut],
  [LEAVE[0], ARRIVE[1], easeInOut],
  [LEAVE[1], ARRIVE[2], easeInOut],
  [LEAVE[2], GONE, easeIn],
];
/** Screen-y bob: three steps per walk, tied to distance; a small dip as she lands on a stone. */
export function cloverBobAt(t: number): number {
  for (const [a, b, ease] of WALKS) if (t > a && t < b) return -2.2 * Math.abs(Math.sin(3 * Math.PI * ease((t - a) / (b - a))));
  for (const a of ARRIVE) if (t > a && t < a + 260) return 1.2 * Math.sin((Math.PI * (t - a)) / 260);
  return 0;
}

/** Clover's squash: she lands on each stone, and crouches then springs before each walk. */
export const cloverSquashAt = track([
  [0, 1],
  ...ARRIVE.flatMap((a, i): Key[] => [
    [a, 1, linear],
    [a + 90, 0.93, easeOut],
    [a + 260, 1],
    ...(i < LEAVE.length
      ? ([
          [LEAVE[i] - 160, 1, linear],
          [LEAVE[i], 0.94, easeOut],
          [LEAVE[i] + 160, 1.03, EASE_LIFT],
          [LEAVE[i] + 320, 1],
        ] as Key[])
      : []),
  ]),
]);
/** Her lean (deg, negative into the walk): leans in as she sets off, brakes past upright as she lands. */
export const cloverLeanAt = track([
  [0, -5],
  ...ARRIVE.flatMap((a, i): Key[] => [
    [a - 120, -5, linear],
    [a, 2],
    [a + 260, 0, easeOut],
    [LEAVE[i], 0, linear],
    [LEAVE[i] + 220, -5, easeOut],
  ]),
]);

/** Forward pour is positive. Swing on arrival, lean back to ready, pour, overshoot back as she turns. */
export const canTiltAt = track([
  [0, -3],
  [500, 0],
  ...perBed((a): Key[] => [
    [a + 120, 6, easeOut],
    [a + 420, -10],
    [a + 680, 34, EASE_LIFT],
    [a + 860, CAN.pourTilt],
    [a + 1400, CAN.pourTilt, linear],
    [a + 1800, -6],
    [a + 2250, 0, easeOut],
  ]),
]);
/** The can rises as she readies it (overshooting a touch), then lowers as she walks on. */
export const canLiftAt = track([
  [0, CAN.liftWalk],
  ...perBed((a): Key[] => [
    [a + 150, CAN.liftWalk, linear],
    [a + 400, CAN.liftPour + 0.6, easeOut],
    [a + 600, CAN.liftPour],
    [a + 1450, CAN.liftPour, linear],
    [a + 1950, CAN.liftWalk],
  ]),
]);
/** And reaches over the rim, so the spout clears the walls while walking. */
export const canReachAt = track([
  [0, CAN.reachWalk],
  ...perBed((a): Key[] => [
    [a + 150, CAN.reachWalk, linear],
    [a + 420, CAN.reachPour, easeOut],
    [a + 1450, CAN.reachPour, linear],
    [a + 1900, CAN.reachWalk],
  ]),
]);

/** [tail, head] of the water along rose → soil: the head falls first, the tail follows when the pour ends. */
export function streamAt(t: number): [number, number] {
  for (const a of ARRIVE) {
    if (t < a + 600 || t > a + 1520) continue;
    return [easeIn(clamp((t - a - 1380) / 140, 0, 1)), easeIn(clamp((t - a - 600) / 140, 0, 1))];
  }
  return [0, 0];
}

// Sol trails one stone behind, two hops per gap: crouch, hop, touch, hop, land.
// At the last bed he looks, cheers with a hop in place, and leaves.
const HOP = { crouch: 120, air1: 360, touch: 80, air2: 320, land: 180 };
const TOUCHDOWN = HOP.crouch + HOP.air1 + HOP.touch + HOP.air2;
const HOP_MS = TOUCHDOWN + HOP.land;
const SOL_HOPS: [start: number, from: number, to: number][] = [
  [2750, ENTRY_X, STATIONS[0]],
  [5350, STATIONS[0], STATIONS[1]],
  [7750, STATIONS[1], STATIONS[2]],
  [9800, STATIONS[2], EXIT_X],
];
const CHEER = { crouch: 9150, air: 9230, land: 9450, done: 9570 };
const air = (from: number, peak: number) => track([[0, from], [0.18, peak, easeOut], [0.5, 1], [0.85, 1.02], [1, 1]]);
const air1 = air(0.86, 1.08);
const air2 = air(0.9, 1.06);
const airCheer = air(0.9, 1.05);
const landSquash = track([[0, 1], [0.25, 0.86, easeOut], [0.6, 1.04], [1, 1]]);
const cheerLand = track([[0, 1], [0.2, 0.9, easeOut], [0.6, 1.03], [1, 1]]);

/** f: share of the gap covered; lift: screen px up; sy: squash. Air time is linear in x, parabolic in lift. */
function hopPose(t: number): { f: number; lift: number; sy: number } {
  const t1 = HOP.crouch, t2 = t1 + HOP.air1, t3 = t2 + HOP.touch;
  if (t < t1) return { f: 0, lift: 0, sy: lerp(1, 0.86, easeOut(t / t1)) };
  if (t < t2) {
    const u = (t - t1) / HOP.air1;
    return { f: 0.5 * u, lift: 14 * 4 * u * (1 - u), sy: air1(u) };
  }
  if (t < t3) return { f: 0.5, lift: 0, sy: lerp(1, 0.9, easeOut(clamp((t - t2) / 40, 0, 1))) };
  if (t < TOUCHDOWN) {
    const u = (t - t3) / HOP.air2;
    return { f: 0.5 + 0.5 * u, lift: 10 * 4 * u * (1 - u), sy: air2(u) };
  }
  return { f: 1, lift: 0, sy: landSquash(clamp((t - TOUCHDOWN) / HOP.land, 0, 1)) };
}

function cheerPose(t: number): { lift: number; sy: number } | null {
  if (t < CHEER.crouch || t >= CHEER.done) return null;
  if (t < CHEER.air) return { lift: 0, sy: lerp(1, 0.9, easeOut((t - CHEER.crouch) / (CHEER.air - CHEER.crouch))) };
  if (t < CHEER.land) {
    const u = (t - CHEER.air) / (CHEER.land - CHEER.air);
    return { lift: 7 * 4 * u * (1 - u), sy: airCheer(u) };
  }
  return { lift: 0, sy: cheerLand((t - CHEER.land) / (CHEER.done - CHEER.land)) };
}

/** Lean (deg) toward the beds after each travel landing; it comes back upright in the next crouch. */
const LOOKS = SOL_HOPS.slice(0, 3).map(([start]) => start + TOUCHDOWN);
const CROUCHES: [start: number, ms: number][] = [
  [SOL_HOPS[1][0], HOP.crouch],
  [SOL_HOPS[2][0], HOP.crouch],
  [CHEER.crouch, CHEER.air - CHEER.crouch],
  [SOL_HOPS[3][0], HOP.crouch],
];
function solLeanAt(t: number): number {
  let lean = 0;
  for (const land of LOOKS) {
    if (t < land) break;
    const look = (s: number) => -6 * EASE_LIFT(clamp((s - land - 120) / 300, 0, 1));
    const [c, ms] = CROUCHES.find(([start]) => start > land)!;
    if (t < c) return look(t);
    lean = look(c) * (1 - easeIn(clamp((t - c) / ms, 0, 1)));
  }
  return lean;
}

export function solPoseAt(t: number): { x: number; lift: number; sx: number; sy: number; lean: number } {
  const lean = solLeanAt(t);
  let x = SOL_HOPS[0][1];
  for (const [start, from, to] of SOL_HOPS) {
    if (t < start) break;
    const pose = hopPose(t - start);
    x = lerp(from, to, pose.f);
    if (t - start < HOP_MS) return { x, lift: pose.lift, sx: widthFor(pose.sy), sy: pose.sy, lean };
  }
  const cheer = cheerPose(t);
  if (cheer) return { x, lift: cheer.lift, sx: widthFor(cheer.sy), sy: cheer.sy, lean };
  return { x, lift: 0, sx: 1, sy: 1, lean };
}
export const solOpacityAt = track([[2900, 0], [3120, 1, easeOut], [10350, 1], [10650, 0, easeIn]]);

// ---------------------------------------------------------------------------
// Camera: fitted to the beds with sprouts at full height, the stones, and
// Clover's head at the first and last stone.
// ---------------------------------------------------------------------------

const head = avatarHeight(CLOVER_SIZE, S);
const fitPoints: Vec3[] = [
  ...BED_XS.flatMap((xb) => corners({ x0: xb - BED.half, y0: BED.y0, x1: xb + BED.half, y1: BED.y1, z0: 0, z1: BED.h })),
  ...BED_XS.map((xb): Vec3 => [xb + 6, 23, BED.soil + SPROUT_H * 1.1 + LEAF]),
  ...STATIONS.flatMap((xs) => corners({ x0: xs - STONE.hx, y0: PATH_Y - STONE.hy, x1: xs + STONE.hx, y1: PATH_Y + STONE.hy, z0: 0, z1: 0 })),
  [STATIONS[0], PATH_Y, head],
  [STATIONS[2], PATH_Y, head],
];
/** Centred left of the tile's centre: the entry, top-right, needs the room. */
export const SC = scene(135, S, fitPoints, 188, 145);
