import type { FishSpecies } from '../types.ts';

/**
 * The fish of Emberjaw Caldera, so far one Common fish for each of its three
 * waters: enough for the place to be fished and tested (tasks 4.8 and 4.9).
 * Task 4.10 writes its seventeen, and may change or replace all three as long
 * as no player has caught one: an id that is in somebody's book stays.
 *
 * How and when each is caught is in `secret/emberjawCaldera.ts`.
 */
export const EMBERJAW_CALDERA_FISH: readonly FishSpecies[] = [
  {
    id: 'lukewarm-sprat',
    name: 'Lukewarm Sprat',
    area: 'emberjaw-caldera',
    rarity: 'common',
    hint: 'Pink about the gills, as from a very long bath.',
    weight: { min: 0.05, max: 0.4 },
    pricePerKg: 44,
    look: {
      length: 0.26,
      depth: 0.24,
      girth: 0.7,
      peak: 0.34,
      snout: 0.5,
      stalk: 0.2,
      belly: 0.6,
      tail: { shape: 'fork', length: 0.24, spread: 0.2, edge: 0xffd9c8 },
      dorsal: { shape: 'sail', from: 0.36, to: 0.6, height: 0.12, edge: 0xffd9c8 },
      anal: { shape: 'low', from: 0.6, to: 0.8, height: 0.06 },
      pectoral: 0.14,
      pelvic: 0.08,
      eye: 0.26,
      colors: { back: 0x4a505c, side: 0xe0887a, belly: 0xffe0d0, fin: 0xd8685a, eye: 0x1a2028 },
      pattern: { kind: 'stripe', color: 0xffb8a0, amount: 0.7 },
      marks: [{ color: 0xe0555c, from: 0.16, to: 0.24, rows: [1, 4] }],
    },
  },
  {
    id: 'clinkerfin',
    name: 'Clinkerfin',
    area: 'emberjaw-caldera',
    rarity: 'common',
    hint: 'Crusts over when it stops, so it seldom does.',
    weight: { min: 0.3, max: 1.8 },
    pricePerKg: 10,
    look: {
      length: 0.4,
      depth: 0.42,
      girth: 0.95,
      peak: 0.4,
      snout: 0.8,
      stalk: 0.28,
      belly: 0.5,
      tail: { shape: 'fan', length: 0.2, spread: 0.2, edge: 0xf79a3e },
      dorsal: { shape: 'steps', from: 0.2, to: 0.78, height: 0.14, edge: 0xf79a3e },
      anal: { shape: 'steps', from: 0.56, to: 0.8, height: 0.08, edge: 0xf79a3e },
      pectoral: 0.15,
      pelvic: 0.08,
      eye: 0.2,
      colors: { back: 0x241e24, side: 0x463a3a, belly: 0x8f3a34, fin: 0x463a3a, eye: 0xf6d04d },
      pattern: { kind: 'net', color: 0xf79a3e, amount: 0.8, rows: [0, 4] },
    },
  },
  {
    id: 'gulletglow',
    name: 'Gulletglow',
    area: 'emberjaw-caldera',
    rarity: 'common',
    hint: 'Swallowed long ago, and has made itself at home.',
    weight: { min: 0.5, max: 3 },
    pricePerKg: 6,
    look: {
      length: 0.6,
      depth: 0.16,
      girth: 0.9,
      peak: 0.3,
      snout: 0.7,
      stalk: 0.4,
      belly: 0.5,
      tail: { shape: 'fan', length: 0.1, spread: 0.09, edge: 0xf6d04d },
      dorsal: { shape: 'low', from: 0.3, to: 0.92, height: 0.06, edge: 0xf6d04d },
      anal: { shape: 'low', from: 0.5, to: 0.92, height: 0.05, edge: 0xf6d04d },
      pectoral: 0.1,
      pelvic: 0,
      eye: 0.3,
      colors: { back: 0xc8574a, side: 0xf79a3e, belly: 0xf6d04d, fin: 0xc24a3e, eye: 0x2a2018 },
      pattern: { kind: 'bars', color: 0xc8574a, amount: 7 },
    },
  },
];
