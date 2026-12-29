export const PIXEL_DENSITY = 32;
export const PIXEL_SIZES = Object.freeze([24, 32, 40, 48, 64, 96, 128]);

export function getArtwork(avatar) {
  if (avatar?.artwork?.n !== PIXEL_DENSITY) {
    throw new TypeError('Use a 32-grid definition from @omnitar/pixel/avatars.');
  }
  return avatar.artwork;
}
