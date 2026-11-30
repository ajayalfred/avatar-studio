import { SURFACE, InkObject } from './InkIllustration.jsx';

/** Separate mechanical owners can be animated later without changing their artwork. */
export function FactoryGear({ x, y, radius = 13 }) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const a = (i - .5) * Math.PI / 12, r = radius * (i % 4 < 2 ? 1 : .75);
    return `${+(x + Math.cos(a) * r).toFixed(2)} ${+(y + Math.sin(a) * r).toFixed(2)}`;
  });
  return <InkObject name="factory-gear" outline={`M${points.join('L')}Z`}>
    <circle cx={x} cy={y} r={radius * .3} />
  </InkObject>;
}

export function FactoryStatus({ x, y }) {
  return <g data-production-mechanism="status-dots">
    {/* One local baseline follows the factory face's projected bottom edge. */}
    {[0, 12, 24].map((dx, i) => <circle key={dx} cx={x + dx} cy={y} r="3.4" fill={i === 0 ? 'currentColor' : SURFACE} />)}
  </g>;
}

export function FactoryPiston({ x, y, raised = 13, name = 'roof-piston' }) {
  const r = 8, base = 8, head = y - base - raised;
  return <g data-production-mechanism={name} data-piston-raised={raised} data-piston-base-y={y}>
    <InkObject name={`${name}-housing`} outline={`M${x - r} ${y - base}a${r} 3 0 0 1 ${r * 2} 0v${base}a${r} 3 0 0 1 ${-r * 2} 0Z`}>
      <ellipse cx={x} cy={y - base} rx={r} ry="3" />
    </InkObject>
    <InkObject name={`${name}-rod`} outline={`M${x - 3} ${head}h6v${raised + 1}q-3 2-6 0Z`} />
    <InkObject name={`${name}-head`} outline={`M${x - 10} ${head - 5}a10 3.5 0 0 1 20 0v5a10 3.5 0 0 1-20 0Z`}>
      <ellipse cx={x} cy={head - 5} rx="10" ry="3.5" />
    </InkObject>
  </g>;
}

export function FactoryCloud({ x, y, scale = 1 }) {
  const puff = 'M-15-4C-16-13-8-22 1-20C12-22 20-12 17-3C15 8-10 10-15-4Z';
  return <g transform={`translate(${x} ${y}) scale(${scale})`} data-production-mechanism="chimney-cloud">
    <g data-production-puff="0"><InkObject name="chimney-cloud" outline={puff} /></g>
    <g data-production-puff="1" transform="translate(9 -39) scale(.75)"><InkObject name="chimney-cloud-second" outline={puff} /></g>
  </g>;
}
