import { useTransform } from 'framer-motion';
import { Cylinder, RoundedBox, SceneFrame, Solid, useSceneClock, useWindow } from '../../../../hairline';
import { BELT_OUT, DISPATCH, DISPATCH_R, SC } from '../../layout';
import { PATHS } from '../../shapes';
import { FACTORY_CAST as CAST } from '../../cast';
import { HI_FADE, LOOP_MS, SPW_IN, SPW_OUT, inTravel, outTravel } from '../../timeline';
import { BeltDashes, BlobStream, HopperLid, Line, OutputDoor, OutputDoorFrame } from '../../parts';
import { REST_FRAME, StreamAvatar } from '../../../FactoryScene';
import { HI } from './timing';
import { RoofKit, WindowMachinery } from './drivetrain';

export const VARIANT_TITLE = 'Works';

const COLORS = CAST.map((a) => a.color);

/*
 * Box 02, variant "Works": the same sealed factory with a window band on the
 * long front wall. Behind it a three-gear train turns with the blob cadence,
 * a two-lobe cam drives a press that strikes as each blob tips into the hopper,
 * and a short transfer belt runs toward the door. The intake and the output are
 * the shipped components, unchanged; the building around them is redrawn.
 */
export function FactoryVariant() {
  const { progress } = useSceneClock(LOOP_MS, REST_FRAME);

  const hiHopper = useWindow(progress, HI.hopper[0], HI.hopper[1], HI_FADE);
  const hiPress = useWindow(progress, HI.press[0], HI.press[1], HI_FADE);
  const hiTransfer = useWindow(progress, HI.transfer[0], HI.transfer[1], HI_FADE);
  const hiDoor = useWindow(progress, HI.door[0], HI.door[1], HI_FADE);

  const inBelt = useTransform(progress, inTravel);
  const outBelt = useTransform(progress, outTravel);

  // Back to front: silo, hall, window machinery, incline, roof kit, hopper, intake stream,
  // output door and belt, avatars, dispatch box.
  return (
    <SceneFrame scene={SC} aria-label="A sealed factory with a window onto its gears and press takes in a steady stream of coloured blobs and sends out a matching stream of finished avatars">
      <Solid paths={PATHS.silo} />
      <Line d={PATHS.siloSlot} />
      <Cylinder cx={-62} cy={0} R={1.5} z0={0} z1={29} b={0.4} />

      <Solid paths={PATHS.hall} />
      <WindowMachinery progress={progress} hiPress={hiPress} hiTransfer={hiTransfer} />

      <Solid paths={PATHS.beltIn} />
      <BeltDashes d={PATHS.beltInDash} screenPerWorld={SPW_IN} travel={inBelt} />

      <RoofKit />
      <Solid paths={PATHS.hopper} />
      <HopperLid highlight={hiHopper} />
      <BlobStream progress={progress} colors={COLORS} />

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
