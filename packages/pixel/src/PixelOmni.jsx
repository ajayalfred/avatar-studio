'use client';

import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react';
import { bindPixelAction, setPixelEmotion, setPixelDensity } from '../../../src/pixel-omni/motion.js';
import { isPixelEmotion } from '../../../src/pixel-omni/emotions.js';
import { PIXEL_ACTIONS, PIXEL_ACTION_COLORS } from '../../../src/pixel-omni/activities.js';
import { motionSceneFrame, motionFramePaths, motionExpressionPaths, motionCuePaths } from '../../../src/pixel-omni/motion-density.js';
import { pixelBackground } from '../../../src/pixel-omni/background.js';
import { portraitTransform } from '../../../src/pixel-omni/placement.js';
import { getPortraitDensity } from '../../../src/pixel-omni/portrait-density.js';
import { getArtwork } from './definition.js';

/** The same canonical pixel artwork and motion used by the Studio. */
export const PixelOmni = forwardRef(function PixelOmni({
  avatar, detail = 16, pixelDensity, size = 48, scene = 'default', animated = true,
  active = true, background = true, transition = 'dissolve', emotion = 'default', decorative = false,
  backgroundColor, backgroundOpacity, backgroundRadius,
  className, style, 'aria-label': label, ...svgProps
}, forwardedRef) {
  const artwork = getArtwork(avatar, detail);
  if (!PIXEL_ACTIONS.some(item => item.id === scene)) throw new RangeError(`Unknown Pixel Omni scene: ${scene}`);
  if (!['dissolve', 'beam'].includes(transition)) throw new RangeError('Pixel transition must be dissolve or beam.');
  if (!isPixelEmotion(emotion)) throw new RangeError(`Unknown Pixel Omni emotion: ${emotion}`);
  const { tile } = artwork;
  const portrait = getPortraitDensity(artwork, pixelDensity, avatar);
  const { paths, layers } = portrait ?? artwork;
  const portraitColors = portrait?.artwork.colors ?? avatar.colors;
  const transform = portraitTransform(artwork, portrait);
  const tileStyle = pixelBackground(avatar, artwork, { backgroundColor, backgroundOpacity, backgroundRadius });
  const ref = useRef(null), instance = useId();
  const emotionRef = useRef(emotion);
  emotionRef.current = emotion;
  const portraitRef = useRef(portrait);
  portraitRef.current = portrait;
  useImperativeHandle(forwardedRef, () => ref.current, []);
  const foreground = useMemo(() => scene === 'default' ? {} : motionFramePaths(motionSceneFrame(avatar, artwork, portrait, scene)),
    [avatar, artwork, portrait, scene]);
  const expression = useMemo(() => emotion === 'default' ? {} : motionExpressionPaths(avatar, artwork, portrait, emotion, 3),
    [avatar, artwork, portrait, emotion]);
  const cue = useMemo(() => emotion === 'sleeping' ? motionCuePaths(avatar, artwork, portrait, 3) : {}, [avatar, artwork, portrait, emotion]);
  useEffect(() => {
    if (!animated || !active) return;
    const cleanup = bindPixelAction(ref.current, artwork, avatar, scene, instance, transition, emotionRef.current, portraitRef.current);
    return () => cleanup(true);
  }, [animated, active, scene, artwork, avatar.seed, avatar.colors, portraitColors, instance, transition]);
  useLayoutEffect(() => { setPixelDensity(ref.current, portrait); }, [portrait]);
  useEffect(() => { setPixelEmotion(ref.current, emotion); }, [emotion]);
  // Reset live attributes when switching from animated playback to a still.
  // React otherwise correctly leaves controller-owned attributes untouched.
  useEffect(() => {
    if (animated && active) return;
    const svg = ref.current;
    svg.querySelector('[data-pixel-rest]').style.display = emotion === 'default' ? '' : 'none';
    svg.querySelector('[data-pixel-blink]').style.display = emotion === 'default' ? 'none' : '';
    for (const path of svg.querySelectorAll('[data-blink-role]')) path.setAttribute('d', expression[path.dataset.blinkRole] || '');
    svg.querySelector('[data-pixel-emotion-prop]').style.display = emotion === 'sleeping' ? '' : 'none';
    for (const path of svg.querySelectorAll('[data-emotion-role]')) path.setAttribute('d', cue[path.dataset.emotionRole] || '');
    svg.querySelector('[data-pixel-action]').style.display = scene === 'default' ? 'none' : '';
    for (const path of svg.querySelectorAll('[data-action-role]')) path.setAttribute('d', foreground[path.dataset.actionRole] || '');
    svg.dataset.pixelState = scene;
    svg.dataset.pixelBlink = 'open';
    svg.dataset.pixelTransition = transition;
    svg.dataset.pixelEmotion = emotion;
  }, [animated, active, foreground, scene, transition, emotion, expression, cue]);
  return <svg {...svgProps} ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${tile} ${tile}`}
    width={size} height={size} shapeRendering="crispEdges" data-pixel-avatar={avatar.seed}
    className={className} style={{ display: 'block', flexShrink: 0, imageRendering: 'pixelated', ...style }}
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : label ?? avatar.name} aria-hidden={decorative || undefined}>
    {background && <rect width={tile} height={tile} rx={tileStyle.radius} fill={tileStyle.color}
      fillOpacity={tileStyle.opacity} shapeRendering="geometricPrecision" />}
    <g data-pixel-rest="" transform={transform} style={{ display: emotion === 'default' ? undefined : 'none' }}>
      {layers ? layers.map(layer => <g key={layer.id} data-pixel-part={layer.id}>
        {Object.entries(layer.paths).map(([role, d]) => <path key={role} data-pixel-role={role} d={d} fill={portraitColors[role]} />)}
      </g>) : Object.entries(paths).map(([role, d]) => <path key={role} d={d} fill={avatar.colors[role]} />)}
    </g>
    <g data-pixel-blink="" transform={transform} style={{ display: emotion === 'default' ? 'none' : undefined }}>
      {Object.entries(portraitColors).map(([role, color]) => <path key={role} data-blink-role={role} fill={color} d={expression[role] || ''} />)}
    </g>
    <g data-pixel-action="" transform={portrait?.transform} style={{ display: scene === 'default' ? 'none' : '' }}>
      {Object.entries({ ...avatar.colors, ...PIXEL_ACTION_COLORS }).map(([role, color]) =>
        <path key={role} data-action-role={role} fill={color} d={foreground[role] || ''} />)}
    </g>
    <g data-pixel-emotion-prop="" transform={portrait?.transform} style={{ display: emotion === 'sleeping' ? undefined : 'none' }}>
      {Object.entries(avatar.colors).map(([role, color]) => <path key={role} data-emotion-role={role} fill={color} d={cue[role] || ''} />)}
    </g>
  </svg>;
});
