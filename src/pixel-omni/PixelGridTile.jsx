import { useId } from 'react';
import { portraitTransform } from './placement.js';
import { getPortraitDensity } from './portrait-density.js';

export function PixelGridTile({ avatar, density, size, background }) {
  const artwork = avatar.frames[16];
  const portrait = getPortraitDensity(artwork, density, avatar);
  const grid = portrait?.artwork ?? artwork;
  const { n, pad } = grid;
  const { tile } = artwork;
  const transform = portraitTransform(artwork, portrait);
  const paddingMask = useId();
  const end = pad + n;
  const lines = Array.from({ length: n + 1 }, (_, i) => {
    const line = pad + i;
    return `M${line} ${pad}V${end}M${pad} ${line}H${end}`;
  }).join('');

  return <svg width={size} height={size} viewBox={`0 0 ${tile} ${tile}`}
    role="img" aria-label={`${n} by ${n} usable cells at ${avatar.name}’s pixel spacing, with shaded padding`}>
    <defs>
      <mask id={paddingMask} maskUnits="userSpaceOnUse" x={0} y={0} width={tile} height={tile}>
        <rect width={tile} height={tile} fill="white" />
        <rect x={pad} y={pad} width={n} height={n} transform={transform} fill="black" />
      </mask>
    </defs>
    {background && <rect width={tile} height={tile} fill="var(--selected-bg)" />}
    <rect width={tile} height={tile} fill="currentColor" fillOpacity={0.12} mask={`url(#${paddingMask})`} />
    <path d={lines} transform={transform} fill="none" stroke="currentColor" strokeOpacity={0.55}
      strokeWidth={Math.min(.65, size / grid.tile * .2)} vectorEffect="non-scaling-stroke" />
  </svg>;
}
