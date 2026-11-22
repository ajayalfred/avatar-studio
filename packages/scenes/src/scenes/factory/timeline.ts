import { gravityWorld, lerp } from '../../hairline';
import { AVATAR_AT, BELT_IN, BELT_OUT, DISPATCH, DOT_X, END_X, HOPPER, S, SC, SILO } from './layout';
import { FACTORY_CAST } from './cast';

/*
 * A steady stream. One blob comes out of the silo's slot every T, swelling
 * from nothing as it starts up the incline at one constant speed; it stays
 * whole all the way, tips over the head roller and accelerates into the hopper; a
 * fixed 3T after it passes the rim, the avatar it became reaches the door and
 * rides out at one constant speed into the dispatch box. Colours cycle
 * through the shared six-avatar cast, so LOOP = 6T and colour k always rides slot k.
 * Every machine runs on a period that divides LOOP; the belts keep a constant speed.
 */

export const T_MS = 3200;
export const LOOP_MS = FACTORY_CAST.length * T_MS;
const LOOP_S = LOOP_MS / 1000;
/** One blob interval, in progress units. */
export const T = 1 / FACTORY_CAST.length;

export const frac = (v: number) => v - Math.floor(v);
const TAU = Math.PI * 2;
const screenPerWorld = (a: [number, number, number], b: [number, number, number]) => {
  const p = SC.P(a[0], a[1], a[2]), q = SC.P(b[0], b[1], b[2]);
  return Math.hypot(q[0] - p[0], q[1] - p[1]) / Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
};
/** A speed near `target` whose belt dashes move a whole number of dash periods (4) per loop. */
const snapSpeed = (target: number, spw: number) => (4 * Math.round((target * LOOP_S * spw) / 4)) / (LOOP_S * spw);

// ---------------------------------------------------------------- the incline
const [AX, AZ] = BELT_IN.a, [BX, BZ] = BELT_IN.b;
export const BELT_IN_LEN = Math.hypot(BX - AX, BZ - AZ);
const DX = (BX - AX) / BELT_IN_LEN, DZ = (BZ - AZ) / BELT_IN_LEN;
/** A point on the incline's top surface, s ∈ [0, 1] from foot to head. */
export const beltTop = (s: number): [number, number] => [lerp(AX, BX, s) - BELT_IN.r * DZ, lerp(AZ, BZ, s) + BELT_IN.r * DX];

/** Screen units per world unit along the incline. */
export const SPW_IN = screenPerWorld([beltTop(0)[0], 0, beltTop(0)[1]], [beltTop(1)[0], 0, beltTop(1)[1]]);
/** Blob speed along its path, world units per second (≈ 34 units apart). */
export const V_IN = snapSpeed(10.5, SPW_IN);
export const BLOB_SPACING = (V_IN * T_MS) / 1000;

// The blob's path: up the belt from just outside the silo's slot, over the
// head roller on a circular arc, then straight down into the hopper's mouth.
// The belt carries it steadily; after the head roller gravity pulls it quickly into the chute.
const S0 = (SILO.x1 + 1.5 + BELT_IN.r * DZ - AX) / (BX - AX);
const [HX, HZ] = beltTop(1);
const PHI0 = Math.atan2(DZ, DX);
const X_DROP = HOPPER.cx - 1;
const R_ARC = (X_DROP - HX) / (1 + Math.sin(PHI0));
const CX = HX + R_ARC * Math.sin(PHI0), CZ = HZ - R_ARC * Math.cos(PHI0);
const Z_SUNK = 22;
const LEN_BELT = (1 - S0) * BELT_IN_LEN, LEN_ARC = R_ARC * (PHI0 + Math.PI / 2), LEN_DROP = CZ - Z_SUNK;
export const BLOB_PATH_LEN = LEN_BELT + LEN_ARC + LEN_DROP;
export const BLOB_FALL_START_S = LEN_BELT / V_IN;
/** A brisk fall after leaving the belt, in world units / second². */
export const BLOB_FALL_ACCEL = gravityWorld(S) * 1.6;
export const blobTimeAtDistance = (d: number): number => d <= LEN_BELT
  ? d / V_IN
  : BLOB_FALL_START_S + (Math.sqrt(V_IN * V_IN + 2 * BLOB_FALL_ACCEL * (d - LEN_BELT)) - V_IN) / BLOB_FALL_ACCEL;
export const BLOB_LIFE_S = blobTimeAtDistance(BLOB_PATH_LEN);
/** Enough generations to cover the path even if the cadence or belt length changes. */
export const BLOB_GENERATIONS = Math.ceil(BLOB_LIFE_S / LOOP_S);

/** World [x, z] of a blob's base after travelling d along its path (y = 0). */
export function blobAt(d: number): [number, number] {
  if (d <= LEN_BELT) return beltTop(S0 + d / BELT_IN_LEN);
  if (d <= LEN_BELT + LEN_ARC) {
    const phi = PHI0 - (d - LEN_BELT) / R_ARC;
    return [CX - R_ARC * Math.sin(phi), CZ + R_ARC * Math.cos(phi)];
  }
  return [X_DROP, CZ - Math.min(d - LEN_BELT - LEN_ARC, LEN_DROP)];
}

