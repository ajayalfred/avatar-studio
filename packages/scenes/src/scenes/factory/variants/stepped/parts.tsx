import { useMemo } from 'react';
import { motion, motionValue, useMotionValueEvent, type MotionValue } from 'framer-motion';
import { HL_COLORS, HL_STROKE, Solid, useWindow } from '../../../../hairline';
import { Line } from '../../parts';
import { PATHS } from '../../shapes';
import { SC } from '../../layout';
import { MOUTHS, PANE_CELLS, VENT_PATHS, type StackPaths } from './shapes';
import { PANE_FADE, PUFF_SLOTS, paneSpan, puffState } from './timeline';

type MV = MotionValue<number>;

/** The window chaser: one dim pane at a time, stepping round the band on each intake. */
export function Chaser({ progress }: { progress: MV }) {
  return (
    <>
      {PANE_CELLS.map((d, j) => (
        <Pane key={j} d={d} span={paneSpan(j)} progress={progress} />
      ))}
    </>
  );
}

function Pane({ d, span, progress }: { d: string; span: readonly [number, number]; progress: MV }) {
  const opacity = useWindow(progress, span[0], span[1], PANE_FADE);
  return <Line d={d} tone="edge" opacity={opacity} />;
}

/** A chimney: shaft, bands and flared mouth, lit together when it holds the highlight. */
export function Stack({ paths, highlight }: { paths: StackPaths; highlight?: MV }) {
  return (
    <>
      <Solid paths={paths.shaft} highlight={highlight} />
      {paths.bands.map((band, i) => (
        <Solid key={i} paths={band} highlight={highlight} />
      ))}
      <Solid paths={paths.flare} highlight={highlight} />
    </>
  );
}

/** The squat rooftop vent: its drum and flared lip. */
export function Vent({ highlight }: { highlight?: MV }) {
  return (
    <>
      <Solid paths={VENT_PATHS.body} highlight={highlight} />
      <Solid paths={VENT_PATHS.lip} highlight={highlight} />
    </>
  );
}

interface PuffMotion {
  x: MV;
  y: MV;
  scale: MV;
}

function placePuffs(layers: PuffMotion[], p: number) {
  PUFF_SLOTS.forEach((slot, i) => {
    const s = puffState(slot, p), [ox, oy] = MOUTHS[slot.mouth], [dx, dy] = SC.offset(s.dx, 0, s.dz), m = layers[i];
    m.x.set(ox + dx);
    m.y.set(oy + dy);
    m.scale.set(s.scale);
  });
}

/**
 * Smoke, in two passes: every outline first, then every ground-colour plate,
 * so where puffs overlap only the cluster's outer silhouette shows. Puffs swell
 * from their mouth and dissipate by shrinking; nothing fades.
 */
export function Smoke({ progress }: { progress: MV }) {
  const layers = useMemo(() => {
    const ls = PUFF_SLOTS.map(() => ({ x: motionValue(0), y: motionValue(0), scale: motionValue(0) }));
    placePuffs(ls, progress.get());
    return ls;
  }, [progress]);
  useMotionValueEvent(progress, 'change', (p) => placePuffs(layers, p));
  const style = ({ x, y, scale }: PuffMotion) => ({ x, y, scale, originX: 0.5, originY: 0.5 });
  return (
    <>
      {layers.map((m, i) => (
        <motion.g key={`line-${i}`} style={style(m)}>
          <path d={PATHS.cloud} fill="none" stroke={HL_COLORS.edge} strokeWidth={2 * HL_STROKE} />
        </motion.g>
      ))}
      {layers.map((m, i) => (
        <motion.g key={`plate-${i}`} style={style(m)}>
          <path d={PATHS.cloud} fill={HL_COLORS.plate} stroke="none" />
        </motion.g>
      ))}
    </>
  );
}
