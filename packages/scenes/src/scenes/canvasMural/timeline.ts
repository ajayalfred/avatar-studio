/*
 * Canvas · Mural Board: the one timeline. Pure functions of loop time (ms).
 *
 *   0      rest: stack full, board empty, the top tile holds the bright stroke
 *   600    tile 0 (chart) → top-left: dip, toss, flip upright, overshoot, drop in; Ziggy tosses
 *   2350   tile 1 (doc) → top-right; Bibi tosses; top-left nudges
 *   4100   tile 2 (profile) → bottom-left; Ziggy; neighbours nudge by distance
 *   5850   tile 3 (table) → bottom-right; Bibi; neighbours nudge by distance
 *   7000   both hop, happy; 7040 the frame lights left to right and stays lit
 *   8900   the tiles slide home together, 150ms apart, bottom of the stack first;
 *          the bright passes from the frame to the chart tile, which leaves last (9350)
 *   10090  rest again, the top tile bright through the seam
 */
import { easeIn, easeInOut, easeOut, type Easing } from 'framer-motion';
import type { ExpressionMode } from '@omnitar/react';
import { EASE_LIFT, clamp, lerp, type Vec3 } from '../../hairline';
import { CHEER_LIFT, GRID, HOME_DIP, SLOTS, STACKED } from './layout';
import { backToFront } from './occlusion';

export const LOOP_MS = 11000;
/** Reduced motion and review thumbnails: all four placed, the whole frame lit, both grounded and happy. */
export const REDUCED_FRAME = 8300 / LOOP_MS;

/** Tile i starts its anticipation at SEND[i]. */
export const SEND = [600, 2350, 4100, 5850];
const ANT = 200;
const TRAVEL = 640;
const DROP = 170;
const SEAT = 180;
const FLIGHT_END = SEND.map((t) => t + ANT + TRAVEL);
/** The tile seats (bottom of the drop): the moment the neighbours feel. */
export const IMPACT = FLIGHT_END.map((t) => t + DROP);
export const SETTLED = IMPACT.map((t) => t + SEAT);

/** Home in reverse order, overlapping: tile 3 leaves first and lands at the bottom, tile 0 last, on top. */
const RETURN_MS = 600;
export const RETURN = [9350, 9200, 9050, 8900];
const HOME = RETURN.map((t) => t + RETURN_MS);
const HOME_SETTLE = 140;

/** The frame's bright copy: wiped on left to right, then held whole until the clear begins. */
export const FRAME_WIPE: [number, number] = [SETTLED[3], SETTLED[3] + 700];
export const FRAME_LIT: [number, number] = [SETTLED[3], RETURN[3]];
/** How far the wipe has run, 0 → 1 on the lift curve. */
export const wipeAt = (t: number): number => EASE_LIFT(clamp((t - FRAME_WIPE[0]) / (FRAME_WIPE[1] - FRAME_WIPE[0]), 0, 1));
export const CHEER = { bibi: 7000, ziggy: 7060 };

/** World units: the dip before a toss, the rise past the slot, the sink on seating. */
const DIP = 0.8;
const DIP_TILT = -7;
const OVER = 3.0;
const SINK = 0.7;

/**
 * One bright stroke at a time: each tile from the moment it is next until it
 * seats; the frame holds it while the board is full; then the chart tile, last
 * to leave and first to go again, holds it through the clear and the wrap.
 */
export const TILE_HI: [number, number][][] = [
  [[RETURN[3], SETTLED[0]]],
  [[SETTLED[0], SETTLED[1]]],
  [[SETTLED[1], SETTLED[2]]],
  [[SETTLED[2], SETTLED[3]]],
];

type Key = [ms: number, value: number, ease?: Easing];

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

// ---------------------------------------------------------------------------
// Tiles
// ---------------------------------------------------------------------------

export type TileLayer = 'board' | 'stack' | 'air';

export interface TilePose {
  /** World position of the tile's back-face centre. */
  c: Vec3;
  /** Flip about x: 0 lying flat on the stack, 90 upright on the board. */
  theta: number;
  /** Seated on the board, resting on the stack, or moving between them (the toss dip included). */
  layer: TileLayer;
}

