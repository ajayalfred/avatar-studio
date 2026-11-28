import { useEffect, useId, useRef, useState } from 'react';
import { INK_SCENES, INK_SCENE_GROUPS } from './illustrations/index.js';
import { DEFAULT_STROKES } from './controls.js';
import './new-scenes.css';

/** Original ink scenes, numbered in semantic section order by the registry. */
export const NEW_SCENES = INK_SCENES.map(({ id, label, title, groupId, features, Illustration }) => ({
  id, label, groupId, features,
  views: [{ id: 'ink', label: title, Illustration }],
}));

export const NEW_SCENE_GROUPS = INK_SCENE_GROUPS.map(group => ({
  ...group, scenes: NEW_SCENES.filter(scene => scene.groupId === group.id),
}));

/** Local illustration studies, independent of the existing @omnitar/scenes library. */
export function NewScenesGallery({ layout = 'grid', tileSize = 320, accent, theme = 'light', strokeWidth = DEFAULT_STROKES[theme], backdrop = true, toolbar, renderIllustration, renderSceneDetails }) {
  const id = useId();
  const [collapsedGroups, setCollapsedGroups] = useState(() => new Set());
  const [activeGroup, setActiveGroup] = useState(NEW_SCENE_GROUPS[0].id);
  const [jumpTarget, setJumpTarget] = useState(null);
  const sections = useRef({});
  const scroller = useRef(null);
  function toggleGroup(groupId) {
    setCollapsedGroups(previous => {
      const next = new Set(previous);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }
  function jumpToGroup(groupId) {
    setCollapsedGroups(previous => {
      if (!previous.has(groupId)) return previous;
      const next = new Set(previous);
      next.delete(groupId);
      return next;
    });
    setActiveGroup(groupId);
    setJumpTarget(groupId);
  }
  useEffect(() => {
    if (!jumpTarget) return;
    const section = sections.current[jumpTarget];
    const viewport = scroller.current;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (section && viewport) {
      const top = viewport.scrollTop + section.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 12;
      viewport.scrollTo?.({ top: Math.max(0, top), behavior: reducedMotion ? 'instant' : 'smooth' });
    }
    section?.querySelector('.new-scenes-group-toggle')?.focus({ preventScroll: true });
    setJumpTarget(null);
  }, [jumpTarget]);
  const style = { '--new-scene-size': `${tileSize}px`, '--illustration-stroke-width': strokeWidth };
  if (accent != null) style['--ink-scene-accent'] = accent;
  return (
    <div className="new-scenes-workspace">
      <aside className="new-scenes-rail">
        <nav aria-label="Illustration sections">
          <p className="new-scenes-rail-heading">Sections</p>
          <ul>
            {NEW_SCENE_GROUPS.map(group => (
              <li key={group.id}>
                <button type="button" aria-controls={`${id}-${group.id}-section`} aria-current={activeGroup === group.id ? 'location' : undefined} onClick={() => jumpToGroup(group.id)}>{group.title.toUpperCase()}</button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="new-scenes-main">
        {toolbar}
        <div ref={scroller} className="new-scenes-gallery" data-new-scenes-gallery="" data-layout={layout} data-theme={theme} data-backdrop={backdrop} style={style}>
          {NEW_SCENE_GROUPS.map(group => (
            <section key={group.id} ref={node => { sections.current[group.id] = node; }} id={`${id}-${group.id}-section`} className="new-scenes-group" data-scene-group={group.id} style={group.artworkScale ? { '--illustration-artwork-scale': group.artworkScale } : undefined} aria-labelledby={`${id}-${group.id}`}>
              <header className="new-scenes-group-heading">
                <h2>
                  <button id={`${id}-${group.id}`} className="new-scenes-group-toggle" type="button" aria-expanded={!collapsedGroups.has(group.id)} aria-controls={`${id}-${group.id}-content`} onClick={() => toggleGroup(group.id)}>
                    <span>{group.title}</span>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
                  </button>
                </h2>
              </header>
              <div id={`${id}-${group.id}-content`} className="new-scenes-grid" hidden={collapsedGroups.has(group.id)}>
                {group.scenes.map(scene => (
                  <section key={scene.id} className="new-scenes-section" aria-label={scene.label}>
                    {scene.views.map(({ id, label, Illustration }) => (
                      <div key={id} className="new-scenes-view">
                        <article className="new-scenes-tile" data-new-scene-tile={scene.id} data-scene-view={id} aria-label={`${scene.label} · ${label}`}>
                          {renderIllustration ? renderIllustration(scene, Illustration) : <Illustration />}
                        </article>
                      </div>
                    ))}
                    <h3 className="new-scenes-heading">{scene.label}</h3>
                    {renderSceneDetails?.(scene)}
                  </section>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
