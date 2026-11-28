import { useState } from 'react';
import { NewScenesGallery } from '../NewScenesGallery.jsx';
import { DailyBriefingAnimated } from './DailyBriefingAnimated.jsx';
import './new-scenes-animated.css';

/** Populate one motion study at a time. Later cells remain empty pending approval. */
export function NewScenesAnimatedGallery(props) {
  const [paused, setPaused] = useState(false);
  const [replayToken, setReplayToken] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  return <NewScenesGallery {...props}
    renderIllustration={scene => scene.id === 'daily-briefing'
      ? <DailyBriefingAnimated paused={paused} replayToken={replayToken} onReducedMotion={setReducedMotion} />
      : null}
    renderSceneDetails={scene => scene.id === 'daily-briefing' ? (
        <div className="new-scenes-motion-controls" role="group" aria-label="Daily Briefing playback" aria-description={reducedMotion ? 'Motion is disabled by your reduced motion preference.' : undefined}>
          <button type="button" disabled={reducedMotion} onClick={() => setPaused(value => !value)}>{paused ? 'Play' : 'Pause'}</button>
          <button type="button" disabled={reducedMotion} onClick={() => { setReplayToken(value => value + 1); setPaused(false); }}>Replay</button>
        </div>
    ) : null}
  />;
}
