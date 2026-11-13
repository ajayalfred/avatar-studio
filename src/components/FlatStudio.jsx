import { memo, useEffect, useRef, useState } from 'react';
import catalog from '../avatar/catalog.generated.json';
import { createFlatAvatarController } from '../avatar/controller.js';
import { SegmentedControl } from './SegmentedControl.jsx';

// These trusted, build-generated SVGs remain stable while the controller animates paths.
const AvatarCard = memo(function AvatarCard({ avatar }) {
  return (
    <div className="flat-avatar">
      <div className="flat-stage" dangerouslySetInnerHTML={{ __html: avatar.svg }} />
      <div className="flat-label">{avatar.name}</div>
    </div>
  );
});

export function FlatStudio({ active }) {
  const root = useRef(null);
  const controller = useRef(null);
  const [expression, setExpression] = useState(null);
  const [size, setSize] = useState(128);
  const [texture, setTexture] = useState('flat');

  useEffect(() => {
    const instance = createFlatAvatarController(root.current, { onExpressionChange: setExpression });
    controller.current = instance;
    return () => { instance.destroy(); controller.current = null; };
  }, []);
  useEffect(() => {
    if (active) controller.current?.activate();
    else controller.current?.deactivate();
  }, [active]);

  function face(id) {
    if (id === 'look') controller.current?.play('look');
    else controller.current?.express(id);
  }
  return (
    <div
      id="flat-avatar-demo"
      ref={root}
      data-texture={texture}
      style={{ '--avatar-size': `${size}px`, '--felt-detail': size < 64 ? '.55' : size < 96 ? '.8' : '1' }}
    >
      <div className="flat-avatar-viewport">
        <div className="flat-avatars">{catalog.avatars.map(avatar => <AvatarCard key={avatar.id} avatar={avatar} />)}</div>
      </div>
      <div className="flat-action-rows">
        <div className="flat-controls" role="group" aria-label="Movement actions for all avatars">
          {catalog.motions.map(motion => <button type="button" key={motion.id} data-flat-action={motion.id} onClick={() => controller.current?.play(motion.id)}>{motion.label}</button>)}
        </div>
        <div className="flat-controls" role="group" aria-label="Facial actions for all avatars">
          {catalog.expressions.map(item => (
            <button type="button" key={item.id} aria-pressed={item.id === expression} data-flat-expression={item.id === 'look' ? undefined : item.id} data-flat-action={item.id === 'look' ? 'look' : undefined} onClick={() => face(item.id)}>{item.label}</button>
          ))}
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
  );
}
