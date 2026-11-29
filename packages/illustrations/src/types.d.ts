import type { ComponentType, CSSProperties, SVGProps } from 'react';

export interface IllustrationProps extends Omit<SVGProps<SVGSVGElement>, 'size' | 'width' | 'height' | 'children' | 'style' | 'className'> {
  /** Default false. Unsupported scenes and loading animations display the static artwork. */
  animated?: boolean;
  /** Square canvas size, default 320. Strings support responsive CSS sizes. */
  size?: number | string;
  theme?: 'light' | 'dark';
  ink?: string;
  accent?: string;
  /** Must match the host background so opaque masks render correctly. */
  surface?: string;
  /** Defaults to 1.8 in light mode, 1 in dark mode. */
  strokeWidth?: number | string;
  backdrop?: boolean;
  decorative?: boolean;
  title?: string;
  description?: string;
  paused?: boolean;
  /** Change this value to restart the current animation. */
  replayKey?: string | number;
  onReducedMotion?: (reduced: boolean) => void;
  onAnimationError?: (error: unknown) => void;
  /** Applied to the square frame; SVG accessibility props go to the SVG. */
  className?: string;
  style?: CSSProperties;
}

export type IllustrationComponent = ComponentType<IllustrationProps>;

export interface IllustrationMetadata {
  id: string;
  name: string;
  groupId: string;
  prompt: string;
  features: readonly string[];
  hasAnimation: boolean;
}
