/**
 * Workflows · concept B — Branching Marble Run. A ball drops out of a funnel
 * hopper (top-right), rolls down a rail to a turn pad, and drops onto the
 * gate: a teeter pinned to the pad's post. The way the gate leans decides the
 * branch. Roll 0 runs left into Hugo's cup; the gate then flips (a rattle
 * off its stop, a swing, two rebounds off the other stop, never past it) and
 * roll 1 runs right into Faye's. Two rolls per loop, so the gate ends where
 * it started. The ball rolls under one gravity: slow off the hopper, quick
 * down the branches, a bounce in the cup.
 *
 * Beats (ms of an 11 200ms loop; roll 1 repeats them 5600ms later, mirrored)
 *   0      Rest: the hopper is lit.
 *   600    Release: the ball rolls out of the hopper and down rail 1.
 *   1780   The turn pad bleeds its speed and swings it toward the viewer.
 *   2280   It drops onto the gate, settles on the pivot, rolls toward the low end.
 *   2900   Down branch A; Hugo leans in, focused.
 *   3540   Into cup A with a bounce; Hugo crouches and hops twice, happy.
 *   4260   The gate flips toward B, lit; Faye goes "aha", perks up and leans in.
 *   5270   Rest until roll 1's release at 6200.
 *
 * The one bright stroke follows whatever holds the ball, then the gate while
 * it flips, then the hopper at rest (timeline.ts).
 *
 * Paint order, back to front (ascending x − y, honest about overlaps):
 * hopper post, rail 1, [ball on rail 1], hopper, mast, turn pad, [ball on
 * pad], gate + pin, [ball on gate], branch posts, Hugo, Faye, cup backs,
 * branches, [ball on branch / in cup], cup fronts.
 */
import { useTransform, type MotionValue } from 'framer-motion';
import { faye } from '@omnitar/react/avatars/faye';
import { hugo } from '@omnitar/react/avatars/hugo';
import { Cylinder, SceneFrame, Solid, WorldLine, useAnimatedSolid, useSceneClock } from '../hairline';
import {
  BRANCH_A,
  BRANCH_B,
  CUP_A,
  CUP_B,
  FAYE_AT,
  HUGO_AT,
  PAD,
  PAD_R,
  PAD_T,
  PAD_Z,
  POSTS,
  POST_R,
  RAIL1,
  SC,
  type PostSpec,
} from './flowBranch/layout';
import { Ball, Catcher, CupNear } from './flowBranch/parts';
import { GATE_PIN, cupPaths, gatePaths, hopperPaths, railPaths } from './flowBranch/shapes';
import {
  LOOP_MS,
  REDUCED_FRAME,
  ballAt,
  fayeFace,
  fayePose,
  gateTilt,
  hugoFace,
  hugoPose,
  litAt,
  type Lit,
} from './flowBranch/timeline';

const RAIL1_PATHS = railPaths(SC, RAIL1);
const BRANCH_A_PATHS = railPaths(SC, BRANCH_A);
const BRANCH_B_PATHS = railPaths(SC, BRANCH_B);
const HOPPER_PATHS = hopperPaths(SC);
const CUP_A_PATHS = cupPaths(SC, CUP_A);
const CUP_B_PATHS = cupPaths(SC, CUP_B);

function Post({ cx, cy, z1 }: PostSpec) {
  return <Cylinder cx={cx} cy={cy} R={POST_R} z0={0} z1={z1} b={0.5} steps={24} />;
}

const useLit = (ms: MotionValue<number>, part: Lit) => useTransform(ms, (t) => litAt(part, t));

export function FlowBranchScene() {
  const { progress } = useSceneClock(LOOP_MS, REDUCED_FRAME);
  const ms = useTransform(progress, (p) => p * LOOP_MS);
  const ball = useTransform(ms, ballAt);
  const tilt = useTransform(ms, gateTilt);
  const gate = useAnimatedSolid(() => gatePaths(SC, tilt.get()));

  const hopperHi = useLit(ms, 'hopper');
  const rail1Hi = useLit(ms, 'rail1');
  const padHi = useLit(ms, 'pad');
  const gateHi = useLit(ms, 'gate');
  const branchAHi = useLit(ms, 'branchA');
  const branchBHi = useLit(ms, 'branchB');
  const cupAHi = useLit(ms, 'cupA');
  const cupBHi = useLit(ms, 'cupB');

  return (
    <SceneFrame scene={SC} aria-label="A ball rolls down a marble run; a flipping gate sends it to Hugo's cup, then to Faye's">
      <Post {...POSTS.hopper} />
      <Solid paths={RAIL1_PATHS} highlight={rail1Hi} />
      <Ball ball={ball} slot="top" />
      <Solid paths={HOPPER_PATHS} highlight={hopperHi} />

      <Post {...POSTS.mast} />
      <Cylinder cx={PAD[0]} cy={PAD[1]} R={PAD_R} z0={PAD_Z - PAD_T} z1={PAD_Z} b={1.4} steps={48} highlight={padHi} />
      <Ball ball={ball} slot="pad" />

      <Solid paths={gate} highlight={gateHi} />
      <WorldLine points={GATE_PIN} close tone="edge" highlight={gateHi} />
      <Ball ball={ball} slot="gate" />

      <Post {...POSTS.a} />
      <Post {...POSTS.b} />
      <Catcher progress={progress} avatar={hugo} feet={HUGO_AT} pose={hugoPose} face={hugoFace} />
      <Catcher progress={progress} avatar={faye} feet={FAYE_AT} pose={fayePose} face={fayeFace} />

      <Solid paths={CUP_A_PATHS.far} highlight={cupAHi} />
      <Solid paths={CUP_B_PATHS.far} highlight={cupBHi} />
      <Solid paths={BRANCH_A_PATHS} highlight={branchAHi} />
      <Solid paths={BRANCH_B_PATHS} highlight={branchBHi} />
      <Ball ball={ball} slot="low" />
      <CupNear paths={CUP_A_PATHS} highlight={cupAHi} />
      <CupNear paths={CUP_B_PATHS} highlight={cupBHi} />
    </SceneFrame>
  );
}