/** Over its first GROW units a blob swells from nothing to full size (it never slides out from behind an edge). */
export const GROW = 9;
export const blobScale = (d: number) => {
  const t = Math.min(1, d / GROW);
  return t * t * (3 - 2 * t);
};
/** Past this distance the blob's base is below the hopper rim: only the funnel's front lip may hide it. */
export const SINK_D = LEN_BELT + LEN_ARC + (CZ - HOPPER.z1);

/** Distance travelled by colour k's blob of generation g, or null once it has sunk out of sight. */
export function blobDistance(k: number, g: number, p: number): number | null {
  const age = (frac(p - k * T) + g) * LOOP_S;
  const fall = Math.max(0, age - BLOB_FALL_START_S);
  const d = age * V_IN + 0.5 * BLOB_FALL_ACCEL * fall * fall;
  return d < BLOB_PATH_LEN ? d : null;
}

/** When colour 0's blob starts down into the hopper (progress). Every other event is keyed to it. */
export const RIM_P = frac(blobTimeAtDistance(LEN_BELT + LEN_ARC) / LOOP_S);
/** Incline belt surface travel, world units, for its dashes. */
export const inTravel = (p: number) => p * LOOP_S * V_IN;

// ---------------------------------------------------------------- the output
export const SPW_OUT = screenPerWorld([BELT_OUT.x0 + 1, 0, BELT_OUT.z1], [BELT_OUT.x1 - 2, 0, BELT_OUT.z1]);
/** Avatar speed, world units per second (≈ 45 units apart, clear of each other at the shared avatar size). */
export const V_OUT = snapSpeed(14.2, SPW_OUT);
/** Hidden inside the dispatch box from here on. */
export const AVATAR_HIDE_X = BELT_OUT.x1;
/** Colour k's avatar reaches the door plane 3T after its blob started down into the hopper. */
const A_PHASE = RIM_P + 3 * T - (END_X - AVATAR_AT[0]) / (V_OUT * LOOP_S);
export const avatarX = (k: number, p: number) => Math.min(AVATAR_HIDE_X, AVATAR_AT[0] + frac(p - k * T - A_PHASE) * LOOP_S * V_OUT);
export const outTravel = (p: number) => p * LOOP_S * V_OUT;

export type AvatarFace = 'curious' | 'happy' | 'wink';
/** Peeks out curious, rides happy, winks on its way into dispatch. */
export const avatarFace = (x: number): AvatarFace => (x < END_X + 7 ? 'curious' : x < DISPATCH.x0 - 14 ? 'happy' : 'wink');

// ---------------------------------------------------------------- machinery
/** Half a turn per blob at constant speed; the six-colour loop ends after three full turns. */
export const flywheelAngle = (p: number) => 180 * p / T;
export const PISTON_MID = 6.5;
export const PISTON_AMP = 4.5;
/** Pure sine at period T, a wave running away from the hopper. */
export const pistonLift = (i: number, p: number) => PISTON_MID + PISTON_AMP * Math.sin(TAU * (p / T - 0.15 * i));
/** A gentle pressure pulse at period T. */
export const needleAngle = (p: number) => -14 + 10 * Math.sin(TAU * (p / T - 0.2));
/** One short blink per blob. */
export const statusOn = (p: number) => frac(p / T - 0.1) < 0.2;
export type DotTone = 'edge' | 'lo';
/** A chaser stepping across the five dots once every 2T. */
export const dotTone = (k: number, p: number): DotTone => (Math.floor(DOT_X.length * frac(p / (2 * T))) === k ? 'edge' : 'lo');

/** The one bright stroke follows colour 0 through the factory, one beat per station. */
const HI0 = RIM_P - T / 2;
const win = (i: number) => [frac(HI0 + i * T), frac(HI0 + (i + 1) * T)] as const;
export const HI_WINDOWS = { lid: win(0), flywheel: win(1), beacon: win(2), door: win(3) };
export const HI_FADE = 0.03;

// ---------------------------------------------------------------- smoke
export interface PuffSpec {
  stack: number;
  t0: number;
}
/** Each stack puffs once per T, the two half a beat apart; a puff lives 1.6T. */
const PUFF_LIFE = 1.6 * T;
export const PUFFS: PuffSpec[] = [0, 1].flatMap((stack) => FACTORY_CAST.map((_, j) => ({ stack, t0: frac(0.02 + j * T + stack * (T / 2)) })));

export interface PuffState {
  dx: number;
  dz: number;
  scale: number;
}

/** Rises and drifts at constant speed, swells from the mouth and dissipates to nothing. */
export function puffState({ t0 }: PuffSpec, p: number): PuffState {
  const a = frac(p - t0) / PUFF_LIFE;
  if (a >= 1) return { dx: 0, dz: 0, scale: 0 };
  return { dx: -9 * a, dz: 15 * a, scale: 0.9 * Math.sin(Math.PI * Math.pow(a, 0.7)) };
}
