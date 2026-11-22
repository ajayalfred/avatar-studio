/**
 * Scene colours and type, overridable per host with `--omnitar-scene-*` custom properties.
 * Defaults are the light theme the scenes were reviewed in; `plate` must match the tile background.
 */
const DEFAULTS = {
  plate: '#ffffff',
  edge: 'color-mix(in srgb, #21000d 64%, transparent)',
  mid: 'color-mix(in srgb, #21000d 24%, transparent)',
  lo: '#e4e4e7',
  hi: '#21000d',
  mono: '"Geist Mono", "SF Mono", Monaco, Consolas, monospace',
} as const;

export type SceneToken = keyof typeof DEFAULTS;

export const sceneToken = (name: SceneToken) => `var(--omnitar-scene-${name}, ${DEFAULTS[name]})`;
