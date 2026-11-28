import { useId } from 'react';
import { ACCENT, InkIllustration } from '../illustrations/InkIllustration.jsx';
import { sceneBackdrop } from '../illustrations/backdrop.js';

export function MotionFrame({ scene, children, ...props }) {
  const id = useId();
  return <InkIllustration scene={`${scene}-animated`} {...props}>
    <defs><radialGradient id={`${id}-wash`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={ACCENT} stopOpacity=".02" />
      <stop offset="55%" stopColor={ACCENT} stopOpacity=".05" />
      <stop offset="100%" stopColor={ACCENT} stopOpacity=".12" />
    </radialGradient></defs>
    <g data-motion-part="backdrop"><path data-scene-backdrop="" d={sceneBackdrop(scene)} fill={`url(#${id}-wash)`} stroke="none" transform="translate(200 214) scale(1.188) translate(-200 -214)" /></g>
    {children}
  </InkIllustration>;
}

/** Reveal complete opaque objects together; their details never escape their owner clip. */
export function Reveal({ name, start = 100, duration = 750, bounds, offset = [0, 9], direction = 'up', accent = false, children }) {
  const id = `${useId()}-reveal`;
  return <>
    <defs><clipPath id={id}><rect data-motion-reveal={name} data-bounds={bounds.join(',')} data-entry={`${start},${duration}`} data-direction={direction} x={bounds[0]} y={bounds[1]} width={bounds[2]} height={bounds[3]} /></clipPath></defs>
    <g clipPath={`url(#${id})`}><g data-motion-part={name} data-accent-bounce={accent ? name : undefined} data-motion-entry={`${start},${duration}`} data-offset={offset.join(',')}>{children}</g></g>
  </>;
}

export function Draw({ start = 400, duration = 600, length = 500, ...props }) {
  return <path data-motion-draw={`${start},${duration}`} data-length={length} {...props} />;
}
