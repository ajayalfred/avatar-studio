// Only locally generated trusted SVG templates are accepted by Omnitar.
export function namespaceSvg(svg, prefix) {
  const ids = new Map([...svg.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, `${prefix}-${id}`]));
  return svg.replace(/\bid="([^"]+)"/g, (_, id) => `id="${ids.get(id)}"`)
    .replace(/url\(#([^\)]+)\)/g, (_, id) => `url(#${ids.get(id) || id})`)
    .replace(/\bhref="#([^"]+)"/g, (_, id) => `href="#${ids.get(id) || id}"`)
    .replace(/\baria-labelledby="([^"]+)"/g, (_, idsValue) => `aria-labelledby="${idsValue.split(' ').map(id => ids.get(id) || id).join(' ')}"`);
}
