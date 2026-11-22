import { sceneToken } from '../tokens';

/**
 * The whole palette. Strokes only; the one fill is the ground colour on plates.
 * Exactly one thing is drawn in `hi` at a time.
 */
export const HL_COLORS = {
  /** Plate fill: the ground colour, so nearer solids hide farther ones. */
  plate: sceneToken('plate'),
  /** Silhouette stroke. */
  edge: sceneToken('edge'),
  /** Secondary marks: medium dots, dashed guides. */
  mid: sceneToken('mid'),
  /** Crease and other inner lines. */
  lo: sceneToken('lo'),
  /** The single bright highlight. */
  hi: sceneToken('hi'),
  /** Otto's pink blob, the only non-avatar colour, where a scene uses it. */
  otto: '#ED50A2',
} as const;

export type Tone = 'edge' | 'mid' | 'lo' | 'hi';

/** Hairline stroke width in screen px (strokes are non-scaling). */
export const HL_STROKE = 1;
