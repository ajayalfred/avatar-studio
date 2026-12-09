import { useEffect, useMemo, useState } from 'react';
import { SegmentedControl } from '../components/SegmentedControl.jsx';
import { PixelOmniSpeech, PIXEL_SCENES as PIXEL_ACTIONS, PIXEL_DETAILS } from '@omnitar/pixel';
import { originalAvatars as FLAT_PIXEL_AVATARS } from '@omnitar/pixel/avatars';
import { createPixelIdentity, REPRESENTATIVE_SEEDS } from '@omnitar/pixel/generator';
import { pixelPng, pixelSvg } from '@omnitar/pixel/export';
import { FLAT_GROUP_CRITTERS, FLAT_GROUP_CRITTER_SEEDS, OTHER_GROUP_CRITTER_SEEDS, collectionPixelIdentity } from './collections.js';
import { downloadFile } from './export-artwork.js';
import './pixel-omni.css';

const allSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...FLAT_GROUP_CRITTER_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])];
const flatGroupSize = FLAT_PIXEL_AVATARS.length + FLAT_GROUP_CRITTERS.length;

export function PixelOmniStudio({theme = 'light'}) {
  const [seed, setSeed] = useState('agent-87');
  const [detail, setDetail] = useState(16);
  const [flatId, setFlatId] = useState(FLAT_PIXEL_AVATARS[0].id);
  const [size, setSize] = useState(48);
  const [background, setBackground] = useState(false);
  const [action, setAction] = useState('default');
  const [transition, setTransition] = useState('dissolve');
  const [speech, setSpeech] = useState(true);
  const [speechShimmer, setSpeechShimmer] = useState(true);
  const [speechPosition, setSpeechPosition] = useState('top');
  const [gallerySpeech, setGallerySpeech] = useState(false);
  const [message, setMessage] = useState('Let’s polish the workflow canvas. Engineer, check the interactions. Research, flag anything confusing.');
  const [search, setSearch] = useState('');
  const [catalog, setCatalog] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all(allSeeds.map(createPixelIdentity)).then(icons => {
      if (!cancelled) setCatalog(new Map(icons.map(icon => [icon.seed, collectionPixelIdentity(icon)])));
    }).catch(() => { if (!cancelled) setError('Could not load the pixel avatars. Please reload this page.'); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    createPixelIdentity(seed).then(icon => { if (!cancelled) setSelected(collectionPixelIdentity(icon)); })
      .catch(() => { if (!cancelled) setError('Could not generate this avatar. Please try another seed.'); });
    return () => { cancelled = true; };
  }, [seed]);

  const identity = flatId ? FLAT_PIXEL_AVATARS.find(avatar => avatar.id === flatId) : catalog?.get(seed) ?? (selected?.seed === seed ? selected : null);
  const isFlatGroup = Boolean(flatId) || FLAT_GROUP_CRITTER_SEEDS.has(seed);
  const displayed = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = icon => !query || `${icon.name} ${icon.originalName || ''} ${icon.seed} ${icon.shape || ''}`.toLowerCase().includes(query);
    const flat = [...FLAT_PIXEL_AVATARS];
    if (catalog) for (const entry of FLAT_GROUP_CRITTERS) {
      const icon = catalog.get(entry.seed);
      const after = entry.after ? flat.findIndex(avatar => avatar.name === entry.after) : -1;
      flat.splice(after < 0 ? flat.length : after + 1, 0, icon);
    }
    const otherSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])].filter(seed => !FLAT_GROUP_CRITTER_SEEDS.has(seed));
    return {
      flat: flat.filter(matches),
      critters: catalog ? otherSeeds.map(s => catalog.get(s)).filter(matches) : [],
    };
  }, [catalog, search]);

  async function exportIcon(format) {
    if (!identity) return;
    setError(''); setExporting(true);
    try {
      const options = { detail, background, scene: action };
      const blob = format === 'svg' ? new Blob([pixelSvg(identity, options)], { type: 'image/svg+xml' }) : await pixelPng(identity, options);
      const filename = identity.kind === 'flat' ? `pixel-${identity.name.toLowerCase()}` : seed.replace(/[^a-z0-9_-]+/gi, '-').slice(0, 80) || 'pixel-omni';
      downloadFile(blob, `${filename}${action !== 'default' ? `-${action}` : ''}-${detail}.${format}`);
    } catch (e) { setError(e.message); }
    finally { setExporting(false); }
  }

  function gallery(icons, label) {
    return <div className={`pixel-omni-grid${gallerySpeech ? ' pixel-omni-grid--speech' : ''}`} data-speech-position={speechPosition} aria-label={label}>
      {icons.map(icon => <button type="button" className="pixel-omni-card" key={icon.seed} aria-pressed={identity?.seed === icon.seed}
        aria-label={icon.kind === 'flat' ? `${icon.name}, pixel ${icon.shape}` : `${icon.name}, seed ${icon.seed}`} onClick={() => { setFlatId(icon.kind === 'flat' ? icon.id : null); if (icon.kind !== 'flat') setSeed(icon.seed); setError(''); }}>
        <PixelOmniSpeech avatar={icon} detail={detail} size={size} background={background} scene={action} transition={transition}
          message={gallerySpeech ? message : ''} messageShimmer={speechShimmer} messageMaxWidth={220}
          speechPosition={speechPosition} speechTheme={theme} decorative />
        <span className="pixel-omni-card-name">{icon.name}</span>
      </button>)}
    </div>;
  }

  return <div className="pixel-omni-studio">
    <section className="pixel-omni-builder" aria-label="Pixel avatar generator">
      <div className={`pixel-omni-hero${speech ? ' pixel-omni-hero--speech' : ''}`} aria-busy={!identity}>
        {identity && <PixelOmniSpeech avatar={identity} detail={detail} size={160} background={background} scene={action} transition={transition}
          message={speech ? message : ''} messageShimmer={speechShimmer} speechPosition={speechPosition} speechTheme={theme} />}
      </div>
      <div className="pixel-omni-settings">
        <p className="pixel-omni-eyebrow">{isFlatGroup ? 'PRIMARY GROUP' : 'OTHER CRITTERS'}</p>
        <h2 aria-live="polite">{identity?.name || 'Finding your character…'}</h2>
        {!isFlatGroup && <div className="pixel-omni-seed-row">
          <label className="pixel-omni-field">Seed
            <input value={seed} onChange={event => setSeed(event.target.value)} spellCheck="false" autoComplete="off" />
          </label>
          <button type="button" className="pixel-omni-button" onClick={() => setSeed(`agent-${crypto.getRandomValues(new Uint32Array(1))[0]}`)}>New seed</button>
        </div>}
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
          <button type="button" className="pixel-omni-button" aria-pressed={gallerySpeech}
            onClick={() => setGallerySpeech(value => !value)}>Speech bubble</button>
        </div></div>
        <div className="pixel-omni-options"><div className="pixel-omni-option"><span>Transition</span>
          <SegmentedControl label="Scene transition" value={transition} onChange={setTransition} options={[
            { value: 'dissolve', label: 'Dissolve', content: 'Dissolve' },
            { value: 'beam', label: 'Beam', content: 'Beam' },
          ]} />
        </div></div>
        <div className="pixel-omni-speech-options">
          <div className="pixel-omni-options">
            <button type="button" className="pixel-omni-background-switch" role="switch" aria-label="Speech bubble" aria-checked={speech} onClick={() => setSpeech(value => !value)}>
              <span>Speech bubble</span><span className="pixel-omni-switch-track" aria-hidden="true"><span className="pixel-omni-switch-thumb" /></span>
            </button>
            <button type="button" className="pixel-omni-background-switch" role="switch" aria-label="Text shimmer" aria-checked={speechShimmer} disabled={!speech && !gallerySpeech} onClick={() => setSpeechShimmer(value => !value)}>
              <span>Text shimmer</span><span className="pixel-omni-switch-track" aria-hidden="true"><span className="pixel-omni-switch-thumb" /></span>
            </button>
          </div>
          {(speech || gallerySpeech) && <>
            <div className="pixel-omni-options">
              <div className="pixel-omni-option"><span>Speech bubble position</span>
                <SegmentedControl label="Speech bubble position" value={speechPosition} onChange={setSpeechPosition}
                  options={['top','right','bottom','left'].map(value=>({value,label:value[0].toUpperCase()+value.slice(1)}))} />
              </div>
            </div>
            <label className="pixel-omni-field pixel-omni-message-field">Message
              <textarea value={message} onChange={event => setMessage(event.target.value)} rows={3} placeholder="What should this avatar say?" />
            </label>
          </>}
        </div>
        <div className="pixel-omni-exports">
          <button type="button" className="pixel-omni-button" disabled={!identity || exporting} onClick={() => exportIcon('svg')}>Download SVG</button>
          <button type="button" className="pixel-omni-button" disabled={!identity || exporting} onClick={() => exportIcon('png')}>Download PNG</button>
          {identity && <span className="pixel-omni-hint">{isFlatGroup ? `${flatGroupSize} Flat 2D avatars` : '68 critters · 12 colors'}</span>}
        </div>
        {error && <p className="pixel-omni-error" role="alert">{error}</p>}
      </div>
    </section>

    <section aria-label="Pixel avatar collection">
      <div className="pixel-omni-gallery-toolbar">
        <h3 className="pixel-omni-collection-title">All critters</h3>
        <div className="pixel-omni-gallery-tools">
          <label className="pixel-omni-search"><span className="pixel-omni-visually-hidden">Find an avatar</span><input type="search" value={search} placeholder="Find an avatar, critter or color…" onChange={event => setSearch(event.target.value)} /></label>
          <div className="pixel-omni-option"><span>Size</span><SegmentedControl label="Pixel avatar display size" value={size} onChange={setSize}
            options={[24, 32, 40, 48, 64, 96, 128].map(value => ({ value, label: `${value} pixels` }))} /></div>
        </div>
      </div>
      <div style={{ '--pixel-icon-size': `${size}px` }} aria-busy={!catalog}>
        {gallery(displayed.flat, 'Flat 2D avatars')}
        {!!displayed.flat.length && (!!displayed.critters.length || !catalog) && <hr className="pixel-omni-collection-divider" />}
        {gallery(displayed.critters, 'Other critters')}
      </div>
      {catalog && !displayed.flat.length && !displayed.critters.length && <p className="pixel-omni-empty">No avatars match “{search}”. Try Otto, cat, or pink.</p>}
      {!catalog && !error && <p className="pixel-omni-empty" role="status">Gathering the critters…</p>}
    </section>
  </div>;
}
