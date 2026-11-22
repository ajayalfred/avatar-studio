/**
 * Inbox, concept A — Paper Plane Delivery. Three paper planes glide in from
 * the top-right, one after another, and land in an open letter tray on a low
 * desk: the tray dips, each plane unfolds into a sheet, and the tray's badge
 * dot pops up a size per arrival. Penny steps over, takes the top sheet (a
 * crouch, then the reach), reads it, cheers and bounds over to file it
 * standing in the box beside the tray, its top clear of the rim; then the
 * rest. The tray empties as the box fills, the badge shrinks away, and she
 * settles beside the clear tray: when something needs you, it arrives here,
 * and you clear it.
 *
 * Beats (ms of an 11 600ms loop; inboxDelivery/layout.ts holds every number)
 *   0      Rest: empty tray (the bright stroke), Penny beside it.
 *   350    Plane 1 glides in (bright); lands 1350: tray dips, sheet, badge pops.
 *   1150   Plane 2 (bright from 1650), lands 2150. 1950 plane 3, lands 2950.
 *   3030   Penny hops to the tray; 3298 crouches, lifts the top sheet,
 *          reads it (focused, the sheet bright), cheers with a hop, bounds
 *          to the box and drops it in (the box bright on filing, ~5490).
 *   5970   Sheets 2 and 3; the badge steps down and vanishes with the
 *          last pick (~8430). The third filing holds, bright, from ~10000.
 *   10426  Penny is back beside the empty tray, which takes the bright
 *          stroke again; from 10546 the filed sheets slide down and
 *          dissolve, all gone by ~11226. Then stillness until the seam.
 */
import { useTransform } from 'framer-motion';
import { RoundedBox, SceneFrame, useSceneClock } from '../hairline';
import {
  BOX,
  BOX_HI,
  DESK,
  LOOP_MS,
  PLANE_HI,
  REDUCED_FRAME,
  SC,
  SHEET_HI,
  TRAY,
  TRAY_HI,
  badgeRadiusAt,
  trayDipAt,
  windowsAt,
} from './inboxDelivery/layout';
import { letterShape } from './inboxDelivery/letters';
import { Badge, ContainerBack, ContainerFront, LetterView, Line, Walker } from './inboxDelivery/parts';
import { containerPaths, folderPaths, handHolePath } from './inboxDelivery/shapes';

const TRAY_P = containerPaths(TRAY);
const BOX_P = containerPaths(BOX);
const FOLDERS = folderPaths();
const HAND_HOLE = handHolePath();
const BASE = { x0: DESK.x0 + DESK.inset, y0: DESK.y0 + DESK.inset, x1: DESK.x1 - DESK.inset, y1: DESK.y1 - DESK.inset, z0: 0, z1: DESK.z0 };

export function InboxDeliveryScene() {
  const { progress } = useSceneClock(LOOP_MS, REDUCED_FRAME);
  const t = useTransform(progress, (p) => p * LOOP_MS);

  const trayHi = useTransform(t, (ms) => windowsAt(ms, TRAY_HI));
  const boxHi = useTransform(t, (ms) => windowsAt(ms, BOX_HI));
  // Letter k is bright in flight, then again while Penny reads it (she takes the top one, k = 2, first).
  const hi0 = useTransform(t, (ms) => Math.max(windowsAt(ms, [PLANE_HI[0]]), windowsAt(ms, [SHEET_HI[2]])));
  const hi1 = useTransform(t, (ms) => Math.max(windowsAt(ms, [PLANE_HI[1]]), windowsAt(ms, [SHEET_HI[1]])));
  const hi2 = useTransform(t, (ms) => Math.max(windowsAt(ms, [PLANE_HI[2]]), windowsAt(ms, [SHEET_HI[0]])));

  const l0 = useTransform(t, (ms) => letterShape(0, ms));
  const l1 = useTransform(t, (ms) => letterShape(1, ms));
  const l2 = useTransform(t, (ms) => letterShape(2, ms));

  const dipY = useTransform(t, (ms) => SC.offset(0, 0, trayDipAt(ms))[1]);
  const badge = useTransform(t, badgeRadiusAt);

  // Back to front by x − y: desk, tray (inside, the badge over its far
  // corner, letters landing or lying in it, near walls), file box (inside,
  // folder, filed letters back to front, near walls), Penny in front of the
  // desk, the letter in her hand.
  return (
    <SceneFrame scene={SC} aria-label="Paper planes glide into an inbox tray and Penny reads each sheet and files it until the tray is clear">
      <RoundedBox {...BASE} r={DESK.r - DESK.inset} b={0.6} />
      <RoundedBox x0={DESK.x0} y0={DESK.y0} x1={DESK.x1} y1={DESK.y1} z0={DESK.z0} z1={DESK.z1} r={DESK.r} b={1.6} />

      <ContainerBack p={TRAY_P} highlight={trayHi} y={dipY} />
      <Badge radius={badge} highlight={trayHi} y={dipY} />
      <LetterView shape={l0} layer="tray" highlight={hi0} />
      <LetterView shape={l1} layer="tray" highlight={hi1} />
      <LetterView shape={l2} layer="tray" highlight={hi2} />
      <ContainerFront p={TRAY_P} highlight={trayHi} y={dipY} />

      <ContainerBack p={BOX_P} highlight={boxHi} />
      {FOLDERS.map((d, i) => (
        <Line key={i} d={d} fill />
      ))}
      <LetterView shape={l2} layer="box" highlight={hi2} />
      <LetterView shape={l1} layer="box" highlight={hi1} />
      <LetterView shape={l0} layer="box" highlight={hi0} />
      <ContainerFront p={BOX_P} highlight={boxHi}>
        <Line d={HAND_HOLE} tone="mid" />
      </ContainerFront>

      <Walker progress={progress} />
      <LetterView shape={l0} layer="held" highlight={hi0} />
      <LetterView shape={l1} layer="held" highlight={hi1} />
      <LetterView shape={l2} layer="held" highlight={hi2} />
    </SceneFrame>
  );
}
