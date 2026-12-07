import type { CSSProperties, ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';

export type PixelDetail = 16 | 12 | 8;
export type PixelScene = 'default' | 'reading' | 'searching' | 'thinking' | 'percolating' |
  'puzzling' | 'working' | 'cooking' | 'crunching' | 'brewing' | 'noodling' | 'checking' | 'waiting';
export type PixelTransition = 'dissolve' | 'beam';

export interface PixelArtwork {
  readonly n: number;
  readonly pad: number;
  readonly tile: number;
  readonly cells: readonly string[];
  readonly paths: Readonly<Record<string, string>>;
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

export interface PixelOmniProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'width' | 'height' | 'color' | 'size'> {
  avatar: PixelAvatarDefinition;
  detail?: PixelDetail;
  size?: number | string;
  scene?: PixelScene;
  /** Defaults to true. False renders a still without scheduling any animation. */
  animated?: boolean;
  /** False suspends playback and shows the selected scene's still pose. */
  active?: boolean;
  background?: boolean;
  transition?: PixelTransition;
  decorative?: boolean;
  className?: string;
  style?: CSSProperties;
}

export type PixelOmniComponent = ForwardRefExoticComponent<PixelOmniProps & RefAttributes<SVGSVGElement>>;

export interface PixelExportOptions {
  detail?: PixelDetail;
  size?: number;
  background?: boolean;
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
