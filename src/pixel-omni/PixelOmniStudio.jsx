import { useEffect, useMemo, useState } from 'react';
import { PixelGridTile } from './PixelGridTile.jsx';
import { PixelSceneTile } from './PixelObjectTile.jsx';
import { PixelSizeControl } from './PixelSizeControl.jsx';
import { SegmentedControl } from '../components/SegmentedControl.jsx';
import { PixelOmniTile, PIXEL_EMOTIONS, PIXEL_SCENES } from '@omnitar/pixel';
import { avatars as readyAvatars } from '@omnitar/pixel/avatars';
import { FLAT_PIXEL_AVATARS as flatAvatars } from './flat-cast.js';
import { fitPrimaryPortrait } from './placement.js';
import { getPixelArtwork, createPixelIdentity, REPRESENTATIVE_SEEDS } from './generator.js';
import { FLAT_GROUP_CRITTERS, FLAT_GROUP_CRITTER_SEEDS, OTHER_GROUP_CRITTER_SEEDS, collectionPixelIdentity } from './collections.js';
import { portraitSeedHash } from './portrait-32.js';
import { PIXEL_OBJECTS } from './objects.js';
import './pixel-omni.css';
import { pixelSceneLabel } from './scene-labels.js';

function studioDefinition(identity) {
  const frames = { 16: fitPrimaryPortrait(getPixelArtwork(identity, 16), identity) };
  return { ...identity, frames };
}

const FLAT_PIXEL_AVATARS = flatAvatars.map(studioDefinition);
const allSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...FLAT_GROUP_CRITTER_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])];
const otherSeeds = allSeeds.filter(seed => !FLAT_GROUP_CRITTER_SEEDS.has(seed));
const gridReference = FLAT_PIXEL_AVATARS[0];
const sceneOptions = PIXEL_SCENES.slice(1);
const objectsById = new Map(PIXEL_OBJECTS.map(object => [object.id, object]));
const leadAvatarSeed = 'flat:starfish';
const leadPreviewRole = { seed: leadAvatarSeed, initials: 'L', label: 'Lead' };
const previewRoles = [
  { seed: 'flat:teardrop', initials: 'I', label: 'Investigator' },
  { seed: 'flat:blob', initials: 'RP', label: 'Reproducer' },
  { seed: 'recolor:flat:starfish:flat:four-petal-flower', initials: 'OP', label: 'Otto PR Reviewer' },
  { seed: 'flat:mochi', initials: 'FT', label: 'Feature Triager' },
  { seed: 'flat:circle', initials: 'FE', label: 'Frontend Engineer' },
  { seed: 'flat:squircle', initials: 'RV', label: 'Reviewer' },
  { seed: 'flat:capsule', initials: 'RR', label: 'Reliability Reviewer' },
];
const previewRolesBySeed = new Map([leadPreviewRole, ...previewRoles].map(role => [role.seed, role]));
const badgePositions = ['Left', 'Center', 'Right'].map(label => ({ value: label.toLowerCase(), label, content: label }));
const badgeColors = ['Light', 'Dark'].map(label => ({ value: label.toLowerCase(), label, content: label }));

function previewRole(avatar) {
  // Keep the examples from the mockup and give the rest of the gallery stable demo roles.
  return previewRolesBySeed.get(avatar.seed) ?? previewRoles[portraitSeedHash(avatar.seed) % previewRoles.length];
}

function PixelToggle({ label, checked, onClick }) {
  return <button type="button" className="pixel-omni-switch" role="switch" aria-label={label} aria-checked={checked} onClick={onClick}>
    <span>{label}</span>
    <span className="pixel-omni-switch-track" aria-hidden="true"><span className="pixel-omni-switch-thumb" /></span>
  </button>;
}

