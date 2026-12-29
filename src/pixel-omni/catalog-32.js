import { FLAT_PIXEL_AVATARS } from './flat-cast.js';
import { FLAT_GROUP_CRITTERS, collectionPixelIdentity } from './collections.js';
import { createPixelIdentity, getPixelArtwork } from './generator.js';
import { portraitSeedHash, recolorPortrait32 } from './portrait-32.js';
import { getPortraitDensity, hasAuthoredPortrait32 } from './portrait-density.js';

const omittedPortrait32Seeds = new Set(['flat:asymmetric-triangle', 'flat:cloud']);
const portrait32Variants = new Map([
  ['flat:starfish', 'flat:four-petal-flower', 'Lilac'],
  ['flat:sun', 'agent-24'],
  ['flat:four-petal-flower', 'agent-13'],
  ['flat:circle', 'agent-8'],
  ['flat:blob', 'agent-33'],
  ['flat:mochi', 'agent-315'],
  ['agent-48', 'agent-20'],
  ['agent-58', 'agent-48', 'Slate'],
  ['flat:rounded-diamond', 'agent-100', 'Garnet'],
  ['agent-100', 'agent-3'],
  ['flat:teardrop', 'agent-126'],
  ['flat:rounded-triangle', 'flat:sun', 'Amber'],
  ['flat:bean', 'agent-54', 'Jade'],
  ['flat:beveled-rectangle', 'agent-21'],
  ['flat:squircle', 'agent-5'],
  ['flat:wavy-cushion', 'agent-42'],
  ['flat:capsule', 'flat:three-arm-octopus', 'Mint'],
  ['flat:tall-hexagon', 'flat:ring'],
  ['flat:soft-hexagon', 'agent-249'],
  ['flat:stamp', 'flat:soft-hexagon', 'Topaz'],
  ['flat:three-arm-octopus', 'agent-92'],
  ['agent-26', 'flat:cloud', 'Lagoon'],
  ['agent-39', 'flat:soft-ticket'],
  ['agent-57', 'agent-39', 'Tangerine'],
  ['agent-44', 'agent-206'],
  ['agent-54', 'agent-84'],
  ['agent-4', 'agent-64', 'Umber'],
  ['flat:fan', 'agent-125'],
  ['agent-31', 'agent-114'],
  ['agent-10', 'agent-62'],
  ['agent-72', 'flat:wavy-cushion', 'Periwinkle'],
  ['agent-64', 'agent-418'],
].map(([seed, donorSeed, name]) => [seed, { donorSeed, name }]));

function portrait32Rank(avatar) {
  return avatar.seed === 'flat:starfish' ? -1 : portraitSeedHash(avatar.seed);
}

// Materialize the gallery's authored grid at build time, including the named recolors.
export async function buildPortraitCatalog32() {
  const seeds = new Set([...FLAT_GROUP_CRITTERS.map(entry => entry.seed),
    ...[...portrait32Variants.values()].map(variant => variant.donorSeed)]);
  const identities = new Map(FLAT_PIXEL_AVATARS.map(avatar => [avatar.seed, avatar]));
  await Promise.all([...seeds].filter(seed => !identities.has(seed)).map(async seed => {
    identities.set(seed, collectionPixelIdentity(await createPixelIdentity(seed)));
  }));
  const primary = [...FLAT_PIXEL_AVATARS, ...FLAT_GROUP_CRITTERS.map(entry => identities.get(entry.seed))];
  return primary.filter(avatar => !omittedPortrait32Seeds.has(avatar.seed) && hasAuthoredPortrait32(avatar))
    .flatMap(avatar => {
      const variant = portrait32Variants.get(avatar.seed);
      return variant ? [avatar, recolorPortrait32(avatar, identities.get(variant.donorSeed), variant.name)] : [avatar];
    })
    .sort((left, right) => portrait32Rank(left) - portrait32Rank(right))
    .map(avatar => {
      const { frames, portraitSeed, ...identity } = avatar;
      const { artwork } = getPortraitDensity(getPixelArtwork(avatar, 16), 32, avatar);
      return { ...identity, artwork };
    });
}
