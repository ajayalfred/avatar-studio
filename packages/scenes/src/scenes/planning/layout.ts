/*
 * Box 9 — Planning Table: camera, world layout and beat times (ms).
 * Pure geometry, no React, so the extreme pose can be checked on its own.
 *
 * Ground points are placed on screen-aligned axes: u runs left, w runs toward
 * the viewer. At az 135 that is x = (u + w) / √2, y = (u − w) / √2, and paint
 * order (x − y) is simply w.
 */
import { AVATAR_SIZE, circleRing, prism, scene, sceneScale, zForScreenPx, type Vec2, type Vec3 } from '../../hairline/geometry';

export const LOOP_MS = 10000;
/** Reduced motion freezes on the finished plan: tokens in a line, the plan lit. */
export const REDUCED_FRAME = 0.6;
const S = sceneScale(3);
export const AVATAR = AVATAR_SIZE;

const uw = (u: number, w: number): Vec2 => [(u + w) / Math.SQRT2, (u - w) / Math.SQRT2];

const TABLE_R = 24;
const TABLE_Z0 = 9;
const TABLE_Z1 = 11;
/** A trumpet foot: its flare shows under the top's front edge. */
export const PEDESTAL = { cx: 0, cy: 0, R0: 12, R1: 3, z0: 0, z1: TABLE_Z0 };
export const MAP = { x0: -17, y0: -12, x1: 17, y1: 12, z0: TABLE_Z1, z1: TABLE_Z1 + 1.2, r: 3.5 };
export const ON_MAP = MAP.z1;
export const TOKEN = { R: 2.6, h: 2.4 };

/** Hugo bobs 2.8 units: −33.9 balances mouth clearance (float low) against base hidden (float high). */
export const HUGO_AT: Vec3 = [...uw(8, -33.9), 0];
export const OTTO_AT: Vec3 = [...uw(-25, 14.5), 0];
export const GEMMA_AT: Vec3 = [...uw(25, 17), 0];

export interface TokenSpec {
  from: Vec2;
  ctrl: Vec2;
  to: Vec2;
  /** Anticipation starts. */
  at: number;
  ant: number;
  travel: number;
  settle: number;
  /** The slide back to `from` before the seam. */
  back: number;
  /** Bright-stroke window; start > end wraps the seam. */
  hi: [number, number];
}

export const RESET_MS = 900;
/** The main route, where the tokens line up; set toward the far side so the near tokens have room to swing in. */
const ROUTE_Y = 1.5;
/** World units: the pull-back before a slide, and how far it runs past its slot. */
const ANT = 1.5;
const OVER = 1.4;

/**
 * Slots lie on the main route. Slides run mostly along u, sideways on
 * screen, so they read at full length instead of foreshortened, and keep their
 * depth, so painting A, C, B (ascending x − y) holds for the whole loop. Every
 * pose, pull-back and overshoot included, keeps the token 0.4 inside the map.
 */
export const TOKENS: Record<'a' | 'b' | 'c', TokenSpec> = {
  a: { from: [-3.18, 8.13], ctrl: [-8.08, 6.47], to: [-9.5, ROUTE_Y], at: 700, ant: 220, travel: 600, settle: 280, back: 8460, hi: [9300, 2050] },
  b: { from: [12.45, 7.64], ctrl: [8.81, 5.6], to: [9.5, ROUTE_Y], at: 2450, ant: 220, travel: 600, settle: 280, back: 8460, hi: [2050, 3900] },
  c: { from: [-0.35, -7.35], ctrl: [3.42, -3.08], to: [0, ROUTE_Y], at: 4200, ant: 280, travel: 600, settle: 280, back: 8400, hi: [3900, 5200] },
};

/**
 * When C lands the plan lights as one thing: the main route with C, then A and
 * B 60ms later, spreading out from C. Each token shows max(own window, plan);
 * C's own window runs until the plan's 200ms fade-in has finished, so it never dips.
 */
export const PLAN = { route: [4800, 8400] as [number, number], spread: [4860, 8460] as [number, number] };

/** The token's quadratic arc. Past 0 and 1 the parabola runs on smoothly: that is the pull-back and the overshoot. */
export function along({ from, ctrl, to }: TokenSpec, q: number): Vec2 {
  const a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c = q * q;
  return [a * from[0] + b * ctrl[0] + c * to[0], a * from[1] + b * ctrl[1] + c * to[1]];
}

