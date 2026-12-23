import type { FishSpecies, Habitat } from '../types.ts';

const DARK_EYE = 0x1a2028;

/** The page's waters, which are the hunts, by their ids (`hunts.ts`). */
export const GREAT_WATERS: readonly Habitat[] = [
  { id: 'long-lantern', name: 'Round Lanternquay' },
  { id: 'yawnshell', name: "Coral Steps' lagoon" },
  { id: 'hum-below', name: 'Out in the open sea' },
];

/**
 * The great fish of the hunts, on a page of their own. None of them ever takes
 * a hook but in its hunt, so no other page waits for one. Each is kept and sold
 * like any fish; its price is what ten to fifteen minutes of fishing bring where
 * it comes by, and not what its rarity is worth elsewhere. Its lightest is the
 * Strength a rod needs.
 */
export const GREAT_FISH: readonly FishSpecies[] = [
  {
    id: 'long-lantern',
    name: 'Long Lantern',
    area: 'great-fish',
    rarity: 'epic',
    hint: 'One light of many. They go round by the shore together.',
    weight: { min: 3.5, max: 9 },
    pricePerKg: 70,
    look: {
      length: 1.1,
      depth: 0.4,
      girth: 0.95,
      peak: 0.42,
      snout: 0.85,
      stalk: 0.24,
      belly: 0.55,
      profile: [
        [0, 0.34],
        [0.12, 0.72],
        [0.4, 1],
        [0.66, 0.84],
        [0.86, 0.4],
        [1, 0.24],
      ],
      tail: { shape: 'fan', length: 0.5, spread: 0.16, edge: 0xfff0b0 },
      dorsal: { shape: 'low', from: 0.2, to: 0.9, height: 0.07, edge: 0x8a3a26 },
      anal: { shape: 'low', from: 0.6, to: 0.9, height: 0.05, edge: 0x8a3a26 },
      pectoral: 0.2,
      pelvic: 0,
      sideFins: { shape: 'fan', edge: 0xfff0b0 },
      eye: 0.22,
      eyesAt: { along: 0.1, up: 0.25 },
      colors: { back: 0xe0662c, side: 0xffb84a, belly: 0xffe9a8, fin: 0xe88838, eye: DARK_EYE },
      pattern: { kind: 'ribs', color: 0xb8482a, amount: 0.8 },
      marks: [
        { color: 0xfff6cc, from: 0.26, to: 0.72, rows: [1, 3], glows: true },
        { color: 0x7a3020, from: 0, to: 0.06 },
        { color: 0x7a3020, from: 0.92, to: 1 },
      ],
    },
  },
  {
    id: 'yawnshell',
    name: 'Yawnshell',
    area: 'great-fish',
    rarity: 'epic',
    hint: 'Try not to. You will.',
    weight: { min: 240, max: 520 },
    pricePerKg: 2.55,
    look: {
      length: 1.5,
      depth: 0.4,
      girth: 1.1,
      peak: 0.45,
      snout: 0.95,
      stalk: 0.6,
      belly: 0.55,
      tail: { shape: 'none', length: 0.02, spread: 0.02 },
      dorsal: null,
      anal: null,
      pectoral: 0,
      pelvic: 0,
      eye: 0.24,
      eyesAt: { along: 0.05, up: 0.25, shut: true },
      swim: 'still',
      lean: 18,
      colors: { back: 0x6a5aa8, side: 0xa88ad0, belly: 0xf4d8e8, fin: 0x4fc4b8, eye: DARK_EYE },
      pattern: { kind: 'dots', color: 0x4fe0d0, amount: 0.6 },
      parts: [
        {
          part: 'shell',
          shape: 'fan',
          at: 0.58,
          size: 1.5,
          width: 0.5,
          color: 0xd8c4b0,
          mark: 0x8a6a9a,
        },
        { part: 'skirt', from: 0.02, to: 0.96, width: 0.2, color: 0x4fc4b8 },
      ],
    },
  },
  {
    id: 'hum-below',
    name: 'Hum Below',
    area: 'great-fish',
    rarity: 'epic',
    hint: 'Put your ear to the deck, far from any shore.',
    weight: { min: 420, max: 1500 },
    pricePerKg: 1.22,
    look: {
      length: 6.4,
      depth: 0.28,
      girth: 1,
      peak: 0.32,
      snout: 0.95,
      stalk: 0.14,
      belly: 0.58,
      eye: 0.055,
      eyesAt: { along: 0.18, up: -0.16 },
      swim: 'up',
      tail: { shape: 'flukes', length: 0.18, spread: 0.28, edge: 0x9fd8e0 },
      dorsal: { shape: 'steps', from: 0.5, to: 0.86, height: 0.04 },
      anal: null,
      pectoral: 0,
      pelvic: 0,
      colors: { back: 0x1f3454, side: 0x34557c, belly: 0xcfe0e4, fin: 0x2a4468, eye: 0xffe6a0 },
      pattern: { kind: 'dots', color: 0x8fe0e8, amount: 0.7, rows: [1, 2] },
      marks: [
        { color: 0x6fd0dc, from: 0.3, to: 0.34, rows: [0, 2], glows: true },
        { color: 0x6fd0dc, from: 0.44, to: 0.48, rows: [0, 2], glows: true },
        { color: 0x6fd0dc, from: 0.58, to: 0.62, rows: [0, 2], glows: true },
        { color: 0x4f7a4a, from: 0.36, to: 0.42, rows: [0, 0] },
      ],
      parts: [
        { part: 'flippers', at: 0.3, length: 0.26, width: 0.09, color: 0x2a4468 },
        {
          part: 'feelers',
          at: 0.5,
          up: 1,
          way: 'back',
          pairs: 2,
          length: 0.16,
          thick: 0.014,
          color: 0x4f7a4a,
          bend: 40,
        },
      ],
    },
  },
];
