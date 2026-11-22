import { forwardRef, useLayoutEffect, useRef, useState } from 'react';
import { useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import type { ExpressionMode, OmnitarHandle, OmnitarProps } from '@omnitar/react';
import { AvatarInScene, r2, useScene, type Vec3 } from '../../hairline';
import type { Pose } from './timeline';

const ORIGIN: Vec3 = [0, 0, 0];

interface RiderProps extends Omit<OmnitarProps, 'size' | 'expression'> {
  pose: MotionValue<Pose>;
  size: number;
  opacity?: MotionValue<number>;
  progress: MotionValue<number>;
  /** The expression at a given progress; it drives the prop, so frozen frames show it too. */
  face: (progress: number) => ExpressionMode;
}

/**
 * An AvatarInScene that follows a world pose and squashes about its feet.
 * The squash is an SVG transform attribute written straight to the node, so
 * its origin is the projected foot point rather than a CSS fill-box.
 */
export const Rider = forwardRef<OmnitarHandle, RiderProps>(function Rider({ pose, opacity, progress, face, ...omnitar }, ref) {
  const sc = useScene();
  const x = useTransform(pose, (p) => sc.offset(p.x, p.y, p.z)[0]);
  const y = useTransform(pose, (p) => sc.offset(p.x, p.y, p.z)[1]);
  const squash = useTransform(pose, (p) => {
    if (Math.abs(p.ky - 1) < 0.002) return '';
    const [fx, fy] = sc.P(p.x, p.y, p.z);
    const kx = 1 / Math.sqrt(p.ky);
    return `translate(${r2(fx)} ${r2(fy)}) scale(${kx.toFixed(3)} ${p.ky.toFixed(3)}) translate(${r2(-fx)} ${r2(-fy)})`;
  });
  const g = useRef<SVGGElement>(null);
  const write = (v: string) => {
    if (!g.current) return;
    if (v) g.current.setAttribute('transform', v);
    else g.current.removeAttribute('transform');
  };
  useLayoutEffect(() => write(squash.get()));
  useMotionValueEvent(squash, 'change', write);

  const [expression, setExpression] = useState(() => face(progress.get()));
  const shown = useRef(expression);
  useMotionValueEvent(progress, 'change', (p) => {
    const next = face(p);
    if (next !== shown.current) setExpression((shown.current = next));
  });

  return (
    <g ref={g}>
      <AvatarInScene ref={ref} at={ORIGIN} x={x} y={y} opacity={opacity} expression={expression} {...omnitar} />
    </g>
  );
});
