import { useId } from 'react';
import { CLOUD, VIEWBOX } from './geometry.js';
import { BAYS, CHIMNEYS, FLAT, FLYWHEEL, HOPPER } from './flat.js';
import { Ink, Line, Surface } from './FactoryParts.jsx';

/** Flat front view of the factory, paired with FactoryIllustration's isometric view. */
export function FactoryFlatIllustration() {
  const id = `ink-factory-flat-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      className="ink-factory"
      data-ink-factory=""
      data-scene-view="flat"
      viewBox={VIEWBOX.join(' ')}
      role="img"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
    >
      <title id={`${id}-title`}>Factory — flat front ink study</title>
      <desc id={`${id}-description`}>
        The same factory seen straight from the front, standing on a ground line. A sloped conveyor
        rises from the feed silo on the right to a hopper on the roof. Two chimneys with steam rise
        between the sawtooth roof bays, a flywheel sits on the front wall, and a belt runs out of the
        dark doorway to the dispatch box on the left. Fine outlines and a few solid-ink accents reverse
        with the page theme. This illustration is a still, without avatars.
      </desc>
      <g className="ink-factory__drawing" aria-hidden="true">
        <g data-factory-part="sawtooth-roof">
          {BAYS.map((bay, i) => <g key={i}><Surface d={bay.shape} /><Ink d={bay.ridge} /></g>)}
        </g>
        <g data-factory-part="chimneys">
          {CHIMNEYS.map((stack, i) => <g key={i}><Surface d={stack.body} /><Ink d={stack.cap} /></g>)}
        </g>
        <g data-factory-part="hopper"><Surface d={HOPPER.body} /><Ink d={HOPPER.mouth} /></g>
        <g data-factory-part="intake-conveyor">
          <Surface d={FLAT.pole} />
          <Surface d={FLAT.intake} />
          <Ink d={FLAT.headRoller} />
        </g>
        <g data-factory-part="feed-silo"><Surface d={FLAT.silo} /></g>
        <g data-factory-part="hall"><Surface d={FLAT.hall} /></g>
        <g data-factory-part="flywheel">
          <Surface d={FLYWHEEL.rim} />
          {FLYWHEEL.spokes.map((d, i) => <Line key={i} d={d} />)}
          <Ink d={FLYWHEEL.hub} />
        </g>
        <g data-factory-part="output-door"><Ink d={FLAT.door} /></g>
        <g data-factory-part="output-conveyor"><Surface d={FLAT.belt} /></g>
        <g data-factory-part="dispatch"><Surface d={FLAT.dispatch} /></g>
        <g data-factory-part="steam">
          {FLAT.steam.map(({ center: [x, y], scale }, i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}><Surface d={CLOUD} /></g>
          ))}
        </g>
        <g data-factory-part="ground">
          <Surface d={FLAT.groundMask} stroke="none" />
          <Line d={FLAT.ground} />
        </g>
      </g>
    </svg>
  );
}
