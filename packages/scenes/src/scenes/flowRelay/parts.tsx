import { forwardRef, useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import type { AvatarDefinition, ExpressionMode, OmnitarHandle } from '@omnitar/react';
import { AvatarInScene, HL_COLORS, HL_STROKE, Solid, clamp, useWindow, type Vec3 } from '../../hairline';
import { AVATAR, SC } from './layout';
import { railPaths, tokenAnchor, tokenPaths } from './paths';
import {
  LOOP_MS,
  RAIL_HI,
  TICK_HI,
  litSpanAt,
  ribbonAt,
  seamAt,
  tickAt,
  tokenLiftAt,
  tokenScaleAt,
  tokenSpinAt,
  tokenSquashAt,
  tokenXAt,
  type Pose,
} from './timeline';

const { edge, mid, lo, hi } = HL_COLORS;
const W = HL_STROKE;
const f3 = (n: number) => Math.round(n * 1000) / 1000;
/** Highlight crossfade, in progress units (~160ms). */
export const HI_FADE = 0.015;
/** Screen delta of one world unit toward the viewer's side of the node (−y). */
const REACH_DIR = SC.offset(0, -1, 0);

/** Rail k with its groove; while the token glides along it, a lit segment runs ahead of it. */
export function Rail({ k, progress }: { k: number; progress: MotionValue<number> }) {
  const p = useMemo(() => railPaths(k), [k]);
  const lit = useTransform(progress, (q) => {
    const span = litSpanAt(k, q * LOOP_MS);
    return span ? p.groove(span[0], span[1]) : '';
  });
  const opacity = useWindow(progress, RAIL_HI[k][0] / LOOP_MS, RAIL_HI[k][1] / LOOP_MS, HI_FADE);
  return (
    <g>
      <Solid paths={{ sil: p.sil, crease: p.crease }} />
      <path d={p.groovePath} fill="none" stroke={lo} strokeWidth={W} />
      <motion.path d={lit} fill="none" stroke={hi} strokeWidth={W} style={{ opacity }} />
    </g>
  );
}

/**
 * The token. Position, uniform scale and squash are one SVG transform about
 * the base centre (scaling a CSS transform would pivot on the bounding box);
 * it is hidden outright while its scale is zero, across the seam. Paths change
 * only while it turns or a mark draws on. The finished tick takes the
 * highlight from node 3.
 */
export function Token({ progress }: { progress: MotionValue<number> }) {
  const g = useRef<SVGGElement>(null);
  const t = useTransform(progress, (p) => p * LOOP_MS);
  const angle = useTransform(t, tokenSpinAt);
  const seam = useTransform(t, seamAt);
  const ribbon = useTransform(t, ribbonAt);
  const tick = useTransform(t, tickAt);
  const paths = useTransform(() => tokenPaths(angle.get(), seam.get(), ribbon.get(), tick.get()));
  const body = { sil: useTransform(paths, (q) => q.body.sil), crease: useTransform(paths, (q) => q.body.crease) };
  const seamD = useTransform(paths, (q) => q.seam);
  const ribbonD = useTransform(paths, (q) => q.ribbon);
  const tickD = useTransform(paths, (q) => q.tick);
  const tickHi = useWindow(progress, TICK_HI[0] / LOOP_MS, TICK_HI[1] / LOOP_MS, HI_FADE);

  const pose = useTransform(t, (ms) => {
    const [x, y] = tokenAnchor(tokenXAt(ms), tokenLiftAt(ms));
    const k = tokenScaleAt(ms), sy = tokenSquashAt(ms);
    return k <= 0.001
      ? 'hidden'
      : `translate(${x} ${y}) scale(${f3(k * (1 + (1 - sy) * 0.8))} ${f3(k * sy)})`;
  });
  const apply = (el: SVGGElement, v: string) => {
    if (v === 'hidden') el.setAttribute('visibility', 'hidden');
    else {
      el.removeAttribute('visibility');
      el.setAttribute('transform', v);
    }
  };
  useMotionValueEvent(pose, 'change', (v) => g.current && apply(g.current, v));
  const initial = pose.get();

  return (
    <g
      ref={g}
      transform={initial === 'hidden' ? undefined : initial}
      visibility={initial === 'hidden' ? 'hidden' : undefined}
    >
      <Solid paths={body} />
      <motion.path d={seamD} fill="none" stroke={mid} strokeWidth={W} />
      <motion.path d={ribbonD} fill="none" stroke={mid} strokeWidth={W} />
      <motion.path d={tickD} fill="none" stroke={edge} strokeWidth={W} />
      <motion.path d={tickD} fill="none" stroke={hi} strokeWidth={W} style={{ opacity: tickHi }} />
    </g>
  );
}

export interface WorkerProps {
  progress: MotionValue<number>;
  avatar: AvatarDefinition;
  /** Feet, on the board. */
  at: Vec3;
  pose: (t: number) => Pose;
  face: (t: number) => ExpressionMode;
}

/**
 * An avatar at its station. Reach, lean, squash and lift pivot on the feet,
 * so the transform is an SVG attribute in user space. The ground shadow fades
 * out while airborne. The expression follows the clock, so frozen frames show it.
 */
export const Worker = forwardRef<OmnitarHandle, WorkerProps>(function Worker({ progress, avatar, at, pose, face }, ref) {
  const g = useRef<SVGGElement>(null);
  const [fx, fy] = SC.P(at[0], at[1], at[2]);

  const frame = (p: number) => {
    const q = pose(p * LOOP_MS);
    const rx = fx + REACH_DIR[0] * q.reach, ry = fy + REACH_DIR[1] * q.reach - q.lift;
    return {
      transform: `translate(${f3(rx)} ${f3(ry)}) rotate(${f3(q.lean)}) scale(${f3(1 / Math.sqrt(q.sy))} ${f3(q.sy)}) translate(${f3(-fx)} ${f3(-fy)})`,
      shadow: String(f3(0.25 * clamp(1 - q.lift / 3, 0, 1))),
    };
  };

  const [expression, setExpression] = useState(() => face(progress.get() * LOOP_MS));
  const shown = useRef(expression);
  const last = useRef({ transform: '', shadow: '' });

  useMotionValueEvent(progress, 'change', (p) => {
    const el = g.current;
    if (el) {
      const f = frame(p);
      if (f.transform !== last.current.transform) el.setAttribute('transform', f.transform);
      if (f.shadow !== last.current.shadow) el.style.setProperty('--ground-shadow-opacity', f.shadow);
      last.current = f;
    }
    const next = face(p * LOOP_MS);
    if (next !== shown.current) {
      shown.current = next;
      setExpression(next);
    }
  });

  const initial = frame(progress.get());
  return (
    <g ref={g} transform={initial.transform} style={{ '--ground-shadow-opacity': initial.shadow } as CSSProperties}>
      <AvatarInScene ref={ref} avatar={avatar} at={at} size={AVATAR} expression={expression} />
    </g>
  );
});
