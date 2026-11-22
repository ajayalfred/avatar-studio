import { useRef, useState, type CSSProperties } from 'react';
import { motion, useMotionValueEvent, type MotionValue } from 'framer-motion';
import type { AvatarDefinition, ExpressionMode } from '@omnitar/react';
import { AvatarInScene, HL_COLORS, HL_STROKE, type Vec3 } from '../../hairline';
import { removeAttr, setAttr } from '../../hairline/dom';
import { AV, BALL_R, SC } from './layout';
import type { CupPaths } from './shapes';
import { LOOP_MS, type Pose } from './timeline';
import type { Sample, Slot } from './track';

const f3 = (n: number) => Math.round(n * 1000) / 1000;
const line = (stroke: string) => ({ fill: 'none', stroke, strokeWidth: HL_STROKE, vectorEffect: 'non-scaling-stroke' }) as const;

const BALL_SCREEN_R = BALL_R * SC.C.S;
const SPIN_R = 0.58 * BALL_SCREEN_R;
const SPIN_END = (115 * Math.PI) / 180;
/** A short arc on the ball that turns as it rolls. */
const SPIN_MARK = `M${f3(SPIN_R)} 0A${f3(SPIN_R)} ${f3(SPIN_R)} 0 0 1 ${f3(SPIN_R * Math.cos(SPIN_END))} ${f3(SPIN_R * Math.sin(SPIN_END))}`;

const ballTransform = (s: Sample) => `translate(${f3(s.sx)} ${f3(s.sy)}) rotate(${f3(s.spin % 360)})`;

/**
 * The ball, drawn in one paint slot. The scene places one of these at each
 * depth the ball passes through; only the one matching its current slot shows.
 */
export function Ball({ ball, slot }: { ball: MotionValue<Sample | null>; slot: Slot }) {
  const ref = useRef<SVGGElement>(null);
  const apply = (s: Sample | null) => {
    const g = ref.current;
    if (!g) return;
    if (s && s.slot === slot) {
      setAttr(g, 'transform', ballTransform(s));
      removeAttr(g, 'display');
    } else setAttr(g, 'display', 'none');
  };
  useMotionValueEvent(ball, 'change', apply);
  const s0 = ball.get();
  const on = s0 !== null && s0.slot === slot;
  return (
    <g ref={ref} transform={on ? ballTransform(s0) : undefined} display={on ? undefined : 'none'}>
      <circle r={f3(BALL_SCREEN_R)} fill={HL_COLORS.plate} stroke={HL_COLORS.edge} strokeWidth={HL_STROKE} vectorEffect="non-scaling-stroke" />
      <path d={SPIN_MARK} {...line(HL_COLORS.lo)} />
    </g>
  );
}

/** A cup's front wall, painted after the ball so it hides it once it drops inside. Its back half is `paths.far`. */
export function CupNear({ paths, highlight }: { paths: CupPaths; highlight: MotionValue<number> }) {
  return (
    <g>
      <path d={paths.nearFill} fill={HL_COLORS.plate} stroke="none" />
      <path d={paths.nearLip} {...line(HL_COLORS.lo)} />
      <path d={paths.nearSil} {...line(HL_COLORS.edge)} />
      <motion.path d={paths.nearSil} {...line(HL_COLORS.hi)} style={{ opacity: highlight }} />
    </g>
  );
}

const NO_SHADOW = { '--ground-shadow-opacity': 0 } as CSSProperties;

export interface CatcherProps {
  progress: MotionValue<number>;
  avatar: AvatarDefinition;
  feet: Vec3;
  pose: (ms: number) => Pose;
  face: (ms: number) => ExpressionMode;
}

/**
 * An avatar standing by its cup. Lift, lean and squash pivot on the feet, so
 * the transform is an SVG attribute (user space), not a CSS transform. The
 * avatar's own floor shadow is switched off while it is in the air.
 */
export function Catcher({ progress, avatar, feet, pose, face }: CatcherProps) {
  const ref = useRef<SVGGElement>(null);
  const [ox, oy] = SC.P(0, 0, 0);

  const transformAt = (p: number) => {
    const q = pose(p * LOOP_MS);
    const [fx, fy] = SC.P(feet[0], feet[1], feet[2] + q.lift);
    return {
      transform: `translate(${f3(fx)} ${f3(fy)}) rotate(${f3(q.lean)}) scale(${f3(1 / Math.sqrt(q.sy))} ${f3(q.sy)}) translate(${f3(-ox)} ${f3(-oy)})`,
      airborne: q.airborne,
    };
  };

  const [expression, setExpression] = useState(() => face(progress.get() * LOOP_MS));
  const shown = useRef(expression);
  const drawn = useRef('');

  useMotionValueEvent(progress, 'change', (p) => {
    const g = ref.current;
    const f = transformAt(p);
    if (g && f.transform !== drawn.current) {
      drawn.current = f.transform;
      g.setAttribute('transform', f.transform);
      if (f.airborne) g.style.setProperty('--ground-shadow-opacity', '0');
      else g.style.removeProperty('--ground-shadow-opacity');
    }
    const next = face(p * LOOP_MS);
    if (next !== shown.current) {
      shown.current = next;
      setExpression(next);
    }
  });

  // The first render sets the same transform and shadow, so a frozen frame matches playback.
  const initial = transformAt(progress.get());
  return (
    <g ref={ref} transform={initial.transform} style={initial.airborne ? NO_SHADOW : undefined}>
      <AvatarInScene avatar={avatar} at={[0, 0, 0]} size={AV} expression={expression} />
    </g>
  );
}
