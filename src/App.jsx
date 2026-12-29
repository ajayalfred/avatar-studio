import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import catalog from './avatar/catalog.generated.json';
import { SegmentedControl } from './components/SegmentedControl.jsx';
import { FlatStudio } from './components/FlatStudio.jsx';
import { RotationGallery } from './components/RotationGallery.jsx';
import { GlowingOrbStudio } from './components/GlowingOrbStudio.jsx';
import { ScenesStudio } from './components/ScenesStudio.jsx';
import { PageMenu } from './components/PageMenu.jsx';

const PixelOmniStudio = lazy(() => import('./pixel-omni/PixelOmniStudio.jsx').then(module => ({ default: module.PixelOmniStudio })));
const FeltStudio = lazy(() => import('./felt/FeltStudio.jsx').then(module => ({ default: module.FeltStudio })));

const tabs = [
  { id: 'images', label: 'Images' },
  { id: 'rotations', label: '360° rotation' },
  { id: 'flat', label: 'Flat 2D' },
  { id: 'felt', label: 'Felt' },
  { id: 'pixel-omni', label: 'Pixel Omni' },
  { id: 'orbs', label: 'Glowing orb agent' },
  { id: 'scenes', label: 'Scenes' },
  { id: 'new-scenes', label: 'New Scenes' },
  { id: 'new-scenes-animated', label: 'New Scenes Animated' },
];
/** First visits open Pixel Omni. Each page has its own route, `#/<tab id>`, so it can be bookmarked and Back works. */
const DEFAULT_TAB = 'pixel-omni';
const LAST_PAGE_KEY = 'omnitar-studio:last-page';
const routeTab = () => {
  if (typeof window === 'undefined') return DEFAULT_TAB;
  const id = window.location.hash.replace(/^#\/?/, '');
  if (id) return tabs.some(item => item.id === id) ? id : DEFAULT_TAB;
  try {
    const saved = window.localStorage.getItem(LAST_PAGE_KEY);
    if (tabs.some(item => item.id === saved)) return saved;
  } catch { /* Navigation also works when storage is unavailable. */ }
  return DEFAULT_TAB;
};
function ThemeIcon({ dark }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{dark ? <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" /></>}</svg>;
}
export default function App() {
  const [tab, setRouteTab] = useState(routeTab);
  const [theme, setTheme] = useState('light');
  const headerRef = useRef(null);
  useEffect(() => {
    const header = headerRef.current;
    const root = document.documentElement;
    const previous = root.style.getPropertyValue('--studio-header-height');
    const measure = () => root.style.setProperty('--studio-header-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    measure();
    const observer = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(measure) : null;
    observer?.observe(header);
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      if (previous) root.style.setProperty('--studio-header-height', previous);
      else root.style.removeProperty('--studio-header-height');
    };
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    try { window.localStorage.setItem(LAST_PAGE_KEY, tab); } catch { /* Storage can be disabled. */ }
  }, [tab]);
  useEffect(() => {
    const sync = () => setRouteTab(routeTab());
    if (window.location.hash !== `#/${routeTab()}`) window.history.replaceState(null, '', `#/${routeTab()}`);
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  function setTab(id) {
    if (window.location.hash !== `#/${id}`) window.location.hash = `/${id}`;
    setRouteTab(id);
  }
  return (
    <>
      <div ref={headerRef} className={`tabs-row${tab.startsWith('new-scenes') || tab === 'pixel-omni' ? ' tabs-row--sticky' : ''}`}>
        <PageMenu pages={tabs} value={tab} onChange={setTab} />
        <h1 className="app-title">OMNI <span className="app-title-studio">STUDIO</span></h1>
        <SegmentedControl label="Color theme" value={theme} onChange={setTheme} className="theme-segments" options={['light', 'dark'].map(value => ({ value, label: `${value === 'light' ? 'Light' : 'Dark'} mode`, content: <ThemeIcon dark={value === 'dark'} /> }))} />
      </div>
      <main>
        <section id="panel-images" className="avatar-grid" role="region" aria-labelledby="tab-images" hidden={tab !== 'images'}>
          {catalog.images.map(image => <figure key={image.file}><img src={`${import.meta.env.BASE_URL}media/${image.file}`} alt={image.label} width="1536" height="1536" loading="lazy" /><figcaption>{image.label}</figcaption></figure>)}
        </section>
        <section id="panel-rotations" role="region" aria-labelledby="tab-rotations" hidden={tab !== 'rotations'}><RotationGallery active={tab === 'rotations'} /></section>
        <section id="panel-flat" role="region" aria-labelledby="tab-flat" hidden={tab !== 'flat'}><FlatStudio active={tab === 'flat'} theme={theme} /></section>
        <section id="panel-felt" role="region" aria-labelledby="tab-felt" hidden={tab !== 'felt'}>
          {tab === 'felt' && <Suspense fallback={null}><FeltStudio /></Suspense>}
        </section>
        <section id="panel-pixel-omni" role="region" aria-labelledby="tab-pixel-omni" hidden={tab !== 'pixel-omni'}>
          {tab === 'pixel-omni' && <Suspense fallback={null}><PixelOmniStudio theme={theme} /></Suspense>}
        </section>
        <section id="panel-orbs" role="region" aria-labelledby="tab-orbs" hidden={tab !== 'orbs'}><GlowingOrbStudio active={tab === 'orbs'} /></section>
        <section id="panel-scenes" role="region" aria-labelledby="tab-scenes" hidden={tab !== 'scenes'}><ScenesStudio active={tab === 'scenes'} /></section>
        <section id="panel-new-scenes" role="region" aria-labelledby="tab-new-scenes" hidden={tab !== 'new-scenes'}><ScenesStudio active={tab === 'new-scenes'} gallery="new" theme={theme} /></section>
        <section id="panel-new-scenes-animated" role="region" aria-labelledby="tab-new-scenes-animated" hidden={tab !== 'new-scenes-animated'}><ScenesStudio active={tab === 'new-scenes-animated'} gallery="animated" theme={theme} /></section>
      </main>
    </>
  );
}
