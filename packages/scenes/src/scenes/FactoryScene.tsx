import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import {
  AVATAR_SIZE,
  AvatarInScene,
  Cylinder,
  RoundedBox,
  SceneFrame,
  Solid,
  TaperedBox,
  useSceneClock,
  useScreenOffset,
  useWindow,
} from '../hairline';
import {
  AVATAR_AT,
  BELT_OUT,
  COLLAR_H,
  DISPATCH,
  DISPATCH_R,
  PIPE,
  ROOF_Z,
  SC,
  STACKS,
  STACK_R,
  TEETH,
  TOOTH_Z,
} from './factory/layout';
import { OPENING, PATHS, outputWallOccluder } from './factory/shapes';
import { FACTORY_CAST as CAST } from './factory/cast';
import {
  HI_FADE,
  HI_WINDOWS,
  LOOP_MS,
  SPW_IN,
  SPW_OUT,
  avatarFace,
  avatarX,
  inTravel,
  outTravel,
} from './factory/timeline';
import {
  Beacon,
  BeltDashes,
  BlobStream,
  ControlPanel,
  Flywheel,
  Gauge,
  HopperLid,
  Line,
  OutputDoor,
  OutputDoorFrame,
  Pistons,
  Puffs,
  useClipId,
} from './factory/parts';

/*
 * Box 2 — The Avatar Factory (sealed). A steady stream: blobs tinted like the
 * friends they become ride the incline into the hopper one every T, and the
 * finished friends ride out of the door at the same cadence, first in first
 * out. The change is never shown, and the machinery keeps one slow, constant
 * tempo. One clock, LOOP = 6T (beats in ./factory/timeline).
 */

const COLORS = CAST.map((a) => a.color);
/** Reduced motion freezes on a still of whole input blobs and finished avatars on their belts. */
export const REST_FRAME = 0.75;

/** Colour k's finished avatar: revealed through the doorway, riding at one speed, hidden by the dispatch box. */
export function StreamAvatar({ k, progress }: { k: number; progress: MotionValue<number> }) {
  const xa = useTransform(progress, (p) => avatarX(k, p));
  const { x, y } = useScreenOffset(SC, useTransform(xa, (v) => v - AVATAR_AT[0]));
  const occluder = useTransform(xa, outputWallOccluder);
  const id = useClipId();
  const [face, setFace] = useState(() => avatarFace(xa.get()));
  const shown = useRef(face);
  useMotionValueEvent(xa, 'change', (v) => {
    const next = avatarFace(v);
    if (next !== shown.current) setFace((shown.current = next));
  });
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x={-400} y={-400} width={1200} height={1200} style={{ maskType: 'luminance' }}>
        <rect x={-400} y={-400} width={1200} height={1200} fill="#fff" />
        <motion.path d={occluder} fill="#000" />
        <path d={OPENING} fill="#fff" />
      </mask>
      <g mask={`url(#${id})`}>
        <AvatarInScene avatar={CAST[k]} at={AVATAR_AT} x={x} y={y} size={AVATAR_SIZE} expression={face} />
      </g>
    </>
  );
}

export function FactoryScene() {
  const { progress } = useSceneClock(LOOP_MS, REST_FRAME);

  const hiLid = useWindow(progress, HI_WINDOWS.lid[0], HI_WINDOWS.lid[1], HI_FADE);
  const hiFlywheel = useWindow(progress, HI_WINDOWS.flywheel[0], HI_WINDOWS.flywheel[1], HI_FADE);
  const hiBeacon = useWindow(progress, HI_WINDOWS.beacon[0], HI_WINDOWS.beacon[1], HI_FADE);
  const hiDoor = useWindow(progress, HI_WINDOWS.door[0], HI_WINDOWS.door[1], HI_FADE);

  const inBelt = useTransform(progress, inTravel);
  const outBelt = useTransform(progress, outTravel);

  // Back to front by x − y: silo, incline, hall, front-wall machinery, output end, dispatch, roof, smoke.
  return (
    <SceneFrame scene={SC} aria-label="A sealed factory takes in a steady stream of coloured blobs and sends out a matching stream of finished avatars">
      <Solid paths={PATHS.silo} />
      <Line d={PATHS.siloSlot} />
      <Cylinder cx={-62} cy={0} R={1.5} z0={0} z1={29} b={0.4} />

      <Solid paths={PATHS.hall} />

      <Solid paths={PATHS.beltIn} />
      <BeltDashes d={PATHS.beltInDash} screenPerWorld={SPW_IN} travel={inBelt} />

      <Cylinder cx={PIPE.riserX} cy={PIPE.y} R={PIPE.R} z0={0} z1={PIPE.z} b={0.4} />
      <Solid paths={PATHS.pipe} />
      <Gauge progress={progress} />
      <Flywheel progress={progress} highlight={hiFlywheel} />
      <ControlPanel progress={progress} />

      <OutputDoor travel={outBelt} screenPerWorld={SPW_OUT} />
      <RoundedBox {...BELT_OUT} r={3} b={1} />
      <BeltDashes d={PATHS.beltOutDash} screenPerWorld={SPW_OUT} travel={outBelt} />
      <OutputDoorFrame highlight={hiDoor} />
      {CAST.map((a, k) => (
        <StreamAvatar key={a.id} k={k} progress={progress} />
      ))}
      <RoundedBox {...DISPATCH} r={DISPATCH_R} b={1.4} />

      {STACKS.map(({ cx, cy, z1 }, i) => (
        <g key={i}>
          <Cylinder cx={cx} cy={cy} R={STACK_R} z0={ROOF_Z} z1={z1 - COLLAR_H} b={0.6} />
          <Solid paths={PATHS.collars[i]} />
        </g>
      ))}
      <Solid paths={PATHS.hopper} />
      <HopperLid highlight={hiLid} />
      <BlobStream progress={progress} colors={COLORS} />
      {TEETH.map(({ foot, top }, i) => (
        <TaperedBox key={i} foot={foot} top={top} z0={ROOF_Z} z1={TOOTH_Z} r={3} rTop={1.5} b={0.8} />
      ))}
      <Beacon highlight={hiBeacon} />
      <Pistons progress={progress} />
      <Puffs progress={progress} />
    </SceneFrame>
  );
}
