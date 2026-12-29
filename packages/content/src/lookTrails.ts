import type { AuraInk, GearAura, GearAuraShape } from './gearAuras.ts';
import type { LookStyle } from './types.ts';

/**
 * The looks that are no clothes (task 5.41): what follows somebody's feet, what goes
 * about the rod in their hand in place of its own aura, and the water behind their
 * boat. They are parts of a look like a hat is: chosen, tried on and worn at the
 * wardrobe, and seen by everybody. They have no model and help with nothing.
 *
 * A new one is a row in the styles and one in the table of what it looks like, both
 * here, and, if it comes out of a crate, one in `crates.ts`.
 */

/** Out of a crate, or for coins without one. */
const boxed = (crate: string, thing: string, price: number) =>
  ({ by: 'crate', crate, thing, price }) as const;

export interface Trail {
  /** Passed through as each picture ages, and the colours in turn. */
  shapes: readonly GearAuraShape[];
  inks: readonly AuraInk[];
  /** Metres walked from one picture to the next. */
  every: number;
  /** How long each lies there. */
  seconds: number;
  /** Pixels it goes up in that time: none for what lies on the ground. */
  rise: number;
}

const WHITE = 0xffffff;

export const TRAIL_STYLES: readonly LookStyle[] = [
  { id: 'none', name: 'None' },
  { id: 'ripples', name: 'Ripples', earn: { by: 'catches', catches: 50 } },
  { id: 'petals', name: 'Petals', earn: boxed('quayside', 'trail-petals', 5000) },
  { id: 'bubbles', name: 'Bubbles', earn: boxed('quayside', 'trail-bubbles', 5000) },
  { id: 'tunes', name: 'Tunes', earn: boxed('quayside', 'trail-tunes', 9000) },
  { id: 'frost', name: 'Frost', earn: boxed('deepwater', 'trail-frost', 40_000) },
  { id: 'cinders', name: 'Cinders', earn: boxed('deepwater', 'trail-cinders', 40_000) },
  { id: 'stardust', name: 'Stardust', earn: boxed('deepwater', 'trail-stardust', 120_000) },
  { id: 'chimneysmoke', name: 'Smoke', earn: { by: 'quest', quest: 'the-tenth-floor' } },
];

export const TRAILS: Readonly<Record<string, Trail>> = {
  ripples: {
    shapes: ['dot', 'ripple', 'wideRipple'],
    inks: [[0xe8fbff, 0x8fd0e8]],
    every: 0.9,
    seconds: 1.1,
    rise: 0,
  },
  // Purple and red by turns, as over the Vats of Crookgable.
  chimneysmoke: {
    shapes: ['bubble', 'smallBubble', 'dot'],
    inks: [
      [0xc89af0, 0x6a4a9a],
      [0xff8a96, 0x8a3a5a],
    ],
    every: 0.6,
    seconds: 1.9,
    rise: 12,
  },
  petals: {
    shapes: ['petal'],
    inks: [
      [0xffd0dc, 0xf08ca8],
      [WHITE, 0xffc4d4],
    ],
    every: 0.55,
    seconds: 1.8,
    rise: 0,
  },
  bubbles: {
    shapes: ['smallBubble', 'bubble'],
    inks: [[WHITE, 0x9fdcf0]],
    every: 0.6,
    seconds: 1.6,
    rise: 14,
  },
  tunes: {
    shapes: ['note', 'notes'],
    inks: [
      [0xffe08a, 0xc89030],
      [0xb8e0ff, 0x5a94c8],
      [0xffb8c8, 0xc85a7a],
    ],
    every: 0.9,
    seconds: 1.4,
    rise: 12,
  },
  frost: {
    shapes: ['bigFlake', 'flake', 'dot'],
    inks: [[WHITE, 0x8fc4de]],
    every: 0.55,
    seconds: 1.8,
    rise: 0,
  },
  cinders: {
    shapes: ['flame', 'flameLeft', 'ember', 'dot'],
    inks: [[0xffd890, 0xff8a3a]],
    every: 0.5,
    seconds: 1.3,
    rise: 7,
  },
  stardust: {
    shapes: ['bigStar', 'star', 'plus', 'dot'],
    inks: [
      [0xfff4c0, 0xffc850],
      [0xd8e4ff, 0x8a9cf0],
      [0xffd8f4, 0xe08ad0],
    ],
    every: 0.4,
    seconds: 2,
    rise: 5,
  },
};

