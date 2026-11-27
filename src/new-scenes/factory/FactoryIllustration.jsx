import { useId } from 'react';
import {
  DISPATCH, DOOR, HALL, INNER_BELT, INTAKE, INTAKE_ROLLERS, OUTPUT, SILO, SILO_SLOT, VIEWBOX,
} from './geometry.js';
import { Box, Chimneys, Flywheel, Hopper, Ink, Pistons, RoofBays, RoundSolid, Steam, Surface } from './FactoryParts.jsx';

/** Isometric view of the locally drawn factory, paired with FactoryFlatIllustration. Avatars are not rebuilt here. */
export function FactoryIllustration() {
  const id = `ink-factory-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      className="ink-factory"
      data-ink-factory=""
      data-scene-view="isometric"
      viewBox={VIEWBOX.join(' ')}
      role="img"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
    >
      <title id={`${id}-title`}>Factory — isometric ink study</title>
      <desc id={`${id}-description`}>
        A minimal, lightly hand-drawn factory in a three-quarter view. An inclined conveyor feeds an
        open hopper above a sawtooth roof. Two chimneys, three pistons, and a flywheel suggest processing.
        A long output conveyor leads from the open doorway to a dispatch box. Fine outlines and a few
        solid-ink accents reverse with the page theme. This first illustration is a still, without avatars.
      </desc>
      <defs><clipPath id={`${id}-door`}><path d={DOOR} /></clipPath></defs>
      <g className="ink-factory__drawing" aria-hidden="true">
        <g data-factory-part="feed-silo">
          <Box shape={SILO} />
          <Ink d={SILO_SLOT} />
          <RoundSolid x={-62} y={0} radius={0.95} bottom={0} top={29} />
        </g>
        <g data-factory-part="hall"><Box shape={HALL} /></g>
        <g data-factory-part="intake-conveyor">
          <Surface d={INTAKE.silhouette} />
          <Surface d={INTAKE.surface} />
          {INTAKE_ROLLERS.map((d, i) => <Ink key={i} d={d} />)}
        </g>
        <Chimneys />
        <Hopper />
        <RoofBays />
        <Pistons />
        <Flywheel />
        <g data-factory-part="output-door">
          <Ink d={DOOR} />
          <g clipPath={`url(#${id}-door)`}><Box shape={INNER_BELT} /></g>
        </g>
        <g data-factory-part="output-conveyor"><Box shape={OUTPUT} /></g>
        <g data-factory-part="dispatch"><Box shape={DISPATCH} /></g>
        <Steam />
      </g>
    </svg>
  );
}
