export const PIXEL_DETAILS = Object.freeze([16, 12, 8]);
export const PIXEL_SIZES = Object.freeze([24, 32, 40, 48, 64, 96, 128]);

export function getArtwork(avatar, detail = 16) {
  if (!PIXEL_DETAILS.includes(detail)) throw new RangeError('Pixel detail must be 16, 12 or 8.');
  const artwork = avatar?.frames?.[detail];
  if (!artwork) throw new TypeError('Use a Pixel Omni avatar import or createPixelIdentity() from @omnitar/pixel/generator.');
  return artwork;
}
