import { lazy, Suspense, useId, useState } from 'react';
import { SegmentedControl } from './SegmentedControl.jsx';
import { DEFAULT_STROKES, SCENE_ACCENTS } from '../new-scenes/controls.js';

const galleries = {
  library: lazy(() => import('@omnitar/scenes').then(module => ({ default: module.ScenesGallery }))),
  new: lazy(() => import('../new-scenes/NewScenesGallery.jsx').then(module => ({ default: module.NewScenesGallery }))),
};

function LayoutIcon({ layout }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{layout === 'grid' ? <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></> : <><rect x="6" y="3.5" width="12" height="7" rx="1.5" /><rect x="6" y="13.5" width="12" height="7" rx="1.5" /></>}</svg>;
}

const layouts = [
  { value: 'grid', label: 'Grid view' },
  { value: 'thread', label: 'Single thread view' },
];
const squareSizes = Array.from({ length: 8 }, (_, index) => 160 + index * 80);

function StrokeControl({ mode, value, onChange }) {
  const id = useId();
  return (
    <div className="new-scenes-stroke-control">
      <label htmlFor={id}>{mode === 'light' ? 'Light' : 'Dark'} stroke</label>
      <input id={id} type="range" min="0.8" max="3.4" step="0.1" value={value} onChange={event => onChange(Number(event.target.value))} />
      <output htmlFor={id}>{value.toFixed(1)}</output>
    </div>
  );
}

/** `gallery="library"` is the Scenes tab; `gallery="new"` is New Scenes, the work in progress. */
export function ScenesStudio({ active, gallery = 'library', theme = 'light' }) {
  const [layout, setLayout] = useState(() => gallery === 'new' ? 'grid' : 'thread');
  const [tileSize, setTileSize] = useState(320);
  const [accent, setAccent] = useState(SCENE_ACCENTS[0].value);
  const [strokes, setStrokes] = useState(DEFAULT_STROKES);
  const Gallery = galleries[gallery];
  if (!active) return null;
  const toolbar = (
    <div className={`scenes-toolbar${gallery === 'new' ? ' scenes-toolbar--new' : ''}`}>
      <div className={gallery === 'new' ? 'new-scenes-controls' : undefined} role={gallery === 'new' ? 'group' : undefined} aria-label={gallery === 'new' ? 'New Scenes controls' : undefined}>
        {gallery === 'new' && (
          <>
            <div className="new-scenes-size-controls">
              <span>Square size</span>
              <SegmentedControl label="Grid square size in pixels" value={tileSize} onChange={setTileSize} className="size-segments" dataAttribute="data-scene-square-size" options={squareSizes.map(value => ({ value, label: `${value} pixels` }))} />
            </div>
            <div className="new-scenes-accent-controls">
              <span>Accent</span>
              <SegmentedControl label="Illustration accent color" value={accent} onChange={setAccent} className="accent-segments" dataAttribute="data-scene-accent" options={SCENE_ACCENTS.map(color => ({ ...color, content: <span className="new-scenes-swatch" style={{ backgroundColor: color.value }} aria-hidden="true" /> }))} />
            </div>
            {['light', 'dark'].map(mode => <StrokeControl key={mode} mode={mode} value={strokes[mode]} onChange={value => setStrokes(previous => ({ ...previous, [mode]: value }))} />)}
          </>
        )}
        <SegmentedControl label="Scenes layout" value={layout} onChange={setLayout} className="scenes-layout-segments" dataAttribute="data-scenes-layout" options={layouts.map(item => ({ ...item, content: <LayoutIcon layout={item.value} /> }))} />
      </div>
    </div>
  );
  const content = <Suspense fallback={null}><Gallery layout={layout} {...(gallery === 'new' ? { tileSize, accent, theme, strokeWidth: strokes[theme], toolbar } : {})} /></Suspense>;
  return gallery === 'new' ? content : <>{toolbar}{content}</>;
}
