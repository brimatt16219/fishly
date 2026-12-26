import type { FishSpecies } from '../types.ts';

/** The one fish of the tray under the umbrella stand in the tidy flat on Gullwing Bar. */
export const TIDY_FLAT_FISH: readonly FishSpecies[] = [
  {
    id: 'furled-ray',
    name: 'Furled Ray',
    area: 'near-isles',
    rarity: 'common',
    hint: 'It opens in the rain. Indoors it is thought unlucky.',
    weight: { min: 0.3, max: 1.4 },
    pricePerKg: 14,
    look: {
      length: 0.4,
      depth: 0.2,
      girth: 0.9,
      peak: 0.24,
      snout: 0.35,
      stalk: 0.12,
      belly: 0.5,
      tail: { shape: 'fan', length: 0.2, spread: 0.07, edge: 0xc85a48 },
      dorsal: { shape: 'sail', from: 0.12, to: 0.7, height: 0.1, edge: 0xd4d0e4 },
      anal: { shape: 'sail', from: 0.2, to: 0.7, height: 0.08, edge: 0xd4d0e4 },
      pectoral: 0.3,
      pelvic: 0.1,
      eye: 0.16,
      colors: { back: 0x5c5870, side: 0x8c88a4, belly: 0xd4d0e4, fin: 0x74708c, eye: 0x241c18 },
      pattern: { kind: 'stripe', color: 0x34304c, amount: 0.8 },
    },
  },
];
