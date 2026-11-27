import { useTransform } from 'framer-motion';
import { Cylinder, RoundedBox, SceneFrame, Solid, useSceneClock, useWindow } from '../../../../hairline';
import { BELT_OUT, DISPATCH, DISPATCH_R, SC } from '../../layout';
import { PATHS } from '../../shapes';
import { LOOP_MS, SPW_IN, SPW_OUT, inTravel, outTravel } from '../../timeline';
import { FACTORY_CAST } from '../../cast';
import { BeltDashes, BlobStream, Line, OutputDoor, OutputDoorFrame } from '../../parts';
import { REST_FRAME, StreamAvatar } from '../../../FactoryScene';
import { MONITOR_PATHS } from './shapes';
import { Porthole, Press } from './parts';
import { HI_FADE, HI_WINDOWS } from './timeline';

export const VARIANT_TITLE = 'Monolith';

const COLORS = FACTORY_CAST.map((a) => a.color);

/*
 * Monolith. One long low hall under one raised clerestory strip. A roof press
 * stamps once per blob as it reaches the hopper, and a three-blade porthole
 * rotor turns slowly on the front wall. The intake and output streams are the
 * shipped components, unchanged. Paint order is back to front by x − y, with the
 * avatars after the output belt and door and before the dispatch box.
 */
export function FactoryVariant() {
  const { progress } = useSceneClock(LOOP_MS, REST_FRAME);

  const hiPress = useWindow(progress, HI_WINDOWS.press[0], HI_WINDOWS.press[1], HI_FADE);
  const hiRotor = useWindow(progress, HI_WINDOWS.rotor[0], HI_WINDOWS.rotor[1], HI_FADE);
  const hiDoor = useWindow(progress, HI_WINDOWS.door[0], HI_WINDOWS.door[1], HI_FADE);

  const inBelt = useTransform(progress, inTravel);
  const outBelt = useTransform(progress, outTravel);

  return (
    <SceneFrame scene={SC} aria-label="A sealed factory takes in a steady stream of coloured blobs, stamps each one in a roof press and sends out a matching stream of finished avatars">
      <Solid paths={PATHS.silo} />
      <Line d={PATHS.siloSlot} />
      <Cylinder cx={-62} cy={0} R={1.5} z0={0} z1={29} b={0.4} />

      <Solid paths={PATHS.hall} />

      <Solid paths={PATHS.beltIn} />
      <BeltDashes d={PATHS.beltInDash} screenPerWorld={SPW_IN} travel={inBelt} />

      <Solid paths={PATHS.hopper} />
      <BlobStream progress={progress} colors={COLORS} />

      <Solid paths={MONITOR_PATHS} />
      <Press progress={progress} highlight={hiPress} />
      <Porthole progress={progress} highlight={hiRotor} />

      <OutputDoor travel={outBelt} screenPerWorld={SPW_OUT} />
      <RoundedBox {...BELT_OUT} r={3} b={1} />
      <BeltDashes d={PATHS.beltOutDash} screenPerWorld={SPW_OUT} travel={outBelt} />
      <OutputDoorFrame highlight={hiDoor} />
      {FACTORY_CAST.map((a, k) => (
        <StreamAvatar key={a.id} k={k} progress={progress} />
      ))}
      <RoundedBox {...DISPATCH} r={DISPATCH_R} b={1.4} />
    </SceneFrame>
  );
}
