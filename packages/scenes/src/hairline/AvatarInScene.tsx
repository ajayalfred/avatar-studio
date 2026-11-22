import { createContext, forwardRef, memo, useContext, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { motion } from 'framer-motion';
import { Omnitar, type OmnitarHandle, type OmnitarProps } from '@omnitar/react';
import '@omnitar/react/styles.css';
import { skipUnchangedAttributeWrites } from './dom';
import { AVATAR_SIZE, r2, type Scene, type Vec3 } from './geometry';
import { useScenePlayback } from './playback';
import { useScene, type NumberValue } from './SceneContext';

/** The size every avatar below is drawn at, in viewBox units. Scenes are composed at AVATAR_SIZE. */
export const SceneAvatarSizeContext = createContext(AVATAR_SIZE);

/** How much larger than composed the avatars below are drawn; avatars grow and shrink about their feet. */
export const useAvatarScale = (): number => useContext(SceneAvatarSizeContext) / AVATAR_SIZE;

export interface AvatarInSceneProps extends OmnitarProps {
  /** World point under the avatar's feet. */
  at: Vec3;
  /** Extra screen offset in viewBox units, e.g. from `useScreenOffset` to walk a world path. */
  x?: NumberValue;
  y?: NumberValue;
  opacity?: NumberValue;
  scene?: Scene;
}

/**
 * A ref for the element holding an Omnitar. Once the avatar's SVG is in it,
 * the runtime's per-frame attribute writes skip values that are already set.
 */
export function useQuietOmnitar<T extends Element>(): RefObject<T | null> {
  const box = useRef<T>(null);
  const patched = useRef<Element | null>(null);
  useLayoutEffect(() => {
    const svg = box.current?.querySelector('svg') ?? null;
    if (svg && svg !== patched.current) {
      skipUnchangedAttributeWrites(svg);
      patched.current = svg;
    }
  });
  return box;
}

const sameAvatarProps = (a: AvatarInSceneProps, b: AvatarInSceneProps): boolean => {
  const keys = Object.keys(a) as (keyof AvatarInSceneProps)[];
  if (keys.length !== Object.keys(b).length) return false;
  for (const k of keys) if (k !== 'at' && a[k] !== b[k]) return false;
  return a.at[0] === b.at[0] && a.at[1] === b.at[1] && a.at[2] === b.at[2];
};

/**
 * An Omnitar standing in the scene: a foreignObject whose feet sit on the
 * projected ground point (x = −size/2, y = −0.86·size). Forwards the
 * OmnitarHandle ref. Decorative by default; pass `aria-label` to expose it.
 * Suspends while its ScenePlayback is paused, unless `active` is given.
 * Re-renders only when a prop changes (`at` by value), so a parent's
 * re-render leaves the avatar alone.
 */
export const AvatarInScene = memo(
  forwardRef<OmnitarHandle, AvatarInSceneProps>(function AvatarInScene(
    { at, x, y, opacity, scene, size = AVATAR_SIZE, theme = 'light', material = 'satin', decorative, active, ...omnitar },
    ref,
  ) {
    const sc = useScene(scene);
    const playing = useScenePlayback();
    const box = useQuietOmnitar<SVGForeignObjectElement>();
    const style = useMemo(() => ({ x, y, opacity }), [x, y, opacity]);
    const [gx, gy] = sc.P(at[0], at[1], at[2]);
    const s = size * useAvatarScale();
    return (
      <g transform={`translate(${r2(gx)} ${r2(gy)})`}>
        <motion.g style={style}>
          <foreignObject ref={box} x={-s / 2} y={-0.86 * s} width={s} height={s} overflow="visible" style={{ overflow: 'visible' }}>
            <Omnitar
              ref={ref}
              size={s}
              theme={theme}
              material={material}
              active={active ?? playing}
              decorative={decorative ?? !omnitar['aria-label']}
              {...omnitar}
            />
          </foreignObject>
        </motion.g>
      </g>
    );
  }),
  sameAvatarProps,
);
