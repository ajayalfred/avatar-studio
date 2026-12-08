import { useEffect, useRef } from 'react';
import { FELT_CAST } from './cast.js';
import { FeltAvatar } from './FeltAvatar.jsx';
import { bindFeltGallery } from './controller.js';
import './felt.css';

export function FeltStudio() {
  const root = useRef(null);
  useEffect(() => bindFeltGallery(root.current), []);
  return <div ref={root} className="felt-studio">
    <div className="felt-avatar-viewport">
      <div className="felt-avatars" aria-label="Felt avatars">
        {FELT_CAST.map(({ avatar, index }) => <div key={avatar.id} className="felt-avatar">
          <div className="felt-stage"><FeltAvatar avatar={avatar} index={index} /></div>
          <div className="felt-label">{avatar.name}</div>
        </div>)}
      </div>
    </div>
  </div>;
}
