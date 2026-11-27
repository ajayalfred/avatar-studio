import { useTransform } from 'framer-motion';
import { Cylinder, RoundedBox, SceneFrame, Solid, useSceneClock, useWindow } from '../../../../hairline';
import { BELT_OUT, DISPATCH, DISPATCH_R, SC } from '../../layout';
import { PATHS } from '../../shapes';
import { FACTORY_CAST as CAST } from '../../cast';
import { HI_FADE, LOOP_MS, SPW_IN, SPW_OUT, inTravel, outTravel } from '../../timeline';
import { BeltDashes, BlobStream, HopperLid, Line, OutputDoor, OutputDoorFrame } from '../../parts';
import { REST_FRAME, StreamAvatar } from '../../../FactoryScene';
import {
  ANNEX_LINES,
  ANNEX_PATHS,
  BAND_LINES,
  CRATE_PATHS,
  DRUM_PATHS,
  PLINTH_PATHS,
  REAR_PATHS,
  REAR_WINDOW,
  ROLL_LINES,
  STACK_PATHS,
} from './shapes';
import { Chaser, Smoke, Stack, Vent } from './parts';
import { HI } from './timeline';

export const VARIANT_TITLE = 'Stepped';

const COLORS = CAST.map((a) => a.color);

/*
 * Box 02, variant "Stepped". A low hall with a taller rear tier, two banded
 * chimneys, a squat vent and a low annex on the intake side. The intake and output streams are
 * the shipped components, unchanged. Paint order: plinth first, then the far
 * massing, the front wall, the intake, the hopper and its stream, the smoke,
 * then the output door and avatars, with only the dispatch box after them.
 */
export function FactoryVariant() {
  const { progress } = useSceneClock(LOOP_MS, REST_FRAME);

  const hiHopper = useWindow(progress, HI.hopper[0], HI.hopper[1], HI_FADE);
  const hiChimney = useWindow(progress, HI.chimney[0], HI.chimney[1], HI_FADE);
  const hiVent = useWindow(progress, HI.vent[0], HI.vent[1], HI_FADE);
  const hiDoor = useWindow(progress, HI.door[0], HI.door[1], HI_FADE);

  const inBelt = useTransform(progress, inTravel);
  const outBelt = useTransform(progress, outTravel);

  return (
    <SceneFrame scene={SC} aria-label="A sealed factory with twin chimneys and a squat vent takes in a steady stream of coloured blobs and sends out a matching stream of finished avatars">
      <Solid paths={PLINTH_PATHS} />
      <Solid paths={PATHS.silo} />
      <Line d={PATHS.siloSlot} />
      <Cylinder cx={-62} cy={0} R={1.5} z0={0} z1={29} b={0.4} />

      <Solid paths={ANNEX_PATHS} />
      <Line d={ANNEX_LINES} tone="mid" />

      <Solid paths={PATHS.hall} />
      <Solid paths={REAR_PATHS} />
      <Line d={REAR_WINDOW} tone="mid" />
      {STACK_PATHS.map((paths, i) => (
        <Stack key={i} paths={paths} highlight={i === 0 ? hiChimney : undefined} />
      ))}

      <Line d={BAND_LINES} tone="mid" />
      <Line d={ROLL_LINES} tone="mid" />
      <Solid paths={DRUM_PATHS} />
      <Chaser progress={progress} />
      <Solid paths={CRATE_PATHS} />

      <Solid paths={PATHS.beltIn} />
      <BeltDashes d={PATHS.beltInDash} screenPerWorld={SPW_IN} travel={inBelt} />

      <Solid paths={PATHS.hopper} highlight={hiHopper} />
      <HopperLid highlight={hiHopper} />
      <BlobStream progress={progress} colors={COLORS} />

      <Vent highlight={hiVent} />
      <Smoke progress={progress} />

      <OutputDoor travel={outBelt} screenPerWorld={SPW_OUT} />
      <RoundedBox {...BELT_OUT} r={3} b={1} />
      <BeltDashes d={PATHS.beltOutDash} screenPerWorld={SPW_OUT} travel={outBelt} />
      <OutputDoorFrame highlight={hiDoor} />
      {CAST.map((a, k) => (
        <StreamAvatar key={a.id} k={k} progress={progress} />
      ))}
      <RoundedBox {...DISPATCH} r={DISPATCH_R} b={1.4} />
    </SceneFrame>
  );
}
