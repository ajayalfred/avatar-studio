import type { ReactNode } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import { Dot, Plate, Solid, useAnimatedSolid, type SolidPaths } from '../../hairline';
import { LOOP_MS, liftAt } from './timeline';
import { floorDots, floorPlate, postPaths, riseY } from './tower';

const ALL = [0, 1, 2, 3];
const NONE: SolidPaths = { sil: '', crease: '' };

interface FloorLevelProps {
  f: number;
  progress: MotionValue<number>;
  /** Posts (indices into POSTS) painted before `children`; the rest are painted after. */
  behind?: number[];
  children?: ReactNode;
}

/**
 * One floor, back to front: its plate and dots, lifted as a group; the posts
 * up to the next floor, stretched with both plates; and whatever stands on
 * it, between the posts behind it and the posts in front.
 */
export function FloorLevel({ f, progress, behind = ALL, children }: FloorLevelProps) {
  const top = f === ALL.length - 1;
  const lo = useTransform(progress, (p) => liftAt(f, p * LOOP_MS));
  const hi = useTransform(progress, (p) => (top ? 0 : liftAt(f + 1, p * LOOP_MS)));
  const y = useTransform(lo, riseY);
  const front = ALL.filter((i) => !behind.includes(i));
  const posts = (pick: number[]) => () => {
    const a = lo.get(), b = hi.get();
    return top || pick.length === 0 ? NONE : postPaths(f, a, b, pick);
  };
  const back = useAnimatedSolid(posts(behind));
  const fore = useAnimatedSolid(posts(front));
  return (
    <>
      <motion.g style={{ y }}>
        <Plate {...floorPlate(f)} r={7} />
        {floorDots(f).map((at, k) => (
          <Dot key={k} at={at} r={1.2} tone="mid" />
        ))}
      </motion.g>
      {!top && <Solid paths={back} />}
      {children}
      {!top && front.length > 0 && <Solid paths={fore} />}
    </>
  );
}
