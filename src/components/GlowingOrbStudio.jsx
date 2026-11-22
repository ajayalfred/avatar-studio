import { useEffect, useRef, useState } from 'react';
import { SegmentedControl } from './SegmentedControl.jsx';
import { OrbArtwork } from '../orb/OrbArtwork.jsx';
import { orbStates, orbVariants } from '../orb/design.js';
import { createOrbController } from '../orb/controller.js';

export function GlowingOrbStudio({ active }) {
  const root = useRef(null), controller = useRef(null);
  const [variantId, setVariantId] = useState('azure');
  const [state, setState] = useState('auto');
  const variant = orbVariants.find(item => item.id === variantId);
  useEffect(() => {
    controller.current = createOrbController(root.current);
    return () => { controller.current.destroy(); controller.current = null; };
  }, []);
  useEffect(() => { controller.current.setActive(active); }, [active]);
  useEffect(() => { controller.current.setState(state); }, [state]);
  return (
    <div className="orb-studio" ref={root}>
      <header className="orb-intro">
        <p className="orb-eyebrow">A little light, a little life</p>
        <h2>A glowing orb agent</h2>
        <p>A bright core, a soft halo, and two curious eyes. A small companion that speaks through movement and light.</p>
      </header>
      <div className="orb-state-bar">
        <span>State</span>
        <SegmentedControl label="Orb state" value={state} onChange={setState} className="orb-state-controls" options={[{ value: 'auto', label: 'Auto' }, ...orbStates.map(item => ({ value: item.id, label: item.label }))].map(item => ({ ...item, content: item.label }))} />
      </div>
      <div className="orb-workbench">
        <div className="orb-hero">
          <OrbArtwork variant={variant} />
          <div className="orb-readout"><strong>{variant.name}</strong><span>{state === 'auto' ? 'Auto cycle' : orbStates.find(item => item.id === state).label}</span></div>
        </div>
        <div className="orb-character">
          <h3>{variant.heading}</h3>
          <p>{variant.description}</p>
          <dl>{orbStates.map(item => <div key={item.id} className={state === item.id ? 'is-selected' : undefined}><dt>{item.label}</dt><dd>{item.description}</dd></div>)}</dl>
        </div>
      </div>
      <section className="orb-variant-section" aria-labelledby="orb-variants-heading">
        <div className="orb-section-heading"><h3 id="orb-variants-heading">Choose a glow</h3><p>Four different kinds of company.</p></div>
        <SegmentedControl label="Orb variant" value={variantId} onChange={setVariantId} className="orb-variants" dataAttribute="data-orb-variant" options={orbVariants.map(item => ({ value: item.id, label: `${item.name} orb`, content: <><OrbArtwork variant={item} decorative /><span className="orb-variant-name">{item.name}</span><span className="orb-variant-note">{item.note}</span></> }))} />
      </section>
      <section className="orb-every-state" aria-labelledby="orb-states-heading">
        <div className="orb-section-heading"><h3 id="orb-states-heading">Every state</h3><p>Each one loops on its own. Select one to take a closer look.</p></div>
        <div className="orb-states-grid">{orbStates.map(item => (
          <button type="button" key={item.id} aria-label={`Preview ${item.label.toLowerCase()}`} aria-pressed={state === item.id} onClick={() => setState(item.id)}>
            <OrbArtwork variant={variant} mode={item.id} decorative />
            <span className="orb-state-name">{item.label}</span><span className="orb-state-caption">{item.caption}</span>
          </button>
        ))}</div>
      </section>
    </div>
  );
}
