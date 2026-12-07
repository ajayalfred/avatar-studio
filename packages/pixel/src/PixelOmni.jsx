'use client';

import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef } from 'react';
import { bindPixelAction } from '../../../src/pixel-omni/motion.js';
import { actionPixelFrame, PIXEL_ACTIONS, PIXEL_ACTION_COLORS } from '../../../src/pixel-omni/activities.js';
import { pixelFramePaths } from '../../../src/pixel-omni/poses.js';
import { pixelBackground } from '../../../src/pixel-omni/background.js';
import { portraitTransform } from '../../../src/pixel-omni/placement.js';
import { getArtwork } from './definition.js';

/** The same canonical pixel artwork and motion used by the Studio. */
export const PixelOmni = forwardRef(function PixelOmni({
  avatar, detail = 16, size = 48, scene = 'default', animated = true,
  active = true, background = true, transition = 'dissolve', decorative = false,
  backgroundColor, backgroundOpacity, backgroundRadius,
  className, style, 'aria-label': label, ...svgProps
}, forwardedRef) {
  const artwork = getArtwork(avatar, detail);
  if (!PIXEL_ACTIONS.some(item => item.id === scene)) throw new RangeError(`Unknown Pixel Omni scene: ${scene}`);
  if (!['dissolve', 'beam'].includes(transition)) throw new RangeError('Pixel transition must be dissolve or beam.');
  const { tile, paths, layers } = artwork;
  const tileStyle = pixelBackground(avatar, artwork, { backgroundColor, backgroundOpacity, backgroundRadius });
  const ref = useRef(null), instance = useId();
  useImperativeHandle(forwardedRef, () => ref.current, []);
  const foreground = useMemo(() => scene === 'default' ? {} : pixelFramePaths(actionPixelFrame(avatar, artwork, scene, 3)),
    [avatar, artwork, scene]);
  useEffect(() => {
    if (!animated || !active) return;
    const cleanup = bindPixelAction(ref.current, artwork, avatar, scene, instance, transition);
    return () => cleanup(true);
  }, [animated, active, scene, artwork, avatar.seed, avatar.colors, instance, transition]);
  // Reset live attributes when switching from animated playback to a still.
  // React otherwise correctly leaves controller-owned attributes untouched.
  useEffect(() => {
    if (animated && active) return;
    const svg = ref.current;
    svg.querySelector('[data-pixel-rest]').style.display = '';
    svg.querySelector('[data-pixel-blink]').style.display = 'none';
    svg.querySelector('[data-pixel-action]').style.display = scene === 'default' ? 'none' : '';
    svg.querySelector('[data-pixel-transport-avatar]').style.display = 'none';
    for (const path of svg.querySelectorAll('[data-action-role]')) path.setAttribute('d', foreground[path.dataset.actionRole] || '');
    svg.dataset.pixelState = scene;
    svg.dataset.pixelBlink = 'open';
    svg.dataset.pixelTransition = transition;
  }, [animated, active, foreground, scene, transition]);
  return <svg {...svgProps} ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${tile} ${tile}`}
    width={size} height={size} shapeRendering="crispEdges" data-pixel-avatar={avatar.seed}
    className={className} style={{ display: 'block', flexShrink: 0, imageRendering: 'pixelated', ...style }}
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : label ?? avatar.name} aria-hidden={decorative || undefined}>
    {background && <rect width={tile} height={tile} rx={tileStyle.radius} fill={tileStyle.color}
      fillOpacity={tileStyle.opacity} shapeRendering="geometricPrecision" />}
    <g data-pixel-rest="" transform={portraitTransform(artwork)}>
      {layers ? layers.map(layer => <g key={layer.id} data-pixel-part={layer.id}>
        {Object.entries(layer.paths).map(([role, d]) => <path key={role} data-pixel-role={role} d={d} fill={avatar.colors[role]} />)}
      </g>) : Object.entries(paths).map(([role, d]) => <path key={role} d={d} fill={avatar.colors[role]} />)}
    </g>
    <g data-pixel-blink="" transform={portraitTransform(artwork)} style={{ display: 'none' }}>
      {Object.entries(avatar.colors).map(([role, color]) => <path key={role} data-blink-role={role} fill={color} d="" />)}
    </g>
    <g data-pixel-action="" style={{ display: scene === 'default' ? 'none' : '' }}>
      <g data-pixel-transport-avatar="" transform={portraitTransform(artwork)} style={{ display: 'none' }}>
        {Object.entries({ ...avatar.colors, ...PIXEL_ACTION_COLORS }).map(([role, color]) =>
          <path key={role} data-transport-role={role} fill={color} d="" />)}
      </g>
      {Object.entries({ ...avatar.colors, ...PIXEL_ACTION_COLORS }).map(([role, color]) =>
        <path key={role} data-action-role={role} fill={color} d={foreground[role] || ''} />)}
    </g>
  </svg>;
});
