'use client';

import { forwardRef, useId, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { PixelBackdrop } from '../../../src/pixel-omni/PixelBackdrop.jsx';
import { CHRISTMAS_COLORS } from '../../../src/pixel-omni/christmas.js';
import { PIXEL_EMOTIONS } from '../../../src/pixel-omni/emotions.js';
import { EMPTY_OBJECT_FRAME } from '../../../src/pixel-omni/objects.js';
import { portraitTransform } from '../../../src/pixel-omni/placement.js';
import { getArtwork } from './definition.js';
import { bindPlayback, cueDrawing, faceDrawing } from './playback.js';
import { hatDrawing, objectDrawing, objectPalette, PIXEL_SCENES, sceneArtwork } from './scene.js';

export const PixelOmni = forwardRef(function PixelOmni({
  avatar, size = 64, scene = 'default', emotion = 'default', animated = true, active = true,
  background = false, backgroundColor, backgroundOpacity, backgroundRadius,
  decorative = false, style, overflow, 'aria-label': label, ...svgProps
}, forwardedRef) {
  const artwork = getArtwork(avatar);
  const animation = sceneArtwork(scene);
  if (!PIXEL_EMOTIONS.some(item => item.id === emotion)) throw new RangeError('Unknown Pixel Omni emotion: ' + emotion);
  const { tile, layers } = artwork;
  const portraitColors = artwork.colors ?? avatar.colors;
  const transform = portraitTransform(artwork);
  const sceneTransform = 'scale(' + tile / EMPTY_OBJECT_FRAME.tile + ')';
  const costume = scene === 'christmas';
  const drawing = objectDrawing(animation?.still ?? EMPTY_OBJECT_FRAME);
  const expression = emotion === 'default' ? {} : faceDrawing(avatar, emotion);
  const sleeping = emotion === 'sleeping' ? cueDrawing(avatar) : {};
  const hat = costume ? hatDrawing(artwork) : {};
  const svg = useRef(null), playback = useRef(null);
  const instance = useId();
  const clipId = 'omnitar-pixel-' + instance.replace(/[^a-zA-Z0-9_-]/g, '');
  useImperativeHandle(forwardedRef, () => svg.current, []);
  useLayoutEffect(() => {
    const bound = bindPlayback(svg.current, playback.current, {
      avatar, scene, emotion, animation, clipId, instance, playing: animated && active,
    });
    playback.current = bound.state;
    return bound.cleanup;
  }, [avatar, scene, emotion, animation, clipId, instance, animated, active]);

  const sceneLabel = animation ? PIXEL_SCENES.find(item => item.id === scene).label : avatar.name;
  return <svg {...svgProps} ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox={'0 0 ' + tile + ' ' + tile}
    width={size} height={size} shapeRendering="crispEdges" data-pixel-avatar={avatar.seed}
    overflow={overflow ?? (background && backgroundRadius === undefined ? 'visible' : undefined)}
    data-pixel-object={animation ? scene : undefined} data-pixel-state={scene} data-pixel-emotion={emotion}
    data-pixel-costume={costume ? 'christmas' : undefined} data-pixel-transition="dissolve"
    data-pixel-portrait-visible={String(!animation)}
    style={{ display: 'block', flexShrink: 0, imageRendering: 'pixelated', ...style }}
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : label ?? sceneLabel} aria-hidden={decorative || undefined}>
    <defs>
      <clipPath id={clipId}>
        <path data-pixel-mask="" transform={sceneTransform} />
      </clipPath>
    </defs>
    {background && <PixelBackdrop avatar={avatar} artwork={artwork}
      backgroundColor={backgroundColor} backgroundOpacity={backgroundOpacity} backgroundRadius={backgroundRadius} />}
    <g data-pixel-portrait="" style={{ display: animation ? 'none' : undefined }}>
      <g data-pixel-rest="" transform={transform} style={{ display: emotion === 'default' ? undefined : 'none' }}>
        {layers.map(layer => <g key={layer.id} data-pixel-part={layer.id}>
          {Object.entries(layer.paths).map(([role, d]) => <path key={role} data-pixel-role={role} d={d} fill={portraitColors[role]} />)}
        </g>)}
      </g>
      <g data-pixel-blink="" transform={transform} style={{ display: emotion === 'default' ? 'none' : undefined }}>
        {Object.entries(portraitColors).map(([role, color]) => <path key={role} data-blink-role={role} fill={color} d={expression[role] ?? ''} />)}
      </g>
      <g data-pixel-emotion-prop="" style={{ display: emotion === 'sleeping' ? undefined : 'none' }}>
        {Object.entries(avatar.colors).map(([role, color]) => <path key={role} data-emotion-role={role} fill={color} d={sleeping[role] ?? ''} />)}
      </g>
      <g data-pixel-hat="" style={{ display: costume ? undefined : 'none' }}>
        {Object.entries(CHRISTMAS_COLORS).map(([role, color]) => <path key={role} data-hat-role={role} fill={color} d={hat[role] ?? ''} />)}
      </g>
    </g>
    <g data-pixel-scene-drawing="" transform={sceneTransform}>
      {Object.entries(objectPalette(avatar)).map(([role, color]) =>
        <path key={role} data-object-role={role} fill={color} d={drawing.paths[role] ?? ''} fillOpacity={drawing.opacity[role]} />)}
    </g>
  </svg>;
});
