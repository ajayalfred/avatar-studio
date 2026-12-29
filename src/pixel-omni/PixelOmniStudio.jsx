import { useEffect, useMemo, useState } from 'react';
import { PixelGridTile } from './PixelGridTile.jsx';
import { PixelSceneTile } from './PixelObjectTile.jsx';
import { PixelSizeControl } from './PixelSizeControl.jsx';
import { PIXEL_EMOTIONS } from '@omnitar/pixel';
import { originalAvatars as FLAT_PIXEL_AVATARS } from '@omnitar/pixel/avatars';
import { createPixelIdentity, REPRESENTATIVE_SEEDS } from '@omnitar/pixel/generator';
import { FLAT_GROUP_CRITTERS, FLAT_GROUP_CRITTER_SEEDS, OTHER_GROUP_CRITTER_SEEDS, collectionPixelIdentity } from './collections.js';
import { authoredPortraits32 } from './first-row-32.js';
import { PIXEL_OBJECTS } from './objects.js';
import './pixel-omni.css';
import { pixelSceneLabel } from './scene-labels.js';

const allSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...FLAT_GROUP_CRITTER_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])];
const gridReference = FLAT_PIXEL_AVATARS[0];
const readyAvatars = FLAT_PIXEL_AVATARS.filter(avatar => authoredPortraits32.has(avatar.id));
const sceneOptions = [...PIXEL_OBJECTS, { id: 'christmas', label: 'Christmas' }];

