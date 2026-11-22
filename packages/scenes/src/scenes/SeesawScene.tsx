import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import { mochi } from '@omnitar/react/avatars/mochi';
import { otto } from '@omnitar/react/avatars/otto';
import { pip } from '@omnitar/react/avatars/pip';
import {
  HL_COLORS,
  HL_STROKE,
  Plate,
  RoundedBox,
  SceneFrame,
  Solid,
  WorldLine,
  avatarHeight,
  AVATAR_SIZE,
  scene,
  sceneScale,
  useAnimatedSolid,
  useSceneClock,
  type Vec3,
} from '../hairline';
import {
  BENCH,
  LAWN,
  LAWN_R,
  MOCHI_FEET,
  PIN,
  handlePath,
  lawnRim,
  plankPaths,
  seatPaths,
  tuftsPath,
  wedgePaths,
} from './seesaw/parts';
import { Rider } from './seesaw/Rider';
import {
  LOOP_MS,
  LOOP_S,
  MOCHI_HOP,
  REDUCED_AT,
  flightApexes,
  glow,
  mochiFace,
  mochiPose,
  ottoFace,
  ottoPose,
  pipFace,
  pipPose,
  seatGlow,
  tilt,
} from './seesaw/timeline';

const S = sceneScale(1.75);
const RIDER_SIZE = AVATAR_SIZE;
const MOCHI_SIZE = AVATAR_SIZE;

const headOver = ([x, y, z]: Vec3, size: number): Vec3 => [x, y, z + avatarHeight(size, S)];

// Fitted to the lawn and every head at its highest: both riders at the top of their flights, Mochi mid-hop.
const SC = scene(135, S, [
  ...lawnRim(),
  ...flightApexes().map((a) => headOver(a.feet, RIDER_SIZE)),
  headOver([MOCHI_FEET[0], MOCHI_FEET[1], MOCHI_FEET[2] + MOCHI_HOP], MOCHI_SIZE),
]);
const WEDGE = wedgePaths(SC);
const TUFTS = tuftsPath(SC);

/**
 * Box 3 — Seesaw Park. Otto and Pip ride a seesaw on a round lawn: Otto tests
 * the plank and kicks off, each landing slams it down and launches the other
 * rider, the pivot lights on every landing, and Mochi hops on the bench a beat
 * later. The rally dies away and the highlight rests on Otto's seat.
 */
export function SeesawScene() {
  const { progress, reduceMotion } = useSceneClock(LOOP_MS, REDUCED_AT);
  const reduced = useRef(reduceMotion);
  reduced.current = reduceMotion;

  const phi = useTransform(progress, (p) => tilt(p * LOOP_S));
  const hi = useTransform(progress, (p) => (reduced.current ? 1 : glow(p * LOOP_S)));
  const seatHi = useTransform(progress, (p) => (reduced.current ? 0 : seatGlow(p * LOOP_S)));
  const plank = useAnimatedSolid(() => plankPaths(SC, phi.get()));
  const pipSeat = useAnimatedSolid(() => seatPaths(SC, phi.get(), -1));
  const ottoSeat = useAnimatedSolid(() => seatPaths(SC, phi.get(), 1));
  const pipHandle = useTransform(phi, (a) => handlePath(SC, a, -1));
  const ottoHandle = useTransform(phi, (a) => handlePath(SC, a, 1));

  const rod = { fill: 'none', stroke: HL_COLORS.edge, strokeWidth: HL_STROKE, vectorEffect: 'non-scaling-stroke' } as const;

  // Back to front by x − y. The bench (≈ −80) sits behind the seesaw; on the
  // plank, Pip (far end) goes before his grip and Otto (near end) after his.
  return (
    <SceneFrame scene={SC} aria-label="Otto and Pip bounce each other on a seesaw while Mochi cheers from a bench">
      <Plate {...LAWN} r={LAWN_R} steps={16} />
      <path d={TUFTS} fill="none" stroke={HL_COLORS.mid} strokeWidth={HL_STROKE} vectorEffect="non-scaling-stroke" />

      <RoundedBox {...BENCH.back} r={1.2} b={0.6} />
      <RoundedBox {...BENCH.legA} r={1.5} b={0.6} />
      <RoundedBox {...BENCH.legB} r={1.5} b={0.6} />
      <RoundedBox {...BENCH.seat} r={3} b={1} />
      <Rider scene={SC} progress={progress} avatar={mochi} size={MOCHI_SIZE} pose={mochiPose} face={mochiFace} />

      <Solid paths={WEDGE} highlight={hi} />
      <WorldLine points={PIN} close tone="edge" highlight={hi} />

      <Solid paths={plank} />
      <Solid paths={pipSeat} />
      <Rider scene={SC} progress={progress} avatar={pip} size={RIDER_SIZE} pose={pipPose} face={pipFace} />
      <motion.path d={pipHandle} {...rod} />
      <motion.path d={ottoHandle} {...rod} />
      <Solid paths={ottoSeat} highlight={seatHi} />
      <Rider scene={SC} progress={progress} avatar={otto} size={RIDER_SIZE} pose={ottoPose} face={ottoFace} />
    </SceneFrame>
  );
}
