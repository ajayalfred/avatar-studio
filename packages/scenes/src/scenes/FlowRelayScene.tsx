/**
 * Workflows, concept A — Relay Nodes. Three round nodes joined by flush rails
 * run top-right → bottom-left, the sidebar's connected-nodes icon as an
 * object. A plain token is handed down the chain, gaining one mark per step:
 * Brio reaches in and taps it (a lid seam), it glides rail 1; Tilda reaches in
 * to wrap it (a hop and a quarter turn, a ribbon), it glides rail 2; Otto
 * reaches in to stamp it (a tick) and flourishes. Each avatar leans in before
 * its step; reactions spread by distance from the step that caused them. The
 * one bright stroke is handed down the chain in strict order: node 1 → a lit
 * segment running ahead of the token on rail 1 → node 2 → rail 2 → node 3 →
 * the finished tick.
 *
 * Beats (ms of a 10 800ms loop; flowRelay/timeline.ts holds every number)
 *   0      Empty board. A plain token grows in over node 1 (0–300), drops
 *          (300–700) and bounces; node 1 lights at contact (700).
 *   600    Brio leans in (focused), reaches 900–1120; 1150 taps: token
 *          squashes, seam draws on. Tilda perks at +50ms, Otto at +100ms.
 *   2150   Wind-back, then the glide down rail 1 (2300–3700), lit segment
 *          ahead; Tilda leans in from 2850; node 2 lights as it arrives.
 *   3950   Tilda reaches in. Wrap: the token hops (4100–4830) and turns a
 *          quarter while the ribbon draws; she works it in two wide strokes.
 *          Otto perks at 4250.
 *   5600   Tilda reaches in and nudges it on: glide down rail 2 (5900–7300).
 *   7550   Otto reaches in; 7800 stamps the tick, which takes the highlight
 *          from node 3. 8150 jump-spin flourish with a lift arc; Tilda (+50ms)
 *          and Brio (+100ms) hop with him under the same gravity.
 *   10000  The finished token lifts, then shrinks away by 10 600.
 *
 * Paint order, back to front: board → avatars (behind their nodes, +y; the
 * back rims cover their feet) → node 1, rail 1, node 2, rail 2, node 3
 * (ascending x − y) → the token, which rides on top of the deck.
 */
import { useRef } from 'react';
import type { OmnitarHandle } from '@omnitar/react';
import { brio } from '@omnitar/react/avatars/brio';
import { otto } from '@omnitar/react/avatars/otto';
import { tilda } from '@omnitar/react/avatars/tilda';
import { Cylinder, Plate, SceneFrame, useFireOnce, useSceneClock, useWindow } from '../hairline';
import { BOARD, NODE, NODE_X, SC, STANDS } from './flowRelay/layout';
import { HI_FADE, Rail, Token, Worker } from './flowRelay/parts';
import {
  LOOP_MS,
  NODE_HI,
  OTTO_SPIN_AT,
  REDUCED_FRAME,
  brioFace,
  brioPose,
  ottoFace,
  ottoPose,
  tildaFace,
  tildaPose,
} from './flowRelay/timeline';

const at = (ms: number) => ms / LOOP_MS;

export function FlowRelayScene() {
  const { progress } = useSceneClock(LOOP_MS, REDUCED_FRAME);
  const nodeHi = [
    useWindow(progress, at(NODE_HI[0][0]), at(NODE_HI[0][1]), HI_FADE),
    useWindow(progress, at(NODE_HI[1][0]), at(NODE_HI[1][1]), HI_FADE),
    useWindow(progress, at(NODE_HI[2][0]), at(NODE_HI[2][1]), HI_FADE),
  ];

  const ottoRef = useRef<OmnitarHandle>(null);
  useFireOnce(progress, at(OTTO_SPIN_AT), () => ottoRef.current?.play('jump-spin'));

  const node = (i: number) => (
    <Cylinder cx={NODE_X[i]} cy={0} R={NODE.R} z0={0} z1={NODE.h} steps={NODE.steps} highlight={nodeHi[i]} />
  );

  return (
    <SceneFrame scene={SC} aria-label="Brio, Tilda and Otto pass a token down three connected nodes, each adding a step's mark">
      <Plate {...BOARD} />
      <Worker progress={progress} avatar={brio} at={STANDS[0]} pose={brioPose} face={brioFace} />
      <Worker progress={progress} avatar={tilda} at={STANDS[1]} pose={tildaPose} face={tildaFace} />
      <Worker ref={ottoRef} progress={progress} avatar={otto} at={STANDS[2]} pose={ottoPose} face={ottoFace} />
      {node(0)}
      <Rail k={0} progress={progress} />
      {node(1)}
      <Rail k={1} progress={progress} />
      {node(2)}
      <Token progress={progress} />
    </SceneFrame>
  );
}
