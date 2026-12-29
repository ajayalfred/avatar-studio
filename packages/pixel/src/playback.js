import { blinkOffset, isPixelBlinkClosed } from '../../../src/pixel-omni/blink.js';
import { christmasFlickPose } from '../../../src/pixel-omni/christmas.js';
import { emotionPixelFrame, PIXEL_EMOTION_STEP_DURATION, pixelEmotionPhase, sleepingPixelFrame } from '../../../src/pixel-omni/emotions.js';
import { pixelLoopStep } from '../../../src/pixel-omni/loop-timing.js';
import { subscribePixelMotion } from '../../../src/pixel-omni/motion-clock.js';
import { EMPTY_OBJECT_FRAME, objectTransitionFrame } from '../../../src/pixel-omni/objects.js';
import { pixelFramePaths } from '../../../src/pixel-omni/poses.js';
import { idleGazeArtwork } from './idle-gaze.js';
import { hatDrawing, objectDrawing } from './scene.js';

const MORPH_STEPS = 12;
const MORPH_STEP_DURATION = 46;
const { tile } = EMPTY_OBJECT_FRAME;
const fullPortrait = {
  tile,
  pixels: Array.from({ length: tile ** 2 }, (_, index) => ({
    x: index % tile, y: Math.floor(index / tile), role: 'visible',
  })),
};
const masks = new WeakMap();
const faces = new WeakMap();
const sleepCues = new Map();

export function faceDrawing(avatar, emotion, phase = 3, blink = false, artwork = avatar.artwork) {
  const frame = emotionPixelFrame(avatar, artwork, emotion, phase, blink);
  if (!faces.has(frame)) faces.set(frame, pixelFramePaths(frame));
  return faces.get(frame);
}

export function cueDrawing(avatar, phase = 3) {
  const key = [avatar.artwork.tile, avatar.kind, phase].join(':');
  if (!sleepCues.has(key)) sleepCues.set(key, pixelFramePaths(sleepingPixelFrame(avatar, avatar.artwork, phase)));
  return sleepCues.get(key);
}

function setPaths(paths, attribute, drawing, opacity = {}) {
  for (const path of paths) {
    const role = path.dataset[attribute];
    const shape = drawing[role] ?? '';
    if (path.getAttribute('d') !== shape) path.setAttribute('d', shape);
    const alpha = opacity[role];
    if (alpha !== undefined) path.setAttribute('fill-opacity', alpha);
    else if (path.hasAttribute('fill-opacity')) path.removeAttribute('fill-opacity');
  }
}

