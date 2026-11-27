/** Resolve the illustration tokens for local raster exports without a browser. */
export function resolveIllustrationSvg(source, palette) {
  return source
    .replace(/var\(\s*--illustration-(ink|accent|surface)(?:\s*,\s*#[\da-f]{3}(?:[\da-f]{3})?)?\s*\)/gi, (_, role) => palette[role.toLowerCase()])
    .replace(/var\(\s*--illustration-stroke-width(?:\s*,\s*[\d.]+)?\s*\)/g, String(palette.strokeWidth ?? 2.0))
    .replace(/calc\(\s*([\d.]+)\s*\*\s*([\d.]+)px\s*\)/g, (_, width, ratio) => String(Number(width) * Number(ratio)))
    .replaceAll('currentColor', palette.ink);
}
