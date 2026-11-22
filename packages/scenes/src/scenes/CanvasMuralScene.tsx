/**
 * Canvas · A — Mural Board. A rounded board stands on two feet with a faint
 * 2 × 2 layout on its face. Ziggy and Bibi take turns tossing four tiles up
 * from a stack on the floor (chart, doc, profile card, table); each dips,
 * lifts, flips upright on its arc, rises just past its slot and drops in,
 * and the tiles already up feel it, nearest first. When the fourth seats the
 * frame lights left to right and holds while both hop; then the tiles slide
 * home together, bottom of the stack first. The one bright stroke follows
 * whichever tile is next or in the air, and the lit frame while it is full.
 *
 * Beats: ./canvasMural/timeline.ts (11s loop). Back to front by x − y: feet
 * and legs, board, slot creases, frame sweep, tiles on the board, the stack
 * and the air (bottom of the stack up), then Ziggy and Bibi in front.
 */
import { useTransform } from 'framer-motion';
import { bibi } from '@omnitar/react/avatars/bibi';
import { ziggy } from '@omnitar/react/avatars/ziggy';
import { Cylinder, HL_COLORS, HL_STROKE, RoundedBox, SceneFrame, Solid, useSceneClock } from '../hairline';
import { BIBI_AT, BOARD, FOOT, LEG, LEG_XS, SC, ZIGGY_AT } from './canvasMural/layout';
import { BoardSweep, Helper, Tile, usePaintOrder } from './canvasMural/parts';
import { BOARD_PATHS, SLOT_PATHS } from './canvasMural/shapes';
import { LOOP_MS, REDUCED_FRAME } from './canvasMural/timeline';

export function CanvasMuralScene() {
  const { progress } = useSceneClock(LOOP_MS, REDUCED_FRAME);
  const t = useTransform(progress, (p) => p * LOOP_MS);
  const order = usePaintOrder(t);

  return (
    <SceneFrame scene={SC} aria-label="Ziggy and Bibi toss four tiles from a stack onto a board, where they snap into a two-by-two layout">
      {LEG_XS.map((x) => (
        <RoundedBox key={`foot${x}`} x0={x - FOOT.hx} y0={FOOT.y0} x1={x + FOOT.hx} y1={FOOT.y1} z0={0} z1={FOOT.h} r={FOOT.hx} b={0.7} />
      ))}
      {LEG_XS.map((x) => (
        <Cylinder key={`leg${x}`} cx={x} cy={LEG.y} R={LEG.R} z0={FOOT.h} z1={BOARD.z0 + 1} b={0.4} />
      ))}
      <Solid paths={BOARD_PATHS} />
      <path d={SLOT_PATHS} fill="none" stroke={HL_COLORS.lo} strokeWidth={HL_STROKE} />
      <BoardSweep t={t} progress={progress} />
      {order.map((i) => (
        <Tile key={i} index={i} t={t} progress={progress} />
      ))}
      <Helper who="ziggy" avatar={ziggy} at={ZIGGY_AT} t={t} />
      <Helper who="bibi" avatar={bibi} at={BIBI_AT} t={t} />
    </SceneFrame>
  );
}
