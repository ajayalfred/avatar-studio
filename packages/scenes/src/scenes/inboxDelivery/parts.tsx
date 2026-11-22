import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import type { ExpressionMode } from '@omnitar/react';
import { penny } from '@omnitar/react/avatars/penny';
import { AvatarInScene, HL_COLORS, HL_STROKE, Solid } from '../../hairline';
import { setAttr, setStyle } from '../../hairline/dom';
import { BADGE_AT, LANE_Y, LOOP_MS, PENNY_SIZE, S, SC, pennyFace, pennyPose } from './layout';
import type { Layer, LetterShape } from './letters';
import type { ContainerPaths } from './shapes';

const { plate, edge, mid, lo, hi } = HL_COLORS;
const W = HL_STROKE;
const f3 = (n: number) => Math.round(n * 1000) / 1000;

/** Body, highlight and the inside: painted before what the container holds. */
export function ContainerBack({ p, highlight, y }: { p: ContainerPaths; highlight: MotionValue<number>; y?: MotionValue<number> }) {
  return (
    <motion.g style={{ y }}>
      <path d={p.body} fill={plate} stroke={edge} strokeWidth={W} />
      <motion.path d={p.body} fill="none" stroke={hi} strokeWidth={W} style={{ opacity: highlight }} />
      <path d={p.opening} fill={plate} stroke={mid} strokeWidth={W} />
      <path d={p.seam} fill="none" stroke={lo} strokeWidth={W} />
    </motion.g>
  );
}

/** The near walls as one opaque piece, their rim lines, and the near outline's highlight. */
export function ContainerFront({
  p,
  highlight,
  y,
  children,
}: {
  p: ContainerPaths;
  highlight: MotionValue<number>;
  y?: MotionValue<number>;
  children?: ReactNode;
}) {
  return (
    <motion.g style={{ y }}>
      <path d={p.front} fill={plate} stroke="none" />
      <path d={p.crease} fill="none" stroke={lo} strokeWidth={W} />
      <path d={p.rimNear} fill="none" stroke={mid} strokeWidth={W} />
      {children}
      <path d={p.side} fill="none" stroke={edge} strokeWidth={W} />
      <motion.path d={p.side} fill="none" stroke={hi} strokeWidth={W} style={{ opacity: highlight }} />
    </motion.g>
  );
}

/** The count badge: a dot with a ground-coloured ring round it, part of the tray (it brightens with it). */
export function Badge({ radius, highlight, y }: { radius: MotionValue<number>; highlight: MotionValue<number>; y: MotionValue<number> }) {
  const [cx, cy] = SC.P(BADGE_AT[0], BADGE_AT[1], BADGE_AT[2]);
  const ring = useTransform(radius, (r) => (r > 0.05 ? (r + 0.9) * S : 0));
  const dot = useTransform(radius, (r) => r * S);
  return (
    <motion.g style={{ y }}>
      <motion.circle cx={cx} cy={cy} r={ring} fill={plate} stroke="none" />
      <motion.circle cx={cx} cy={cy} r={dot} fill={edge} stroke="none" />
      <motion.circle cx={cx} cy={cy} r={dot} fill={hi} stroke="none" style={{ opacity: highlight }} />
    </motion.g>
  );
}

/** One letter, drawn only while it is in this layer of the paint order. */
export function LetterView({ shape, layer, highlight }: { shape: MotionValue<LetterShape>; layer: Layer; highlight: MotionValue<number> }) {
  const sil = useTransform(shape, (s) => s.sil);
  const crease = useTransform(shape, (s) => s.crease);
  const opacity = useTransform(shape, (s) => (s.layer === layer ? s.opacity : 0));
  return <Solid paths={{ sil, crease }} opacity={opacity} highlight={highlight} />;
}

/** A plain hairline path. */
export function Line({ d, tone = 'edge', fill }: { d: string; tone?: 'edge' | 'mid' | 'lo'; fill?: boolean }) {
  return <path d={d} fill={fill ? plate : 'none'} stroke={HL_COLORS[tone]} strokeWidth={W} />;
}

/**
 * Penny on the lane. Lift, lean and squash pivot on her feet, so the
 * transform is an SVG attribute (user space) rather than a CSS transform; her
 * face follows the clock through the `expression` prop, so frozen frames show it too.
 */
export function Walker({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<SVGGElement>(null);
  const [ox, oy] = SC.P(0, 0, 0);
  const frame = (p: number) => {
    const q = pennyPose(p * LOOP_MS);
    const [fx, fy] = SC.P(q.x, LANE_Y, q.lift);
    return {
      transform: `translate(${f3(fx)} ${f3(fy)}) rotate(${f3(q.lean)}) scale(${f3(1 / Math.sqrt(q.sy))} ${f3(q.sy)}) translate(${f3(-ox)} ${f3(-oy)})`,
      shadow: String(f3(q.shadow)),
    };
  };

  const [expression, setExpression] = useState<ExpressionMode>(() => pennyFace(progress.get() * LOOP_MS));
  const shown = useRef(expression);
  useMotionValueEvent(progress, 'change', (p) => {
    const g = ref.current;
    if (g) {
      const f = frame(p);
      setAttr(g, 'transform', f.transform);
      setStyle(g, '--ground-shadow-opacity', f.shadow);
    }
    const next = pennyFace(p * LOOP_MS);
    if (next !== shown.current) {
      shown.current = next;
      setExpression(next);
    }
  });

  const initial = frame(progress.get());
  return (
    <g ref={ref} transform={initial.transform} style={{ '--ground-shadow-opacity': initial.shadow } as CSSProperties}>
      <AvatarInScene avatar={penny} at={[0, 0, 0]} size={PENNY_SIZE} expression={expression} />
    </g>
  );
}
