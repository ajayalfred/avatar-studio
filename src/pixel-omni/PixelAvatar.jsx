import { getPixelArtwork } from './generator.js';

export function PixelAvatar({ identity, detail = 16, size = 96, background = true, decorative = false }) {
  const { n, tile, paths } = getPixelArtwork(identity, detail);
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${tile} ${tile}`}
    width={size} height={size} shapeRendering="crispEdges" data-pixel-avatar={identity.seed}
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : identity.name} aria-hidden={decorative || undefined}>
    {background && <rect width={tile} height={tile} rx={Math.floor(n / 4)} fill={identity.background} shapeRendering="geometricPrecision" />}
    {Object.entries(paths).map(([role, d]) => <path key={role} d={d} fill={identity.colors[role]} />)}
  </svg>;
}
