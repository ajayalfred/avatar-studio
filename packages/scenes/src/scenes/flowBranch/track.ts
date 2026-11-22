/**
 * The ball's two runs (to cup A, then to cup B) as tables sampled from one
 * gravity, built once at load.
 *
 * Rolling pieces integrate dv/dt = g·sin(slope) − drag·v − scrub along a dense
 * polyline of ball-centre points, so the ball is slow at the top, quick on the
 * steep branches, and loses speed scrubbing round the turn pad. Free flights
 * (off the pad onto the gate, off the branch into the cup) are parabolas
 * under the same g. Speed carries across every hand-off.
 */
import type { Vec3 } from '../../hairline';
import {
  BALL_R,
  BRANCH_A,
  BRANCH_B,
  CUP_A,
  CUP_B,
  CUP_FLOOR,
  GATE_HALF,
  GATE_TILT,
  GATE_Z,
  HOPPER_S,
  PAD,
  PAD_R,
  PAD_TURN_R,
  PAD_Z,
  RAIL1,
  SC,
  railTop,
  railXY,
  type RailSpec,
} from './layout';
import { gateFrame } from './shapes';

/** World units per s², for anything falling (the cast's hops too). */
export const G = 1000;
/** A rolling ball feels 5/7 of g along a slope. */
const G_ROLL = (5 / 7) * G;
/** Rolling drag, per second: caps the speed on long slopes. */
const DRAG = 1.1;
/** The turn pad's scrub, in units/s²: it bleeds speed so the ball drops onto the gate gently. */
const PAD_SCRUB = 70;
const V_MIN = 3;
const STEP = 0.5;
const SAMPLE_MS = 4;

/** Paint slot the ball is drawn in (see FlowBranchScene's paint order). */
export type Slot = 'top' | 'pad' | 'gate' | 'low';
/** The part that holds the ball, and so the highlight. */
export type Part = 'hopper' | 'rail1' | 'pad' | 'gate' | 'branch' | 'cup';

interface Node {
  p: Vec3;
  slot: Slot;
  part: Part;
  scrub: number;
}

export interface Sample {
  /** Screen position of the ball's centre. */
  sx: number;
  sy: number;
  /** Roll angle in degrees (clockwise on screen). */
  spin: number;
  slot: Slot;
  part: Part;
}

export interface Run {
  samples: Sample[];
  /** ms from release to the first touch on the cup's floor. */
  catchMs: number;
  /** ms from release until the ball lies still (hidden) in the cup. */
  doneMs: number;
  /** ms from release at which each part takes the ball. */
  handoffs: [number, Part][];
}

const dist = (a: Vec3, b: Vec3) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Points every STEP along a 3D segment, excluding its start. */
function segment(a: Vec3, b: Vec3): Vec3[] {
  const n = Math.max(1, Math.ceil(dist(a, b) / STEP));
  return Array.from({ length: n }, (_, k) => lerp3(a, b, (k + 1) / n));
}

const onRail = (r: RailSpec, s: number): Vec3 => {
  const [x, y] = railXY(r, s);
  return [x, y, railTop(r, s) + BALL_R];
};

/** Rail 1 from the hopper's axis, then across the pad, turning from +x toward the viewer. */
function topNodes(): Node[] {
  const out: Node[] = [];
  for (let s = HOPPER_S; s <= RAIL1.length + 1e-6; s += STEP)
    out.push({ p: onRail(RAIL1, s), slot: s < HOPPER_S + 12 ? 'top' : 'pad', part: s < HOPPER_S + 8 ? 'hopper' : 'rail1', scrub: 0 });

  const z = PAD_Z + BALL_R;
  const t = PAD_TURN_R * Math.tan(Math.PI / 8);
  const [cx, cy] = PAD;
  const SQ = Math.SQRT1_2;
  const ctr: [number, number] = [cx - t, cy - PAD_TURN_R];
  const pad = (p: Vec3): Node => ({ p, slot: 'pad', part: 'pad', scrub: PAD_SCRUB });
  for (const p of segment(out[out.length - 1].p, [cx - t, cy, z])) out.push(pad(p));
  for (let k = 1; k <= 16; k++) {
    const a = Math.PI / 2 - (k / 16) * (Math.PI / 4);
    out.push(pad([ctr[0] + PAD_TURN_R * Math.cos(a), ctr[1] + PAD_TURN_R * Math.sin(a), z]));
  }
  for (const p of segment(out[out.length - 1].p, [cx + PAD_R * SQ, cy - PAD_R * SQ, z])) out.push(pad(p));
  return out;
}

