import { lazy, Suspense, useId, useState } from 'react';
import { SegmentedControl } from './SegmentedControl.jsx';
import { DEFAULT_STROKES, SCENE_ACCENTS } from '../new-scenes/controls.js';

const galleries = {
  library: lazy(() => import('@omnitar/scenes').then(module => ({ default: module.ScenesGallery }))),
  animated: lazy(() => import('../new-scenes/animated/NewScenesAnimatedGallery.jsx').then(module => ({ default: module.NewScenesAnimatedGallery }))),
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

/** The two ink galleries share their layout and controls; settings persist on tab exit. */
export function ScenesStudio({ active, gallery = 'library', theme = 'light' }) {
  const isInkGallery = gallery === 'new' || gallery === 'animated';
  const [layout, setLayout] = useState(() => isInkGallery ? 'grid' : 'thread');
  const [tileSize, setTileSize] = useState(320);
  const [accent, setAccent] = useState(SCENE_ACCENTS[0].value);
  const [strokes, setStrokes] = useState(DEFAULT_STROKES);
  const [backdrop, setBackdrop] = useState(true);
  const Gallery = galleries[gallery];
  if (!active) return null;
  const toolbar = (
    <div className={`scenes-toolbar${isInkGallery ? ' scenes-toolbar--new' : ''}`}>
      <div className={isInkGallery ? 'new-scenes-controls' : undefined} role={isInkGallery ? 'group' : undefined} aria-label={isInkGallery ? (gallery === 'animated' ? 'New Scenes Animated controls' : 'New Scenes controls') : undefined}>
        {isInkGallery && (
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
            <button className="new-scenes-backdrop-toggle" type="button" role="switch" aria-label="Backdrop" aria-checked={backdrop} onClick={() => setBackdrop(previous => !previous)}>
              <span>Backdrop</span>
              <span className="new-scenes-switch-track" aria-hidden="true"><span className="new-scenes-switch-thumb" /></span>
            </button>
          </>
        )}
        <SegmentedControl label="Scenes layout" value={layout} onChange={setLayout} className="scenes-layout-segments" dataAttribute="data-scenes-layout" options={layouts.map(item => ({ ...item, content: <LayoutIcon layout={item.value} /> }))} />
      </div>
    </div>
  );
  const content = <Suspense fallback={null}><Gallery layout={layout} {...(isInkGallery ? { tileSize, accent, theme, strokeWidth: strokes[theme], backdrop, toolbar } : {})} /></Suspense>;
  return isInkGallery ? content : <>{toolbar}{content}</>;
}