/**
 * The path between the stack and slot i at s ∈ [0, 1] (0 at the stack). The
 * toss: the ground track eases in and out while the height rises fast and
 * slows to its peak, so the tile lifts almost straight up, then leans over to
 * the board. Home: height and ground ease together, a straight glide down, so
 * a tile is already low when the next one comes over it.
 */
function flight(i: number, s: number, rise: number, from: Vec3, lift: (s: number) => number): Vec3 {
  const to = SLOTS[i];
  const g = easeInOut(s), v = lift(s);
  return [lerp(from[0], to[0], g), lerp(from[1], to[1], g), lerp(from[2], to[2] + rise, v)];
}
/** Upright by s 0.8 on the toss. */
const flip = (s: number, from: number) => lerp(from, 90, easeInOut(clamp(s / 0.8, 0, 1)));
/** Going home a tile lies flat again by s 0.25, so it settles onto the one below instead of edging into it. */
const flipHome = (s: number) => lerp(0, 90, easeInOut(clamp((s - 0.25) / 0.55, 0, 1)));

/** After the drop: rebound a touch above the slot, then rest in it. */
const seat = track([[0, -SINK], [110, 0.15, easeOut], [SEAT, 0, easeInOut]]);

/** Sympathetic nudge: out, a little back, settle. */
const bump = track([[0, 0], [110, 1, easeOut], [280, -0.3], [460, 0]]);
const NUDGE = 1.5;
const NUDGE_STEP = 45;

/** Placed tiles feel each later landing: pushed away from it, later the farther they are (Manhattan steps × 45ms). */
function nudge(j: number, t: number): [number, number] {
  let dx = 0, dz = 0;
  for (let i = j + 1; i < 4; i++) {
    const steps = Math.abs(GRID[i][0] - GRID[j][0]) + Math.abs(GRID[i][1] - GRID[j][1]);
    const k = bump(t - IMPACT[i] - steps * NUDGE_STEP);
    if (k === 0) continue;
    // Screen-right is −x, screen-down is −z.
    const ux = -(GRID[j][0] - GRID[i][0]), uz = -(GRID[j][1] - GRID[i][1]);
    const n = Math.hypot(ux, uz);
    dx += (ux / n) * NUDGE * k;
    dz += (uz / n) * NUDGE * k;
  }
  return [dx, dz];
}

export function tilePose(i: number, t: number): TilePose {
  const home = STACKED[i], slot = SLOTS[i];
  const send = SEND[i];
  if (t < send || t >= HOME[i] + HOME_SETTLE) return { c: home, theta: 0, layer: 'stack' };
  if (t < send + ANT) {
    const k = easeOut((t - send) / ANT);
    return { c: [home[0], home[1], home[2] - DIP * k], theta: DIP_TILT * k, layer: 'air' };
  }
  if (t < FLIGHT_END[i]) {
    const s = (t - send - ANT) / TRAVEL;
    const from: Vec3 = [home[0], home[1], home[2] - DIP];
    return { c: flight(i, s, OVER, from, EASE_LIFT), theta: flip(s, DIP_TILT), layer: 'air' };
  }
  if (t < RETURN[i]) {
    let z = slot[2];
    if (t < IMPACT[i]) z += lerp(OVER, -SINK, easeIn((t - FLIGHT_END[i]) / DROP));
    else z += seat(t - IMPACT[i]);
    const [dx, dz] = nudge(i, t);
    return { c: [slot[0] + dx, slot[1], z + dz], theta: 90, layer: 'board' };
  }
  if (t < HOME[i]) {
    // Home: a gentle glide, landing a touch low.
    const s = 1 - easeInOut((t - RETURN[i]) / RETURN_MS);
    return { c: flight(i, s, 0, [home[0], home[1], home[2] - HOME_DIP], easeInOut), theta: flipHome(s), layer: 'air' };
  }
  const k = easeOut((t - HOME[i]) / HOME_SETTLE);
  return { c: [home[0], home[1], home[2] - HOME_DIP * (1 - k)], theta: 0, layer: 'stack' };
}

/**
 * Paint order: tiles on the board first; then the stack from the bottom up
 * (3, 2, 1, 0); then tiles in the air, which are always above the stack
 * they leave or land on, back to front where they overlap (the returns do).
 */
