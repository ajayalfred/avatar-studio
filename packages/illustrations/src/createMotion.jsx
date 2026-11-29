import { useEffect, useLayoutEffect, useRef } from 'react';
import { createBriefingController } from '../../../src/new-scenes/animated/briefing-controller.js';

/** Only imported after animated=true; no DOM access during module evaluation or SSR. */
export function createMotion(Artwork, bindArtwork) {
  return function IllustrationMotion({ backdrop, paused, replayKey, onReducedMotion, ...props }) {
    const host = useRef(null), controller = useRef(null), report = useRef(onReducedMotion);
    report.current = onReducedMotion;
    useLayoutEffect(() => {
      controller.current = createBriefingController(host.current, {
        bindArtwork, onReducedMotion: value => report.current?.(value),
      });
      return () => { controller.current.destroy(); controller.current = null; };
    }, []);
    useLayoutEffect(() => {
      for (const node of host.current.querySelectorAll('[data-scene-backdrop]')) {
        node.style.display = backdrop ? '' : 'none';
      }
    }, [backdrop]);
    useEffect(() => { controller.current?.setPaused(paused); }, [paused]);
    useEffect(() => { controller.current?.replay(); }, [replayKey]);
    return <span ref={host} style={{ display: 'inline-flex', alignItems: 'center',
      justifyContent: 'center', width: '100%', height: '100%', minWidth: 0 }}><Artwork {...props} /></span>;
  };
}
