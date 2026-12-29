function mutedTileColor(identity) {
  const primary = identity.colors?.b ?? identity.colors?.B ?? identity.color;
  if (!/^#[0-9a-f]{6}$/i.test(primary ?? '')) return identity.background;

  // Mix one part primary color with three parts near-white.
  const channels = [1, 3, 5].map(start => {
    const channel = Number.parseInt(primary.slice(start, start + 2), 16);
    return Math.round(channel * 0.25 + 250 * 0.75).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

/** Resolve tile-only styling in native SVG grid units, shared by React and exports. */
export function pixelBackground(identity, artwork, {
  backgroundColor = mutedTileColor(identity),
  backgroundOpacity = 1,
  backgroundRadius = Math.floor(artwork.n / 4),
} = {}) {
  if (!Number.isFinite(backgroundOpacity) || !Number.isFinite(backgroundRadius)) {
    throw new TypeError('Pixel backgroundOpacity and backgroundRadius must be finite numbers.');
  }
  return {
    color: backgroundColor,
    opacity: Math.max(0, Math.min(1, backgroundOpacity)),
    radius: Math.max(0, Math.min(artwork.tile / 2, backgroundRadius)),
  };
}
