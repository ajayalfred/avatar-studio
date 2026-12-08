import catalog from '../avatar/catalog.generated.json' with { type: 'json' };

// Keep canonical indices so removing a Felt character preserves everyone
// else's independent expression and blink phase.
export const FELT_CAST = catalog.avatars
  .map((avatar, index) => ({ avatar, index }))
  .filter(({ avatar }) => avatar.id !== 'ring');