/** Arc parameters for the pull-back and the overshoot, scaled so the speed stays continuous through 0 and 1. */
export function qLimits({ from, ctrl, to }: TokenSpec): [number, number] {
  const d0 = Math.hypot(ctrl[0] - from[0], ctrl[1] - from[1]);
  const d1 = Math.hypot(to[0] - ctrl[0], to[1] - ctrl[1]);
  return [-ANT / (2 * d0), 1 + OVER / (2 * d1)];
}

const toCentre = ([x, y]: Vec3, d: number, dz = 0): Vec3 => {
  const n = Math.hypot(x, y);
  return [(-x / n) * d, (-y / n) * d, dz];
};

export interface LeanSpec {
  /** World offset at full lean (1). */
  world: Vec3;
  /** Lean back with the token's pull-back, push on launch, hold, settle (ms). */
  push: [number, number, number, number, number];
  /** How far it leans back before the push, as a share of `world`. */
  back: number;
  /** Before the seam: reach in for its token, then draw back with it as it slides home (ms). Never negative. */
  reset: [number, number, number, number];
  pull: number;
}

/** Each owner pushes its token. Hugo, behind the table, pushes along the rim rather than toward it. */
export const LEANS: Record<'hugo' | 'gemma' | 'otto', LeanSpec> = {
  hugo: { world: [...uw(-2, 0), 0.35], push: [640, 920, 1200, 1700, 2050], back: -0.2, reset: [8160, 8400, 8460, 9360], pull: 0.4 },
  gemma: { world: toCentre(GEMMA_AT, 3), push: [2390, 2670, 2950, 3450, 3800], back: -0.1, reset: [8160, 8400, 8460, 9360], pull: 0.35 },
  otto: { world: toCentre(OTTO_AT, 3), push: [4140, 4480, 4760, 5260, 5610], back: -0.1, reset: [8100, 8340, 8400, 9300], pull: 0.35 },
};

/**
 * C reaches its slot at ~4.7s. Faces lead, bodies follow; both staggered by
 * distance from C (Hugo, Gemma, Otto). The aha holds until `back`: Gemma and
 * Otto return to planning, Hugo (who has no sheet) to neutral.
 */
export const CUES = {
  aha: { hugo: 4800, gemma: 4860, otto: 4920 },
  bounce: { hugo: 4940, gemma: 5000, otto: 5060 },
  back: { hugo: 7800, gemma: 7860, otto: 7920 },
};

export const ROUTE_MAIN: Vec3[] = [
  [-14, ROUTE_Y, ON_MAP],
  [14, ROUTE_Y, ON_MAP],
];

const cubic = (p: Vec2[], n: number): Vec3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3;
    return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1], ON_MAP];
  });

/** A branch leaving the main route past A's slot, toward the near edge. */
export const ROUTE_BRANCH: Vec3[] = cubic([[-14, ROUTE_Y], [-13, -4], [-10, -9], [-4.5, -10.5]], 16);

// Avatar canvases rise 0.86 × size above their feet, plus the first bounce hop
// (0.095); the planning sheet overflows 0.11 to the right and 0.15 below the feet.
function spriteFit([x, y]: Vec3, sheet: boolean): Vec3[] {
  const u = (x + y) / Math.SQRT2, w = (x - y) / Math.SQRT2;
  const top = zForScreenPx(0.955 * AVATAR, S);
  const right = (sheet ? 0.61 : 0.5) * AVATAR, below = (sheet ? 0.3 : 0.28) * AVATAR;
  return [
    [...uw(u + AVATAR / 2 / S, w), top],
    [...uw(u - right / S, w), top],
    [...uw(u, w + below / S), 0],
  ];
}

const ring = circleRing(0, 0, TABLE_R, 32);
export const FIT: Vec3[] = [
  ...ring.map((q): Vec3 => [q.u, q.v, TABLE_Z1]),
  ...ring.map((q): Vec3 => [q.u, q.v, 0]),
  ...spriteFit(HUGO_AT, false),
  ...spriteFit(OTTO_AT, true),
  ...spriteFit(GEMMA_AT, true),
];

export const SC = scene(135, S, FIT);

const topRing = circleRing(0, 0, TABLE_R, 72);
/** A thin round top: its silhouette and one thickness line, not a second solid. */
export const TABLE_TOP = prism(SC.P, SC.front, topRing, topRing, TABLE_Z0, TABLE_Z1);