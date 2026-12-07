// Compatibility adapter for local callers; Studio consumes @omnitar/pixel directly.
import { PixelOmni } from '@omnitar/pixel';
import { getPixelArtwork } from './generator.js';

const definitions = new WeakMap();
export function PixelAvatar({ identity, action = 'default', size = 96, ...props }) {
  if (!definitions.has(identity)) definitions.set(identity, {
    ...identity, frames: Object.fromEntries([16, 12, 8].map(detail => [detail, getPixelArtwork(identity, detail)])),
  });
  return <PixelOmni {...props} avatar={definitions.get(identity)} size={size} scene={action} />;
}
