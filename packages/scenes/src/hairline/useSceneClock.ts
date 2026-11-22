import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  cancelFrame,
  cubicBezier,
  easeInOut,
  frame,
  frameData,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type Easing,
  type MotionValue,
} from 'framer-motion';
import { ScenePlaybackContext } from './playback';

/** Hairline's discrete-change curve: 700ms on (.32, .72, 0, 1). */
export const EASE_LIFT = cubicBezier(0.32, 0.72, 0, 1);
/** Hairline's discrete beat length. */
export const BEAT_MS = 700;

export interface SceneClock {
  /** (t % loopMs) / loopMs, in [0, 1). Frozen at `reducedFrame` under reduced motion, or at the `SceneProgressOverride` value. */
  progress: MotionValue<number>;
  /** Milliseconds of playback since mount. Holds while the scene is paused or its progress is frozen; derive from `progress` instead. */
  time: MotionValue<number>;
  reduceMotion: boolean;
  loopMs: number;
  /** Converts a duration in ms to progress units, e.g. `toProgress(BEAT_MS)`. */
  toProgress: (ms: number) => number;
}

/**
 * Freezes every scene clock below it at this progress, e.g. for frame review:
 * `<SceneProgressOverride.Provider value={0.25}>`. `null` (default) leaves clocks running.
 */
export const SceneProgressOverride = createContext<number | null>(null);

/**
 * The current frame's start time. `document.timeline.currentTime` is the same
 * for every callback in a frame and steps with the display; framer's
 * `frameData.timestamp` is `performance.now()` when its batch began, so it
 * drifts with whatever ran earlier in the frame.
 */
function frameTime(): number {
  const t = typeof document === 'undefined' ? null : document.timeline?.currentTime;
  return typeof t === 'number' ? t : frameData.timestamp;
}

/**
 * The one clock a scene runs on. Every animated value derives from `progress`
 * with `useTransform`; nothing else keeps time. It only ticks while the scene
 * plays: a frozen progress (reduced motion, `SceneProgressOverride`) or a
 * paused `ScenePlayback` stops it, and playback resumes where it stopped.
 */
export function useSceneClock(loopMs: number, reducedFrame = 0.5): SceneClock {
  const reduceMotion = Boolean(useReducedMotion());
  const override = useContext(SceneProgressOverride);
  const playing = useContext(ScenePlaybackContext);
  const frozenAt = override ?? (reduceMotion ? reducedFrame : null);
  const time = useMotionValue(0);
  const progress = useMotionValue(frozenAt ?? 0);
  // Set during render, as framer's own derived values are, so the first paint already shows the frozen frame.
  if (frozenAt !== null) progress.set(frozenAt);
  const running = frozenAt === null && playing;

  useEffect(() => {
    if (!running) return;
    const resumeAt = time.get();
    let start: number | undefined;
    const tick = () => {
      const now = frameTime();
      start ??= now - resumeAt;
      const t = now - start;
      time.set(t);
      progress.set((t % loopMs) / loopMs);
    };
    frame.update(tick, true);
    return () => cancelFrame(tick);
  }, [running, loopMs, time, progress]);

  return { progress, time, reduceMotion, loopMs, toProgress: (ms) => ms / loopMs };
}

/**
 * 0 → 1 → 0 over [start, end], easing in and out over `fade` progress units at
 * each end. A window with start > end wraps across the loop seam.
 */
export function useWindow(progress: MotionValue<number>, start: number, end: number, fade = 0.02): MotionValue<number> {
  return useTransform(progress, (p) => windowAt(p, start, end, fade));
}

/** The value `useWindow` produces, for use inside other transforms. */
export function windowAt(p: number, start: number, end: number, fade = 0.02): number {
  const e = end < start ? end + 1 : end;
  const q = p < start && end < start ? p + 1 : p;
  if (q <= start || q >= e) return 0;
  const f = Math.max(1e-6, Math.min(fade, (e - start) / 2));
  return easeInOut(Math.min(1, (q - start) / f, (e - q) / f));
}

/** Keyframes on progress: `useTransform(progress, input, output, { ease })`, clamped, EASE_LIFT by default. */
export function useBeat(
  progress: MotionValue<number>,
  input: number[],
  output: number[],
  ease: Easing | Easing[] = EASE_LIFT,
): MotionValue<number> {
  return useTransform(progress, input, output, { ease, clamp: true });
}

/** Whether progress moved from `prev` to `cur` across `at`, including across the loop seam. */
export function crossed(prev: number, cur: number, at: number): boolean {
  if (cur >= prev) return prev < at && at <= cur;
  return prev < at || at <= cur;
}

/**
 * Counts loops: increments each time progress crosses `at` (default 0, the
 * seam). Pass `count` to wrap into [0, count). Re-renders the scene on change,
 * so use it to swap which avatar plays the next loop. Never changes under
 * reduced motion.
 */
export function useLoopIndex(progress: MotionValue<number>, { at = 0, count }: { at?: number; count?: number } = {}): number {
  const [index, setIndex] = useState(0);
  const prev = useRef(progress.get());
  useMotionValueEvent(progress, 'change', (v) => {
    const p = prev.current;
    prev.current = v;
    if (crossed(p, v, at)) setIndex((i) => (count ? (i + 1) % count : i + 1));
  });
  return index;
}

/**
 * Calls fn once per loop when progress crosses `at` (wrap-safe). Use it for
 * Omnitar commands: `useFireOnce(progress, 0.42, () => ref.current?.play('jump'))`.
 * At 0 it fires on each seam, not on mount. Never fires under reduced motion.
 */
export function useFireOnce(progress: MotionValue<number>, at: number, fn: () => void): void {
  const prev = useRef(progress.get());
  const latest = useRef(fn);
  latest.current = fn;
  useMotionValueEvent(progress, 'change', (v) => {
    const p = prev.current;
    prev.current = v;
    if (crossed(p, v, at)) latest.current();
  });
}

/** Progress offset for item i in a stagger spreading out from item `origin`: |i − origin| × stepMs. */
export const staggerOffset = (i: number, origin: number, stepMs: number, loopMs: number): number =>
  (Math.abs(i - origin) * stepMs) / loopMs;
