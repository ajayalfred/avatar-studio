import { useCallback, useState } from 'react';
import { NewScenesGallery } from '../NewScenesGallery.jsx';
import { DailyBriefingAnimated } from './DailyBriefingAnimated.jsx';
import { AutomationAnimated } from './AutomationAnimated.jsx';
import { FactoryAnimated } from './FactoryAnimated.jsx';
import { FACTORY_MOTIONS } from './factory-motion.js';
import { INK_SCENES } from '../illustrations/index.js';
import './new-scenes-animated.css';

export const ANIMATION_SCENES = INK_SCENES;

export const ANIMATED_AUTOMATION = {
  'daily-briefing': 'Daily Briefing', 'message-trigger': 'Message Trigger',
  'ticket-to-task': 'Ticket to Task', 'agent-dispatch': 'Scheduled Dispatch',
  'overnight-run': 'Overnight Run', 'run-history': 'Run History',
};
export const ANIMATED_FACTORY = Object.fromEntries(INK_SCENES.filter(scene => scene.groupId === 'factory').map(scene => [scene.id, FACTORY_MOTIONS[scene.id].title]));
const animatedScenes = { ...ANIMATED_AUTOMATION, ...ANIMATED_FACTORY };
const initialPlayback = { replayToken: 0, reducedMotion: false };

function MotionStudy({ scene, playback, onReducedMotion }) {
  const reportReduced = useCallback(value => onReducedMotion(scene, value), [scene, onReducedMotion]);
  const props = { paused: false, replayToken: playback.replayToken, onReducedMotion: reportReduced };
  if (ANIMATED_FACTORY[scene]) return <FactoryAnimated scene={scene} {...props} />;
  return scene === 'daily-briefing' ? <DailyBriefingAnimated {...props} /> : <AutomationAnimated scene={scene} {...props} />;
}

/** Automation and Agent Factory have motion; other sections await authorization. */
export function NewScenesAnimatedGallery(props) {
  const [playback, setPlayback] = useState({});
  const setReduced = useCallback((id, reducedMotion) => setPlayback(previous => {
    const state = previous[id] || initialPlayback;
    return state.reducedMotion === reducedMotion ? previous : { ...previous, [id]: { ...state, reducedMotion } };
  }), []);
  const update = (id, change) => setPlayback(previous => ({ ...previous, [id]: { ...(previous[id] || initialPlayback), ...change(previous[id] || initialPlayback) } }));
  return <NewScenesGallery {...props}
    renderIllustration={scene => animatedScenes[scene.id]
      ? <MotionStudy scene={scene.id} playback={playback[scene.id] || initialPlayback} onReducedMotion={setReduced} /> : null}
    renderSceneDetails={scene => {
      if (!animatedScenes[scene.id]) return null;
      const state = playback[scene.id] || initialPlayback;
      return <div className="new-scenes-motion-controls" role="group" aria-label={`${animatedScenes[scene.id]} playback`} aria-description={state.reducedMotion ? 'Motion is disabled by your reduced motion preference.' : undefined}>
        <button type="button" disabled={state.reducedMotion} onClick={() => update(scene.id, current => ({ replayToken: current.replayToken + 1 }))}>Replay</button>
      </div>;
    }} />;
}