export function bindPlayback(svg, previous, { avatar, scene, emotion, animation, clipId, instance, playing }) {
  const targetFrame = animation?.frames[0] ?? EMPTY_OBJECT_FRAME;
  const targetMask = animation ? EMPTY_OBJECT_FRAME : fullPortrait;
  const idle = !animation && emotion === 'default';
  const state = previous?.avatar === avatar ? previous : {
    avatar, scene, emotion, frame: targetFrame, mask: targetMask,
    costume: scene === 'christmas', previousCostume: false,
    blinkTime: 0, gazeTime: 0, emotionTime: 0, sceneTime: 0, transitioning: false,
  };
  if (state.scene !== scene) {
    state.fromFrame = state.frame;
    state.fromMask = state.mask;
    state.previousCostume = state.costume;
    state.scene = scene;
    state.sceneTime = 0;
    if (animation) state.gazeTime = 0;
    state.transitioning = true;
  }
  if (state.emotion !== emotion) {
    state.emotion = emotion;
    state.emotionTime = 0;
    state.gazeTime = 0;
  }

  const portrait = svg.querySelector('[data-pixel-portrait]');
  const rest = svg.querySelector('[data-pixel-rest]');
  const face = svg.querySelector('[data-pixel-blink]');
  const cue = svg.querySelector('[data-pixel-emotion-prop]');
  const hat = svg.querySelector('[data-pixel-hat]');
  const object = svg.querySelector('[data-pixel-scene-drawing]');
  const clip = svg.querySelector('[data-pixel-mask]');
  const facePaths = [...face.querySelectorAll('path')];
  const cuePaths = [...cue.querySelectorAll('path')];
  const hatPaths = [...hat.querySelectorAll('path')];
  const objectPaths = [...object.querySelectorAll('path')];
  const offset = blinkOffset(avatar.seed + ':' + instance);
  const gazeStagger = blinkOffset('gaze:' + avatar.seed + ':' + instance);
  let lastFace, lastGaze, lastCue, lastHat, lastFrame, lastMask;

  function paintFace(still) {
    const closed = !still && isPixelBlinkClosed(state.blinkTime, offset);
    const phase = still ? 3 : pixelEmotionPhase(state.emotionTime, emotion);
    const artwork = idle && !still ? idleGazeArtwork(avatar.artwork, state.gazeTime, gazeStagger) : avatar.artwork;
    const faceKey = emotion + ':' + (emotion === 'default' ? 0 : phase) + ':' + closed;
    if (faceKey !== lastFace || artwork !== lastGaze) {
      lastFace = faceKey;
      lastGaze = artwork;
      const expressing = closed || artwork !== avatar.artwork || emotion !== 'default';
      rest.style.display = expressing ? 'none' : '';
      face.style.display = expressing ? '' : 'none';
      if (expressing) setPaths(facePaths, 'blinkRole', faceDrawing(avatar, emotion, phase, closed, artwork));
      svg.dataset.pixelBlink = closed ? 'closed' : 'open';
      svg.dataset.pixelEmotion = emotion;
    }
    const cuePhase = emotion !== 'sleeping' ? null : still ? 3
      : pixelLoopStep(state.emotionTime, PIXEL_EMOTION_STEP_DURATION / 2, 16) / 2;
    if (cuePhase !== lastCue) {
      lastCue = cuePhase;
      cue.style.display = cuePhase === null ? 'none' : '';
      if (cuePhase !== null) setPaths(cuePaths, 'emotionRole', cueDrawing(avatar, cuePhase));
    }
  }

  function paintScene(frame, mask, costume, pose, transitioning) {
    state.frame = frame;
    state.mask = mask;
    state.costume = costume;
    if (frame !== lastFrame) {
      lastFrame = frame;
      const { paths, opacity } = objectDrawing(frame);
      setPaths(objectPaths, 'objectRole', paths, opacity);
    }
    if (mask !== lastMask) {
      lastMask = mask;
      portrait.style.display = mask === EMPTY_OBJECT_FRAME ? 'none' : '';
      if (mask === fullPortrait || mask === EMPTY_OBJECT_FRAME) {
        portrait.removeAttribute('clip-path');
      } else {
        if (!masks.has(mask)) masks.set(mask, pixelFramePaths(mask).visible ?? '');
        clip.setAttribute('d', masks.get(mask));
        portrait.setAttribute('clip-path', 'url(#' + clipId + ')');
      }
      svg.dataset.pixelPortraitVisible = String(mask !== EMPTY_OBJECT_FRAME);
    }
    const hatPose = costume ? pose : '';
    if (hatPose !== lastHat) {
      lastHat = hatPose;
      hat.style.display = costume ? '' : 'none';
      if (costume) setPaths(hatPaths, 'hatRole', hatDrawing(avatar.artwork, pose));
    }
    if (costume && svg.dataset.pixelCostume !== 'christmas') svg.dataset.pixelCostume = 'christmas';
    else if (!costume && svg.dataset.pixelCostume) delete svg.dataset.pixelCostume;
    const status = transitioning ? 'transition' : scene;
    if (svg.dataset.pixelState !== status) svg.dataset.pixelState = status;
  }

  function still() {
    state.transitioning = false;
    paintFace(true);
    state.sceneTime = 0;
    paintScene(animation?.still ?? EMPTY_OBJECT_FRAME, targetMask, scene === 'christmas', 'rest', false);
  }

  function paint() {
    const step = Math.floor(state.sceneTime / MORPH_STEP_DURATION);
    if (state.transitioning && step < MORPH_STEPS) {
      const progress = step / MORPH_STEPS;
      const frame = objectTransitionFrame(state.fromFrame, targetFrame, progress);
      const mask = state.fromMask === targetMask ? targetMask : objectTransitionFrame(state.fromMask, targetMask, progress);
      const costume = step < MORPH_STEPS / 2 ? state.previousCostume : scene === 'christmas';
      paintScene(frame, mask, costume, 'rest', true);
      return;
    }
    if (state.transitioning) {
      state.transitioning = false;
      state.sceneTime -= MORPH_STEPS * MORPH_STEP_DURATION;
    }
    const phase = animation && pixelLoopStep(state.sceneTime, animation.stepDuration, animation.frames.length, animation.holdAfter);
    const frame = animation?.frames[phase] ?? EMPTY_OBJECT_FRAME;
    paintScene(frame, targetMask, scene === 'christmas', christmasFlickPose(state.sceneTime), false);
  }

  if (!playing) {
    still();
    return { state, cleanup: undefined };
  }
  paintFace(false);
  paint();
  const cleanup = subscribePixelMotion({
    svg, visible: true,
    step(delta) {
      state.blinkTime += delta;
      if (idle) state.gazeTime += delta;
      state.emotionTime += delta;
      state.sceneTime += delta;
      if (state.mask !== EMPTY_OBJECT_FRAME || !animation || state.transitioning) paintFace(false);
      paint();
    },
    finish: still,
  });
  return { state, cleanup };
}
