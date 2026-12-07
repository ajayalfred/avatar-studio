// A shared invisible portrait box: 64% tile height, centered with 18% top/bottom
// insets. Fit the original vector pixels uniformly; never resample the artwork.
export const PRIMARY_PORTRAIT_HEIGHT = 0.64;

export function fitPrimaryPortrait(artwork) {
  const pixels = artwork.cells.flatMap((role, i) => role === '.' ? [] : [{
    x: i % artwork.n + artwork.pad, y: Math.floor(i / artwork.n) + artwork.pad,
  }]).concat(artwork.overflow || []);
  if (!pixels.length) return artwork;
  const left = Math.min(...pixels.map(p => p.x)), right = Math.max(...pixels.map(p => p.x)) + 1;
  const top = Math.min(...pixels.map(p => p.y)), bottom = Math.max(...pixels.map(p => p.y)) + 1;
  const scale = artwork.tile * PRIMARY_PORTRAIT_HEIGHT / (bottom - top);
  return { ...artwork, placement: {
    scale, x: (artwork.tile - (left + right) * scale) / 2,
    y: (artwork.tile - (top + bottom) * scale) / 2,
  } };
}

export function portraitTransform(artwork) {
  const p = artwork.placement;
  return p ? `translate(${p.x} ${p.y}) scale(${p.scale})` : undefined;
}

// Retain integer native pixels for transports, and the portrait's independent
// presentation transform. Foreground objects have their own unscaled layer.
export function portraitFrame(artwork, frame) {
  if (!artwork.placement) return frame;
  const { layers, ...plain } = frame;
  return { ...plain, layers: [{ ...plain, kind: 'portrait',
    transform: portraitTransform(artwork), placement: artwork.placement }] };
}
