import type { FishSpecies, PaintedBand } from '../types.ts';

const LAMP = 0xffe0a0;
const GLASS = 0xcfdcf6;

/** Small lamps, one behind another along a body. */
const lamps = (count: number, from: number, to: number): PaintedBand[] =>
  Array.from({ length: count }, (_, i) => {
    const every = (to - from) / count;
    const at = from + every * i;
    return { color: LAMP, from: at, to: at + every * 0.42, rows: [1, 3] as const, glows: true };
  });

/**
 * The four fish of the Room Below, a page that nobody is told of. They live in
 * the one water under Lanternquay, where the long riddle ends.
 */
export const ROOM_BELOW_FISH: readonly FishSpecies[] = [
  {
    id: 'wick-minnow',
    name: 'Wick Minnow',
    area: 'room-below',
    rarity: 'common',
    hint: 'Somebody has just put it out. It is still a little warm.',
    weight: { min: 0.01, max: 0.09 },
    pricePerKg: 212,
    look: {
      length: 0.16,
      depth: 0.22,
      girth: 0.7,
      peak: 0.3,
      snout: 0.6,
      stalk: 0.12,
      belly: 0.5,
      tail: { shape: 'fan', length: 0.2, spread: 0.12, edge: LAMP },
      dorsal: null,
      anal: null,
      pectoral: 0.16,
      pelvic: 0,
      eye: 0.2,
      colors: { back: 0x2f3448, side: 0xe9e2d0, belly: 0xf6eedf, fin: 0xe08a50, eye: 0x120e14 },
      pattern: { kind: 'none', color: 0xffffff, amount: 0 },
      marks: [
        { color: LAMP, from: 0.84, to: 1, glows: true },
        { color: 0x2f3448, from: 0.72, to: 0.84 },
      ],
    },
  },
  {
    id: 'stair-loach',
    name: 'Stair Loach',
    area: 'room-below',
    rarity: 'uncommon',
    hint: 'It lies on one step and thinks about the next.',
    fact: 'Weather loaches grow restless before a storm. People once kept them to tell it.',
    weight: { min: 0.1, max: 0.9 },
    pricePerKg: 50,
    look: {
      length: 0.46,
      depth: 0.14,
      girth: 0.9,
      peak: 0.2,
      snout: 0.9,
      stalk: 0.2,
      belly: 0.7,
      tail: { shape: 'fan', length: 0.12, spread: 0.1 },
      dorsal: { shape: 'low', from: 0.45, to: 0.7, height: 0.06 },
      anal: null,
      pectoral: 0.14,
      pelvic: 0.08,
      eye: 0.12,
      colors: { back: 0x5a6a78, side: 0x98a8a4, belly: 0xdfe6e0, fin: 0x6d7f80, eye: 0x120e14 },
      pattern: { kind: 'bars', color: 0x48585e, amount: 6 },
      spine: [
        [0.5, 0.3],
        [0.16, 0.3],
        [0.1, -0.3],
        [-0.5, -0.3],
      ],
      parts: [
        {
          part: 'feelers',
          at: 0.03,
          up: -0.6,
          way: 'forward',
          pairs: 2,
          length: 0.12,
          thick: 0.02,
          color: 0xdfe6e0,
          bend: 40,
        },
      ],
    },
  },
  {
    id: 'roofslater',
    name: 'Roofslater',
    area: 'room-below',
    rarity: 'epic',
    hint: 'Count the slates. Then look away, and count again.',
    fact: 'Most fish have rings in their ear stones, one for each year, as trees have.',
    weight: { min: 3, max: 18 },
    pricePerKg: 26,
    look: {
      length: 0.95,
      depth: 0.24,
      girth: 1.9,
      peak: 0.45,
      snout: 1,
      stalk: 0.5,
      belly: 0.3,
      swim: 'still',
      tail: { shape: 'none', length: 0.02, spread: 0.02 },
      dorsal: null,
      anal: null,
      pectoral: 0,
      pelvic: 0,
      eye: 0.12,
      eyesAt: { along: 0.05, up: 0.3 },
      colors: { back: 0x4a6078, side: 0x3f5a7a, belly: 0x8a94a0, fin: 0x2c3a4c, eye: 0xffe0a0 },
      pattern: { kind: 'bars', color: 0x2c3a4c, amount: 8 },
      marks: [
        { color: GLASS, from: 0.16, to: 0.19, rows: [0, 1], glows: true },
        { color: 0x6f86b8, from: 0.46, to: 0.58, rows: [0, 1] },
      ],
      parts: [
        { part: 'legs', pairs: 7, from: 0.14, to: 0.86, length: 0.2, color: 0x8a94a0 },
        {
          part: 'feelers',
          at: 0.02,
          up: 0.3,
          way: 'forward',
          pairs: 2,
          length: 0.42,
          thick: 0.018,
          color: 0xcfdcf6,
          bend: 50,
        },
      ],
    },
  },
  {
    id: 'longvigil',
    name: 'Longvigil',
    area: 'room-below',
    rarity: 'mythic',
    hint: 'Forty small lamps in procession. All of them are one fish.',
    weight: { min: 40, max: 160 },
    pricePerKg: 56,
    look: {
      length: 5.2,
      depth: 0.055,
      girth: 0.8,
      peak: 0.15,
      snout: 0.8,
      stalk: 0.3,
      belly: 0.5,
      swim: 'side',
      tail: { shape: 'none', length: 0.02, spread: 0.02 },
      dorsal: { shape: 'low', from: 0.06, to: 0.98, height: 0.02 },
      anal: null,
      pectoral: 0.03,
      pelvic: 0,
      eye: 0.3,
      eyesAt: { along: 0.02, up: 0.2 },
      colors: { back: 0x1c2438, side: 0x2c3a58, belly: 0x3f4f7a, fin: 0x6f86b8, eye: 0xffffff },
      pattern: { kind: 'none', color: 0xffffff, amount: 0 },
      marks: [{ color: GLASS, from: 0, to: 0.045, glows: true }, ...lamps(14, 0.08, 0.98)],
      spine: [
        [0.5, -0.06],
        [0.3, 0.07],
        [0.08, -0.06],
        [-0.14, 0.07],
        [-0.34, -0.05],
        [-0.5, 0.05],
      ],
    },
  },
];
