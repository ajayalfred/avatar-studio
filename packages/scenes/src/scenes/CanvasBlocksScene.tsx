/**
 * Canvas · Layout Blocks. A rounded mat with a dot grid holds four low tiles
 * in a 2×2 grid, the sidebar's Canvas icon; each tile carries a dim content
 * mark (doc lines, a pie, bars, a dot board). Otto pushes the far end of one
 * tile and it springs out across the back row; the others reflow in a wave
 * from his push: two lift, slim and part, and the displaced tile hops over
 * them and drops into the gap. Half a loop later Squircle nudges the long
 * tile back and the same reflow runs home. 10.4s loop on one clock.
 *
 * Beats (s; timeline.ts holds every number)
 *   0      Layout A at rest; B, the last tile to land, holds the bright stroke.
 *   0.6    Otto winds up: leans back and crouches.
 *   1.2    He lunges into A's far end; A takes the bright and squashes in.
 *   1.52   A springs across the back row (overshoot, settle). Already lifting:
 *          C (1.36), B (1.43), D (1.47), each late by its distance from Otto.
 *   1.97   C lands, then D (2.08), slimmed into equal thirds. B, hanging over
 *          the gap, takes the bright (2.09) and drops in (2.41), all tiles
 *          under one gravity. Otto and Squircle hop, happy.
 *   5.4    Squircle hops up to A's near end, leans back, and nudges (6.6);
 *          A takes the bright back.
 *   6.95   A springs back; D, B, C reflow by distance from her; D and C close
 *          the gap (7.46, 7.60) as B, lit from 7.57, drops into the back row (7.89).
 *   7.94   Squircle hops home, Otto hops in place; layout A rests to the seam.
 *
 * Paint order, back to front: Otto (behind the mat) → mat → dot grid →
 * tiles sorted every frame by separating planes → Squircle (in front).
 */
import { otto } from '@omnitar/react/avatars/otto';
import { squircle } from '@omnitar/react/avatars/squircle';
import { Dot, Plate, SceneFrame, useSceneClock } from '../hairline';
import { DOTS, MAT, MAT_R, SC } from './canvasBlocks/layout';
import { usePaintOrder } from './canvasBlocks/paintOrder';
import { Agent, Block } from './canvasBlocks/parts';
import { LOOP_MS, REDUCED_AT, ottoFace, ottoPose, squircleFace, squirclePose } from './canvasBlocks/timeline';

export function CanvasBlocksScene() {
  const { progress } = useSceneClock(LOOP_MS, REDUCED_AT);
  const order = usePaintOrder(progress);

  return (
    <SceneFrame scene={SC} aria-label="Otto and Squircle push four tiles on a canvas; they snap from a two-by-two grid into a wide-top layout and back">
      <Agent progress={progress} avatar={otto} pose={ottoPose} face={ottoFace} />
      <Plate {...MAT} r={MAT_R} />
      {DOTS.map((at) => (
        <Dot key={`${at[0]} ${at[1]}`} at={at} r={0.7} tone="mid" />
      ))}
      {order.map((i) => (
        <Block key={i} i={i} progress={progress} />
      ))}
      <Agent progress={progress} avatar={squircle} pose={squirclePose} face={squircleFace} />
    </SceneFrame>
  );
}
