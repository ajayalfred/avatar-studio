import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';

export type PixelDensity = 32;
export type PixelSize = 24 | 32 | 40 | 48 | 64 | 96 | 128;
export type PixelScene = 'default' | 'reading' | 'searching' | 'planning' | 'run-history' | 'overnight-run' | 'fetching-data' |
  'analyzing' | 'writing' | 'designing' | 'testing' | 'processing' | 'paused' | 'stopped' |
  'waiting' | 'thinking' | 'folder' | 'browsing' | 'chatting' | 'pull-requests' | 'resolve-comment' | 'tasks' |
  'subagents' | 'terminal' | 'search-text' | 'spaces' | 'diffs' | 'christmas';
export type PixelEmotion = 'default' | 'smiling' | 'laughing' | 'sleeping';
export type PixelBadgePosition = 'left' | 'center' | 'right';
export type PixelBadgeColor = 'light' | 'dark';
export type PixelTheme = 'light' | 'dark';

export interface PixelArtwork {
  readonly n: PixelDensity;
  readonly pad: number;
  readonly tile: number;
  readonly cells: readonly string[];
  readonly placement: { readonly x: number; readonly y: number; readonly scale: number; readonly widthScale?: number };
  readonly layers: readonly { readonly id: string; readonly cells: readonly string[]; readonly paths: Readonly<Record<string, string>> }[];
  readonly colors?: Readonly<Record<string, string>>;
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
  readonly artwork: PixelArtwork;
}

export interface PixelBackgroundOptions {
  /** Diffused color glow, off by default. */
  background?: boolean;
  /** Defaults to the avatar's primary color, muted for rounded tiles. */
  backgroundColor?: string;
  /** Tile-only opacity, clamped to 0–1. Defaults to 1. */
  backgroundOpacity?: number;
  /** Opts into a rounded tile. Radius in native grid units, clamped to 0–half the padded tile width. */
  backgroundRadius?: number;
}

export interface PixelOmniProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'width' | 'height' | 'color' | 'size'>, PixelBackgroundOptions {
  avatar: PixelAvatarDefinition;
  /** Display size. The authored grid stays 32 × 32. Defaults to 64px. */
  size?: number | string;
  scene?: PixelScene;
  /** Applies to the avatar in Default and Christmas, independently of scene playback. */
  emotion?: PixelEmotion;
  /** Defaults to true. False shows a still and schedules no animation. */
  animated?: boolean;
  /** False suspends playback and shows the selected still. */
  active?: boolean;
  decorative?: boolean;
}

export interface PixelBadge {
  initials: string;
  /** Role name used for the badge tooltip and the avatar's accessible name. */
  label?: string;
}

export interface PixelOmniTileProps extends PixelOmniProps {
  /** Optional role badge. Omit it to hide initials. */
  badge?: PixelBadge;
  badgePosition?: PixelBadgePosition;
  badgeColor?: PixelBadgeColor;
  /** Match the consuming app's theme. Both badge colors invert in dark mode. */
  theme?: PixelTheme;
  /** Prefixes the badge with a star. Off by default. */
  lead?: boolean;
}

export type PixelOmniComponent = ForwardRefExoticComponent<PixelOmniProps & RefAttributes<SVGSVGElement>>;
export type PixelOmniTileComponent = ForwardRefExoticComponent<PixelOmniTileProps & RefAttributes<SVGSVGElement>>;

export interface PixelExportOptions extends PixelBackgroundOptions {
  /** Output SVG size in CSS pixels, default 320. */
  size?: number;
  scene?: PixelScene;
  emotion?: PixelEmotion;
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
