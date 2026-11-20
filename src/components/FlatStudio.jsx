import { memo, useEffect, useRef, useState } from 'react';
import catalog from '../avatar/catalog.generated.json';
import { Omnitar, OmnitarGroup } from '@omnitar/react';
import { createHuddleLayout } from '../avatar/huddle.js';
import { SegmentedControl } from './SegmentedControl.jsx';

// The package owns each stable SVG and its animation lifecycle; Studio owns cards and layout.
const AvatarCard = memo(function AvatarCard({ avatar, size, texture, theme, costume, eyes }) {
  return (
    <div className="flat-avatar" data-avatar-color={avatar.color}>
      <div className="flat-stage"><Omnitar avatar={avatar} size={size} material={texture} theme={theme} costume={costume} eyes={eyes} /></div>
      <div className="flat-label">{avatar.name}</div>
    </div>
  );
});

export function FlatStudio({ active, theme }) {
  const root = useRef(null);
  const controller = useRef(null);
  const layout = useRef(null);
  const [huddled, setHuddled] = useState(false);
  const [expression, setExpression] = useState(null);
  const [activity, setActivity] = useState(null);
  const [size, setSize] = useState(96);
  const [texture, setTexture] = useState('satin');
  const [costume, setCostume] = useState(null);
  const [eyes, setEyes] = useState('dark');

  useEffect(() => {
    const huddle = createHuddleLayout(root.current);
    layout.current = huddle;
    return () => { huddle.destroy(); layout.current = null; };
  }, []);
  useEffect(() => { layout.current?.setEnabled(huddled); }, [huddled]);

  function face(id) {
    controller.current?.express(id);
  }
  function toggleHuddle() {
    if (!huddled) setSize(48);
    setHuddled(!huddled);
  }
  return (
    <OmnitarGroup ref={controller} active={active} onExpressionChange={setExpression} onActivityChange={value => setActivity(value === 'planning' ? 'building' : value)}>
    <div
      id="flat-avatar-demo"
      ref={root}
      data-texture={texture}
      data-costume={costume || undefined}
      data-eyes={eyes}
      style={{ '--avatar-size': `${size}px`, '--felt-detail': size < 64 ? '.55' : size < 96 ? '.8' : '1' }}
    >
      <div className="flat-avatar-viewport" role={huddled ? 'region' : undefined} aria-label={huddled ? 'Huddle chat list' : undefined} tabIndex={huddled ? 0 : undefined}>
        <div className="flat-avatars">{catalog.avatars.map(avatar => <AvatarCard key={avatar.id} avatar={avatar} size={size} texture={texture} theme={theme} costume={costume} eyes={eyes} />)}</div>
      </div>
      <div className="flat-action-rows">
        <div className="flat-controls" role="group" aria-label="Avatar arrangement">
          <button type="button" data-avatar-huddle aria-pressed={huddled} onClick={toggleHuddle}>Huddle</button>
        </div>
        <div className="flat-body-action-scroll">
        <div className="flat-body-actions" role="group" aria-label="Movement actions for all avatars">
          {catalog.motions.filter(motion => motion.id !== 'random').map(motion => <button type="button" key={motion.id} data-flat-action={motion.id} onClick={() => controller.current?.play(motion.id)}>{motion.label}</button>)}
          <div className="flat-inline-controls" role="group" aria-label="Task activities for all avatars">
            {catalog.activities.map(item => (
              <button type="button" key={item.id} data-flat-activity={item.id} aria-pressed={activity === item.id} onClick={() => controller.current?.setActivity(activity === item.id ? null : item.id === 'building' ? 'planning' : item.id)}>{item.label}</button>
            ))}
          </div>
          <button type="button" data-flat-action="random" onClick={() => controller.current?.play('random')}>Random</button>
        </div></div>
        <div className="flat-face-action-scroll">
        <div className="flat-face-actions" role="group" aria-label="Facial actions for all avatars">
          {catalog.expressions.map(item => (
            <button type="button" key={item.id} aria-pressed={item.id === expression} data-flat-expression={item.id === 'look' ? undefined : item.id} data-flat-action={item.id === 'look' ? 'look' : undefined} onClick={() => face(item.id)}>{item.label}</button>
          ))}
        </div>
        </div>
        <div className="flat-costume-action-scroll">
          <div className="flat-appearance-actions">
            <div className="flat-costume-actions" role="group" aria-label="Costumes for all avatars">
              <span>Costumes</span>
              {catalog.costumes.map(item => (
                <button type="button" key={item.id} data-flat-costume={item.id} aria-pressed={costume === item.id} onClick={() => setCostume(costume === item.id ? null : item.id)}>{item.label}</button>
              ))}
            </div>
            <div className="flat-eye-controls">
              <span>Eyes</span>
              <SegmentedControl label="Eyes" value={eyes} onChange={setEyes} dataAttribute="data-avatar-eyes" options={catalog.eyeStyles.map(item => ({ value: item.id, label: item.label, content: item.label }))} />
            </div>
          </div>
        </div>
        <div className="flat-size-row">
          <span>Size</span>
          <SegmentedControl label="Avatar size in pixels" value={size} onChange={setSize} className="size-segments" dataAttribute="data-avatar-size" options={catalog.sizes.map(value => ({ value, label: `${value} pixels` }))} />
        </div>
        <div className="flat-texture-row">
          <span>Texture</span>
          <SegmentedControl label="Avatar texture" value={texture} onChange={setTexture} className="texture-segments" dataAttribute="data-avatar-texture" options={catalog.textures.map(value => ({ value, label: `${value} texture`, content: value[0].toUpperCase() + value.slice(1) }))} />
        </div>
      </div>
    </div>
    </OmnitarGroup>
  );
}