export const ROD_GLOW_STYLES: readonly LookStyle[] = [
  { id: 'none', name: "Rod's own" },
  { id: 'dew', name: 'Dew', earn: { by: 'level', level: 20 } },
  { id: 'fireflies', name: 'Fireflies', earn: boxed('quayside', 'glow-fireflies', 9000) },
  { id: 'blossom', name: 'Blossom', earn: boxed('quayside', 'glow-blossom', 15_000) },
  { id: 'spindrift', name: 'Spindrift', earn: boxed('deepwater', 'glow-spindrift', 70_000) },
  { id: 'moonlit', name: 'Moonlit', earn: boxed('deepwater', 'glow-moonlit', 70_000) },
];

export const ROD_GLOWS: Readonly<Record<string, GearAura>> = {
  dew: {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['drop', 'dot'],
        inks: [[0xd8f6ff, 0x74b8dc]],
        count: 3,
        from: 0.4,
        to: 1,
        reach: 16,
        seconds: 2.2,
      },
    ],
    throws: { shapes: ['drop', 'dot'], inks: [[0xd8f6ff, 0x74b8dc]] },
  },
  fireflies: {
    power: 1,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'dot'],
        inks: [[0xf4ffa0, 0xb8e050]],
        count: 5,
        from: 0.1,
        to: 1,
        reach: 9,
        seconds: 1.8,
      },
    ],
    throws: { shapes: ['plus', 'dot'], inks: [[0xf4ffa0, 0xb8e050]] },
  },
  blossom: {
    power: 2,
    layers: [
      {
        motion: 'stay',
        shapes: ['bud'],
        inks: [[0xffd0dc, 0xf08ca8]],
        count: 3,
        from: 0.35,
        to: 0.95,
        reach: 1,
        seconds: 3,
      },
      {
        motion: 'fall',
        shapes: ['petal'],
        inks: [[WHITE, 0xffb4c8]],
        count: 4,
        from: 0.3,
        to: 1,
        reach: 20,
        sway: 4,
        seconds: 3.4,
      },
    ],
    throws: { shapes: ['petal', 'bud'], inks: [[0xffd0dc, 0xf08ca8]] },
  },
  spindrift: {
    power: 2,
    layers: [
      {
        motion: 'wind',
        shapes: ['smallBubble', 'bubble', 'drop'],
        mixed: true,
        inks: [
          [WHITE, 0x8fe3d6],
          [0xd8fff8, 0x4fb8c0],
        ],
        count: 6,
        from: 0.05,
        to: 1,
        reach: 6,
        turns: 2.5,
        seconds: 3.2,
      },
    ],
    throws: { shapes: ['drop', 'smallBubble'], inks: [[WHITE, 0x8fe3d6]] },
  },
  moonlit: {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['moon', 'star', 'star'],
        inks: [
          [0xfff8dc, 0xd8c890],
          [0xe0e4ff, 0x9aa4e8],
          [0xe0e4ff, 0x9aa4e8],
        ],
        count: 3,
        from: 0.82,
        to: 0.82,
        reach: 11,
        seconds: 4.5,
      },
      {
        motion: 'rise',
        shapes: ['plus', 'dot'],
        inks: [[0xe0e4ff, 0x9aa4e8]],
        count: 3,
        from: 0.1,
        to: 0.7,
        reach: 12,
        seconds: 2.6,
      },
    ],
    throws: { shapes: ['star', 'crescent'], inks: [[0xfff8dc, 0x9aa4e8]] },
  },
};

export const WAKE_STYLES: readonly LookStyle[] = [
  { id: 'none', name: "Boat's own" },
  { id: 'glass', name: 'Glass green', earn: { by: 'level', level: 30 } },
  { id: 'mint', name: 'Mint', earn: boxed('quayside', 'wake-mint', 5000) },
  { id: 'rose', name: 'Rose', earn: boxed('quayside', 'wake-rose', 5000) },
  { id: 'peach', name: 'Peach', earn: boxed('quayside', 'wake-peach', 5000) },
  { id: 'violet', name: 'Violet', earn: boxed('deepwater', 'wake-violet', 40_000) },
  { id: 'gilt', name: 'Gilt', earn: boxed('deepwater', 'wake-gilt', 40_000) },
  { id: 'ink', name: 'Ink', earn: boxed('deepwater', 'wake-ink', 40_000) },
];

/** The colours of the foam, from its brightest to its last. */
export const WAKES: Readonly<Record<string, readonly number[]>> = {
  glass: [0xe8fff4, 0x9fe8c8, 0x5ab8a0],
  mint: [0xf4fff8, 0xb8f4d0, 0x7ae0b0],
  rose: [0xfff4f6, 0xffb8c8, 0xf0809c],
  peach: [0xfff8ec, 0xffd0a0, 0xf4a070],
  violet: [0xf8f0ff, 0xd0b0ff, 0x9a78e0],
  gilt: [0xfffbe0, 0xffe080, 0xe0a83a],
  ink: [0xd8dce8, 0x6a7290, 0x34384e],
};