const tilt = (side: 1 | -1) => side * GATE_TILT;
const onGate = (side: 1 | -1, u: number): Vec3 => gateFrame(tilt(side)).point([side * u, 0, BALL_R]);

/** Along the gate from its pivot to near its low tip, a short curve onto the branch, then down the branch. */
function lowNodes(side: 1 | -1): Node[] {
  const rail = side > 0 ? BRANCH_A : BRANCH_B;
  const out: Node[] = [];
  const U_HANDOFF = GATE_HALF - 4;
  for (let u = 0; u <= U_HANDOFF + 1e-6; u += STEP) out.push({ p: onGate(side, u), slot: 'gate', part: 'gate', scrub: 0 });

  // A quadratic curve from the gate onto the rail, bent about the tip.
  const p0 = onGate(side, U_HANDOFF), c = onGate(side, GATE_HALF), p2 = onRail(rail, 3);
  for (let k = 1; k <= 14; k++) {
    const s = k / 14, w = 1 - s;
    const p: Vec3 = [0, 1, 2].map((i) => w * w * p0[i] + 2 * w * s * c[i] + s * s * p2[i]) as Vec3;
    out.push({ p, slot: 'low', part: s < 0.45 ? 'gate' : 'branch', scrub: 0 });
  }
  for (let s = 3 + STEP; s <= rail.length - 1 + 1e-6; s += STEP) out.push({ p: onRail(rail, s), slot: 'low', part: 'branch', scrub: 0 });
  return out;
}

/** Times (s) at each node, rolling under gravity from speed v0. */
function roll(nodes: Node[], v0: number): { t: number[]; v: number } {
  const t = [0];
  let v = v0, time = 0;
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1].p, b = nodes[i].p, ds = dist(a, b);
    if (ds < 1e-9) {
      t.push(time);
      continue;
    }
    const acc = (G_ROLL * (a[2] - b[2])) / ds - DRAG * v - nodes[i].scrub;
    const v1 = Math.sqrt(Math.max(V_MIN * V_MIN, v * v + 2 * acc * ds));
    time += (2 * ds) / (v + v1);
    v = v1;
    t.push(time);
  }
  return { t, v };
}

/** Position on a node list at time tau (s), given its node times. */
function along(nodes: Node[], times: number[], tau: number): Node {
  if (tau <= 0) return nodes[0];
  let lo = 0, hi = times.length - 1;
  if (tau >= times[hi]) return nodes[hi];
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (times[mid] <= tau) lo = mid;
    else hi = mid;
  }
  const f = (tau - times[lo]) / (times[hi] - times[lo] || 1);
  return { ...nodes[hi], p: lerp3(nodes[lo].p, nodes[hi].p, f) };
}

const easeOut = (s: number) => 1 - (1 - s) * (1 - s);

