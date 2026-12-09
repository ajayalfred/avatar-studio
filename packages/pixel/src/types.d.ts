import type { CSSProperties, ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';

export type PixelDetail = 16 | 12 | 8;
export type PixelScene = 'default' | 'reading' | 'searching' | 'thinking' | 'planning' |
  'fetching-data' | 'analyzing' | 'summarizing' | 'writing' | 'designing' | 'building' |
  'testing' | 'evaluating' | 'using-tools' | 'coordinating' | 'processing' | 'paused' | 'stopped' | 'waiting';
export type PixelTransition = 'dissolve' | 'beam';

export interface PixelArtwork {
  readonly n: number;
  readonly pad: number;
  readonly tile: number;
  readonly cells: readonly string[];
  readonly paths: Readonly<Record<string, string>>;
  /** Optical portrait fit; optional width-only correction. Foreground objects keep their own anchor. */
  readonly placement?: { readonly x: number; readonly y: number; readonly scale: number; readonly widthScale?: number };
  readonly layers?: readonly { readonly id: string; readonly cells: readonly string[]; readonly paths: Readonly<Record<string, string>> }[];
  readonly anchors?: Readonly<Record<string, { readonly x: number; readonly y: number; readonly [key: string]: unknown }>>;
  readonly overflow?: readonly { readonly x: number; readonly y: number; readonly role: string }[];
}

export interface PixelAvatarDefinition {
  readonly seed: string;
  readonly name: string;
  readonly id?: string;
  readonly kind?: 'flat';
  readonly species?: string;
  readonly shape?: string;
  readonly color: string;
  readonly colors: Readonly<Record<string, string>>;
  readonly background: string;
  readonly frames: Readonly<Record<PixelDetail, PixelArtwork>>;
}

export interface PixelBackgroundOptions {
  background?: boolean;
  /** Tile fill color; defaults to the avatar's original pastel background. */
  backgroundColor?: string;
  /** Tile-only opacity, clamped to 0–1. Defaults to 1. */
  backgroundOpacity?: number;
  /** Native SVG grid units; defaults to floor(native sprite width / 4). Clamped to 0–half the tile width. */
  backgroundRadius?: number;
}

export interface PixelOmniProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'width' | 'height' | 'color' | 'size'>, PixelBackgroundOptions {
  avatar: PixelAvatarDefinition;
  detail?: PixelDetail;
  size?: number | string;
  scene?: PixelScene;
  /** Defaults to true. False renders a still without scheduling any animation. */
  animated?: boolean;
  /** False suspends playback and shows the selected scene's still pose. */
  active?: boolean;
  transition?: PixelTransition;
  decorative?: boolean;
  className?: string;
  style?: CSSProperties;
}

export type PixelOmniComponent = ForwardRefExoticComponent<PixelOmniProps & RefAttributes<SVGSVGElement>>;

export interface PixelExportOptions extends PixelBackgroundOptions {
  detail?: PixelDetail;
  size?: number;
  /** Export a still of this scene, defaulting to the default avatar. */
  scene?: PixelScene;
  /** Native pixel multiplier for PNG, default 16. */
  scale?: number;
}

export interface PixelAvatarMetadata {
  readonly id: string;
  readonly name: string;
  readonly seed: string;
  readonly species: string;
  readonly importPath: string;
}
