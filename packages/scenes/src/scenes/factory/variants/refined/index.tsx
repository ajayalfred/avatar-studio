import { useTransform } from 'framer-motion';
import { Cylinder, RoundedBox, SceneFrame, Solid, TaperedBox, useSceneClock, useWindow } from '../../../../hairline';
import { BlobStream, BeltDashes, Line, OutputDoor, OutputDoorFrame } from '../../parts';
import { PATHS } from '../../shapes';
import { BELT_OUT, DISPATCH, DISPATCH_R, ROOF_Z, SC, TEETH, TOOTH_Z } from './layout';
import { FACTORY_CAST as CAST } from '../../cast';
import { HI_FADE, LOOP_MS, SPW_IN, SPW_OUT, inTravel, outTravel } from '../../timeline';
import { REST_FRAME, StreamAvatar } from '../../../FactoryScene';
import { Beacon, ControlPanel, DriveBelt, Flywheel, Gauge, Stacks } from './parts';
import { Presses, Puffs } from './press';
import { HI_WINDOWS } from './timeline';

/*
 * Factory, variant C · Refined. The shipped stream, hall, door and dispatch box, with one drivetrain:
 * the flywheel turns once per intake, its belt carries a cam past four presses in turn, the gauge kicks as
 * each blob lands, the stacks puff as the presses make contact, and the panel chases each blob to the door.
 */

export const VARIANT_TITLE = 'Refined';

const COLORS = CAST.map((a) => a.color);

export function FactoryVariant() {
  const { progress } = useSceneClock(LOOP_MS, REST_FRAME);
  const hiHopper = useWindow(progress, HI_WINDOWS[0][0], HI_WINDOWS[0][1], HI_FADE);
  const hiPress = useWindow(progress, HI_WINDOWS[1][0], HI_WINDOWS[1][1], HI_FADE);
  const hiBeacon = useWindow(progress, HI_WINDOWS[2][0], HI_WINDOWS[2][1], HI_FADE);
  const hiDoor = useWindow(progress, HI_WINDOWS[3][0], HI_WINDOWS[3][1], HI_FADE);
  const inBelt = useTransform(progress, inTravel);
  const outBelt = useTransform(progress, outTravel);

  // Back to front by x − y: silo, hall, incline, front-wall machinery, output end, dispatch, stacks and hopper, intake stream, teeth, drive, presses, beacon, smoke.
  return (
    <SceneFrame scene={SC} aria-label="A sealed factory takes in a steady stream of coloured blobs and sends out a matching stream of finished avatars">
      <Solid paths={PATHS.silo} />
      <Line d={PATHS.siloSlot} />
      <Cylinder cx={-62} cy={0} R={1.5} z0={0} z1={29} b={0.4} />

      <Solid paths={PATHS.hall} />

      <Solid paths={PATHS.beltIn} />
      <BeltDashes d={PATHS.beltInDash} screenPerWorld={SPW_IN} travel={inBelt} />

      <Gauge progress={progress} />
      <Flywheel progress={progress} />
      <ControlPanel progress={progress} />

      <OutputDoor travel={outBelt} screenPerWorld={SPW_OUT} />
      <RoundedBox {...BELT_OUT} r={3} b={1} />
      <BeltDashes d={PATHS.beltOutDash} screenPerWorld={SPW_OUT} travel={outBelt} />
      <OutputDoorFrame highlight={hiDoor} />
      {CAST.map((a, k) => (
        <StreamAvatar key={a.id} k={k} progress={progress} />
      ))}
      <RoundedBox {...DISPATCH} r={DISPATCH_R} b={1.4} />

      <Stacks />
      <Solid paths={PATHS.hopper} highlight={hiHopper} />
      <BlobStream progress={progress} colors={COLORS} />
      {TEETH.map(({ foot, top }, i) => (
        <TaperedBox key={i} foot={foot} top={top} z0={ROOF_Z} z1={TOOTH_Z} r={3} rTop={1.5} b={0.8} />
      ))}
      <DriveBelt progress={progress} />
      <Presses progress={progress} highlight={hiPress} />
      <Beacon highlight={hiBeacon} />
      <Puffs progress={progress} />
    </SceneFrame>
  );
}
