import type { CSSProperties, ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';
export interface AvatarDefinition {
  readonly id: string;
  readonly key: string;
  readonly name: string;
  readonly color: string;
  /** Trusted build-generated SVG; do not supply untrusted markup. */
  readonly svg: string;
}
export type Material = 'flat' | 'felt' | 'satin' | 'ghostly';
export type Theme = 'light' | 'dark';
export type Expression = 'look' | 'happy' | 'curious' | 'focused' | 'thinking' | 'wink' | 'aha' | 'listening' | 'reassure';
export type ExpressionMode = Expression | 'auto' | 'neutral';
export type Activity = 'planning' | 'reading' | 'coding' | 'tools';
export type Costume = 'santa-hat';
export type EyeStyle = 'dark' | 'light';
export type Motion = 'enter-up' | 'jump' | 'bounce' | 'lean' | 'hop-return' | 'shuffle' | 'jump-spin' | 'vertical-spin' | 'random';
export interface OmnitarHandle {
  play(motion: Motion): void;
  express(expression: Expression): void;
  setExpression(expression: ExpressionMode): void;
  setActivity(activity: Activity | null): void;
}
export interface PlaybackCallbacks {
  onExpressionChange?: (expression: Expression | null) => void;
  onActivityChange?: (activity: Activity | null) => void;
  onMotionComplete?: (motion: Exclude<Motion, 'random'>) => void;
}
export interface OmnitarProps extends PlaybackCallbacks {
  avatar: AvatarDefinition;
  size?: number;
  material?: Material;
  theme?: Theme;
  expression?: ExpressionMode;
  activity?: Activity | null;
  costume?: Costume | null;
  eyes?: EyeStyle;
  active?: boolean;
  className?: string;
  style?: CSSProperties;
  decorative?: boolean;
  'aria-label'?: string;
}
export interface OmnitarGroupProps extends PlaybackCallbacks {
  children?: ReactNode;
  active?: boolean;
}
export declare const Omnitar: ForwardRefExoticComponent<OmnitarProps & RefAttributes<OmnitarHandle>>;
export declare const OmnitarGroup: ForwardRefExoticComponent<OmnitarGroupProps & RefAttributes<OmnitarHandle>>;
