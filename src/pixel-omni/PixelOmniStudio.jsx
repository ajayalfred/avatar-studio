import { useEffect, useMemo, useState } from 'react';
import { SegmentedControl } from '../components/SegmentedControl.jsx';
import { PixelAvatar } from './PixelAvatar.jsx';
import { createPixelIdentity, downloadFile, pixelPng, pixelSvg, PIXEL_DETAILS, REPRESENTATIVE_SEEDS } from './generator.js';
import './pixel-omni.css';

const samples = Array.from({ length: 120 }, (_, i) => `agent-${i}`);
const allSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...samples])];

export function PixelOmniStudio() {
  const [seed, setSeed] = useState('agent-87');
  const [detail, setDetail] = useState(16);
  const [size, setSize] = useState(96);
  const [background, setBackground] = useState(true);
  const [collection, setCollection] = useState('species');
  const [search, setSearch] = useState('');
  const [catalog, setCatalog] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all(allSeeds.map(createPixelIdentity)).then(icons => {
      if (!cancelled) setCatalog(new Map(icons.map(icon => [icon.seed, icon])));
    }).catch(() => { if (!cancelled) setError('Could not load the pixel avatars. Please reload this page.'); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    createPixelIdentity(seed).then(icon => { if (!cancelled) setSelected(icon); })
      .catch(() => { if (!cancelled) setError('Could not generate this avatar. Please try another seed.'); });
    return () => { cancelled = true; };
  }, [seed]);

  const identity = selected?.seed === seed ? selected : null;
  const displayed = useMemo(() => {
    const seeds = collection === 'species' ? REPRESENTATIVE_SEEDS : samples;
    const query = search.trim().toLowerCase();
    return catalog ? seeds.map(s => catalog.get(s)).filter(icon => !query || `${icon.name} ${icon.seed}`.includes(query)) : [];
  }, [catalog, collection, search]);

  async function exportIcon(format) {
    if (!identity) return;
    setError(''); setExporting(true);
    try {
      const options = { detail, background };
      const blob = format === 'svg' ? new Blob([pixelSvg(identity, options)], { type: 'image/svg+xml' }) : await pixelPng(identity, options);
      const filename = seed.replace(/[^a-z0-9_-]+/gi, '-').slice(0, 80) || 'pixel-omni';
      downloadFile(blob, `${filename}-${detail}.${format}`);
    } catch (e) { setError(e.message); }
    finally { setExporting(false); }
  }

  return <div className="pixel-omni-studio">
    <section className="pixel-omni-builder" aria-label="Pixel avatar generator">
      <div className="pixel-omni-hero" aria-busy={!identity}>
        {identity && <PixelAvatar identity={identity} detail={detail} size={160} background={background} />}
      </div>
      <div className="pixel-omni-settings">
        <p className="pixel-omni-eyebrow">A LITTLE CHARACTER FOR EVERY AGENT</p>
        <h2 aria-live="polite">{identity?.name || 'Finding your character…'}</h2>
        <div className="pixel-omni-seed-row">
          <label className="pixel-omni-field">Seed
            <input value={seed} onChange={event => setSeed(event.target.value)} spellCheck="false" autoComplete="off" />
          </label>
          <button type="button" className="pixel-omni-button" onClick={() => setSeed(`agent-${crypto.getRandomValues(new Uint32Array(1))[0]}`)}>New seed</button>
        </div>
        <p className="pixel-omni-hint">Same seed, same little companion.</p>
        <div className="pixel-omni-options">
          <div className="pixel-omni-option"><span>Detail</span><SegmentedControl label="Pixel detail" value={detail} onChange={setDetail}
            options={PIXEL_DETAILS.map(value => ({ value, label: `${value} × ${value}`, content: `${value} × ${value}` }))} /></div>
          <button type="button" className="pixel-omni-button" aria-pressed={background} onClick={() => setBackground(value => !value)}>Tile background</button>
        </div>
        <div className="pixel-omni-exports">
          <button type="button" className="pixel-omni-button" disabled={!identity || exporting} onClick={() => exportIcon('svg')}>Download SVG</button>
          <button type="button" className="pixel-omni-button" disabled={!identity || exporting} onClick={() => exportIcon('png')}>Download PNG</button>
          {identity && <span className="pixel-omni-hint">68 critters · 12 colors</span>}
        </div>
        {error && <p className="pixel-omni-error" role="alert">{error}</p>}
      </div>
    </section>

    <section aria-label="Pixel avatar collection">
      <div className="pixel-omni-gallery-toolbar">
        <SegmentedControl label="Pixel collection" value={collection} onChange={setCollection} options={[
          { value: 'species', label: 'All 68 critters', content: 'All 68 critters' },
          { value: 'samples', label: '120 seed samples', content: '120 seed samples' },
        ]} />
        <div className="pixel-omni-gallery-tools">
          <label className="pixel-omni-search"><span className="pixel-omni-visually-hidden">Find a critter</span><input type="search" value={search} placeholder="Find a critter or color…" onChange={event => setSearch(event.target.value)} /></label>
          <div className="pixel-omni-option"><span>Size</span><SegmentedControl label="Pixel avatar display size" value={size} onChange={setSize}
            options={[48, 64, 96, 128].map(value => ({ value, label: `${value} pixels` }))} /></div>
        </div>
      </div>
      <div className="pixel-omni-grid" style={{ '--pixel-icon-size': `${size}px` }} aria-busy={!catalog}>
        {displayed.map(icon => <button type="button" className="pixel-omni-card" key={icon.seed} aria-pressed={seed === icon.seed}
          aria-label={`${icon.name}, seed ${icon.seed}`} onClick={() => { setSeed(icon.seed); setError(''); }}>
          <PixelAvatar identity={icon} detail={detail} size={size} background={background} decorative />
          <span className="pixel-omni-card-name">{icon.name}</span>
          <span className="pixel-omni-card-seed">{icon.seed}</span>
        </button>)}
      </div>
      {catalog && !displayed.length && <p className="pixel-omni-empty">No critters match “{search}”. Try a name like cat, robot, or pink.</p>}
      {!catalog && !error && <p className="pixel-omni-empty" role="status">Gathering the critters…</p>}
    </section>
  </div>;
}