function buildRun(side: 1 | -1): Run {
  const top = topNodes();
  const topRoll = roll(top, 6);
  const T_TOP = topRoll.t[topRoll.t.length - 1];

  // Off the pad's front edge onto the gate, still heading at the viewer.
  const exit = top[top.length - 1].p;
  const vx = topRoll.v * Math.SQRT1_2, vy = -topRoll.v * Math.SQRT1_2;
  const landZ = GATE_Z + BALL_R;
  const T_FLY = Math.sqrt((2 * (exit[2] - landZ)) / G);
  const land: Vec3 = [exit[0] + vx * T_FLY, exit[1] + vy * T_FLY, landZ];
  // The gate's back lip stops it; it hops once and settles onto the centre line.
  const T_SETTLE = 0.09;
  const HOP = 0.8;
  const gateStart = onGate(side, 0);

  const low = lowNodes(side);
  const lowRoll = roll(low, 4);
  const T_LOW = lowRoll.t[lowRoll.t.length - 1];

  // Off the branch's tail into the cup: a parabola down to the floor, easing
  // toward the far wall, one bounce and a small one, then still.
  const cup = side > 0 ? CUP_A : CUP_B;
  const rail = side > 0 ? BRANCH_A : BRANCH_B;
  const tail = low[low.length - 1].p;
  const floorZ = CUP_FLOOR + BALL_R;
  const vz0 = (-lowRoll.v * (rail.z0 - rail.z1)) / Math.hypot(rail.length, rail.z0 - rail.z1);
  const fallA = 0.5 * G, fallB = -vz0, fallC = -(tail[2] - floorZ);
  const T_DROP = (-fallB + Math.sqrt(fallB * fallB - 4 * fallA * fallC)) / (2 * fallA);
  const B1 = 2.4, B2 = 0.7;
  const T_B1 = 2 * Math.sqrt((2 * B1) / G), T_B2 = 2 * Math.sqrt((2 * B2) / G);
  const T_REST = 0.08;
  const toCup = (s: number): [number, number] => [tail[0] + (cup[0] - tail[0]) * s, tail[1] + (cup[1] - tail[1]) * s];

  const t1 = T_TOP, t2 = t1 + T_FLY, t3 = t2 + T_SETTLE, t4 = t3 + T_LOW, t5 = t4 + T_DROP, t6 = t5 + T_B1 + T_B2 + T_REST;

  function at(t: number): Node {
    if (t < t1) return along(top, topRoll.t, t);
    if (t < t2) {
      const s = t - t1;
      return { p: [exit[0] + vx * s, exit[1] + vy * s, exit[2] - 0.5 * G * s * s], slot: 'gate', part: 'gate', scrub: 0 };
    }
    if (t < t3) {
      const s = (t - t2) / T_SETTLE;
      const p = lerp3(land, gateStart, easeOut(s));
      return { p: [p[0], p[1], p[2] + 4 * HOP * s * (1 - s)], slot: 'gate', part: 'gate', scrub: 0 };
    }
    if (t < t4) return along(low, lowRoll.t, t - t3);
    const part: Part = 'cup';
    if (t < t5) {
      const s = t - t4;
      const [x, y] = toCup(easeOut(s / T_DROP) * 1.15);
      return { p: [x, y, tail[2] + vz0 * s - 0.5 * G * s * s], slot: 'low', part, scrub: 0 };
    }
    const s = t - t5;
    const [x, y] = toCup(1.15 - 0.15 * easeOut(Math.min(1, s / T_B1)));
    const hop = s < T_B1 ? B1 * 4 * (s / T_B1) * (1 - s / T_B1) : s < T_B1 + T_B2 ? B2 * 4 * ((s - T_B1) / T_B2) * (1 - (s - T_B1) / T_B2) : 0;
    return { p: [x, y, floorZ + hop], slot: 'low', part, scrub: 0 };
  }

  const samples: Sample[] = [];
  const handoffs: [number, Part][] = [];
  const R_SCREEN = BALL_R * SC.C.S;
  let spin = 0;
  let prevX: number | null = null;
  for (let ms = 0; ms <= t6 * 1000 + SAMPLE_MS; ms += SAMPLE_MS) {
    const n = at(ms / 1000);
    const [sx, sy] = SC.P(n.p[0], n.p[1], n.p[2]);
    if (prevX !== null) spin += ((sx - prevX) / R_SCREEN) * (180 / Math.PI);
    prevX = sx;
    if (handoffs.length === 0 || handoffs[handoffs.length - 1][1] !== n.part) handoffs.push([ms, n.part]);
    samples.push({ sx, sy, spin, slot: n.slot, part: n.part });
  }
  return { samples, catchMs: t5 * 1000, doneMs: t6 * 1000, handoffs };
}

/** Index 0 runs to cup A (Hugo), index 1 to cup B (Faye). */
export const RUNS: [Run, Run] = [buildRun(1), buildRun(-1)];

/**
 * The ball `ms` after release on run i, or null before release and once it
 * lies still in the cup. Position and spin interpolate between samples, so
 * frames that fall between them still move evenly; slot and part come from
 * the nearest sample.
 */
export function sampleRun(i: 0 | 1, ms: number): Sample | null {
  const r = RUNS[i];
  if (ms < 0 || ms > r.doneMs) return null;
  const last = r.samples.length - 1;
  const f = Math.min(last, ms / SAMPLE_MS), k = Math.floor(f), u = f - k;
  const a = r.samples[k], b = r.samples[Math.min(last, k + 1)];
  const { slot, part } = u < 0.5 ? a : b;
  return { sx: a.sx + (b.sx - a.sx) * u, sy: a.sy + (b.sy - a.sy) * u, spin: a.spin + (b.spin - a.spin) * u, slot, part };
}
