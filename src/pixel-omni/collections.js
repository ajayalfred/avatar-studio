// User-selected additions to the Flat 2D gallery. Preserve seed artwork except
// Sundae's explicit cone refinement in seeded-refinements.js:
// gallery membership must not change species ordering or generator identities.
export const FLAT_GROUP_CRITTERS = Object.freeze([
  { seed: 'agent-3', name: 'Quill', originalName: 'gray puffer' },
  { seed: 'agent-2', name: 'Sundae', originalName: 'red icecream' },
  { seed: 'agent-4', name: 'Juno', originalName: 'purple jellyfish' },
  { seed: 'agent-10', name: 'Amie', originalName: 'teal heart' },
  { seed: 'agent-14', name: 'Pogo', originalName: 'yellow pumpkin' },
  { seed: 'agent-23', name: 'Peep', originalName: 'gray chick' },
  { seed: 'agent-26', name: 'Inky', originalName: 'lime octopus' },
  { seed: 'agent-27', name: 'Nibbles', originalName: 'yellow hamster' },
  { seed: 'agent-29', name: 'Hattie', originalName: 'pink hippo' },
  { seed: 'agent-31', name: 'Cora', originalName: 'orange heart' },
  { seed: 'agent-33', name: 'Bubbles', originalName: 'yellow potion' },
  { seed: 'agent-36', name: 'Rivet', originalName: 'brown robot' },
  { seed: 'agent-37', name: 'Ducky', originalName: 'sky duck' },
  { seed: 'agent-38', name: 'Rory', originalName: 'red hamster' },
  { seed: 'agent-39', name: 'Tango', originalName: 'orange octopus' },
  { seed: 'agent-40', name: 'Pomme', originalName: 'blue apple' },
  { seed: 'agent-44', name: 'Boo', originalName: 'purple ghost' },
  { seed: 'agent-48', name: 'Misty', originalName: 'gray cloud' },
  { seed: 'agent-52', name: 'Stella', originalName: 'gray star' },
  { seed: 'agent-54', name: 'Wisp', originalName: 'teal ghost' },
  { seed: 'agent-64', name: 'Roary', originalName: 'brown lion' },
  { seed: 'agent-58', name: 'Gooey', originalName: 'teal slime' },
  { seed: 'agent-57', name: 'Ollie', originalName: 'sky octopus' },
  { seed: 'agent-72', name: 'Axel', originalName: 'pink axolotl' },
  { seed: 'agent-62', name: 'Vixie', originalName: 'pink fox' },
  { seed: 'agent-100', name: 'Ruby', originalName: 'red gem' },
].map(Object.freeze));

// Named critters outside the primary group retain their labels and public imports.
export const OTHER_NAMED_CRITTERS = Object.freeze([
  { seed: 'agent-6', name: 'Fizz', originalName: 'sky potion' },
].map(Object.freeze));

export const FLAT_GROUP_CRITTER_SEEDS = new Set(FLAT_GROUP_CRITTERS.map(icon => icon.seed));
// Pink Hedgehog came from the seed study, so retain it in the lower gallery too.
export const OTHER_GROUP_CRITTER_SEEDS = Object.freeze(['agent-81']);

export function collectionPixelIdentity(identity) {
  const entry = FLAT_GROUP_CRITTERS.find(icon => icon.seed === identity.seed)
    || OTHER_NAMED_CRITTERS.find(icon => icon.seed === identity.seed);
  if (!entry) return identity;
  return { ...identity, name: entry.name, originalName: entry.originalName };
}