export function PixelOmniStudio({ theme = 'light' }) {
  const [seed, setSeed] = useState('agent-87');
  const [{ gallerySeed, density: selectedDensity }, setSelection] = useState({ gallerySeed: gridReference.seed, density: 32 });
  const [size, setSize] = useState(64);
  const [background, setBackground] = useState(false);
  const [showRoleInitials, setShowRoleInitials] = useState(false);
  const [badgePosition, setBadgePosition] = useState('right');
  const [badgeColor, setBadgeColor] = useState('light');
  const [emotion, setEmotion] = useState('default');
  const [scene, setScene] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all(allSeeds.map(createPixelIdentity)).then(icons => {
      if (!cancelled) setCatalog(new Map(icons.map(icon => [icon.seed, studioDefinition(collectionPixelIdentity(icon))])));
    }).catch(() => { if (!cancelled) setError('Could not load the pixel avatars. Please reload this page.'); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    createPixelIdentity(seed).then(icon => { if (!cancelled) setSelected(studioDefinition(collectionPixelIdentity(icon))); })
      .catch(() => { if (!cancelled) setError('Could not generate this avatar. Please try another seed.'); });
    return () => { cancelled = true; };
  }, [seed]);

  const isGrid = gallerySeed === 'grid';
  const object = objectsById.get(scene?.id);
  const showRoles = showRoleInitials && !object;
  const displayed = useMemo(() => {
    const flat = [...FLAT_PIXEL_AVATARS];
    if (catalog) for (const entry of FLAT_GROUP_CRITTERS) {
      const icon = catalog.get(entry.seed);
      const after = entry.after ? flat.findIndex(avatar => avatar.name === entry.after) : -1;
      flat.splice(after < 0 ? flat.length : after + 1, 0, icon);
    }
    return {
      flat,
      critters: catalog ? otherSeeds.map(s => catalog.get(s)) : [],
    };
  }, [catalog]);
  const identity = gallerySeed
    ? (selectedDensity === 32 ? readyAvatars : displayed.flat).find(avatar => avatar.seed === gallerySeed)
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
          const avatarRole = showRoles ? previewRole(icon) : undefined;
          return <button type="button" className="pixel-omni-card" key={icon.seed}
            aria-pressed={identity?.seed === icon.seed && selectedDensity === density}
            aria-label={label} aria-description={avatarRole?.label} onClick={() => {
              const tileSeed = density === 32 || flat || FLAT_GROUP_CRITTER_SEEDS.has(icon.seed) ? icon.seed : null;
              setSelection({ gallerySeed: tileSeed, density });
              if (!tileSeed) setSeed(icon.seed);
              setError('');
            }}>
            {density === 32
              ? <PixelOmniTile avatar={icon} size={size} background={background} scene={scene?.id} emotion={emotion}
                badge={avatarRole} badgePosition={badgePosition} badgeColor={badgeColor} theme={theme}
                lead={icon.seed === leadAvatarSeed} decorative />
              : <PixelSceneTile object={object} avatar={icon} size={size} background={background}
                badge={avatarRole} badgePosition={badgePosition} badgeColor={badgeColor} theme={theme}
                lead={icon.seed === leadAvatarSeed} decorative />}
            <span className="pixel-omni-card-name" data-avatar-name="">{icon.name}</span>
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
          {identity && (selectedDensity === 32
            ? <PixelOmniTile avatar={identity} size={160} background={background} scene={scene?.id} emotion={emotion} />
            : <PixelSceneTile object={object} avatar={identity} size={160} background={background} />)}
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
          <div className="pixel-omni-gallery-switches">
            <PixelToggle label="Tile background" checked={background} onClick={() => setBackground(value => !value)} />
            <PixelToggle label="Role initials" checked={showRoleInitials} onClick={() => setShowRoleInitials(value => !value)} />
            <div className="pixel-omni-option">
              <span>Badge position</span>
              <SegmentedControl label="Badge position" value={badgePosition} options={badgePositions} onChange={setBadgePosition} />
            </div>
            <div className="pixel-omni-option">
              <span>Badge color</span>
              <SegmentedControl label="Badge color" value={badgeColor} options={badgeColors} onChange={setBadgeColor} />
            </div>
          </div>
        </div>
      </div>
    </div>
    <section className="pixel-omni-gallery-scroll" aria-label="Pixel avatars" tabIndex={0}
      style={{ '--pixel-icon-size': `${size}px` }} aria-busy={!catalog}>
      {gallery(readyAvatars, '32 × 32 avatars', 32, true)}
      <hr className="pixel-omni-collection-divider" />
      {gallery(displayed.flat, '16 × 16 avatars', 16)}
      {!!displayed.flat.length && (!!displayed.critters.length || !catalog) && <hr className="pixel-omni-collection-divider" />}
      {gallery(displayed.critters, 'Other critters · 16 × 16', 16)}
      {!catalog && !error && <p className="pixel-omni-empty" role="status">Gathering the critters…</p>}
    </section>
  </div>;
}
