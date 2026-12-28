import type { FishLook, FishSpecies } from '../types.ts';

/**
 * What lives in the sea of clouds under the Dangles (task 5.123.4), and is caught from a punt on
 * it (`danglesPunts.ts`): white, soft, and not much bothered. How and when each is caught is in
 * `secret/dangles.ts`.
 */
const area = 'the-dangles';
const NONE = { kind: 'none', color: 0x000000, amount: 0 } as const;

const plain: FishLook = {
  length: 0.5,
  depth: 0.4,
  girth: 0.7,
  peak: 0.4,
  snout: 0.42,
  stalk: 0.24,
  belly: 0.5,
  tail: { shape: 'fan', length: 0.18, spread: 0.16 },
  dorsal: { shape: 'low', from: 0.3, to: 0.72, height: 0.1 },
  anal: { shape: 'low', from: 0.62, to: 0.8, height: 0.06 },
  pectoral: 0.14,
  pelvic: 0.08,
  eye: 0.18,
  colors: { back: 0xc8d4ec, side: 0xeaf0fa, belly: 0xffffff, fin: 0xd8e2f4, eye: 0x2c3854 },
  pattern: NONE,
};

export const DANGLES_CLOUD_FISH: readonly FishSpecies[] = [
  {
    id: 'woolgatherer',
    name: 'Woolgatherer',
    area,
    rarity: 'common',
    hint: 'It has its mind on something else, and most of it in your punt.',
    fact: 'To go woolgathering once meant to walk the hedges for wool that sheep had left there.',
    weight: { min: 0.3, max: 1.5 },
    pricePerKg: 14.6,
    look: {
      ...plain,
      length: 0.42,
      depth: 0.52,
      girth: 0.95,
      snout: 0.6,
      hump: { at: 0.4, height: 0.12, reach: 0.24 },
      dorsal: { shape: 'steps', from: 0.2, to: 0.78, height: 0.12 },
      colors: { back: 0xe4e8f4, side: 0xf8faff, belly: 0xffffff, fin: 0x6c7088, eye: 0x20242c },
    },
  },
  {
    id: 'fair-weather-friend',
    name: 'Fair-Weather Friend',
    area,
    rarity: 'uncommon',
    hint: 'Delighted to see you. At the first drop it has an appointment.',
    fact: 'Small heaped clouds with flat feet mean that the weather will hold for a few hours.',
    weight: { min: 0.6, max: 3 },
    pricePerKg: 17.8,
    look: {
      ...plain,
      length: 0.5,
      depth: 0.44,
      tail: { shape: 'fork', length: 0.2, spread: 0.18 },
      dorsal: { shape: 'sail', from: 0.3, to: 0.64, height: 0.14 },
      colors: { back: 0x58a8e0, side: 0xa8dcf8, belly: 0xffffff, fin: 0xffd46c, eye: 0x1c2c44 },
      pattern: { kind: 'spots', color: 0xffffff, amount: 0.4 },
    },
  },
  {
    id: 'silver-lining',
    name: 'Silver Lining',
    area,
    rarity: 'rare',
    hint: 'Every cloud has one. This one had it until just now.',
    fact: 'A cloud shines at its rim because thin mist bends the light of the sun around itself.',
    weight: { min: 3, max: 14 },
    pricePerKg: 13.8,
    look: {
      ...plain,
      length: 0.86,
      depth: 0.24,
      girth: 0.5,
      snout: 0.3,
      tail: { shape: 'sickle', length: 0.2, spread: 0.18, edge: 0xffffff },
      dorsal: { shape: 'low', from: 0.18, to: 0.88, height: 0.09, edge: 0xffffff },
      anal: { shape: 'low', from: 0.4, to: 0.86, height: 0.08, edge: 0xffffff },
      colors: { back: 0x48546c, side: 0x74849c, belly: 0xe8f0f8, fin: 0x5c6c88, eye: 0xf4f8ff },
      pattern: { kind: 'stripe', color: 0xf4faff, amount: 1 },
    },
  },
  {
    id: 'cloud-nine',
    name: 'Cloud Nine',
    area,
    rarity: 'epic',
    hint: 'There are eight others. They are said to be quite nice as well.',
    fact: 'The clouds that tower highest can reach some twelve miles up, higher than any airliner flies.',
    weight: { min: 15, max: 66 },
    pricePerKg: 9.1,
    look: {
      ...plain,
      length: 1.05,
      depth: 0.56,
      girth: 0.95,
      snout: 0.62,
      hump: { at: 0.34, height: 0.16, reach: 0.26 },
      tail: { shape: 'fan', length: 0.2, spread: 0.24, edge: 0xffe0a8 },
      dorsal: { shape: 'steps', from: 0.16, to: 0.84, height: 0.16, edge: 0xffe0a8 },
      pectoral: 0.24,
      eye: 0.09,
      colors: { back: 0xf4b8d0, side: 0xffe0e8, belly: 0xffffff, fin: 0xffc8a0, eye: 0x4c2c54 },
      pattern: { kind: 'spots', color: 0xffffff, amount: 0.5 },
    },
  },
];
