import atlas from './flat-cast.generated.json' with { type: 'json' };

export const FLAT_PIXEL_DETAILS = Object.freeze([...atlas.details]);
export const FLAT_PIXEL_AVATARS = Object.freeze(atlas.avatars.map(avatar => Object.freeze({
  kind: 'flat', id: avatar.id, seed: `flat:${avatar.id}`, name: avatar.name,
  shape: avatar.shape, portrait: avatar.portrait, eyeStyle: avatar.eyeStyle, mouthStyle: avatar.mouthStyle,
  color: avatar.color, colors: avatar.colors, background: avatar.background,
})));
const sources = new Map(atlas.avatars.map(avatar => [avatar.id, avatar]));
const decoded = new Map();

function pathsFor(cells, n, pad) {
  const paths = {};
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n;) {
      const role = cells[y * n + x], start = x;
      while (x < n && cells[y * n + x] === role) x++;
      if (role !== '.') paths[role] = (paths[role] || '') + `M${start + pad} ${y + pad}h${x - start}v1h-${x - start}Z`;
    }
  }
  return paths;
}

export function getFlatPixelArtwork(identity, detail = 16) {
  if (!FLAT_PIXEL_DETAILS.includes(detail)) throw new RangeError('Flat pixel detail must be 16, 12 or 8.');
  const key = `${identity.id}:${detail}`;
  if (!decoded.has(key)) {
    const source = sources.get(identity.id);
    if (!source) throw new RangeError('Unknown Flat 2D avatar.');
    const n = detail, pad = Math.floor(n / 8), cells = [...source.grids[detail]];
    const layers = Object.entries(source.layers[detail]).map(([id, grid]) => ({ id, cells: [...grid], paths: pathsFor([...grid], n, pad) }));
    decoded.set(key, { n, pad, tile: n + pad * 2, cells, paths: pathsFor(cells, n, pad), layers, anchors: source.anchors[detail] });
  }
  return decoded.get(key);
}
