/**
 * Box 4 · Trampoline. A round backyard trampoline: a padded rim on eight
 * splayed legs, a ring of springs, and a mat with two stitched target rings.
 * Bean, Puff and Blob bounce in a wave that spreads by distance from whoever
 * leads: a wind-up, three bounces that build, and a stuck landing that
 * settles. On the big bounce of the return wave Puff, in the middle, spins.
 * The mat dips under each landing, overshoots and settles; the springs beside
 * it stretch. The one bright stroke is the pad segment in front of the
 * phrase's leader, handed over on the last stuck landing: the wave runs out
 * from Bean, then back from Blob. Leaders focus before their wind-up; the last
 * to land beams. 11.2s loop on one clock.
 *
 * Paint order, back to front: legs, rim body, far lip, far springs, mat →
 * Bean, Puff, Blob (ascending x − y) → near springs, near rim, highlight.
 */
import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import type { OmnitarHandle } from '@omnitar/react';
import { bean } from '@omnitar/react/avatars/bean';
import { blob } from '@omnitar/react/avatars/blob';
import { puff } from '@omnitar/react/avatars/puff';
import { HL_COLORS, HL_STROKE, SceneFrame, Solid, useFireOnce, useSceneClock } from '../hairline';
import { Jumper } from './trampoline/Jumper';
import { BEAN, BLOB, LOOP_MS, PUFF, REDUCED_FRAME, SPIN_AT, lander, sampleAvatar } from './trampoline/physics';
import { SC, buildRim, matBuilder } from './trampoline/rig';

const RIM = buildRim(SC);
const MAT = matBuilder(SC);
const CAST_IDS = [BEAN, PUFF, BLOB];

const line = (stroke: string) => ({ fill: 'none', stroke, strokeWidth: HL_STROKE });

export function TrampolineScene() {
  const { progress } = useSceneClock(LOOP_MS, REDUCED_FRAME);
  const puffRef = useRef<OmnitarHandle>(null);

  const mat = useTransform(progress, (p) => MAT(CAST_IDS.map((i) => sampleAvatar(i, p * LOOP_MS).dip)));
  const edge = useTransform(mat, (m) => m.edge);
  const rings = useTransform(mat, (m) => m.rings);
  const farSprings = useTransform(mat, (m) => m.farSprings);
  const nearSprings = useTransform(mat, (m) => m.nearSprings);
  const arc = useTransform(progress, (p) => RIM.arcs[lander(p * LOOP_MS)]);

  useFireOnce(progress, SPIN_AT, () => puffRef.current?.play('jump-spin'));

  return (
    <SceneFrame scene={SC} aria-label="Bean, Puff and Blob bounce on a round trampoline in a staggered wave">
      {RIM.legs.map((paths, k) => (
        <Solid key={k} paths={paths} />
      ))}
      <Solid paths={{ sil: RIM.body, crease: '' }} />
      <path d={RIM.lip} {...line(HL_COLORS.edge)} />
      <path d={RIM.seam} {...line(HL_COLORS.lo)} />
      <motion.path d={farSprings} {...line(HL_COLORS.mid)} />
      <motion.path d={edge} fill={HL_COLORS.plate} stroke={HL_COLORS.mid} strokeWidth={HL_STROKE} />
      <motion.path d={rings} {...line(HL_COLORS.mid)} />

      <Jumper i={BEAN} avatar={bean} progress={progress} />
      <Jumper ref={puffRef} i={PUFF} avatar={puff} progress={progress} />
      <Jumper i={BLOB} avatar={blob} progress={progress} />

      <motion.path d={nearSprings} {...line(HL_COLORS.mid)} />
      <path d={RIM.nearFill} fill={HL_COLORS.plate} stroke="none" />
      <path d={RIM.nearCrease} {...line(HL_COLORS.lo)} />
      <path d={RIM.nearLip} {...line(HL_COLORS.edge)} />
      <path d={RIM.nearSil} {...line(HL_COLORS.edge)} />
      <motion.path d={arc} {...line(HL_COLORS.hi)} />
    </SceneFrame>
  );
}
