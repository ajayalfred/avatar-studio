import { useRef, type RefObject } from 'react';
import type { OmnitarHandle } from '@omnitar/react';
import { gemma } from '@omnitar/react/avatars/gemma';
import { hugo } from '@omnitar/react/avatars/hugo';
import { otto } from '@omnitar/react/avatars/otto';
import { AvatarInScene, Cylinder, Frustum, Plate, SceneFrame, Solid, WorldLine, useSceneClock, useWindow } from '../hairline';
import {
  AVATAR,
  CUES,
  GEMMA_AT,
  HUGO_AT,
  LEANS,
  LOOP_MS,
  MAP,
  ON_MAP,
  OTTO_AT,
  PEDESTAL,
  PLAN,
  REDUCED_FRAME,
  ROUTE_BRANCH,
  ROUTE_MAIN,
  SC,
  TABLE_TOP,
  TOKEN,
  TOKENS,
  type TokenSpec,
} from './planning/layout';
import { useBetween, useCues, useLean, useToken, type Cue, type TokenMotion } from './planning/motion';

/*
 * Box 9 — Planning Table. Gemma, Hugo and Otto plan around a round table:
 * three tokens slide across the map one by one into a line on the main route,
 * and when Otto's lands in the gap the plan lights up and everyone has the
 * same idea.
 *
 *   0.0s   rest: tokens scattered, Hugo's token holds the bright stroke
 *   0.7s   Hugo's token: pull-back, arc, overshoot, settle (Hugo leans back, then pushes along the rim)
 *   2.45s  Gemma's token the same into the near slot (Gemma leans back, then pushes)
 *   4.2s   Otto's token, longer wind-up, into the middle slot (Otto leans back, then pushes)
 *   4.8s   the plan lights: route and C, then A and B; aha staggered by distance from C,
 *          a bounce following each face
 *   7.8s   Gemma and Otto back to planning, Hugo back to neutral
 *   8.1s   each owner reaches in, then draws back as its token slides home (middle first,
 *          from 8.4s); 9.3s the bright returns to Hugo's
 *
 * Faces and sheets are props keyed to the clock, so frozen frames show them;
 * only the bounce, which has no prop, is a ref command.
 *
 * Back to front by x − y: Hugo (behind), pedestal, top, map, routes, tokens
 * A·C·B, then Otto and Gemma in front.
 */

type Member = 'hugo' | 'otto' | 'gemma';
const CAST: readonly Member[] = ['hugo', 'otto', 'gemma'];

const bounces = (refs: Record<Member, RefObject<OmnitarHandle | null>>): Cue[] =>
  CAST.map((m): Cue => [CUES.bounce[m], () => refs[m].current?.play('bounce')]);

function Token({ spec, motion }: { spec: TokenSpec; motion: TokenMotion }) {
  return (
    <Cylinder
      cx={spec.from[0]}
      cy={spec.from[1]}
      R={TOKEN.R}
      z0={ON_MAP}
      z1={ON_MAP + TOKEN.h}
      b={0.5}
      x={motion.x}
      y={motion.y}
      highlight={motion.hi}
    />
  );
}

export function PlanningScene() {
  const { progress } = useSceneClock(LOOP_MS, REDUCED_FRAME);
  const refs = {
    hugo: useRef<OmnitarHandle>(null),
    otto: useRef<OmnitarHandle>(null),
    gemma: useRef<OmnitarHandle>(null),
  };
  const plan = useWindow(progress, PLAN.route[0] / LOOP_MS, PLAN.route[1] / LOOP_MS);
  const a = useToken(progress, SC, TOKENS.a, PLAN.spread);
  const b = useToken(progress, SC, TOKENS.b, PLAN.spread);
  const c = useToken(progress, SC, TOKENS.c, PLAN.route);
  const hugoLean = useLean(progress, SC, LEANS.hugo);
  const ottoLean = useLean(progress, SC, LEANS.otto);
  const gemmaLean = useLean(progress, SC, LEANS.gemma);
  const hugoAha = useBetween(progress, CUES.aha.hugo, CUES.back.hugo);
  const ottoAha = useBetween(progress, CUES.aha.otto, CUES.back.otto);
  const gemmaAha = useBetween(progress, CUES.aha.gemma, CUES.back.gemma);
  useCues(progress, bounces(refs));

  return (
    <SceneFrame scene={SC} aria-label="Gemma, Hugo and Otto slide three tokens into a line on a map at a round table">
      <AvatarInScene
        ref={refs.hugo}
        avatar={hugo}
        at={HUGO_AT}
        size={AVATAR}
        activity={null}
        expression={hugoAha ? 'aha' : 'neutral'}
        x={hugoLean.x}
        y={hugoLean.y}
      />
      <Frustum {...PEDESTAL} />
      <Solid paths={TABLE_TOP} />
      <Plate {...MAP} />
      <WorldLine points={ROUTE_MAIN} tone="mid" dashed highlight={plan} />
      <WorldLine points={ROUTE_BRANCH} tone="mid" dashed />
      <Token spec={TOKENS.a} motion={a} />
      <Token spec={TOKENS.c} motion={c} />
      <Token spec={TOKENS.b} motion={b} />
      <AvatarInScene
        ref={refs.otto}
        avatar={otto}
        at={OTTO_AT}
        size={AVATAR}
        activity={ottoAha ? null : 'planning'}
        expression={ottoAha ? 'aha' : 'auto'}
        x={ottoLean.x}
        y={ottoLean.y}
      />
      <AvatarInScene
        ref={refs.gemma}
        avatar={gemma}
        at={GEMMA_AT}
        size={AVATAR}
        activity={gemmaAha ? null : 'planning'}
        expression={gemmaAha ? 'aha' : 'auto'}
        x={gemmaLean.x}
        y={gemmaLean.y}
      />
    </SceneFrame>
  );
}
