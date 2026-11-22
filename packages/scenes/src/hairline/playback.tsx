import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

/** False while the scene below is out of view or the page is hidden. True outside any ScenePlayback. */
export const ScenePlaybackContext = createContext(true);

/** Whether the nearest ScenePlayback is letting its scene run. */
export const useScenePlayback = (): boolean => useContext(ScenePlaybackContext);

const FILL = { position: 'absolute', inset: 0 } as const;

function scrollParent(el: Element): Element | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if (overflowY === 'auto' || overflowY === 'scroll') return p;
  }
  return null;
}

export interface ScenePlaybackProps {
  /** How far past the scroll area's edges a scene keeps running, so it is already moving as it scrolls in. */
  margin?: string;
  children?: ReactNode;
}

/**
 * Pauses the scene inside while it is scrolled out of view or the tab is
 * hidden: its clock stops where it is, its avatars suspend, and both pick up
 * from there on return. Fills its positioned parent (the tile), so a
 * SceneFrame inside keeps its inset from the tile's edges.
 */
export function ScenePlayback({ margin = '25% 0px', children }: ScenePlaybackProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => setInView(entries[entries.length - 1].isIntersecting), {
      root: scrollParent(el),
      rootMargin: margin,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);

  useEffect(() => {
    const sync = () => setPageVisible(!document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  return (
    <div ref={ref} style={FILL}>
      <ScenePlaybackContext.Provider value={inView && pageVisible}>{children}</ScenePlaybackContext.Provider>
    </div>
  );
}
