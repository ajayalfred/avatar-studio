import { useEffect, useMemo, useState } from 'react';
import { SegmentedControl } from '../components/SegmentedControl.jsx';
import { PixelSizeControl } from './PixelSizeControl.jsx';
import { PixelOmni, PixelOmniSpeech, PIXEL_SCENES as PIXEL_ACTIONS, PIXEL_EMOTIONS } from '@omnitar/pixel';
import { originalAvatars as FLAT_PIXEL_AVATARS } from '@omnitar/pixel/avatars';
import { createPixelIdentity, REPRESENTATIVE_SEEDS } from '@omnitar/pixel/generator';
import { FLAT_GROUP_CRITTERS, FLAT_GROUP_CRITTER_SEEDS, OTHER_GROUP_CRITTER_SEEDS, collectionPixelIdentity } from './collections.js';
import './pixel-omni.css';
import { pixelSceneLabel } from './scene-labels.js';

const allSeeds = [...new Set([...REPRESENTATIVE_SEEDS, ...FLAT_GROUP_CRITTER_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])];

export function PixelOmniStudio({theme = 'light'}) {
  const [seed, setSeed] = useState('agent-87');
  const [flatId, setFlatId] = useState(FLAT_PIXEL_AVATARS[0].id);
  const [size, setSize] = useState(40);
  const [background, setBackground] = useState(false);
  const [action, setAction] = useState('default');
  const [emotion, setEmotion] = useState('default');
  const [speech, setSpeech] = useState(false);
  const [speechShimmer, setSpeechShimmer] = useState(true);
  const [speechPosition, setSpeechPosition] = useState('top');
  const [message, setMessage] = useState('Let’s polish the workflow canvas. Engineer, check the interactions. Research, flag anything confusing.');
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

  function gallery(icons, label) {
    return <div className="pixel-omni-grid" aria-label={label}>
      {icons.map(icon => <button type="button" className="pixel-omni-card" key={icon.seed} aria-pressed={identity?.seed === icon.seed}
        aria-label={icon.kind === 'flat' ? `${icon.name}, pixel ${icon.shape}` : `${icon.name}, seed ${icon.seed}`} onClick={() => { setFlatId(icon.kind === 'flat' ? icon.id : null); if (icon.kind !== 'flat') setSeed(icon.seed); setError(''); }}>
        <PixelOmni avatar={icon} detail={16} size={size} background={background} scene={action} emotion={emotion} transition="dissolve" />
        <span className="pixel-omni-card-name">{icon.name}</span>
      </button>)}
    </div>;
  }

  return <div className="pixel-omni-studio">
    <section className="pixel-omni-collection" aria-label="Pixel avatar collection">
      <div className="pixel-omni-gallery-toolbar">
        <div className="pixel-omni-action-row">
          <span className="pixel-omni-action-label">Emotion</span>
          <div className="pixel-omni-action-buttons" role="group" aria-label="Emotion">
            {PIXEL_EMOTIONS.map(item => <button type="button" key={item.id} className="pixel-omni-button" aria-pressed={emotion === item.id}
              aria-label={item.label}
              onClick={() => setEmotion(value => value === item.id ? 'default' : item.id)}>{item.label}</button>)}
          </div>
        </div>
        <div className="pixel-omni-action-row">
          <span className="pixel-omni-action-label">Scene</span>
          <div className="pixel-omni-action-buttons" role="group" aria-label="Scene">
            {PIXEL_ACTIONS.map(item => <button type="button" key={item.id} className="pixel-omni-button" aria-pressed={action === item.id}
              aria-label={item.label}
              onClick={() => setAction(value => value === item.id ? 'default' : item.id)}>{pixelSceneLabel(item)}</button>)}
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
        {gallery(displayed.flat, 'Flat 2D avatars')}
        {!!displayed.flat.length && (!!displayed.critters.length || !catalog) && <hr className="pixel-omni-collection-divider" />}
        {gallery(displayed.critters, 'Other critters')}
        {!catalog && !error && <p className="pixel-omni-empty" role="status">Gathering the critters…</p>}
      </div>
    </section>

    <aside className="pixel-omni-builder" aria-label="Pixel avatar generator" tabIndex={0}>
      <div className="pixel-omni-settings">
        <div className="pixel-omni-preview-heading">
          <p className="pixel-omni-eyebrow">{isFlatGroup ? 'PRIMARY GROUP' : 'OTHER CRITTERS'}</p>
          <h2 aria-live="polite">{identity?.name || 'Finding your character…'}</h2>
          {!isFlatGroup && <div className="pixel-omni-seed-row">
            <label className="pixel-omni-field">Seed
              <input value={seed} onChange={event => setSeed(event.target.value)} spellCheck="false" autoComplete="off" />
            </label>
            <button type="button" className="pixel-omni-button" onClick={() => setSeed(`agent-${crypto.getRandomValues(new Uint32Array(1))[0]}`)}>New seed</button>
          </div>}
        </div>
        <div className="pixel-omni-hero" aria-busy={!identity}>
          {identity && <PixelOmniSpeech avatar={identity} detail={16} size={160} background={background} scene={action} emotion={emotion} transition="dissolve"
            message={speech ? message : ''} messageShimmer={speechShimmer} speechPosition={speechPosition} speechTheme={theme} />}
        </div>
        <div className="pixel-omni-preview-footer">
          <div className="pixel-omni-speech-options">
            <div className="pixel-omni-options">
              <button type="button" className="pixel-omni-background-switch" role="switch" aria-label="Speech bubble" aria-checked={speech} onClick={() => setSpeech(value => !value)}>
                <span>Speech bubble</span><span className="pixel-omni-switch-track" aria-hidden="true"><span className="pixel-omni-switch-thumb" /></span>
              </button>
              <button type="button" className="pixel-omni-background-switch" role="switch" aria-label="Text shimmer" aria-checked={speechShimmer} disabled={!speech} onClick={() => setSpeechShimmer(value => !value)}>
                <span>Text shimmer</span><span className="pixel-omni-switch-track" aria-hidden="true"><span className="pixel-omni-switch-thumb" /></span>
              </button>
            </div>
            {speech && <>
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
          {error && <p className="pixel-omni-error" role="alert">{error}</p>}
        </div>
      </div>
    </aside>
  </div>;
}
