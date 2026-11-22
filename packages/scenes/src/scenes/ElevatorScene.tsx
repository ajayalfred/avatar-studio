/*
 * Box 8 — Elevator Tower. Penny and Koda ride an open lift up a four-floor
 * tower beside its shaft: Penny steps off at floor 3, Koda rides on to the
 * top deck, then the car collects them in turn and carries both back down.
 * The loop wraps at the ground floor with both riders aboard, at rest.
 *
 * Paint order (ascending x − y at az 135): the plinth; the floors, each plate
 * then its posts, with Penny standing among floor 3's posts while she is off;
 * the rails; the car (platform, frame) and its rope; the riders; the head
 * beam and sheave on top. Penny has a second, matching Omnitar in each slot
 * and crosses between them over the landing gap, so the car honestly covers
 * her as it passes floor 3. The car's platform is the one bright stroke.
 */
import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import type { OmnitarHandle } from '@omnitar/react';
import { koda } from '@omnitar/react/avatars/koda';
import { penny } from '@omnitar/react/avatars/penny';
import { HL_COLORS, HL_STROKE, Plate, RoundedBox, SceneFrame, Solid, useFireOnce, useSceneClock } from '../hairline';
import { FloorLevel } from './elevator/FloorLevel';
import { Rider } from './elevator/Rider';
import { KODA, KODA_BOUNCE_MS, LOOP_MS, PENNY, REST_MS, carZ, kodaFace, pennyFace, riderPose } from './elevator/timeline';
import {
  AVATAR,
  HEAD,
  MID_BAR,
  PLATFORM,
  PLINTH,
  RAIL_BACK,
  RAIL_FRONT,
  ROPE_STUB,
  SC,
  SHEAVE_PATHS,
  STILE_BACK,
  STILE_FRONT,
  TOP_BAR,
  riseY,
  ropeBottomY,
  ropeTop,
  spokesPath,
} from './elevator/tower';

/** Floor 3's posts behind Penny's spot there (x − y 43); the nearest post stands in front of her. */
const BEHIND_PENNY = [0, 1, 2];
const pennyFaceAt = (p: number) => pennyFace(p * LOOP_MS);
const kodaFaceAt = (p: number) => kodaFace(p * LOOP_MS);

export function ElevatorScene() {
  const { progress } = useSceneClock(LOOP_MS, REST_MS / LOOP_MS);

  const car = useTransform(progress, (p) => carZ(p * LOOP_MS));
  const carY = useTransform(car, riseY);
  const ropeY = useTransform(car, ropeBottomY);
  const spokes = useTransform(car, spokesPath);

  const pennyPose = useTransform(progress, (p) => riderPose(PENNY, p * LOOP_MS));
  const kodaPose = useTransform(progress, (p) => riderPose(KODA, p * LOOP_MS));
  const pennyInCar = useTransform(pennyPose, (q) => (q.inCar ? 1 : 0));
  const pennyOnFloor = useTransform(pennyPose, (q) => (q.inCar ? 0 : 1));

  const kodaRef = useRef<OmnitarHandle>(null);
  useFireOnce(progress, KODA_BOUNCE_MS / LOOP_MS, () => kodaRef.current?.play('bounce'));

  return (
    <SceneFrame
      scene={SC}
      aria-label="Penny and Koda ride an open lift up a four-floor tower, step off on different floors, then ride back down together"
    >
      <Plate {...PLINTH} r={10} />

      <FloorLevel f={0} progress={progress} />
      <FloorLevel f={1} progress={progress} />
      <FloorLevel f={2} progress={progress} behind={BEHIND_PENNY}>
        <Rider avatar={penny} pose={pennyPose} opacity={pennyOnFloor} size={AVATAR} progress={progress} face={pennyFaceAt} />
      </FloorLevel>
      <FloorLevel f={3} progress={progress} />

      <RoundedBox {...RAIL_BACK} r={1.2} b={0.5} />
      <RoundedBox {...RAIL_FRONT} r={1.2} b={0.5} />

      <motion.g style={{ y: carY }}>
        <Plate {...PLATFORM} r={5} hi />
        <RoundedBox {...STILE_BACK} r={1.2} b={0.5} />
        <RoundedBox {...MID_BAR} r={0.9} b={0.4} />
        <RoundedBox {...STILE_FRONT} r={1.2} b={0.5} />
        <RoundedBox {...TOP_BAR} r={1.6} b={0.6} />
      </motion.g>
      <motion.line
        x1={ropeTop[0]}
        y1={ropeTop[1]}
        x2={ropeTop[0]}
        y2={ropeY}
        stroke={HL_COLORS.edge}
        strokeWidth={HL_STROKE}
      />

      <Rider avatar={penny} pose={pennyPose} opacity={pennyInCar} size={AVATAR} progress={progress} face={pennyFaceAt} />
      <Rider ref={kodaRef} avatar={koda} pose={kodaPose} size={AVATAR} progress={progress} face={kodaFaceAt} />

      <path d={ROPE_STUB} fill="none" stroke={HL_COLORS.edge} strokeWidth={HL_STROKE} />
      <RoundedBox {...HEAD} r={2} b={0.8} />
      <Solid paths={SHEAVE_PATHS} />
      <motion.path d={spokes} fill="none" stroke={HL_COLORS.lo} strokeWidth={HL_STROKE} />
    </SceneFrame>
  );
}
