/**
 * Box 7 — Garden Beds. Clover carries a watering can down a row of three
 * raised beds; at each one she lifts the can, pours, and the bed's sprouts
 * rise, tallest where the water lands. Sol hops one stone behind to look.
 * One rim is bright all loop: the bed Clover is heading to or watering.
 *
 * Beats (ms of an 11 000ms loop; layout.ts holds every number)
 *   0      Clover walks in from the top-right, leaning into the walk; bed 1's rim is lit.
 *   900    Bed 1: she lands (squash, brake past upright), the can swings on;
 *          lift + lean back (anticipation), pour (+34° → 30°), water falls;
 *          sprouts rise from ~1660, 50ms apart by distance, leaves after stems.
 *   2750   Crouch, spring, walk on; bed 2's rim takes the light. The can trails
 *          her by 80ms and overshoots back. Sol hops in to bed 1's stone and
 *          leans toward the bed.
 *   3500   Bed 2, same pour. 5350 she walks on (bed 3 lit); Sol follows.
 *   6100   Bed 3, same pour. 7600 Clover brightens; 7950 she walks out,
 *          fading with her can as one group.
 *   7750   Sol hops to bed 3 (lands 8630), looks, cheers with a hop in place
 *          (9150), settles, and hops out (9800).
 *   9600   Sprouts fold back to buds, bed by bed; still from 10 540, when
 *          bed 1's rim lights again across the seam.
 */
import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import type { OmnitarHandle } from '@omnitar/react';
import { clover } from '@omnitar/react/avatars/clover';
import { sol } from '@omnitar/react/avatars/sol';
import { AvatarInScene, Plate, SceneFrame, clamp, useFireOnce, useSceneClock, useWindow, type Vec3 } from '../hairline';
import {
  ARRIVE,
  BED_HI,
  BED_XS,
  CLOVER_SIZE,
  LOOP_MS,
  PATH_Y,
  REDUCED_FRAME,
  SC,
  SOL_SIZE,
  STATIONS,
  STONE,
  cloverBobAt,
  cloverLeanAt,
  cloverOpacityAt,
  cloverSquashAt,
  cloverXAt,
  solOpacityAt,
  solPoseAt,
  widthFor,
} from './garden/layout';
import { Bed, WateringCan } from './garden/parts';

/** Both avatars stand on the path; x/y offsets walk them along it. */
const FEET: Vec3 = [0, PATH_Y, 0];
const HI_FADE = 0.015;
/** Omnitar's light-theme ground shadow; it would lift with the body, so it fades out in the air. */
const SHADOW = 0.25;
const at = (ms: number) => ms / LOOP_MS;
/** Squash, stretch and lean pivot on the feet: 50% across, 86% down the foreignObject. */
const FEET_ORIGIN = { originX: 0.5, originY: 0.86 };

export function GardenScene() {
  const { progress } = useSceneClock(LOOP_MS, REDUCED_FRAME);
  const t = useTransform(progress, (p) => p * LOOP_MS);
  const rims = [
    useWindow(progress, BED_HI[0][0], BED_HI[0][1], HI_FADE),
    useWindow(progress, BED_HI[1][0], BED_HI[1][1], HI_FADE),
    useWindow(progress, BED_HI[2][0], BED_HI[2][1], HI_FADE),
  ];

  const cloverRef = useRef<OmnitarHandle>(null);
  const cloverX = useTransform(t, (ms) => SC.offset(cloverXAt(ms))[0]);
  const cloverY = useTransform(t, (ms) => SC.offset(cloverXAt(ms))[1] + cloverBobAt(ms));
  const cloverScaleY = useTransform(t, cloverSquashAt);
  const cloverScaleX = useTransform(cloverScaleY, widthFor);
  const cloverRotate = useTransform(t, cloverLeanAt);
  const cloverOpacity = useTransform(t, cloverOpacityAt);

  const solRef = useRef<OmnitarHandle>(null);
  const solPose = useTransform(t, solPoseAt);
  const solX = useTransform(solPose, (s) => SC.offset(s.x)[0]);
  const solY = useTransform(solPose, (s) => SC.offset(s.x)[1] - s.lift);
  const solScaleX = useTransform(solPose, (s) => s.sx);
  const solScaleY = useTransform(solPose, (s) => s.sy);
  const solRotate = useTransform(solPose, (s) => s.lean);
  const solShadow = useTransform(solPose, (s) => SHADOW * (1 - clamp(s.lift / 4, 0, 1)));
  const solOpacity = useTransform(t, solOpacityAt);

  useFireOnce(progress, at(ARRIVE[0] + 200), () => cloverRef.current?.express('focused'));
  useFireOnce(progress, at(7600), () => cloverRef.current?.express('happy'));
  useFireOnce(progress, at(3700), () => solRef.current?.express('curious'));
  useFireOnce(progress, at(9150), () => solRef.current?.express('happy'));

  // Back to front: stones (clear of everything), beds far → near, Sol (one
  // stone behind Clover), the can (between Clover and the bed), Clover.
  return (
    <SceneFrame scene={SC} aria-label="Clover waters three raised garden beds and sprouts rise while Sol hops along behind">
      {STATIONS.map((xs) => (
        <Plate
          key={xs}
          x0={xs - STONE.hx}
          y0={PATH_Y - STONE.hy}
          x1={xs + STONE.hx}
          y1={PATH_Y + STONE.hy}
          z0={0}
          z1={STONE.h}
          r={STONE.r}
        />
      ))}
      {BED_XS.map((xb, i) => (
        <Bed key={xb} index={i} t={t} highlight={rims[i]} />
      ))}
      <motion.g
        style={{
          x: solX,
          y: solY,
          scaleX: solScaleX,
          scaleY: solScaleY,
          rotate: solRotate,
          ...FEET_ORIGIN,
          opacity: solOpacity,
          '--ground-shadow-opacity': solShadow,
        }}
      >
        <AvatarInScene ref={solRef} avatar={sol} size={SOL_SIZE} at={FEET} />
      </motion.g>
      <motion.g style={{ opacity: cloverOpacity }}>
        <WateringCan t={t} />
        <motion.g style={{ x: cloverX, y: cloverY, scaleX: cloverScaleX, scaleY: cloverScaleY, rotate: cloverRotate, ...FEET_ORIGIN }}>
          <AvatarInScene ref={cloverRef} avatar={clover} size={CLOVER_SIZE} at={FEET} />
        </motion.g>
      </motion.g>
    </SceneFrame>
  );
}
