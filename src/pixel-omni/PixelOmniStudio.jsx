import { useEffect, useMemo, useState } from 'react';
import { SegmentedControl } from '../components/SegmentedControl.jsx';
import { PixelAvatar } from './PixelAvatar.jsx';
import { FLAT_PIXEL_AVATARS } from './flat-cast.js';
import { PIXEL_ACTIONS } from './activities.js';
import { createPixelIdentity, downloadFile, pixelPng, pixelSvg, PIXEL_DETAILS, REPRESENTATIVE_SEEDS } from './generator.js';
import './pixel-omni.css';

const samples = Array.from({ length: 120 }, (_, i) => `agent-${i}`);
const allSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...samples])];

export function PixelOmniStudio() {
  const [seed, setSeed] = useState('agent-87');
  const [detail, setDetail] = useState(16);
  const [flatId, setFlatId] = useState(FLAT_PIXEL_AVATARS[0].id);
  const [size, setSize] = useState(64);
  const [background, setBackground] = useState(true);
  const [action, setAction] = useState('default');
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

  const identity = flatId ? FLAT_PIXEL_AVATARS.find(avatar => avatar.id === flatId) : selected?.seed === seed ? selected : null;
  const displayed = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = icon => !query || `${icon.name} ${icon.seed} ${icon.shape || ''}`.toLowerCase().includes(query);
    return {
      flat: collection === 'species' ? FLAT_PIXEL_AVATARS.filter(matches) : [],
      critters: catalog ? (collection === 'species' ? REPRESENTATIVE_SEEDS : samples).map(s => catalog.get(s)).filter(matches) : [],
    };
  }, [catalog, collection, search]);

  function selectCollection(value) {
    if (value === collection) return;
    setCollection(value);
    setFlatId(value === 'species' ? FLAT_PIXEL_AVATARS[0].id : null);
    setSearch('');
    setError('');
  }

  async function exportIcon(format) {
    if (!identity) return;
    setError(''); setExporting(true);
    try {
      const options = { detail, background, action };
      const blob = format === 'svg' ? new Blob([pixelSvg(identity, options)], { type: 'image/svg+xml' }) : await pixelPng(identity, options);
      const filename = identity.kind === 'flat' ? `pixel-${identity.name.toLowerCase()}` : seed.replace(/[^a-z0-9_-]+/gi, '-').slice(0, 80) || 'pixel-omni';
      downloadFile(blob, `${filename}${action !== 'default' ? `-${action}` : ''}-${detail}.${format}`);
    } catch (e) { setError(e.message); }
    finally { setExporting(false); }
  }

  function gallery(icons, label) {
    return <div className="pixel-omni-grid" aria-label={label}>
      {icons.map(icon => <button type="button" className="pixel-omni-card" key={icon.seed} aria-pressed={identity?.seed === icon.seed}
        aria-label={icon.kind === 'flat' ? `${icon.name}, pixel ${icon.shape}` : `${icon.name}, seed ${icon.seed}`} onClick={() => { setFlatId(icon.kind === 'flat' ? icon.id : null); if (icon.kind !== 'flat') setSeed(icon.seed); setError(''); }}>
        <PixelAvatar identity={icon} detail={detail} size={size} background={background} action={action} decorative />
        <span className="pixel-omni-card-name">{icon.name}</span>
      </button>)}
    </div>;
  }

  return <div className="pixel-omni-studio">
    <section className="pixel-omni-builder" aria-label="Pixel avatar generator">
      <div className="pixel-omni-hero" aria-busy={!identity}>
        {identity && <PixelAvatar identity={identity} detail={detail} size={160} background={background} action={action} />}
      </div>
      <div className="pixel-omni-settings">
        <p className="pixel-omni-eyebrow">{flatId ? 'THE FLAT 2D CAST, ONE PIXEL AT A TIME' : 'A LITTLE CHARACTER FOR EVERY AGENT'}</p>
        <h2 aria-live="polite">{identity?.name || 'Finding your character…'}</h2>
        {flatId ? <p className="pixel-omni-hint">The same {identity.shape} and original color, with a little pixel personality.</p> : <><div className="pixel-omni-seed-row">
          <label className="pixel-omni-field">Seed
            <input value={seed} onChange={event => setSeed(event.target.value)} spellCheck="false" autoComplete="off" />
          </label>
          <button type="button" className="pixel-omni-button" onClick={() => setSeed(`agent-${crypto.getRandomValues(new Uint32Array(1))[0]}`)}>New seed</button>
        </div>
        <p className="pixel-omni-hint">Same seed, same little companion.</p></>}
        <div className="pixel-omni-options">
          <div className="pixel-omni-option"><span>Detail</span><SegmentedControl label="Pixel detail" value={detail} onChange={setDetail}
            options={PIXEL_DETAILS.map(value => ({ value, label: `${value} × ${value}`, content: `${value} × ${value}` }))} /></div>
          <button type="button" className="pixel-omni-background-switch" role="switch" aria-label="Tile background" aria-checked={background} onClick={() => setBackground(value => !value)}>
            <span>Tile background</span>
            <span className="pixel-omni-switch-track" aria-hidden="true"><span className="pixel-omni-switch-thumb" /></span>
          </button>
        </div>
        <div className="pixel-omni-action-row"><span className="pixel-omni-action-label">Scene</span>
        <div className="pixel-omni-action-buttons" role="group" aria-label="Scene">
          {PIXEL_ACTIONS.map(item => <button type="button" key={item.id} className="pixel-omni-button" aria-pressed={action === item.id}
            onClick={() => setAction(value => value === item.id ? 'default' : item.id)}>{item.label}</button>)}
        </div></div>
        <div className="pixel-omni-exports">
          <button type="button" className="pixel-omni-button" disabled={!identity || exporting} onClick={() => exportIcon('svg')}>Download SVG</button>
          <button type="button" className="pixel-omni-button" disabled={!identity || exporting} onClick={() => exportIcon('png')}>Download PNG</button>
          {identity && <span className="pixel-omni-hint">{flatId ? '25 Flat 2D avatars' : '68 critters · 12 colors'}</span>}
        </div>
        {error && <p className="pixel-omni-error" role="alert">{error}</p>}
      </div>
    </section>

    <section aria-label="Pixel avatar collection">
      <div className="pixel-omni-gallery-toolbar">
        <SegmentedControl label="Pixel collection" value={collection} onChange={selectCollection} options={[
          { value: 'species', label: 'All 68 critters', content: 'All 68 critters' },
          { value: 'samples', label: '120 seed samples', content: '120 seed samples' },
        ]} />
        <div className="pixel-omni-gallery-tools">
          <label className="pixel-omni-search"><span className="pixel-omni-visually-hidden">Find an avatar</span><input type="search" value={search} placeholder="Find an avatar, critter or color…" onChange={event => setSearch(event.target.value)} /></label>
          <div className="pixel-omni-option"><span>Size</span><SegmentedControl label="Pixel avatar display size" value={size} onChange={setSize}
            options={[24, 32, 48, 64, 96, 128].map(value => ({ value, label: `${value} pixels` }))} /></div>
        </div>
      </div>
      <div style={{ '--pixel-icon-size': `${size}px` }} aria-busy={!catalog}>
        {collection === 'species' && gallery(displayed.flat, 'Flat 2D avatars')}
        {!!displayed.flat.length && (!!displayed.critters.length || !catalog) && <hr className="pixel-omni-collection-divider" />}
        {gallery(displayed.critters, collection === 'species' ? '68 critters' : '120 seed samples')}
      </div>
      {catalog && !displayed.flat.length && !displayed.critters.length && <p className="pixel-omni-empty">No avatars match “{search}”. Try Otto, cat, or pink.</p>}
      {!catalog && !error && <p className="pixel-omni-empty" role="status">Gathering the critters…</p>}
    </section>
  </div>;
}
