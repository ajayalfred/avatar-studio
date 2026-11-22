import { forwardRef, useRef, useState, type CSSProperties } from 'react';
import { useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import type { AvatarDefinition, OmnitarHandle } from '@omnitar/react';
import { AvatarInScene, r2 } from '../../hairline';
import { CAST_AT, LOOP_MS, expressionAt, sampleAvatar, squashOf } from './physics';
import { AV, SC, Z_MAT } from './rig';

// The avatar's own floor shadow would ride up with it in flight; the mat's dip is the contact cue instead.
const NO_SHADOW = { '--ground-shadow-opacity': 0 } as CSSProperties;
const FEET = CAST_AT.map(([x, y]) => SC.P(x, y, Z_MAT));

/** Lift, then squash and stretch about the feet, as one SVG transform (CSS transforms would scale about the box). */
function pose(i: number, tMs: number): string {
  const s = sampleAvatar(i, tMs);
  const [kx, ky] = squashOf(i, tMs, s);
  const [fx, fy] = FEET[i];
  const lift = SC.offset(0, 0, s.z)[1];
  return `translate(${r2(fx)} ${r2(fy + lift)}) scale(${kx.toFixed(4)} ${ky.toFixed(4)}) translate(${r2(-fx)} ${r2(-fy)})`;
}

export interface JumperProps {
  /** Index into CAST_AT. */
  i: number;
  avatar: AvatarDefinition;
  progress: MotionValue<number>;
}

/** One cast member on the mat, driven by the scene clock: pose every frame, face when its window changes. */
export const Jumper = forwardRef<OmnitarHandle, JumperProps>(function Jumper({ i, avatar, progress }, ref) {
  const g = useRef<SVGGElement>(null);
  const transform = useTransform(progress, (p) => pose(i, p * LOOP_MS));
  useMotionValueEvent(transform, 'change', (v) => g.current?.setAttribute('transform', v));
  const face = useTransform(progress, (p) => expressionAt(i, p));
  const [expression, setExpression] = useState(face.get());
  useMotionValueEvent(face, 'change', setExpression);
  return (
    <g ref={g} transform={transform.get()}>
      <AvatarInScene
        ref={ref}
        avatar={avatar}
        at={[CAST_AT[i][0], CAST_AT[i][1], Z_MAT]}
        size={AV}
        expression={expression}
        style={NO_SHADOW}
      />
    </g>
  );
});