export function PixelOmniStudio() {
  const [seed, setSeed] = useState('agent-87');
  const [{ flatId, density: selectedDensity }, setSelection] = useState({ flatId: gridReference.id, density: 32 });
  const [size, setSize] = useState(64);
  const [background, setBackground] = useState(false);
  const [emotion, setEmotion] = useState('default');
  const [scene, setScene] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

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

  const isGrid = flatId === 'grid';
  const christmas = scene?.id === 'christmas';
  const object = christmas ? null : scene;
  const identity = flatId ? FLAT_PIXEL_AVATARS.find(avatar => avatar.id === flatId) : catalog?.get(seed) ?? (selected?.seed === seed ? selected : null);
  const isFlatGroup = Boolean(flatId) || FLAT_GROUP_CRITTER_SEEDS.has(seed);
  const displayed = useMemo(() => {
    const flat = [...FLAT_PIXEL_AVATARS];
    if (catalog) for (const entry of FLAT_GROUP_CRITTERS) {
      const icon = catalog.get(entry.seed);
      const after = entry.after ? flat.findIndex(avatar => avatar.name === entry.after) : -1;
      flat.splice(after < 0 ? flat.length : after + 1, 0, icon);
    }
    const otherSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])].filter(seed => !FLAT_GROUP_CRITTER_SEEDS.has(seed));
    return {
      flat,
      critters: catalog ? otherSeeds.map(s => catalog.get(s)) : [],
    };
  }, [catalog]);

  function selectScene(item) {
    if (isGrid) setSelection({ flatId: gridReference.id, density: selectedDensity });
    setScene(item);
  }

  function gallery(icons, title, density, includeGrid = false) {
    return <section aria-label={title}>
      <h2 className="pixel-omni-group-title">{title}</h2>
      <div className="pixel-omni-grid">
        {includeGrid && <button type="button" className="pixel-omni-card" aria-pressed={isGrid}
          aria-label={`Grid, ${density} by ${density} usable cells`}
          onClick={() => { setSelection({ flatId: 'grid', density }); setScene(null); setError(''); }}>
          <PixelGridTile avatar={gridReference} density={density} size={size} background={background} />
          <span className="pixel-omni-card-name">Grid</span>
        </button>}
        {icons.map(icon => {
          const flat = icon.kind === 'flat';
          const subject = object?.label ?? (flat ? `pixel ${icon.shape}` : '');
          const variant = flat ? `${density} × ${density}` : `seed ${icon.seed}`;
          const label = [icon.name, subject, variant].filter(Boolean).join(', ');
          return <button type="button" className="pixel-omni-card" key={icon.seed}
            aria-pressed={identity?.seed === icon.seed && selectedDensity === density}
            aria-label={label} onClick={() => {
              setSelection({ flatId: flat ? icon.id : null, density });
              if (!flat) setSeed(icon.seed);
              setError('');
            }}>
            <PixelSceneTile object={object} avatar={icon} density={density} size={size} background={background}
              christmas={christmas} emotion={emotion} decorative />
            <span className="pixel-omni-card-name">{icon.name}</span>
          </button>;
        })}
      </div>
    </section>;
  }

  return <div className="pixel-omni-studio">
    <section className="pixel-omni-collection" aria-label="Pixel avatar collection">
      <div className="pixel-omni-gallery-toolbar">
        <div className="pixel-omni-action-row">
          <span className="pixel-omni-action-label">Emotion</span>
          <div className="pixel-omni-action-buttons" role="group" aria-label="Emotion">
            {PIXEL_EMOTIONS.map(item => <button type="button" key={item.id} className="pixel-omni-button" aria-pressed={!object && emotion === item.id}
              aria-label={item.label}
              onClick={() => {
                setEmotion(!object && emotion === item.id ? 'default' : item.id);
                if (object) setScene(null);
              }}>{item.label}</button>)}
          </div>
        </div>
        <div className="pixel-omni-action-row">
          <span className="pixel-omni-action-label">Scenes</span>
          <div className="pixel-omni-action-buttons" role="group" aria-label="Scenes">
            <button type="button" className="pixel-omni-button" aria-pressed={!scene} onClick={() => setScene(null)}>Avatars</button>
            {sceneOptions.map(item => <button type="button" key={item.id} className="pixel-omni-button"
              aria-label={item.label} aria-pressed={scene === item} onClick={() => selectScene(item)}>{pixelSceneLabel(item)}</button>)}
          </div>
        </div>
        <div className="pixel-omni-gallery-tools">
          <div className="pixel-omni-option pixel-omni-size-option"><span>Size</span><PixelSizeControl value={size} onChange={setSize} /></div>
          <button type="button" className="pixel-omni-background-switch" role="switch" aria-label="Tile background" aria-checked={background} onClick={() => setBackground(value => !value)}>
            <span>Tile background</span>
            <span className="pixel-omni-switch-track" aria-hidden="true"><span className="pixel-omni-switch-thumb" /></span>
          </button>
        </div>
      </div>
      <div className="pixel-omni-gallery-scroll" role="region" aria-label="Pixel avatars" tabIndex={0}
        style={{ '--pixel-icon-size': `${size}px` }} aria-busy={!catalog}>
        {gallery(readyAvatars, '32 × 32 avatars', 32, true)}
        <hr className="pixel-omni-collection-divider" />
        {gallery(displayed.flat, '16 × 16 avatars', 16)}
        {!!displayed.flat.length && (!!displayed.critters.length || !catalog) && <hr className="pixel-omni-collection-divider" />}
        {gallery(displayed.critters, 'Other critters · 16 × 16', 16)}
        {!catalog && !error && <p className="pixel-omni-empty" role="status">Gathering the critters…</p>}
      </div>
    </section>

    <aside className="pixel-omni-builder" aria-label="Pixel avatar generator" tabIndex={0}>
      <div className="pixel-omni-settings">
        <div className="pixel-omni-preview-heading">
          <p className="pixel-omni-eyebrow">{object ? identity?.name : isFlatGroup ? 'PRIMARY GROUP' : 'OTHER CRITTERS'}</p>
          <h2 aria-live="polite">{object?.label ?? (isGrid ? 'Grid' : identity?.name || 'Finding your character…')}</h2>
          {isGrid && <p className="pixel-omni-hint">{selectedDensity} × {selectedDensity} cells · shaded padding</p>}
          {!isFlatGroup && <div className="pixel-omni-seed-row">
            <label className="pixel-omni-field">Seed
              <input value={seed} onChange={event => setSeed(event.target.value)} spellCheck="false" autoComplete="off" />
            </label>
            <button type="button" className="pixel-omni-button" onClick={() => setSeed(`agent-${crypto.getRandomValues(new Uint32Array(1))[0]}`)}>New seed</button>
          </div>}
        </div>
        <div className="pixel-omni-hero" aria-busy={!isGrid && !identity}>
          {isGrid && <PixelGridTile avatar={gridReference} density={selectedDensity} size={160} background={background} />}
          {identity && <PixelSceneTile object={object} avatar={identity} density={selectedDensity} size={160} background={background}
            christmas={christmas} emotion={emotion} />}
        </div>
        {error && <p className="pixel-omni-error" role="alert">{error}</p>}
      </div>
    </aside>
  </div>;
}
