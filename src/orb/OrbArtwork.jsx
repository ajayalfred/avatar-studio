import { memo, useId } from 'react';
import { orbEyePath } from './design.js';

export const OrbArtwork = memo(function OrbArtwork({ variant, mode = 'selected', decorative = false }) {
  const id = `orb-${useId().replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  const eye = orbEyePath();
  return (
    <svg className="orb-artwork" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" data-orb-agent="" data-orb-mode={mode}
      role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : `${variant.name} glowing orb agent`} aria-hidden={decorative || undefined} focusable="false">
      <defs>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor={variant.glow} stopOpacity=".7" />
          <stop offset=".46" stopColor={variant.glow} stopOpacity=".37" />
          <stop offset=".76" stopColor={variant.glow} stopOpacity=".13" />
          <stop offset="1" stopColor={variant.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-core`} cx="46%" cy="43%" r="66%">
          <stop stopColor={variant.core} />
          <stop offset=".23" stopColor={variant.tint} />
          <stop offset=".69" stopColor={variant.color} />
          <stop offset="1" stopColor={variant.edge} />
        </radialGradient>
        <filter id={`${id}-diffuse`} x="-65%" y="-65%" width="230%" height="230%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      <g data-orb-part="flight" transform="translate(200 190)">
        <circle data-orb-part="halo" r="142" fill={`url(#${id}-halo)`} filter={`url(#${id}-diffuse)`} />
        <g fill={variant.glow} aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => <circle key={i} data-orb-part={`dust-${i}`} cx={[-99, -57, -12, 43, 82, 66][i]} cy={[54, 91, 110, 94, 65, 113][i]} r={[2.6, 1.7, 2.2, 1.8, 2.6, 1.7][i]} opacity=".24" />)}
        </g>
        <g fill={variant.core} stroke={variant.color} strokeWidth="1.1" aria-hidden="true">
          {[0, 1, 2].map(i => <circle key={i} data-orb-part={`mote-back-${i}`} r="4" opacity="0" />)}
        </g>
        <circle r="74" fill={variant.edge} />
        <circle data-orb-part="light" r="74" fill={`url(#${id}-core)`} />
        <g data-orb-part="gaze" fill={variant.ink} transform="translate(0 -2)">
          <path data-orb-part="eye-left" d={eye} transform="translate(-22 0)" />
          <path data-orb-part="eye-right" d={eye} transform="translate(22 0)" />
        </g>
        <g fill="none" stroke={variant.color} strokeWidth="1.1" aria-hidden="true">
          {[0, 1, 2].map(i => <circle key={i} data-orb-part={`ring-${i}`} r="85" opacity="0" />)}
        </g>
        <g fill={variant.core} stroke={variant.color} strokeWidth="1.1" aria-hidden="true">
          {[0, 1, 2].map(i => <circle key={i} data-orb-part={`mote-front-${i}`} r="4" opacity="0" />)}
        </g>
        <g fill="none" stroke={variant.color} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => <path key={i} data-orb-part={`spark-${i}`} d="M0 -94v-5" opacity="0" />)}
        </g>
      </g>
    </svg>
  );
});
