import { useEffect, useId, useRef } from 'react';
import { getPixelArtwork } from './generator.js';
import { bindPixelAction } from './motion.js';
import { PIXEL_ACTION_COLORS } from './activities.js';

export function PixelAvatar({ identity, detail = 16, size = 96, background = true, decorative = false, action = 'default', transition = 'dissolve' }) {
  const artwork = getPixelArtwork(identity, detail);
  const { n, tile, paths, layers } = artwork;
  const ref = useRef(null), instance = useId();
  useEffect(() => {
    const cleanup = bindPixelAction(ref.current, artwork, identity, action, instance, transition);
    return () => cleanup(true);
  }, [action, artwork, identity.seed, instance, transition]);
  return <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${tile} ${tile}`}
    width={size} height={size} shapeRendering="crispEdges" data-pixel-avatar={identity.seed}
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : identity.name} aria-hidden={decorative || undefined}>
    {background && <rect width={tile} height={tile} rx={Math.floor(n / 4)} fill={identity.background} shapeRendering="geometricPrecision" />}
    <g data-pixel-rest="">
    {layers ? layers.map(layer => <g key={layer.id} data-pixel-part={layer.id}>
      {Object.entries(layer.paths).map(([role, d]) => <path key={role} data-pixel-role={role} d={d} fill={identity.colors[role]} />)}
    </g>) : Object.entries(paths).map(([role, d]) => <path key={role} d={d} fill={identity.colors[role]} />)}
    </g>
    <g data-pixel-blink="" style={{ display: 'none' }}>
      {Object.entries(identity.colors).map(([role, color]) => <path key={role} data-blink-role={role} fill={color} d="" />)}
    </g>
    <g data-pixel-action="" style={{ display: 'none' }}>
      {Object.entries({ ...identity.colors, ...PIXEL_ACTION_COLORS }).map(([role, color]) => <path key={role} data-action-role={role} fill={color} d="" />)}
    </g>
  </svg>;
}
