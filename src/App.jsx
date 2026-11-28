import { useEffect, useRef, useState } from 'react';
import catalog from './avatar/catalog.generated.json';
import { SegmentedControl } from './components/SegmentedControl.jsx';
import { FlatStudio } from './components/FlatStudio.jsx';
import { RotationGallery } from './components/RotationGallery.jsx';
import { GlowingOrbStudio } from './components/GlowingOrbStudio.jsx';
import { ScenesStudio } from './components/ScenesStudio.jsx';

const tabs = [
  { id: 'images', label: 'Images' },
  { id: 'rotations', label: '360° rotation' },
  { id: 'flat', label: 'Flat 2D' },
  { id: 'orbs', label: 'Glowing orb agent' },
  { id: 'scenes', label: 'Scenes' },
  { id: 'new-scenes', label: 'New Scenes' },
  { id: 'new-scenes-animated', label: 'New Scenes Animated' },
];
/** The app opens on New Scenes. Each tab has its own route, `#/<tab id>`, so it can be bookmarked and Back works. */
const DEFAULT_TAB = 'new-scenes';
const routeTab = () => {
  if (typeof window === 'undefined') return DEFAULT_TAB;
  const id = window.location.hash.replace(/^#\/?/, '');
  return tabs.some(item => item.id === id) ? id : DEFAULT_TAB;
};
function ThemeIcon({ dark }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{dark ? <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" /></>}</svg>;
}
export default function App() {
  const [tab, setRouteTab] = useState(routeTab);
  const [theme, setTheme] = useState('light');
  const tabButtons = useRef([]);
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
  function tabKey(event, index) {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault(); tabButtons.current[next]?.focus(); setTab(tabs[next].id);
  }
  return (
    <>
      <div ref={headerRef} className={`tabs-row${tab.startsWith('new-scenes') ? ' tabs-row--sticky' : ''}`}>
        <div role="tablist" aria-label="Avatar views">{tabs.map((item, index) => <button key={item.id} type="button" ref={element => { tabButtons.current[index] = element; }} id={`tab-${item.id}`} role="tab" aria-controls={`panel-${item.id}`} aria-selected={tab === item.id} tabIndex={tab === item.id ? 0 : -1} onClick={() => setTab(item.id)} onKeyDown={event => tabKey(event, index)}>{item.label}</button>)}</div>
        <h1 className="app-title">Omnitar Studio</h1>
        <SegmentedControl label="Color theme" value={theme} onChange={setTheme} className="theme-segments" options={['light', 'dark'].map(value => ({ value, label: `${value === 'light' ? 'Light' : 'Dark'} mode`, content: <ThemeIcon dark={value === 'dark'} /> }))} />
      </div>
      <main>
        <section id="panel-images" className="avatar-grid" role="tabpanel" aria-labelledby="tab-images" hidden={tab !== 'images'}>
          {catalog.images.map(image => <figure key={image.file}><img src={`${import.meta.env.BASE_URL}media/${image.file}`} alt={image.label} width="1536" height="1536" loading="lazy" /><figcaption>{image.label}</figcaption></figure>)}
        </section>
        <section id="panel-rotations" role="tabpanel" aria-labelledby="tab-rotations" hidden={tab !== 'rotations'}><RotationGallery active={tab === 'rotations'} /></section>
        <section id="panel-flat" role="tabpanel" aria-labelledby="tab-flat" hidden={tab !== 'flat'}><FlatStudio active={tab === 'flat'} theme={theme} /></section>
        <section id="panel-orbs" role="tabpanel" aria-labelledby="tab-orbs" hidden={tab !== 'orbs'}><GlowingOrbStudio active={tab === 'orbs'} /></section>
        <section id="panel-scenes" role="tabpanel" aria-labelledby="tab-scenes" hidden={tab !== 'scenes'}><ScenesStudio active={tab === 'scenes'} /></section>
        <section id="panel-new-scenes" role="tabpanel" aria-labelledby="tab-new-scenes" hidden={tab !== 'new-scenes'}><ScenesStudio active={tab === 'new-scenes'} gallery="new" theme={theme} /></section>
        <section id="panel-new-scenes-animated" role="tabpanel" aria-labelledby="tab-new-scenes-animated" hidden={tab !== 'new-scenes-animated'}><ScenesStudio active={tab === 'new-scenes-animated'} gallery="animated" theme={theme} /></section>
      </main>
    </>
  );
}
