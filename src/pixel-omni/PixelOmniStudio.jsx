import { useEffect, useMemo, useState } from 'react';
import { PixelGridTile } from './PixelGridTile.jsx';
import { PixelSceneTile } from './PixelObjectTile.jsx';
import { PixelSizeControl } from './PixelSizeControl.jsx';
import { PIXEL_EMOTIONS } from '@omnitar/pixel';
import { originalAvatars as FLAT_PIXEL_AVATARS } from '@omnitar/pixel/avatars';
import { createPixelIdentity, REPRESENTATIVE_SEEDS } from '@omnitar/pixel/generator';
import { FLAT_GROUP_CRITTERS, FLAT_GROUP_CRITTER_SEEDS, OTHER_GROUP_CRITTER_SEEDS, collectionPixelIdentity } from './collections.js';
import { recolorPortrait32 } from './portrait-32.js';
import { hasAuthoredPortrait32 } from './portrait-density.js';
import { PIXEL_OBJECTS } from './objects.js';
import './pixel-omni.css';
import { pixelSceneLabel } from './scene-labels.js';

const omittedPortrait32Seeds = new Set(['flat:asymmetric-triangle']);
const portrait32Variants = new Map([
  ['flat:starfish', 'flat:four-petal-flower', 'Lilac'],
  ['flat:sun', 'agent-24'],
  ['flat:four-petal-flower', 'agent-13'],
  ['flat:circle', 'agent-8'],
  ['flat:blob', 'agent-33'],
  ['flat:mochi', 'agent-315'],
  ['flat:cloud', 'agent-36'],
  ['agent-48', 'agent-20'],
  ['agent-58', 'agent-48', 'Slate'],
  ['flat:rounded-diamond', 'agent-100', 'Garnet'],
  ['agent-100', 'agent-3'],
  ['flat:teardrop', 'agent-126'],
  ['flat:rounded-triangle', 'flat:sun', 'Amber'],
  ['flat:bean', 'agent-54', 'Jade'],
  ['flat:beveled-rectangle', 'agent-21'],
  ['flat:squircle', 'agent-5'],
  ['flat:wavy-cushion', 'agent-42'],
  ['flat:capsule', 'flat:three-arm-octopus', 'Mint'],
  ['flat:tall-hexagon', 'flat:ring'],
  ['flat:soft-hexagon', 'agent-249'],
  ['flat:stamp', 'flat:soft-hexagon', 'Topaz'],
  ['flat:three-arm-octopus', 'agent-92'],
  ['agent-26', 'flat:cloud', 'Lagoon'],
  ['agent-39', 'flat:soft-ticket'],
  ['agent-57', 'agent-39', 'Tangerine'],
  ['agent-44', 'agent-206'],
  ['agent-54', 'agent-84'],
  ['agent-4', 'agent-64', 'Umber'],
  ['flat:fan', 'agent-125'],
  ['agent-31', 'agent-114'],
  ['agent-10', 'agent-62'],
  ['agent-72', 'flat:wavy-cushion', 'Periwinkle'],
  ['agent-64', 'agent-418'],
].map(([seed, donorSeed, name]) => [seed, { donorSeed, name }]));
const allSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...FLAT_GROUP_CRITTER_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])];
const otherSeeds = allSeeds.filter(seed => !FLAT_GROUP_CRITTER_SEEDS.has(seed));
const gridReference = FLAT_PIXEL_AVATARS[0];
const sceneOptions = [...PIXEL_OBJECTS, { id: 'christmas', label: 'Christmas' }];

function portrait32Rank(avatar) {
  if (avatar.seed === gridReference.seed) return -1;
  // A fixed hash keeps the shuffle stable across reloads and catalog updates.
  let hash = 1769247851;
  for (const character of avatar.seed) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return Math.imul(hash ^ (hash >>> 16), 2246822519) >>> 0;
}

