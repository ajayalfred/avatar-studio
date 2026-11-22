import { useRef, useState } from 'react';
import { easeInOut, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import { EASE_LIFT, crossed, useWindow, type Scene } from '../../hairline';
import { LOOP_MS, RESET_MS, along, qLimits, type LeanSpec, type TokenSpec } from './layout';

const at = (ms: number) => ms / LOOP_MS;
const hold = (t: number) => t;

export interface TokenMotion {
  x: MotionValue<number>;
  y: MotionValue<number>;
  hi: MotionValue<number>;
}

/**
 * One token's beat: pull back, slide its arc on the lift curve past the slot,
 * settle back into it, then slide home before the seam. `q` is the arc
 * parameter; the whole token moves as one screen translate. Its bright stroke
 * is the larger of its own window and the plan's.
 */
export function useToken(progress: MotionValue<number>, sc: Scene, spec: TokenSpec, plan: [number, number]): TokenMotion {
  const [q0, q1] = qLimits(spec);
  const t1 = spec.at + spec.ant, t2 = t1 + spec.travel, t3 = t2 + spec.settle;
  const q = useTransform(
    progress,
    [0, spec.at, t1, t2, t3, spec.back, spec.back + RESET_MS, LOOP_MS].map(at),
    [0, 0, q0, q1, 1, 1, 0, 0],
    { ease: [hold, easeInOut, EASE_LIFT, easeInOut, hold, easeInOut, hold] },
  );
  const xy = useTransform(q, (v) => {
    const [x, y] = along(spec, v);
    return sc.offset(x - spec.from[0], y - spec.from[1]);
  });
  const own = useWindow(progress, at(spec.hi[0]), at(spec.hi[1]));
  const lit = useWindow(progress, at(plan[0]), at(plan[1]));
  return {
    x: useTransform(xy, (v) => v[0]),
    y: useTransform(xy, (v) => v[1]),
    hi: useTransform(() => Math.max(own.get(), lit.get())),
  };
}

/** An owner's body: leans back, pushes, holds, settles; later pulls its token home. Scaled to a world offset. */
export function useLean(progress: MotionValue<number>, sc: Scene, lean: LeanSpec) {
  const k = useTransform(
    progress,
    [...lean.push, ...lean.reset].map(at),
    [0, lean.back, 1, 1, 0, 0, lean.pull, lean.pull, 0],
    { ease: [easeInOut, EASE_LIFT, hold, easeInOut, hold, easeInOut, hold, easeInOut] },
  );
  const [dx, dy] = sc.offset(...lean.world);
  return { x: useTransform(k, (v) => v * dx), y: useTransform(k, (v) => v * dy) };
}

/** Whether the clock is inside [start, end) ms, as React state: props follow the clock, and frozen frames show it. */
export function useBetween(progress: MotionValue<number>, start: number, end: number): boolean {
  const inside = (p: number) => p >= at(start) && p < at(end);
  const [on, setOn] = useState(() => inside(progress.get()));
  useMotionValueEvent(progress, 'change', (p) => setOn(inside(p)));
  return on;
}

export type Cue = readonly [ms: number, fire: () => void];

/** Fires each cue once per loop as progress crosses it (seam-safe), in list order when one frame crosses several. */
export function useCues(progress: MotionValue<number>, cues: readonly Cue[]): void {
  const prev = useRef(progress.get());
  const latest = useRef(cues);
  latest.current = cues;
  useMotionValueEvent(progress, 'change', (v) => {
    const from = prev.current;
    prev.current = v;
    for (const [ms, fire] of latest.current) if (crossed(from, v, at(ms))) fire();
  });
}
