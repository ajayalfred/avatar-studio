import { useRef } from 'react';
import type { OmnitarHandle } from '@omnitar/react';
import { otto } from '@omnitar/react/avatars/otto';
import {
  AVATAR_SIZE,
  AvatarInScene,
  Cylinder,
  Plate,
  RoundedBox,
  SceneFrame,
  avatarHeight,
  corners,
  scene,
  useBeat,
  useFireOnce,
  useSceneClock,
  useScreenOffset,
  useWindow,
  type Bounds,
  type Vec3,
} from '.';

// Build verification only; not mounted anywhere.

const LOOP_MS = 10000;
const S = 1.9;
const LIFT = 8;
const BASE: Bounds = { x0: -60, y0: -40, x1: 60, y1: 40, z0: -6, z1: 0 };
const BOX: Bounds = { x0: 23, y0: 8, x1: 47, y1: 32, z0: 0, z1: 18 };
const DRUM = { cx: -35, cy: 15, R: 12, z0: 0, z1: 30 };
const OTTO_AT: Vec3 = [-5, -5, 0];

const SC = scene(135, S, [
  ...corners(BASE),
  ...corners({ ...BOX, z1: BOX.z1 + LIFT }),
  ...corners({ x0: DRUM.cx - DRUM.R, y0: DRUM.cy - DRUM.R, x1: DRUM.cx + DRUM.R, y1: DRUM.cy + DRUM.R, z0: 0, z1: DRUM.z1 }),
  [OTTO_AT[0], OTTO_AT[1], avatarHeight(AVATAR_SIZE, S)],
]);

export function SampleScene() {
  const { progress } = useSceneClock(LOOP_MS, 0.35);
  const lift = useBeat(progress, [0.2, 0.27, 0.6, 0.67], [0, LIFT, LIFT, 0]);
  const bob = useScreenOffset(SC, 0, 0, lift);
  const hi = useWindow(progress, 0.2, 0.67);
  const ottoRef = useRef<OmnitarHandle>(null);
  useFireOnce(progress, 0.3, () => ottoRef.current?.play('jump'));

  // Back to front by SC.depth (∝ x − y at az 135): drum −50, Otto 0, box 15.
  return (
    <SceneFrame scene={SC} aria-label="Otto beside a drum while a block lifts and settles">
      <Plate {...BASE} r={14} />
      <Cylinder {...DRUM} />
      <AvatarInScene ref={ottoRef} avatar={otto} at={OTTO_AT} />
      <RoundedBox {...BOX} r={6} x={bob.x} y={bob.y} highlight={hi} />
    </SceneFrame>
  );
}