export function paintOrder(t: number): number[] {
  const poses = [0, 1, 2, 3].map((i) => tilePose(i, t));
  const on = (layer: TileLayer) => (i: number) => poses[i].layer === layer;
  const air = backToFront([3, 2, 1, 0].filter(on('air')), (i) => poses[i]);
  return [...[0, 1, 2, 3].filter(on('board')), ...[3, 2, 1, 0].filter(on('stack')), ...air];
}

// ---------------------------------------------------------------------------
// Ziggy and Bibi: a crouch and a push toward the stack with the tile's dip, a
// hop as it launches, a squash on landing; a bigger hop together when the
// board is full.
// ---------------------------------------------------------------------------

export type Who = 'ziggy' | 'bibi';

export interface AvatarPose {
  /** Screen px up. */
  lift: number;
  /** Screen px right. */
  dx: number;
  /** Vertical squash about the feet (x keeps the area). */
  sy: number;
  /** Degrees, clockwise. */
  lean: number;
}

interface Hop {
  crouch: number;
  air: number;
  land: number;
  height: number;
  squash: number;
  lean: number;
  /** Screen px toward the stack while leaning in. */
  push: number;
  /** 0 → 1 → 0: in with the crouch, held through the air, out after landing. */
  leanShape: (dt: number) => number;
  /** Squash over the air time u ∈ [0, 1]: out of the crouch into a stretch, round at the peak, a touch long falling. */
  airStretch: (u: number) => number;
}
function hop(crouch: number, air: number, land: number, height: number, squash: number, lean: number, push: number): Hop {
  const leanShape = track([[0, 0], [crouch, 1, easeOut], [crouch + air, 1], [crouch + air + land + 200, 0]]);
  const airStretch = track([[0, squash], [0.15, 1.08, easeOut], [0.5, 1], [1, 1.03]]);
  return { crouch, air, land, height, squash, lean, push, leanShape, airStretch };
}
const TOSS = hop(280, 360, 240, 6, 0.87, 9, 4);
const CHEER_HOP = hop(140, 440, 260, CHEER_LIFT, 0.85, 0, 0);
/** The toss crouch starts a little before the tile's dip, so the push lands on its launch. */
const TOSS_LEAD = 80;

const REST: AvatarPose = { lift: 0, dx: 0, sy: 1, lean: 0 };

function hopPose(h: Hop, dt: number, side: number): AvatarPose | null {
  const end = h.crouch + h.air + h.land;
  if (dt < 0 || dt > end + 200) return null;
  const k = h.leanShape(dt);
  const lean = h.lean * side * k, dx = h.push * side * k;
  if (dt < h.crouch) return { lift: 0, dx, sy: lerp(1, h.squash, easeOut(dt / h.crouch)), lean };
  if (dt < h.crouch + h.air) {
    const u = (dt - h.crouch) / h.air;
    return { lift: h.height * 4 * u * (1 - u), dx, sy: h.airStretch(u), lean };
  }
  const u = Math.min(1, (dt - h.crouch - h.air) / h.land);
  const sy = u < 0.3 ? lerp(1.03, 0.9, easeOut(u / 0.3)) : lerp(0.9, 1, easeInOut((u - 0.3) / 0.7));
  return { lift: 0, dx, sy, lean };
}

const TOSSES: Record<Who, number[]> = { ziggy: [SEND[0], SEND[2]], bibi: [SEND[1], SEND[3]] };
/** Ziggy (screen-left) leans right toward the stack, Bibi left. */
const SIDE: Record<Who, number> = { ziggy: 1, bibi: -1 };

export function avatarPose(who: Who, t: number): AvatarPose {
  for (const send of TOSSES[who]) {
    const p = hopPose(TOSS, t - (send - TOSS_LEAD), SIDE[who]);
    if (p) return p;
  }
  return hopPose(CHEER_HOP, t - CHEER[who], SIDE[who]) ?? REST;
}

/**
 * Faces from the clock, so frozen frames show them too, and never the auto
 * cycle: focused on your own toss while your partner watches it curious,
 * happy while the board is full, reassuring while it clears, neutral between.
 */
export function faceAt(who: Who, t: number): ExpressionMode {
  if (t >= CHEER.bibi && t < RETURN[3]) return 'happy';
  if (t >= RETURN[3] && t < HOME[0]) return 'reassure';
  for (const send of SEND) {
    if (t >= send - 150 && t < send + 1300) return TOSSES[who].includes(send) ? 'focused' : 'curious';
  }
  return 'neutral';
}
