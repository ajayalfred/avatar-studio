// Start from the previous shared-height fit, then balance visible pixel area.
// Thin tips should not make the entire body look small. Center the pixel mass,
// preserve proportions, and leave room for every antenna, ear and arm.
export const PRIMARY_PORTRAIT_HEIGHT = 0.64;
const PRIMARY_PORTRAIT_AREA = 0.35;
const PRIMARY_PORTRAIT_MARGIN = 0.09;

export function fitPrimaryPortrait(artwork) {
  const pixels = artwork.cells.flatMap((role, i) => role === '.' ? [] : [{
    x: i % artwork.n + artwork.pad, y: Math.floor(i / artwork.n) + artwork.pad,
  }]).concat(artwork.overflow || []);
  if (!pixels.length) return artwork;
  const left = Math.min(...pixels.map(p => p.x)), right = Math.max(...pixels.map(p => p.x)) + 1;
  const top = Math.min(...pixels.map(p => p.y)), bottom = Math.max(...pixels.map(p => p.y)) + 1;
  const centerX = pixels.reduce((sum, p) => sum + p.x + 0.5, 0) / pixels.length;
  const centerY = pixels.reduce((sum, p) => sum + p.y + 0.5, 0) / pixels.length;
  const base = artwork.tile * PRIMARY_PORTRAIT_HEIGHT / (bottom - top);
  const optical = artwork.tile * Math.sqrt(PRIMARY_PORTRAIT_AREA / pixels.length);
  // Keep corrections restrained: up to 20% larger or 12% smaller than before.
  const adjusted = Math.max(base * 0.88, Math.min(base * 1.2, optical));
  const extent = Math.max(centerX - left, right - centerX, centerY - top, bottom - centerY);
  const scale = Math.min(adjusted, artwork.tile * (0.5 - PRIMARY_PORTRAIT_MARGIN) / extent);
  return { ...artwork, placement: {
    scale, x: artwork.tile / 2 - centerX * scale,
    y: artwork.tile / 2 - centerY * scale,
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
