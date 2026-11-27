import { lazy, Suspense, useState } from 'react';
import { SegmentedControl } from './SegmentedControl.jsx';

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

/** `gallery="library"` is the Scenes tab; `gallery="new"` is New Scenes, the work in progress. */
export function ScenesStudio({ active, gallery = 'library' }) {
  const [layout, setLayout] = useState(() => gallery === 'new' ? 'grid' : 'thread');
  const Gallery = galleries[gallery];
  if (!active) return null;
  return (
    <>
      <div className="scenes-toolbar">
        <SegmentedControl label="Scenes layout" value={layout} onChange={setLayout} className="scenes-layout-segments" dataAttribute="data-scenes-layout" options={layouts.map(item => ({ ...item, content: <LayoutIcon layout={item.value} /> }))} />
      </div>
      <Suspense fallback={null}><Gallery layout={layout} /></Suspense>
    </>
  );
}
