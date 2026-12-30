import { useId } from 'react';
import { pixelBackground, PIXEL_BACKDROP_STOPS } from './background.js';

export function PixelBackdrop({ avatar, artwork, backgroundColor, backgroundOpacity, backgroundRadius }) {
  const id = useId();
  const { color, opacity, radius, path, padding, extent, blur } = pixelBackground(avatar, artwork, {
    backgroundColor, backgroundOpacity, backgroundRadius,
  });
  if (radius !== undefined) {
    return <rect data-pixel-background="" width={artwork.tile} height={artwork.tile} rx={radius}
      fill={color} fillOpacity={opacity} shapeRendering="geometricPrecision" />;
  }
  const glowId = `${id}-glow`;
  return <>
    <defs>
      <radialGradient id={id}>
        {PIXEL_BACKDROP_STOPS.map(stop =>
          <stop key={stop.offset} offset={stop.offset} stopColor={color} stopOpacity={stop.opacity} />)}
      </radialGradient>
      <filter id={glowId} filterUnits="userSpaceOnUse" x={-padding} y={-padding} width={extent} height={extent}
        colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={blur} />
      </filter>
    </defs>
    <path data-pixel-background="" d={path} fill={`url(#${id})`} filter={`url(#${glowId})`}
      fillOpacity={opacity} stroke="none" shapeRendering="geometricPrecision" pointerEvents="none" />
  </>;
}