export function PixelOmniStudio() {
  const [seed, setSeed] = useState('agent-87');
  const [{ gallerySeed, density: selectedDensity }, setSelection] = useState({ gallerySeed: gridReference.seed, density: 32 });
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

  const isGrid = gallerySeed === 'grid';
  const christmas = scene?.id === 'christmas';
  const object = christmas ? null : scene;
  const displayed = useMemo(() => {
    const flat = [...FLAT_PIXEL_AVATARS];
    if (catalog) for (const entry of FLAT_GROUP_CRITTERS) {
      const icon = catalog.get(entry.seed);
      const after = entry.after ? flat.findIndex(avatar => avatar.name === entry.after) : -1;
      flat.splice(after < 0 ? flat.length : after + 1, 0, icon);
    }
    const bySeed = new Map(flat.map(avatar => [avatar.seed, avatar]));
    return {
      flat,
      ready: flat.filter(avatar => !omittedPortrait32Seeds.has(avatar.seed) && hasAuthoredPortrait32(avatar))
        .flatMap(avatar => {
          const variant = portrait32Variants.get(avatar.seed);
          const donor = bySeed.get(variant?.donorSeed) ?? catalog?.get(variant?.donorSeed);
          return donor ? [avatar, recolorPortrait32(avatar, donor, variant.name)] : [avatar];
        })
        .sort((left, right) => portrait32Rank(left) - portrait32Rank(right)),
      critters: catalog ? otherSeeds.map(s => catalog.get(s)) : [],
    };
  }, [catalog]);
  const identity = gallerySeed
    ? (selectedDensity === 32 ? displayed.ready : displayed.flat).find(avatar => avatar.seed === gallerySeed)
    : catalog?.get(seed) ?? (selected?.seed === seed ? selected : null);
  const isFlatGroup = Boolean(gallerySeed) || FLAT_GROUP_CRITTER_SEEDS.has(seed);

  function selectScene(item) {
    if (isGrid) setSelection({ gallerySeed: gridReference.seed, density: selectedDensity });
    setScene(item);
  }

  function gallery(icons, title, density, includeGrid = false) {
    return <section aria-label={title}>
      <h2 className="pixel-omni-group-title">{title}</h2>
      <div className="pixel-omni-grid">
        {includeGrid && <button type="button" className="pixel-omni-card" aria-pressed={isGrid}
          aria-label={`Grid, ${density} by ${density} usable cells`}
          onClick={() => { setSelection({ gallerySeed: 'grid', density }); setScene(null); setError(''); }}>
          <PixelGridTile avatar={gridReference} density={density} size={size} background={background} />
          <span className="pixel-omni-card-name">Grid</span>
        </button>}
        {icons.map(icon => {
          const flat = icon.kind === 'flat';
          const subject = object?.label ?? (flat ? `pixel ${icon.shape}` : '');
          const variant = flat || density === 32 ? `${density} × ${density}` : `seed ${icon.seed}`;
          const label = [icon.name, subject, variant].filter(Boolean).join(', ');
          return <button type="button" className="pixel-omni-card" key={icon.seed}
            aria-pressed={identity?.seed === icon.seed && selectedDensity === density}
            aria-label={label} onClick={() => {
              const tileSeed = density === 32 || flat || FLAT_GROUP_CRITTER_SEEDS.has(icon.seed) ? icon.seed : null;
              setSelection({ gallerySeed: tileSeed, density });
              if (!tileSeed) setSeed(icon.seed);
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
    <div className="pixel-omni-toolbar-row">
      <aside className="pixel-omni-builder" aria-label="Selected pixel avatar preview" tabIndex={0}>
        <div className="pixel-omni-hero" aria-busy={!isGrid && !identity}>
          {isGrid && <PixelGridTile avatar={gridReference} density={selectedDensity} size={160} background={background} />}
          {identity && <PixelSceneTile object={object} avatar={identity} density={selectedDensity} size={160} background={background}
            christmas={christmas} emotion={emotion} />}
        </div>
        <div className="pixel-omni-preview-heading">
          <h2 aria-live="polite">{object?.label ?? (isGrid ? 'Grid' : identity?.name || 'Finding your character…')}</h2>
          {isGrid && <p className="pixel-omni-hint">{selectedDensity} × {selectedDensity} cells · shaded padding</p>}
          {!isFlatGroup && <div className="pixel-omni-seed-row">
            <label className="pixel-omni-field">Seed
              <input value={seed} onChange={event => setSeed(event.target.value)} spellCheck="false" autoComplete="off" />
            </label>
            <button type="button" className="pixel-omni-button" onClick={() => setSeed(`agent-${crypto.getRandomValues(new Uint32Array(1))[0]}`)}>New seed</button>
          </div>}
        </div>
        {error && <p className="pixel-omni-error" role="alert">{error}</p>}
      </aside>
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
    </div>
    <section className="pixel-omni-gallery-scroll" aria-label="Pixel avatars" tabIndex={0}
      style={{ '--pixel-icon-size': `${size}px` }} aria-busy={!catalog}>
      {gallery(displayed.ready, '32 × 32 avatars', 32, true)}
      <hr className="pixel-omni-collection-divider" />
      {gallery(displayed.flat, '16 × 16 avatars', 16)}
      {!!displayed.flat.length && (!!displayed.critters.length || !catalog) && <hr className="pixel-omni-collection-divider" />}
      {gallery(displayed.critters, 'Other critters · 16 × 16', 16)}
      {!catalog && !error && <p className="pixel-omni-empty" role="status">Gathering the critters…</p>}
    </section>
  </div>;
}
