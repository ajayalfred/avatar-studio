import { useId, useLayoutEffect, useRef, useState } from 'react';
import { PixelOmni } from '@omnitar/pixel';
import { pixelBackground } from './background.js';
import { christmasFlickPose } from './christmas.js';
import { pixelLoopStep } from './loop-timing.js';
import { subscribePixelMotion } from './motion.js';
import { motionFramePaths, motionSceneFrame } from './motion-density.js';
import { EMPTY_OBJECT_FRAME, objectArtwork, objectTransitionFrame, THOUGHT_DOTS } from './objects.js';
import { getPortraitDensity } from './portrait-density.js';

const MORPH_STEPS = 12;
const MORPH_STEP_DURATION = 46;
const { tile } = EMPTY_OBJECT_FRAME;
const FULL_PORTRAIT_MASK = {
  tile,
  pixels: Array.from({ length: tile ** 2 }, (_, index) => ({
    x: index % tile, y: Math.floor(index / tile), role: 'visible',
  })),
};

const colors = {
  o: '#383044', p: '#FFF9EC', s: '#D8CEC9', q: '#ECE1D5', l: '#796E81', u: '#AAA0A8', w: '#FFFFFF',
  b: '#3D698F', c: '#D5E6EE', v: '#608DAC', j: '#A9BECF', n: '#34374A', k: '#484E67', m: '#9AE6BD', g: '#287656',
  e: '#A33551', f: '#F7E2E6',
};
const thoughtDotColors = Object.fromEntries(THOUGHT_DOTS.map(role => [role, colors.o]));

function insetTint(light, accent) {
  const channels = [1, 3, 5].map(start => {
    const base = parseInt(light.slice(start, start + 2), 16);
    const tint = parseInt(accent.slice(start, start + 2), 16);
    return Math.round((base * 2 + tint) / 3).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

function ChristmasHat({ avatar, density, size }) {
  const artwork = avatar.frames[16];
  const portrait = getPortraitDensity(artwork, density, avatar);
  const frame = motionSceneFrame(avatar, artwork, portrait, 'christmas');
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (!portrait?.authored) return;
    const svg = ref.current;
    const paths = [...svg.querySelectorAll('[data-hat-role]')];
    let elapsed = 0, pose = 'rest';
    function paint(next) {
      if (pose === next) return;
      pose = next;
      const shapes = motionFramePaths(motionSceneFrame(avatar, artwork, portrait, 'christmas', next));
      for (const path of paths) path.setAttribute('d', shapes[path.dataset.hatRole] ?? '');
    }
    return subscribePixelMotion({ svg, visible: true, step(delta) {
      elapsed += delta;
      paint(christmasFlickPose(elapsed));
    }, finish() {
      elapsed = 0;
      paint('rest');
    } });
  }, [avatar, artwork, portrait]);

  const paths = motionFramePaths(frame);
  return <svg ref={ref} width={size} height={size} viewBox={`0 0 ${artwork.tile} ${artwork.tile}`}
    shapeRendering="crispEdges" aria-hidden="true">
    <g transform={portrait?.transform}>
      {Object.entries(paths).map(([role, d]) => <path key={role} data-hat-role={role} d={d} fill={frame.colors[role]} />)}
    </g>
  </svg>;
}

export function PixelSceneTile({ object, avatar, density, size, background, christmas, emotion, avatarRole,
  badgePosition = 'right', lead = false, decorative = false }) {
  const artwork = avatar.frames[16];
  const { color, radius } = pixelBackground(avatar, artwork);
  const accent = avatar.colors.b ?? avatar.colors.B, light = avatar.colors.l ?? avatar.colors.L;
  const palette = { ...colors, r: avatar.colors.o ?? avatar.colors.O, a: accent,
    d: avatar.colors.d ?? avatar.colors.D, h: light, t: insetTint(light, accent), ...thoughtDotColors };
  const animation = object && objectArtwork(object);
  const portrait = animation ? null : christmas && density === 32 ? 'christmas' : 'default';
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
      const drawing = motionFramePaths(frame);
      // Keep white behind each shimmering dot even when the tile is transparent.
      const dotBacking = frame.dotOpacity ? THOUGHT_DOTS.map(role => drawing[role] ?? '').join('') : '';
      for (const path of paths) {
        const role = path.dataset.objectRole;
        const shape = (drawing[role] ?? '') + (role === 'w' ? dotBacking : '');
        if (path.getAttribute('d') !== shape) path.setAttribute('d', shape);
        if (THOUGHT_DOTS.includes(role)) {
          const opacity = frame.dotOpacity?.[role] ?? '1';
          if (path.getAttribute('fill-opacity') !== opacity) path.setAttribute('fill-opacity', opacity);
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
  const showHat = displayedPortrait === 'christmas';
  const showRole = avatarRole && displayedPortrait !== null;
  return <span className="pixel-omni-scene-tile" ref={stage} style={{
    width: size, height: size, backgroundColor: background ? color : undefined,
    borderRadius: radius * size / artwork.tile,
  }}>
    {displayedPortrait !== null && <span className="pixel-omni-scene-portrait">
      <PixelOmni key={density} avatar={avatar} pixelDensity={density} size={size} background={false}
        emotion={density === 32 ? emotion : 'default'} decorative={decorative || Boolean(object)}
        aria-label={showRole ? `${avatar.name}, ${avatarRole.label}` : undefined}
        data-pixel-costume={showHat ? 'christmas' : undefined} />
      {showHat && <ChristmasHat avatar={avatar} density={density} size={size} />}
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
    {showRole && <span className="pixel-omni-role-initials" data-position={badgePosition}
      data-initial-count={avatarRole.initials.length + Number(lead)}
      aria-hidden="true" title={avatarRole.label}>
      {lead && <span className="pixel-omni-role-prefix">★</span>}
      {avatarRole.initials}
    </span>}
  </span>;
}
