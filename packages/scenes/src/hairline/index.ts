/**
 * Hairline scenes: isometric line-art tiles with Omnitar avatars.
 *
 * How a scene is assembled
 *
 * 1. Camera. Build it once at module level with `scene(az, S, fitPoints)`.
 *    Use az 135 (paths along +x run top-right → bottom-left) and k 0.5 (the
 *    2:1 view). `fit` only centres, so pick S by trying values (1.6–2.2 for a
 *    400 × 280 viewBox) and put the most extreme pose in fitPoints: lifted
 *    parts, the far end of any travel, and avatar heads via `avatarHeight`.
 * 2. Solids. Every object is a rounded solid: one silhouette and ONE dim
 *    crease (`RoundedBox`, `Cylinder`, `Plate`, `TaperedBox`, `Frustum`, or
 *    `Solid` with your own paths). No vertical corner lines, no sharp corners.
 * 3. Paint order. Plates are opaque, so emit JSX back to front by ascending
 *    `scene.depth(x, y)`. At az 135 that is ascending x − y (at az 45 it would
 *    be x + y); the nearest corner has the largest x and the smallest y.
 * 4. One highlight. Exactly one thing is bright at a time: pass the same
 *    `useWindow` value to the parts of the one acting object; hand it over
 *    with non-overlapping windows.
 * 5. Avatars. `AvatarInScene` goes in the JSX between the solids behind it
 *    and the solids in front of it. Feet sit on `at`; move it with
 *    `useScreenOffset` → x/y. Fire Omnitar commands with `useFireOnce`.
 *    Cycle the cast with `useLoopIndex(progress, { at, count })` and
 *    `key={cast[i].id}` while the avatar is faded out at the seam.
 * 6. One clock. `useSceneClock(loopMs)` gives `progress`; derive everything
 *    from it with `useBeat` (discrete, EASE_LIFT ~700ms) or
 *    `useTransform(progress, …, { ease: easeInOut })` (continuous). Move whole
 *    solids with x/y; reshape only with `useAnimatedSolid`.
 * 7. Motion language. Take timing and feel from `motion.ts`: the easing
 *    family (EASE_GLIDE, EASE_FALL, EASE_SETTLE), one gravity (`hopAir`,
 *    `hopKeys`, `feetTransform`), SQUASH and LEAN presets, `highlightChain`,
 *    HOLD minimums, `staggerMs` and seam-safe `loopWave` / `breathe`.
 *
 * Example
 *
 *   const S = 1.9, BASE = { x0: -60, y0: -40, x1: 60, y1: 40, z0: -6, z1: 0 };
 *   const OTTO_AT: Vec3 = [-5, -5, 0];
 *   const SC = scene(135, S, [
 *     ...corners(BASE),
 *     ...corners({ x0: 23, y0: 8, x1: 47, y1: 32, z0: 0, z1: 26 }), // box at full lift
 *     [-35, 15, 30],
 *     [OTTO_AT[0], OTTO_AT[1], avatarHeight(AVATAR_SIZE, S)],
 *   ]);
 *
 *   export function Example() {
 *     const { progress } = useSceneClock(10000, 0.35);
 *     const lift = useBeat(progress, [0.2, 0.27, 0.6, 0.67], [0, 8, 8, 0]);
 *     const bob = useScreenOffset(SC, 0, 0, lift);
 *     const hi = useWindow(progress, 0.2, 0.67);
 *     const otto = useRef<OmnitarHandle>(null);
 *     useFireOnce(progress, 0.3, () => otto.current?.play('jump'));
 *     // back to front by x − y: plinth, drum (−50), Otto (0), box (15)
 *     return (
 *       <SceneFrame scene={SC} aria-label="Otto watches a block lift">
 *         <Plate {...BASE} r={14} />
 *         <Cylinder cx={-35} cy={15} R={12} z0={0} z1={30} />
 *         <AvatarInScene ref={otto} avatar={ottoAvatar} at={OTTO_AT} />
 *         <RoundedBox x0={23} y0={8} x1={47} y1={32} z0={0} z1={18} r={6}
 *           x={bob.x} y={bob.y} highlight={hi} />
 *       </SceneFrame>
 *     );
 *   }
 *
 * A reshaping part (a lid opening) recomputes its paths from a MotionValue:
 *
 *   const angle = useBeat(progress, [0.4, 0.47], [0, 70]);
 *   const lid = useAnimatedSolid(() => roundedBox(SC, LID, { r: 4,
 *     transform: rotation('y', -angle.get(), HINGE) }));
 *   <Solid paths={lid} highlight={hi} />
 */

export * from './geometry';
export * from './palette';
export * from './SceneContext';
export * from './Solid';
export * from './SceneFrame';
export * from './AvatarInScene';
export * from './useSceneClock';
export * from './motion';
