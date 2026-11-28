import { useEffect, useLayoutEffect, useRef } from 'react';
import { AUTOMATION_ARTWORK } from './AutomationArtwork.jsx';
import { bindAutomationArtwork } from './automation-motion.js';
import { createBriefingController } from './briefing-controller.js';

export function AutomationAnimated({ scene, paused, replayToken, onReducedMotion }) {
  const host = useRef(null), controller = useRef(null), Artwork = AUTOMATION_ARTWORK[scene];
  useLayoutEffect(() => {
    controller.current = createBriefingController(host.current, { onReducedMotion, bindArtwork: node => bindAutomationArtwork(node, scene) });
    return () => { controller.current.destroy(); controller.current = null; };
  }, [scene, onReducedMotion]);
  useEffect(() => { controller.current?.setPaused(paused); }, [paused]);
  useEffect(() => { controller.current?.replay(); }, [replayToken]);
  return <div ref={host} className="new-scenes-motion-artwork"><Artwork /></div>;
}
