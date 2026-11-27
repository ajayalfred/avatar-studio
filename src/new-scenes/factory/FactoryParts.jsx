import { outline, project, roundSolid, ROOF_BAYS, ring, stroke, wall, wallRing, LID } from './geometry.js';

export function Surface({ d, ...props }) {
  return <path d={d} className="ink-factory__surface" {...props} />;
}
export function Line({ d, ...props }) {
  return <path d={d} fill="none" {...props} />;
}
export function Ink({ d, ...props }) {
  return <path d={d} className="ink-factory__solid" {...props} />;
}
export function Box({ shape }) {
  return <><Surface d={shape.silhouette} /><Line d={shape.roof} /><Line d={shape.corner} /></>;
}
export function RoundSolid({ x, y, bottom, top, radius, topRadius = radius, ink = false }) {
  const shape = roundSolid(x, y, bottom, top, radius, topRadius);
  return <>{ink ? <Ink d={shape.silhouette} /> : <Surface d={shape.silhouette} />}{!ink && <Line d={shape.rim} />}</>;
}

export function Chimneys() {
  return (
    <g data-factory-part="chimneys">
      {[{ x: -9, y: -18, top: 70, radius: 3.7 }, { x: 12, y: -18, top: 63, radius: 3.4 }].map(stack => (
        <g key={stack.x}>
          <RoundSolid {...stack} bottom={38} />
          <Ink d={outline(ring(stack.x, stack.y, stack.top + 0.05, stack.radius - 0.65), 0.5, 0)} />
        </g>
      ))}
    </g>
  );
}

export function RoofBays() {
  return (
    <g data-factory-part="sawtooth-roof">
      {ROOF_BAYS.map((bay, i) => (
        <g key={i}>
          <Surface d={bay.silhouette} /><Line d={bay.front} /><Ink d={bay.ridge} />
        </g>
      ))}
    </g>
  );
}

export function Pistons() {
  return (
    <g data-factory-part="pistons">
      {[-1, 16, 32].map((x, i) => {
        const top = [51, 54, 49][i];
        return (
          <g key={x}>
            <RoundSolid x={x} y={17} radius={4} bottom={38} top={44} />
            <RoundSolid x={x} y={17} radius={1.1} bottom={44} top={top} ink />
            <RoundSolid x={x} y={17} radius={3.2} bottom={top - 0.5} top={top + 1.7} />
          </g>
        );
      })}
    </g>
  );
}

export function Hopper() {
  return (
    <g data-factory-part="hopper">
      <Surface d={LID} />
      <RoundSolid x={-30} y={0} bottom={38} top={50} radius={5.6} topRadius={10} />
      <Ink d={outline(ring(-30, 0, 50.05, 8.5), 0.5, 0)} />
    </g>
  );
}

export function Flywheel() {
  const point = (r, a) => wall(-14 + Math.cos(a) * r, 18 + Math.sin(a) * r, 1.8);
  return (
    <g data-factory-part="flywheel">
      <Surface d={outline(wallRing(-14, 18, 11.5, 1.8), 0.6, 0)} />
      {[0.7, 0.7 + Math.PI * 2 / 3, 0.7 + Math.PI * 4 / 3].map(a => (
        <Line key={a} d={stroke([point(2.1, a), point(11, a)], 0.22)} />
      ))}
      <Ink d={outline(wallRing(-14, 18, 2.1, 1.8), 0.5, 0)} />
    </g>
  );
}

const CLOUD = 'M-14,6C-22,5-23,-5-16,-9C-17,-18-6,-22,0,-16C7,-21,17,-14,15,-7C24,-3,20,9,12,9C7,15-1,12-5,10C-9,13-16,11-14,6Z';
export function Steam() {
  return (
    <g data-factory-part="steam">
      {[{ at: [-11, -19, 79], scale: 0.95 }, { at: [10, -19, 72], scale: 0.8 }].map(({ at, scale }, i) => {
        const [x, y] = project(...at);
        return <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}><Surface d={CLOUD} /></g>;
      })}
    </g>
  );
}
