'use client';

import { forwardRef } from 'react';
import { PixelRoleBadge } from '../../../src/pixel-omni/PixelRoleBadge.jsx';
import { PixelOmni } from './PixelOmni.jsx';

export const PixelOmniTile = forwardRef(function PixelOmniTile({
  avatar, size = 64, scene = 'default', badge, badgePosition = 'right', badgeColor = 'light',
  theme = 'light', lead = false, 'aria-label': label, ...props
}, ref) {
  const visibleBadge = scene === 'default' || scene === 'christmas' ? badge : undefined;
  const avatarLabel = visibleBadge?.label ? avatar.name + ', ' + visibleBadge.label : undefined;
  return <span className="pixel-omni-scene-tile" style={{ display: 'inline-block', position: 'relative', flex: 'none', width: size, height: size }}>
    <PixelOmni ref={ref} avatar={avatar} size={size} scene={scene} aria-label={label ?? avatarLabel} {...props} />
    <PixelRoleBadge badge={visibleBadge} position={badgePosition} color={badgeColor} theme={theme} lead={lead} />
  </span>;
});
