/**
 * Automations · Schedule Carousel. A clock dial lies flat: a round platter
 * with dot ticks round its edge turns slowly under a fixed hour hand and never
 * stops. Mochi, Bean and Nimbus ride it on pedestals a third of a turn apart.
 * Each comes round to the stop the hand points at, back-right; a go lamp just
 * outside it lights, the rider hops and lands happy, and rides on. One turn per loop, one
 * turn at the stop per rider, each exactly a third of a loop after the last:
 * set it once, it keeps happening. 10.5s loop on one clock.
 *
 * Paint order, back to front: station (always behind the platter), platter,
 * ticks → hub with its hand, and the three carriages, re-sorted by ascending
 * x − y as they orbit, so a nearer pedestal or rider honestly covers a farther one.
 */
import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useTransform } from 'framer-motion';
import { bean } from '@omnitar/react/avatars/bean';
import { mochi } from '@omnitar/react/avatars/mochi';
import { nimbus } from '@omnitar/react/avatars/nimbus';
import { Cylinder, HL_COLORS, RoundedBox, SceneFrame, useSceneClock } from '../hairline';
import { Carriage } from './autoCarousel/Carriage';
import { HAND, HAND_T, HUB, PLATTER, PLATTER_CREASE, RIDE_R, SC, onDial, ticksPath } from './autoCarousel/layout';
import { Station } from './autoCarousel/Station';
import { LOOP_MS, LOOP_S, REDUCED_AT, lampAt, riderDial, spin } from './autoCarousel/timeline';

const CAST = [mochi, bean, nimbus];
const HUB_SLOT = -1;
const SLOTS = [HUB_SLOT, ...CAST.map((_, i) => i)];

/** Hub and carriages, back to front at loop time t. */
const paintOrder = (t: number): number[] =>
  SLOTS.map((slot) => ({ slot, d: slot === HUB_SLOT ? SC.depth(0, 0) : SC.depth(...onDial(RIDE_R, riderDial(slot, t))) }))
    .sort((a, b) => a.d - b.d)
    .map((q) => q.slot);

export function AutoCarouselScene() {
  const { progress } = useSceneClock(LOOP_MS, REDUCED_AT);
  const lamp = useTransform(progress, (p) => lampAt(p * LOOP_S));
  const ticks = useTransform(progress, (p) => ticksPath(spin(p * LOOP_S)));

  const [order, setOrder] = useState(() => paintOrder(progress.get() * LOOP_S));
  const shown = useRef(order.join());
  useMotionValueEvent(progress, 'change', (p) => {
    const next = paintOrder(p * LOOP_S);
    const key = next.join();
    if (key !== shown.current) {
      shown.current = key;
      setOrder(next);
    }
  });

  return (
    <SceneFrame scene={SC} aria-label="Mochi, Bean and Nimbus ride a slowly turning clock dial; each hops in turn as it reaches the hand and its lamp, right on time">
      <Station lamp={lamp} />
      <Cylinder {...PLATTER} b={PLATTER_CREASE} steps={120} />
      <motion.path d={ticks} fill={HL_COLORS.mid} stroke="none" />
      {order.map((slot) =>
        slot === HUB_SLOT ? (
          <g key="hub">
            <Cylinder {...HUB} b={1.2} />
            <RoundedBox {...HAND} r={1.4} b={0.5} transform={HAND_T} />
          </g>
        ) : (
          <Carriage key={CAST[slot].id} i={slot} avatar={CAST[slot]} progress={progress} />
        ),
      )}
    </SceneFrame>
  );
}
