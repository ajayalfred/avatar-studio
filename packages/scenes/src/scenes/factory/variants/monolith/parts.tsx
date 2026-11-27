import { useTransform, type MotionValue } from 'framer-motion';
import { Cylinder, Solid, useAnimatedSolid, useScreenOffset } from '../../../../hairline';
import { SC } from '../../layout';
import { Line } from '../../parts';
import { BED, HEAD, PRESS } from './layout';
import { BED_PATHS, FRAME_PATHS, HUB_PATHS, ROTOR_PATHS, bladeLines, rodPaths } from './shapes';
import { pressLift, rotorAngle } from './timeline';

type MV = MotionValue<number>;

/**
 * The roof press: bed and sleeve stay put; the rod and head ride the stamp's
 * lift (the head moves by a screen offset, so its silhouette is never redrawn).
 */
export function Press({ progress, highlight }: { progress: MV; highlight: MV }) {
  const lift = useTransform(progress, pressLift);
  const rod = useAnimatedSolid(() => rodPaths(lift.get()));
  const { x, y } = useScreenOffset(SC, 0, 0, lift);
  return (
    <>
      <Solid paths={BED_PATHS} />
      <Cylinder cx={PRESS.cx} cy={PRESS.cy} R={PRESS.sleeveR} z0={BED.z1} z1={PRESS.sleeveTop} b={0.6} />
      <Solid paths={rod} />
      <Cylinder cx={PRESS.cx} cy={PRESS.cy} R={HEAD.R} z0={HEAD.z0} z1={HEAD.z0 + HEAD.H} b={0.8} x={x} y={y} highlight={highlight} />
    </>
  );
}

/** The porthole: a round frame on the front wall, the rotor inside it turning at one slow constant speed, and its hub. */
export function Porthole({ progress, highlight }: { progress: MV; highlight: MV }) {
  const blades = useTransform(progress, (p) => bladeLines(rotorAngle(p)));
  return (
    <>
      <Solid paths={FRAME_PATHS} />
      <Solid paths={ROTOR_PATHS} highlight={highlight} />
      <Line d={blades} tone="edge" />
      <Line d={blades} tone="hi" opacity={highlight} />
      <Solid paths={HUB_PATHS} />
    </>
  );
}
