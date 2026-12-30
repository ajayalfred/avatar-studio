import { useId, useLayoutEffect, useRef, useState } from 'react';
import { LegacyPixelOmni } from './LegacyPixelOmni.jsx';
import { PixelRoleBadge } from './PixelRoleBadge.jsx';
import { PixelBackdrop } from './PixelBackdrop.jsx';
import { pixelLoopStep } from './loop-timing.js';
import { subscribePixelMotion } from './motion.js';
import { motionFramePaths } from './motion-density.js';
import { EMPTY_OBJECT_FRAME, objectArtwork, objectTransitionFrame, THOUGHT_DOTS } from './objects.js';
import { objectDrawing, objectPalette } from './object-drawing.js';

const MORPH_STEPS = 12;
const MORPH_STEP_DURATION = 46;
const { tile } = EMPTY_OBJECT_FRAME;
const FULL_PORTRAIT_MASK = {
  tile,
  pixels: Array.from({ length: tile ** 2 }, (_, index) => ({
    x: index % tile, y: Math.floor(index / tile), role: 'visible',
  })),
};

export function PixelSceneTile({ object, avatar, size, background, badge, badgeColor, theme,
  badgePosition = 'right', lead = false, decorative = false }) {
  const artwork = avatar.frames[16];
  const palette = objectPalette(avatar);
  const animation = object && objectArtwork(object);
  const portrait = animation ? null : 'default';
  const portraitMask = portrait === null ? EMPTY_OBJECT_FRAME : FULL_PORTRAIT_MASK;
  const [displayedPortrait, setDisplayedPortrait] = useState(portrait);
  const [morphing, setMorphing] = useState(false);
  const stage = useRef(null), layer = useRef(null), clip = useRef(null);
  const clipId = useId();
  const playback = useRef({
    animation, portrait, displayedPortrait: portrait, morphing: false,
    frame: EMPTY_OBJECT_FRAME, mask: portraitMask,
  });

  useLayoutEffect(() => {
    const state = playback.current;
    const changing = state.animation !== animation || state.portrait !== portrait || state.morphing;
    if (!changing && !animation) return;

    const svg = layer.current;
    const paths = [...svg.querySelectorAll('[data-object-role]')];
    const from = state.frame, fromMask = state.mask;
    const to = animation?.frames[0] ?? EMPTY_OBJECT_FRAME;
    const duration = changing ? MORPH_STEPS * MORPH_STEP_DURATION : 0;
    const steady = !animation || animation.frames.length === 1;
    let elapsed = 0, previousStep = -1, unsubscribe;
    state.animation = animation;
    state.portrait = portrait;
    state.morphing = changing;

    function paint(frame) {
      if (state.frame === frame) return;
      state.frame = frame;
      const { paths: drawing, opacity } = objectDrawing(frame);
      for (const path of paths) {
        const role = path.dataset.objectRole;
        const shape = drawing[role] ?? '';
        if (path.getAttribute('d') !== shape) path.setAttribute('d', shape);
        if (THOUGHT_DOTS.includes(role)) {
          const alpha = opacity[role] ?? '1';
          if (path.getAttribute('fill-opacity') !== alpha) path.setAttribute('fill-opacity', alpha);
        }
      }
    }

    function showIncomingPortrait() {
      if (state.displayedPortrait === portrait) return;
      state.displayedPortrait = portrait;
      setDisplayedPortrait(portrait);
    }

    function paintMask(frame) {
      state.mask = frame;
      clip.current.setAttribute('d', motionFramePaths(frame).visible ?? '');
    }

    function paintTransition(step) {
      if (step === previousStep) return;
      previousStep = step;
      const progress = step / MORPH_STEPS;
      paint(objectTransitionFrame(from, to, progress));
      paintMask(objectTransitionFrame(fromMask, portraitMask, progress));
      if (step >= MORPH_STEPS / 2) showIncomingPortrait();
    }

    function settle() {
      state.morphing = false;
      state.mask = portraitMask;
      stage.current.style.removeProperty('--pixel-scene-clip');
      showIncomingPortrait();
      setMorphing(false);
    }

    function finish() {
      elapsed = duration;
      paint(animation?.still ?? EMPTY_OBJECT_FRAME);
      settle();
      // The clock may be iterating its subscribers when a steady scene settles.
      if (steady) queueMicrotask(() => unsubscribe());
    }

    if (changing) {
      setMorphing(true);
      stage.current.style.setProperty('--pixel-scene-clip', `url("#${clipId}")`);
      paintTransition(0);
    } else {
      paint(to);
    }

    unsubscribe = subscribePixelMotion({
      svg, visible: true,
      step(delta) {
        elapsed += delta;
        if (elapsed < duration) {
          paintTransition(Math.floor(elapsed / MORPH_STEP_DURATION));
        } else if (steady) {
          finish();
        } else {
          if (state.morphing) settle();
          const phase = pixelLoopStep(elapsed - duration, animation.stepDuration, animation.frames.length, animation.holdAfter);
          paint(animation.frames[phase]);
        }
      },
      finish,
    });
    return unsubscribe;
  }, [animation, portrait, portraitMask, clipId]);

  const showLayer = object || morphing || displayedPortrait !== portrait;
  return <span className="pixel-omni-scene-tile" ref={stage} style={{ width: size, height: size }}>
    {background && <svg width={size} height={size} viewBox={`0 0 ${artwork.tile} ${artwork.tile}`}
      overflow="visible" aria-hidden="true" focusable="false">
      <PixelBackdrop avatar={avatar} artwork={artwork} />
    </svg>}
    {displayedPortrait !== null && <span className="pixel-omni-scene-portrait">
      <LegacyPixelOmni avatar={avatar} size={size} background={false} decorative={decorative || Boolean(object)} />
    </span>}
    {showLayer && <svg ref={layer} width={size} height={size} viewBox={`0 0 ${tile} ${tile}`} shapeRendering="crispEdges"
      data-pixel-object={object?.id} role={decorative || !object ? undefined : 'img'}
      aria-label={decorative ? undefined : object?.label} aria-hidden={decorative || !object || undefined}>
      <defs>
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          <path ref={clip} transform={`scale(${1 / tile})`} />
        </clipPath>
      </defs>
      {Object.entries(palette).map(([role, fill]) => <path key={role} data-object-role={role} fill={fill} />)}
    </svg>}
    {displayedPortrait !== null && <PixelRoleBadge badge={badge} position={badgePosition} color={badgeColor} theme={theme} lead={lead} />}
  </span>;
}
