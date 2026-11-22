import { createContext, useContext, type ReactNode } from 'react';
import { useTransform, type MotionValue } from 'framer-motion';
import type { Scene, Vec2 } from './geometry';

export const SceneContext = createContext<Scene | null>(null);

export function SceneProvider({ scene, children }: { scene: Scene; children?: ReactNode }) {
  return <SceneContext.Provider value={scene}>{children}</SceneContext.Provider>;
}

/** The scene from the nearest SceneFrame/SceneProvider, or `override` when given. Throws when neither exists. */
export function useScene(override?: Scene): Scene {
  const ctx = useContext(SceneContext);
  const sc = override ?? ctx;
  if (!sc) throw new Error('Hairline: no scene. Pass `scene` to <SceneFrame> or the component.');
  return sc;
}

export type NumberValue = number | MotionValue<number>;

const read = (v: NumberValue | undefined) => (v === undefined ? 0 : typeof v === 'number' ? v : v.get());

/**
 * A world offset (dx, dy, dz) as screen-px MotionValues, for `motion.g
 * style={{ x, y }}` or AvatarInScene's x/y. Any argument may be a MotionValue.
 */
export function useScreenOffset(
  scene: Scene,
  dx: NumberValue,
  dy: NumberValue = 0,
  dz: NumberValue = 0,
): { x: MotionValue<number>; y: MotionValue<number> } {
  const xy = useTransform((): Vec2 => scene.offset(read(dx), read(dy), read(dz)));
  return { x: useTransform(xy, (v) => v[0]), y: useTransform(xy, (v) => v[1]) };
}

/** A moving world point projected to absolute screen coords, for dots and line ends that follow a path. */
export function useProjected(
  scene: Scene,
  x: NumberValue,
  y: NumberValue,
  z: NumberValue = 0,
): { x: MotionValue<number>; y: MotionValue<number> } {
  const xy = useTransform((): Vec2 => scene.P(read(x), read(y), read(z)));
  return { x: useTransform(xy, (v) => v[0]), y: useTransform(xy, (v) => v[1]) };
}
