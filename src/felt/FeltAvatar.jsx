import { memo, useId } from 'react';
import { feltColor, feltEdgeFibers, feltGeometry, feltPastelColor } from './geometry.js';
import { feltMotionPose } from './motion.js';
import fleeceTexture from './textures/long-white-fur.png';

export const FeltAvatar = memo(function FeltAvatar({ avatar, index = 0, size = 96, pose, idPrefix }) {
  const instance = useId();
  const id = idPrefix || `felt-${instance.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const geometry = feltGeometry(avatar);
  const [fringe, stray] = feltEdgeFibers(geometry, index);
  const eyes = pose || feltMotionPose({ reduced: true });
  const color = feltPastelColor(avatar.color);
  const edge = feltColor(color, -0.055), light = feltColor(color, 0.10);
  const tint = [1, 3, 5].map(i => parseInt(light.slice(i, i + 2), 16) / 255);
  const textureBox = { x: geometry.bounds.left - 24, y: geometry.bounds.top - 24,
    width: geometry.bounds.right - geometry.bounds.left + 48,
    height: geometry.bounds.bottom - geometry.bounds.top + 48 };
  const translate = `translate(${200 - geometry.center[0]} ${200 - geometry.center[1]})`;
  return <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" width={size} height={size} viewBox="0 0 400 400"
    role="img" aria-label={`${avatar.name}, felt avatar`} data-felt-avatar={avatar.id} data-felt-index={index}>
    <defs>
      <path id={`${id}-shape`} d={geometry.path} fillRule="evenodd" clipRule="evenodd" />
      <clipPath id={`${id}-clip`}><use href={`#${id}-shape`} xlinkHref={`#${id}-shape`} /></clipPath>
      <radialGradient id={`${id}-color`} cx="42%" cy="36%" r="78%">
        <stop stopColor={light} /><stop offset="0.65" stopColor={color} /><stop offset="1" stopColor={edge} />
      </radialGradient>
      <linearGradient id={`${id}-undercoat`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor={light} /><stop offset="0.5" stopColor={color} />
        <stop offset="1" stopColor={feltColor(color, -0.18)} />
      </linearGradient>
      <filter id={`${id}-nap`} x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="26" result="loft" />
        {/* Broad alpha shading stays equally soft at native and enlarged sizes;
            lighting normals otherwise exaggerate the bevel on small canvases. */}
        <feOffset in="loft" dx="-9" dy="-12" result="cushion" />
        <feComposite in="SourceAlpha" in2="cushion" operator="out" result="shade-mask" />
        <feFlood floodColor={feltColor(color, -0.32)} floodOpacity="0.50" result="shade-color" />
        <feComposite in="shade-color" in2="shade-mask" operator="in" result="soft-shade" />
        <feComposite in="soft-shade" in2="SourceGraphic" operator="over" result="volume" />
        <feComposite in="volume" in2="SourceAlpha" operator="in" result="surface" />
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={index + 67} result="edge-grain" />
        <feDisplacementMap in="surface" in2="edge-grain" scale="4.5" xChannelSelector="R" yChannelSelector="G" result="fluffy-surface" />
        <feGaussianBlur in="fluffy-surface" stdDeviation="0.3" />
      </filter>
      <filter id={`${id}-soft`} x="-12%" y="-12%" width="124%" height="124%"><feGaussianBlur stdDeviation="2.2" /></filter>
      <filter id={`${id}-fuzz`} x="-12%" y="-12%" width="124%" height="124%"><feGaussianBlur stdDeviation="0.8" /></filter>
      <filter id={`${id}-tint`} colorInterpolationFilters="sRGB">
        {/* Multiply the original luminance by the pastel hue, preserving the
            swatch's top-left light and bottom-right shadow at every point. */}
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="linear" slope={tint[0]} />
          <feFuncG type="linear" slope={tint[1]} />
          <feFuncB type="linear" slope={tint[2]} />
        </feComponentTransfer>
        <feGaussianBlur stdDeviation="0.35" />
      </filter>
      <filter id={`${id}-stuffed`} x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="24" result="soft-volume" />
        <feOffset in="soft-volume" dx="-11" dy="-13" result="shade-surface" />
        <feComposite in="SourceAlpha" in2="shade-surface" operator="out" result="inner-shade" />
        <feFlood floodColor="#201524" floodOpacity="0.21" result="shade" />
        <feComposite in="shade" in2="inner-shade" operator="in" result="round-shadow" />
        <feOffset in="soft-volume" dx="8" dy="10" result="light-surface" />
        <feComposite in="SourceAlpha" in2="light-surface" operator="out" result="inner-light" />
        <feFlood floodColor="#ffffff" floodOpacity="0.11" result="light" />
        <feComposite in="light" in2="inner-light" operator="in" result="round-light" />
        <feMerge><feMergeNode in="round-shadow" /><feMergeNode in="round-light" /></feMerge>
      </filter>
      <radialGradient id={`${id}-bead`} cx="32%" cy="23%" r="83%">
        <stop stopColor="#696471" /><stop offset="0.23" stopColor="#393340" />
        <stop offset="0.58" stopColor="#15121b" /><stop offset="0.88" stopColor="#08070d" />
        <stop offset="1" stopColor="#2c2535" />
      </radialGradient>
      <radialGradient id={`${id}-gloss`} cx="30%" cy="22%" r="49%">
        <stop stopColor="#ffffff" stopOpacity="0.75" />
        <stop offset="0.24" stopColor="#ffffff" stopOpacity="0.30" />
        <stop offset="0.68" stopColor="#ffffff" stopOpacity="0.02" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <filter id={`${id}-bead-shadow`} x="-30%" y="-70%" width="160%" height="240%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="eye-shadow" />
        <feOffset in="eye-shadow" dx="0.5" dy="1.8" result="eye-offset" />
        <feFlood floodColor="#211727" floodOpacity="0.28" result="eye-ink" />
        <feComposite in="eye-ink" in2="eye-offset" operator="in" result="eye-contact" />
        <feMerge><feMergeNode in="eye-contact" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <pattern id={`${id}-fibers`} {...textureBox} patternUnits="userSpaceOnUse"
        viewBox="0 0 1024 1024" preserveAspectRatio="none">
        <image href={fleeceTexture} xlinkHref={fleeceTexture} width="1024" height="1024" />
      </pattern>
    </defs>
    <g transform={translate}>
      <g data-felt-puppet="" transform={eyes.body || 'matrix(1 0 0 1 0 0)'}>
        <g data-felt-body="">
          <use href={`#${id}-shape`} xlinkHref={`#${id}-shape`} fill={`url(#${id}-undercoat)`} stroke={`url(#${id}-undercoat)`} strokeWidth="8" filter={`url(#${id}-soft)`} />
          <g filter={`url(#${id}-fuzz)`}>
            <path d={fringe} fill="none" stroke={feltColor(color, 0.06)} strokeWidth="1.25" opacity="0.60" strokeLinecap="round" />
            <path d={stray} fill="none" stroke={feltColor(color, -0.18)} strokeWidth="1.05" opacity="0.52" strokeLinecap="round" />
          </g>
          <use href={`#${id}-shape`} xlinkHref={`#${id}-shape`} fill={`url(#${id}-color)`} filter={`url(#${id}-nap)`} />
          <use href={`#${id}-shape`} xlinkHref={`#${id}-shape`} fill={`url(#${id}-fibers)`} filter={`url(#${id}-tint)`} data-felt-texture="long-white-fur" />
          <use href={`#${id}-shape`} xlinkHref={`#${id}-shape`} fill="#ffffff" filter={`url(#${id}-stuffed)`} data-felt-volume="" />
        </g>
        <g clipPath={`url(#${id}-clip)`} data-felt-eyes="">
          <g transform={`translate(${geometry.faceOffset.join(' ')})`}>
            {eyes.eyes.map((d, i) => <g key={i} filter={`url(#${id}-bead-shadow)`}>
              <path data-felt-eye={i} d={d} fill={`url(#${id}-bead)`} />
              <path data-felt-eye-gloss={i} d={d} fill={`url(#${id}-gloss)`} opacity={eyes.gloss?.[i] ?? 1} />
            </g>)}
          </g>
        </g>
      </g>
    </g>
  </svg>;
});
