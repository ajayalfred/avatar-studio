import type { MotionValue } from 'framer-motion';
import { Cylinder, Dot, Frustum } from '../../hairline';
import { LENS, STATION } from './layout';

/** The go station behind the platter: a plinth, a post, and a lamp whose head and lens light on each turn. */
export function Station({ lamp }: { lamp: MotionValue<number> }) {
  return (
    <g>
      <Frustum {...STATION.plinth} b={1.2} />
      <Cylinder {...STATION.post} steps={20} />
      <Cylinder {...STATION.housing} b={1.2} highlight={lamp} />
      <Frustum {...STATION.cap} b={0.9} highlight={lamp} />
      <Dot at={LENS} r={1.7} flat={false} tone="mid" />
      <Dot at={LENS} r={1.7} flat={false} tone="hi" opacity={lamp} />
    </g>
  );
}
