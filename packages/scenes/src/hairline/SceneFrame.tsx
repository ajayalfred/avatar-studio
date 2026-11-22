import type { ReactNode } from 'react';
import { DEFAULT_VIEWBOX, type Scene } from './geometry';
import { SceneProvider } from './SceneContext';

// Avatars inside <foreignObject> keep their own stroke rendering.
const STROKE_RULE =
  '[data-hairline-scene] :where(path,line,polyline,polygon,ellipse,circle,rect):not(foreignObject *)' +
  '{vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}';

export interface SceneFrameProps {
  /** Default "0 0 400 280". */
  viewBox?: string;
  'aria-label': string;
  /** Provides the scene to every Solid/AvatarInScene inside. */
  scene?: Scene;
  /** Inset from the tile edge in px. Default 24. */
  inset?: number;
  className?: string;
  children?: ReactNode;
}

/**
 * The tile wrapper. Place it directly inside a `relative` grid tile; it fills
 * the tile minus the inset and keeps the viewBox's aspect ratio, contained.
 */
export function SceneFrame({ viewBox = DEFAULT_VIEWBOX, 'aria-label': ariaLabel, scene, inset = 24, className, children }: SceneFrameProps) {
  const [, , w, h] = viewBox.split(/[\s,]+/).map(Number);
  const content = scene ? <SceneProvider scene={scene}>{children}</SceneProvider> : children;
  return (
    <div
      className={className}
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        inset,
        containerType: 'size',
      }}
    >
      <div style={{ width: `min(100cqw, calc(100cqh * ${w} / ${h}))`, aspectRatio: `${w} / ${h}` }}>
        <svg
          data-hairline-scene=""
          viewBox={viewBox}
          width="100%"
          height="100%"
          overflow="visible"
          role="img"
          aria-label={ariaLabel}
          style={{ display: 'block', overflow: 'visible' }}
        >
          <style>{STROKE_RULE}</style>
          {content}
        </svg>
      </div>
    </div>
  );
}
