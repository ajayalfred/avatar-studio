import { useRef, useState, type CSSProperties } from 'react';
import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import type { AvatarDefinition, ExpressionMode } from '@omnitar/react';
import { AvatarInScene, type Scene } from '../../hairline';
import { setAttr, setStyle } from '../../hairline/dom';
import { LOOP_S, type Pose } from './timeline';

const f3 = (n: number) => Math.round(n * 1000) / 1000;

export interface RiderProps {
  scene: Scene;
  progress: MotionValue<number>;
  avatar: AvatarDefinition;
  size: number;
  pose: (t: number) => Pose;
  face: (t: number) => ExpressionMode;
}

/**
 * An avatar whose feet, squash and lean follow `pose`. Scale and lean pivot
 * on the feet, so the transform is an SVG attribute (user space) rather than
 * a CSS transform (whose origin framer puts on the bounding box).
 */
export function Rider({ scene, progress, avatar, size, pose, face }: RiderProps) {
  const ref = useRef<SVGGElement>(null);
  const [ox, oy] = scene.P(0, 0, 0);

  const frame = (p: number) => {
    const q = pose(p * LOOP_S);
    const [fx, fy] = scene.P(q.feet[0], q.feet[1], q.feet[2]);
    return {
      transform: `translate(${f3(fx)} ${f3(fy)}) rotate(${f3(q.lean)}) scale(${f3(1 / Math.sqrt(q.sy))} ${f3(q.sy)}) translate(${f3(-ox)} ${f3(-oy)})`,
      shadow: String(f3(q.shadow)),
    };
  };

  const [expression, setExpression] = useState(() => face(progress.get() * LOOP_S));
  const shown = useRef(expression);

  useMotionValueEvent(progress, 'change', (p) => {
    const g = ref.current;
    if (g) {
      const f = frame(p);
      setAttr(g, 'transform', f.transform);
      setStyle(g, '--ground-shadow-opacity', f.shadow);
    }
    const next = face(p * LOOP_S);
    if (next !== shown.current) {
      shown.current = next;
      setExpression(next);
    }
  });

  const initial = frame(progress.get());
  return (
    <g ref={ref} transform={initial.transform} style={{ '--ground-shadow-opacity': initial.shadow } as CSSProperties}>
      <AvatarInScene scene={scene} avatar={avatar} at={[0, 0, 0]} size={size} expression={expression} />
    </g>
  );
}
