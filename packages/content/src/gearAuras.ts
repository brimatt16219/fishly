/**
 * The auras of the later rods, of the grander boats and of clothes that are earned
 * (task 5.91): small pictures that go about them, each telling a bit of the thing's
 * own tale. Looks, and nothing else. They grow with the climb: the first rods have
 * none, and the dearest are a sight.
 *
 * `apps/client/src/effects/auras` draws them, on whole pixels, in the world, in
 * the bag and in the shops. The sparks of `GearEffect` are another thing, and a rod
 * may have both.
 */

/** The little pictures, seven pixels across. They are drawn in `auras/shapes.ts` of the page. */
export const GEAR_AURA_SHAPES = [
  'dot',
  'pair',
  'plus',
  'star',
  'bigStar',
  'streak',
  'bubble',
  'smallBubble',
  'bud',
  'polyp',
  'ripple',
  'wideRipple',
  'drop',
  'crescent',
  'moon',
  'note',
  'notes',
  'sleep',
  'flame',
  'flameLeft',
  'ember',
  'steam',
  'flake',
  'bigFlake',
  'crystal',
  'lamp',
  'moth',
  'mothShut',
  'eye',
  'eyeNarrow',
  'eyeShut',
  'mask',
  'footLeft',
  'footRight',
  'pane',
  'paneTurned',
  'bone',
  'petal',
  'letter',
  'coin',
  'wisp',
] as const;
export type GearAuraShape = (typeof GEAR_AURA_SHAPES)[number];

/**
 * How the pictures of a layer go about the line of the thing: a rod from the hand
 * at 0 to the tip at 1, somebody from the feet at 0 to the crown of the head at 1,
 * a boat from the stern at 0 to the bow at 1.
 *
 * - ring: round one spot of it, before and behind, `reach` pixels out.
 * - wind: round and round it, on the way from `from` to `to`.
 * - rise, fall: up or down from somewhere between the two, `reach` pixels far.
 * - run: along it, from `from` to `to`.
 * - stay: on the spot, `reach` pixels over it, bobbing.
 * - flash: up on the spot, within `reach` pixels, and gone again.
 */
export const AURA_MOTIONS = ['ring', 'wind', 'rise', 'fall', 'run', 'stay', 'flash'] as const;
export type AuraMotion = (typeof AURA_MOTIONS)[number];

/** The main colour of a picture and its second one. */
export type AuraInk = readonly [main: number, second: number];

export interface GearAuraLayer {
  motion: AuraMotion;
  /** Passed through as a picture ages or, in a ring and in whatever is `mixed`, one for each in turn. The colours are too. */
  shapes: readonly GearAuraShape[];
  mixed?: true;
  inks: readonly AuraInk[];
  /** How many at once, at the best quality. */
  count: number;
  from: number;
  to: number;
  reach: number;
  /** For one round, or one life. */
  seconds: number;
  /** How far it sways to the sides, in pixels. */
  sway?: number;
  /** A ring's height as a share of its width. A third if left out. */
  tilt?: number;
  /** Turns on the way, for one that winds. */
  turns?: number;
  /** How far to the sides of a boat it may set off, as a share of half its width. */
  side?: number;
  /** Metres over a boat's helm that it sets off from. */
  over?: number;
}

export interface GearAura {
  /** 1 to 3: the more, the later in the climb. Of several things worn, the greatest shows. */
  power: 1 | 2 | 3;
  layers: readonly GearAuraLayer[];
  /** What flies along with a cast, and stands round the water as a fish comes up. For rods. */
  throws?: { shapes: readonly GearAuraShape[]; inks: readonly AuraInk[] };
}

const WHITE = 0xffffff;

export const ROD_AURAS: Readonly<Record<string, GearAura>> = {
  // ------------------------------------------------ the main rods, in the order of the climb
  // The ice comes off it in splinters, and its ember goes up through them.
  'long-thaw-rod': {
    power: 2,
    layers: [
      {
        motion: 'fall',
        shapes: ['crystal', 'flake', 'dot'],
        inks: [[WHITE, 0x8fc4de]],
        count: 4,
        from: 0.45,
        to: 1,
        reach: 20,
        sway: 2,
        seconds: 3,
      },
      {
        motion: 'rise',
        shapes: ['flame', 'ember', 'dot'],
        inks: [[0xffc890, 0xff9a4a]],
        count: 3,
        from: 0.05,
        to: 0.4,
        reach: 14,
        sway: 2,
        seconds: 2.4,
      },
    ],
    throws: { shapes: ['flake', 'ember'], inks: [[WHITE, 0xff9a4a]] },
  },
  // A moth that thinks the light was left on for it.
  'latelight-rod': {
    power: 1,
    layers: [
      {
        motion: 'ring',
        shapes: ['moth', 'mothShut'],
        inks: [[0xffe0a0, WHITE]],
        count: 2,
        from: 0.72,
        to: 0.72,
        reach: 11,
        seconds: 4,
      },
    ],
    throws: { shapes: ['ember', 'lamp'], inks: [[0xffe0a0, 0xf08a3c]] },
  },
  // It was filled a little too full, and drips.
  'eighth-cup-rod': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['drop', 'drop', 'ripple'],
        inks: [[WHITE, 0x6fd3d6]],
        count: 3,
        from: 0.6,
        to: 0.8,
        reach: 16,
        seconds: 2.2,
      },
    ],
    throws: { shapes: ['drop', 'bubble'], inks: [[WHITE, 0x6fd3d6]] },
  },
  // Somebody goes by behind it who is not there, and the light of the Fen with her.
  'borrowed-reed-rod': {
    power: 2,
    layers: [
      {
        motion: 'stay',
        shapes: ['wisp'],
        inks: [[0xbfe8e0, WHITE]],
        count: 1,
        from: 0.8,
        to: 0.8,
        reach: 9,
        seconds: 5,
        sway: 3,
      },
      {
        motion: 'rise',
        shapes: ['bud', 'petal', 'dot'],
        inks: [[0x9ad8a0, 0xe8fff4]],
        count: 4,
        from: 0.3,
        to: 0.8,
        reach: 18,
        seconds: 3.4,
        sway: 3,
      },
    ],
    throws: { shapes: ['wisp', 'petal'], inks: [[0xe8fff4, 0x9ad8a0]] },
  },
  // It sleeps on its feet until it is wanted, and rings very quietly in its dreams.
  'snooze-rod': {
    power: 2,
    layers: [
      {
        motion: 'rise',
        shapes: ['sleep'],
        inks: [[WHITE, 0xffd070]],
        count: 3,
        from: 0.68,
        to: 0.78,
        reach: 22,
        seconds: 3.6,
        sway: 3,
      },
      {
        motion: 'flash',
        shapes: ['ripple', 'wideRipple'],
        inks: [[0xffd070, 0xf08a3c]],
        count: 2,
        from: 0.72,
        to: 0.72,
        reach: 3,
        seconds: 2.4,
      },
    ],
    throws: { shapes: ['note', 'notes'], inks: [[0xffd070, WHITE]] },
  },
  // It fizzes, all the way up the straw.
  'last-straw-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['bubble', 'smallBubble', 'dot', 'smallBubble'],
        inks: [
          [0xffb0c8, WHITE],
          [0x8fe3cf, WHITE],
        ],
        count: 4,
        from: 0.3,
        to: 1,
        reach: 7,
        seconds: 2.4,
      },
    ],
    throws: { shapes: ['bubble', 'smallBubble'], inks: [[0xffb0c8, WHITE]] },
  },
  // Suds, which fall off it again.
  'elbow-grease-rod': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['bubble', 'smallBubble', 'steam'],
        inks: [[WHITE, 0xe6f6ff]],
        count: 4,
        from: 0.75,
        to: 1,
        reach: 10,
        seconds: 2.6,
        sway: 4,
      },
    ],
    throws: { shapes: ['bubble', 'drop'], inks: [[WHITE, 0x8fc4de]] },
  },
  // Paper, seen from the front and then from the side, and each sheet the same as the last.
  'likewise-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['letter', 'pane', 'letter', 'paneTurned'],
        inks: [[0xcfdcf6, WHITE]],
        count: 4,
        from: 0.7,
        to: 0.7,
        reach: 13,
        seconds: 6,
        tilt: 0.5,
      },
      {
        motion: 'flash',
        shapes: ['streak', 'dot'],
        inks: [[0x6f7c8a, 0xcfdcf6]],
        count: 2,
        from: 0.4,
        to: 1,
        reach: 5,
        seconds: 1.2,
      },
    ],
    throws: { shapes: ['letter', 'dot'], inks: [[0xcfdcf6, WHITE]] },
  },
  // The stars that are sewn on, and some that have come undone.
  'curtains-drawn-rod': {
    power: 2,
    layers: [
      {
        motion: 'fall',
        shapes: ['star', 'plus', 'dot'],
        inks: [
          [0xffe9a0, WHITE],
          [0x8fa4e8, 0xcfdcf6],
        ],
        count: 4,
        from: 0.45,
        to: 0.95,
        reach: 14,
        seconds: 3.2,
        sway: 2,
      },
      {
        motion: 'stay',
        shapes: ['crescent'],
        inks: [[0xffe9a0, WHITE]],
        count: 1,
        from: 1,
        to: 1,
        reach: 6,
        seconds: 4,
      },
    ],
    throws: { shapes: ['star', 'crescent'], inks: [[0xffe9a0, WHITE]] },
  },
  'one-for-each-rod': {
    power: 2,
    layers: [
      {
        motion: 'fall',
        shapes: ['petal', 'petal', 'bud'],
        inks: [
          [0xf08aa8, 0xffc2d4],
          [0xffc2d4, WHITE],
        ],
        count: 4,
        from: 0.3,
        to: 0.9,
        reach: 13,
        seconds: 3.4,
        sway: 3,
      },
      {
        motion: 'flash',
        shapes: ['star', 'dot'],
        inks: [[0xffd84a, WHITE]],
        count: 2,
        from: 0.4,
        to: 0.95,
        reach: 5,
        seconds: 1.6,
      },
    ],
    throws: { shapes: ['petal', 'star'], inks: [[0xf08aa8, 0xffc2d4]] },
  },
  'finders-keepers-rod': {
    power: 1,
    layers: [
      {
        motion: 'ring',
        shapes: ['coin', 'dot', 'coin'],
        inks: [[0xc8a040, 0xffe9a0]],
        count: 3,
        from: 0.8,
        to: 0.8,
        reach: 12,
        seconds: 4.5,
        tilt: 0.4,
      },
    ],
    throws: { shapes: ['coin', 'dot'], inks: [[0xc8a040, 0xffe9a0]] },
  },
  'slow-waltz-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['drop', 'dot', 'bubble', 'dot'],
        inks: [
          [0x4cc8c2, 0xc9f2e0],
          [0x8fe3cf, WHITE],
        ],
        count: 6,
        from: 0.55,
        to: 0.55,
        reach: 17,
        seconds: 4,
        tilt: 0.35,
      },
      {
        motion: 'ring',
        shapes: ['petal', 'dot'],
        inks: [[0xf08aa8, 0xffc2d4]],
        count: 3,
        from: 0.95,
        to: 0.95,
        reach: 10,
        seconds: 2.8,
        tilt: 0.35,
      },
      {
        motion: 'flash',
        shapes: ['plus', 'dot'],
        inks: [[0xffd84a, WHITE]],
        count: 2,
        from: 0.4,
        to: 1,
        reach: 6,
        seconds: 1.4,
      },
    ],
    throws: {
      shapes: ['drop', 'petal', 'bubble'],
      inks: [
        [0x4cc8c2, 0xc9f2e0],
        [0xf08aa8, 0xffc2d4],
      ],
    },
  },
  'on-the-dot-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot', 'plus', 'dot', 'dot'],
        inks: [[0xf2c14e, 0xffe49a]],
        count: 4,
        from: 0.7,
        to: 0.7,
        reach: 13,
        seconds: 4,
        tilt: 0.9,
      },
      {
        motion: 'flash',
        shapes: ['star', 'dot'],
        inks: [[0xffe49a, WHITE]],
        count: 1,
        from: 0.7,
        to: 0.7,
        reach: 3,
        seconds: 1,
      },
    ],
    throws: { shapes: ['plus', 'dot'], inks: [[0xf2c14e, 0xffe49a]] },
  },
  'not-that-way-rod': {
    power: 1,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot', 'plus'],
        inks: [[0xffc060, WHITE]],
        count: 2,
        from: 0.6,
        to: 0.6,
        reach: 8,
        seconds: 4,
        tilt: 0.4,
      },
    ],
    throws: { shapes: ['dot', 'crystal'], inks: [[0xffc060, WHITE]] },
  },
  'on-second-thoughts-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['ember', 'plus'],
        inks: [[0xd83c4c, 0xffb090]],
        count: 4,
        from: 0.4,
        to: 1,
        reach: 8,
        seconds: 2.2,
        sway: 2,
      },
    ],
    throws: { shapes: ['ember', 'plus'], inks: [[0xd83c4c, 0xffb090]] },
  },
  'for-better-or-worse-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['star', 'dot'],
        inks: [
          [0x9cf0c0, WHITE],
          [0xe86cf0, WHITE],
        ],
        count: 4,
        from: 0.8,
        to: 0.8,
        reach: 11,
        seconds: 5,
        tilt: 0.5,
      },
    ],
    throws: {
      shapes: ['star', 'crystal'],
      inks: [
        [0x9cf0c0, WHITE],
        [0xe86cf0, WHITE],
      ],
    },
  },
  'up-all-night-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['streak', 'dot', 'streak'],
        inks: [
          [0x7cf0b0, WHITE],
          [0xb07cf8, WHITE],
        ],
        count: 6,
        from: 0.6,
        to: 1,
        reach: 15,
        seconds: 6.4,
        tilt: 0.35,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'plus'],
        inks: [[0x7cf0b0, 0xf0b0ff]],
        count: 4,
        from: 0.2,
        to: 1,
        reach: 11,
        seconds: 4,
        sway: 3,
      },
    ],
    throws: { shapes: ['streak', 'star'], inks: [[0x7cf0b0, WHITE]] },
  },
  'stand-back-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['ember', 'dot'],
        inks: [[0xf08a3c, 0xffe49a]],
        count: 3,
        from: 0.9,
        to: 1,
        reach: 8,
        seconds: 2.4,
        sway: 2,
      },
    ],
    throws: { shapes: ['ember', 'star'], inks: [[0xf08a3c, 0xffe49a]] },
  },
  'happy-medium-rod': {
    power: 1,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot'],
        inks: [[0xffd84a, WHITE]],
        count: 2,
        from: 0.5,
        to: 0.5,
        reach: 9,
        seconds: 4.4,
        tilt: 0.5,
      },
    ],
    throws: { shapes: ['dot', 'plus'], inks: [[0xffd84a, WHITE]] },
  },
  'touch-and-go-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['plus', 'dot'],
        inks: [
          [0x9cf0d8, WHITE],
          [0xff9cc0, WHITE],
        ],
        count: 3,
        from: 0.3,
        to: 1,
        reach: 6,
        seconds: 1.6,
      },
    ],
    throws: { shapes: ['crystal', 'plus'], inks: [[0x9cf0d8, WHITE]] },
  },
  'twice-in-one-place-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['streak', 'dot', 'streak'],
        inks: [
          [0xc8b0ff, WHITE],
          [0x7c50d0, 0xc8b0ff],
        ],
        count: 6,
        from: 0.5,
        to: 0.9,
        reach: 14,
        seconds: 3.6,
        tilt: 0.5,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'plus'],
        inks: [[0x7c50d0, 0xe0d0ff]],
        count: 4,
        from: 0.2,
        to: 1,
        reach: 11,
        seconds: 3,
        sway: 2,
      },
    ],
    throws: { shapes: ['streak', 'star'], inks: [[0xc8b0ff, WHITE]] },
  },
  'eternal-student-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['plus', 'dot'],
        inks: [[0x9fb4ea, WHITE]],
        count: 3,
        from: 0.3,
        to: 0.9,
        reach: 8,
        seconds: 3.4,
        sway: 1,
      },
    ],
    throws: { shapes: ['plus', 'dot'], inks: [[0x9fb4ea, WHITE]] },
  },
  'as-i-recall-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot'],
        inks: [[0xdff0ff, WHITE]],
        count: 3,
        from: 0.4,
        to: 0.9,
        reach: 10,
        seconds: 5.2,
        tilt: 0.5,
      },
    ],
    throws: { shapes: ['dot', 'plus'], inks: [[0xdff0ff, WHITE]] },
  },
  'one-of-three-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['plus', 'dot'],
        inks: [
          [0xffcf6a, WHITE],
          [0x6ee0d0, WHITE],
          [0xffcf6a, WHITE],
        ],
        count: 3,
        from: 0.85,
        to: 1,
        reach: 7,
        seconds: 2.4,
      },
    ],
    throws: { shapes: ['plus', 'dot'], inks: [[0xffcf6a, WHITE]] },
  },
  // Buttons and ends of thread that wind about it.
  'loose-ends-rod': {
    power: 2,
    layers: [
      {
        motion: 'wind',
        shapes: ['pair', 'dot', 'plus'],
        inks: [
          [0xf2a6c4, WHITE],
          [0x8fdcf0, WHITE],
          [0xffe49a, WHITE],
        ],
        count: 5,
        from: 0.2,
        to: 0.95,
        reach: 8,
        seconds: 4,
      },
    ],
    throws: { shapes: ['plus', 'pair'], inks: [[0xf2a6c4, WHITE]] },
  },
  // Rain that has it the wrong way round.
  'this-way-up-rod': {
    power: 2,
    layers: [
      {
        motion: 'rise',
        shapes: ['drop', 'petal', 'drop'],
        inks: [
          [0x8fdcf0, WHITE],
          [0x9ad8c0, WHITE],
        ],
        count: 5,
        from: 0.1,
        to: 1,
        reach: 13,
        seconds: 2.8,
        sway: 2,
      },
    ],
    throws: { shapes: ['drop'], inks: [[0x8fdcf0, WHITE]] },
  },
  'some-of-each-rod': {
    power: 2,
    layers: [
      {
        motion: 'run',
        shapes: ['dot', 'plus', 'dot'],
        inks: [
          [0xe0555c, WHITE],
          [0xf08a3c, WHITE],
          [0xffd84a, WHITE],
          [0x86d67c, WHITE],
          [0x4cc8c2, WHITE],
          [0x5a8ff0, WHITE],
          [0xb494f4, WHITE],
        ],
        count: 7,
        from: 0.1,
        to: 1,
        reach: 6,
        seconds: 3.4,
      },
    ],
    throws: {
      shapes: ['plus', 'dot'],
      inks: [
        [0xe0555c, WHITE],
        [0xffd84a, WHITE],
        [0x4cc8c2, WHITE],
      ],
    },
  },
  // Whatever comes near it goes round it.
  'heavy-hint-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot', 'streak', 'dot', 'star'],
        inks: [
          [0xffd877, WHITE],
          [0xb89cff, WHITE],
        ],
        count: 7,
        from: 0.84,
        to: 0.96,
        reach: 15,
        seconds: 2.6,
        tilt: 0.35,
      },
      {
        motion: 'run',
        shapes: ['dot', 'plus'],
        inks: [[0xb89cff, 0xffe49a]],
        count: 4,
        from: 0.15,
        to: 0.9,
        reach: 5,
        seconds: 2.2,
      },
    ],
    throws: { shapes: ['star', 'dot'], inks: [[0xffd877, WHITE]] },
  },
  'wishful-thinking-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['star', 'dot', 'dot'],
        inks: [
          [0xffe49a, WHITE],
          [0x7a8cf0, 0xdfe8ff],
        ],
        count: 6,
        from: 0.6,
        to: 0.95,
        reach: 14,
        seconds: 5,
        tilt: 0.4,
      },
      {
        motion: 'rise',
        shapes: ['plus', 'dot'],
        inks: [[0xffe49a, WHITE]],
        count: 4,
        from: 0.2,
        to: 1,
        reach: 10,
        seconds: 3.2,
        sway: 2,
      },
    ],
    throws: { shapes: ['star', 'plus'], inks: [[0xffe49a, WHITE]] },
  },
  'all-year-round-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['petal', 'dot', 'flake'],
        inks: [
          [0xffb0c8, WHITE],
          [0x86d67c, 0xf6e7a0],
          [0xe8743c, 0xffd84a],
          [0x8fc4de, WHITE],
        ],
        count: 4,
        from: 0.3,
        to: 0.9,
        reach: 9,
        seconds: 4.8,
        sway: 3,
      },
    ],
    throws: { shapes: ['petal', 'flake'], inks: [[0xffb0c8, WHITE]] },
  },
  'left-with-a-neighbour-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['letter'],
        inks: [[0xd6b684, WHITE]],
        count: 2,
        from: 0.3,
        to: 0.6,
        reach: 10,
        seconds: 5,
        sway: 4,
      },
    ],
    throws: { shapes: ['letter', 'dot'], inks: [[0xd6b684, WHITE]] },
  },
  'in-that-order-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['lamp', 'dot', 'dot'],
        inks: [
          [0xffb0c8, WHITE],
          [0xffd84a, WHITE],
          [0x8fc4de, WHITE],
        ],
        count: 3,
        from: 0.4,
        to: 0.9,
        reach: 11,
        seconds: 5.2,
        tilt: 0.4,
      },
    ],
    throws: { shapes: ['lamp', 'dot'], inks: [[0xffd84a, WHITE]] },
  },
  'dark-at-noon-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['streak', 'dot', 'star'],
        inks: [
          [0xf08a3c, 0xffe49a],
          [0x4cc8c2, 0xc9f2e0],
        ],
        count: 6,
        from: 0.5,
        to: 0.8,
        reach: 15,
        seconds: 4.4,
        tilt: 0.6,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'star'],
        inks: [[0x4b3a70, 0xb494f4]],
        count: 4,
        from: 0.2,
        to: 1,
        reach: 12,
        seconds: 3.6,
        sway: 2,
      },
    ],
    throws: { shapes: ['star', 'streak'], inks: [[0xf08a3c, 0xffe49a]] },
  },
  'cornerstone-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['dot', 'crystal', 'dot'],
        inks: [
          [0xa86a4c, 0xd8c8b0],
          [0xd8c8b0, WHITE],
        ],
        count: 4,
        from: 0.2,
        to: 0.7,
        reach: 7,
        seconds: 4.4,
        sway: 1,
      },
    ],
    throws: { shapes: ['crystal', 'dot'], inks: [[0xa86a4c, 0xd8c8b0]] },
  },
  'pretender-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['bubble', 'dot'],
        inks: [[0x3c3858, 0x8c80c0]],
        count: 3,
        from: 0.3,
        to: 0.9,
        reach: 12,
        seconds: 5,
        tilt: 0.4,
      },
      {
        motion: 'ring',
        shapes: ['star', 'dot'],
        inks: [[0xb8b0d8, WHITE]],
        count: 3,
        from: 0.35,
        to: 0.95,
        reach: 9,
        seconds: 3.6,
        tilt: -0.4,
      },
    ],
    throws: { shapes: ['bubble', 'star'], inks: [[0x3c3858, 0xb8b0d8]] },
  },
  'shall-we-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot', 'plus'],
        inks: [
          [0xd88ca0, 0xffe0c8],
          [0xf2b84c, WHITE],
        ],
        count: 2,
        from: 0.5,
        to: 1,
        reach: 13,
        seconds: 2.8,
        tilt: 0.6,
      },
      {
        motion: 'rise',
        shapes: ['dot'],
        inks: [[0xd88ca0, 0xffe0c8]],
        count: 3,
        from: 0.4,
        to: 0.9,
        reach: 9,
        seconds: 3.8,
        sway: 4,
      },
    ],
    throws: { shapes: ['plus', 'dot'], inks: [[0xd88ca0, 0xffe0c8]] },
  },
  'fine-point-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['star', 'plus', 'bigStar'],
        inks: [
          [0xe8f0ff, WHITE],
          [0xf2c860, WHITE],
        ],
        count: 5,
        from: 0.8,
        to: 1,
        reach: 12,
        seconds: 2.4,
        tilt: 0.7,
      },
      {
        motion: 'rise',
        shapes: ['plus', 'dot'],
        inks: [[0xf2c860, 0xffe9b0]],
        count: 5,
        from: 0.1,
        to: 0.9,
        reach: 13,
        seconds: 2.6,
        sway: 2,
      },
    ],
    throws: { shapes: ['star', 'plus'], inks: [[0xe8f0ff, WHITE]] },
  },
  'wide-awake-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['dot', 'star'],
        inks: [[0xf2b84c, 0xffe9a0]],
        count: 4,
        from: 0.3,
        to: 0.9,
        reach: 11,
        seconds: 3.2,
        sway: 2,
      },
    ],
    throws: { shapes: ['star', 'dot'], inks: [[0xf2b84c, 0xffe9a0]] },
  },
  'far-answer-rod': {
    power: 1,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot', 'plus'],
        inks: [[0xffe9b0, WHITE]],
        count: 3,
        from: 0.6,
        to: 1,
        reach: 13,
        seconds: 4.8,
        tilt: 0.35,
      },
    ],
    throws: { shapes: ['plus', 'dot'], inks: [[0xffe9b0, WHITE]] },
  },
  'stones-throw-rod': {
    power: 1,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot', 'dot', 'crystal'],
        inks: [
          [0x8494a8, 0xc8d4e0],
          [0xc8d4e0, WHITE],
        ],
        count: 4,
        from: 0.4,
        to: 0.9,
        reach: 10,
        seconds: 6,
        tilt: 0.5,
      },
    ],
    throws: { shapes: ['crystal', 'dot'], inks: [[0x8494a8, 0xc8d4e0]] },
  },
  'weather-permitting-rod': {
    power: 3,
    layers: [
      {
        motion: 'rise',
        shapes: ['steam', 'steam', 'bubble'],
        inks: [
          [0x8ca4be, 0xe4ecf6],
          [0xb8c8dc, WHITE],
        ],
        count: 6,
        from: 0.5,
        to: 1,
        reach: 16,
        seconds: 3.4,
        sway: 4,
      },
      {
        motion: 'ring',
        shapes: ['drop', 'flake', 'drop'],
        inks: [[0x5c7ca8, 0xcfe8ff]],
        count: 5,
        from: 0.3,
        to: 0.8,
        reach: 13,
        seconds: 4,
        tilt: 0.4,
      },
    ],
    throws: { shapes: ['drop', 'flake'], inks: [[0x5c7ca8, 0xcfe8ff]] },
  },
  'some-assembly-rod': {
    power: 1,
    layers: [
      {
        motion: 'ring',
        shapes: ['coin', 'plus', 'pair'],
        inks: [
          [0xd8803c, 0xffd070],
          [0xa9bcc8, WHITE],
        ],
        count: 4,
        from: 0.4,
        to: 0.9,
        reach: 11,
        seconds: 5.5,
        tilt: 0.4,
      },
    ],
    throws: { shapes: ['coin', 'plus'], inks: [[0xd8803c, 0xffd070]] },
  },
  'head-of-steam-rod': {
    power: 3,
    layers: [
      {
        motion: 'rise',
        shapes: ['steam', 'steam', 'bubble'],
        inks: [
          [0xcdd8dc, WHITE],
          [0xffe9c4, WHITE],
        ],
        count: 6,
        from: 0.3,
        to: 1,
        reach: 19,
        seconds: 2.6,
        sway: 3,
      },
      {
        motion: 'rise',
        shapes: ['ember', 'dot'],
        inks: [[0xf08a3c, 0xffe9a0]],
        count: 3,
        from: 0.15,
        to: 0.35,
        reach: 9,
        seconds: 1.6,
        sway: 1,
      },
      {
        motion: 'ring',
        shapes: ['dot', 'plus'],
        inks: [[0xf2c14e, 0xffe49a]],
        count: 4,
        from: 0.45,
        to: 0.45,
        reach: 12,
        seconds: 3.2,
        tilt: 0.4,
      },
    ],
    throws: {
      shapes: ['steam', 'ember', 'plus'],
      inks: [
        [0xcdd8dc, WHITE],
        [0xf08a3c, 0xffe9a0],
      ],
    },
  },
  'return-to-sender-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['streak', 'plus'],
        inks: [[0x8fe3cf, WHITE]],
        count: 3,
        from: 0.5,
        to: 1,
        reach: 8,
        seconds: 1.2,
      },
      {
        motion: 'ring',
        shapes: ['letter', 'dot', 'dot'],
        inks: [
          [0xffe9c4, WHITE],
          [0xd84c34, 0xffb070],
        ],
        count: 3,
        from: 0.9,
        to: 0.9,
        reach: 14,
        seconds: 3.6,
        tilt: 0.45,
      },
    ],
    throws: { shapes: ['letter', 'streak'], inks: [[0xffe9c4, WHITE]] },
  },
  'evening-gun-rod': {
    power: 2,
    layers: [
      {
        motion: 'rise',
        shapes: ['steam', 'steam', 'ember'],
        inks: [
          [0xa9bcc8, WHITE],
          [0xf08a3c, 0xffe9a0],
        ],
        count: 4,
        from: 0.8,
        to: 1,
        reach: 15,
        seconds: 2.4,
        sway: 2,
      },
      {
        motion: 'flash',
        shapes: ['ember', 'dot'],
        inks: [[0xf08a3c, 0xffe9a0]],
        count: 2,
        from: 0.1,
        to: 0.25,
        reach: 4,
        seconds: 0.8,
      },
    ],
    throws: { shapes: ['steam', 'drop', 'ember'], inks: [[0xa9bcc8, WHITE]] },
  },
  // What falls off a broom that has swept up daylight.
  'crumbs-rod': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['star', 'plus', 'dot'],
        inks: [[0xffd84a, 0xfff4c0]],
        count: 3,
        from: 0.4,
        to: 0.95,
        reach: 12,
        seconds: 1.8,
        sway: 3,
      },
    ],
    throws: { shapes: ['star', 'dot'], inks: [[0xffd84a, 0xfff4c0]] },
  },
  // A moon and four stars go round it, slowly, as over any cradle. It is hard to look at for long.
  'lullaby-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['crescent', 'star', 'star', 'moon', 'star'],
        inks: [
          [0xcfdcf6, 0xffffff],
          [0xffe9a0, 0xffffff],
        ],
        count: 5,
        from: 0.78,
        to: 0.78,
        reach: 13,
        seconds: 7,
        tilt: 0.45,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'plus', 'dot'],
        inks: [[0x8fa4e8, 0xcfdcf6]],
        count: 3,
        from: 0.4,
        to: 0.95,
        reach: 12,
        seconds: 3.4,
        sway: 5,
      },
    ],
    throws: { shapes: ['star', 'crescent'], inks: [[0xcfdcf6, 0xffffff]] },
  },
  // Buttons catch the light, and something looks out of the lining and is not there.
  'second-pocket-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'star', 'plus', 'dot'],
        inks: [[0xffd84a, 0xfff4c0]],
        count: 3,
        from: 0.35,
        to: 0.9,
        reach: 5,
        seconds: 1.6,
      },
      {
        motion: 'flash',
        shapes: ['eyeShut', 'eyeNarrow', 'eye', 'eyeNarrow', 'eyeShut'],
        inks: [[0xb494f4, 0x1c1a34]],
        count: 1,
        from: 0.5,
        to: 0.8,
        reach: 7,
        seconds: 3.6,
      },
    ],
    throws: { shapes: ['star', 'dot'], inks: [[0xffd84a, 0xb494f4]] },
  },
  // Nobody. A little smoke where nobody was, and once in a while the glint of a hook.
  'day-job-rod': {
    power: 3,
    layers: [
      {
        motion: 'rise',
        shapes: ['wisp', 'wisp', 'dot'],
        inks: [
          [0x7a4f9a, 0xb494f4],
          [0x4b3a70, 0x8fa4e8],
        ],
        count: 5,
        from: 0.2,
        to: 1.0,
        reach: 16,
        seconds: 3.4,
        sway: 6,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'star', 'plus', 'dot'],
        inks: [[0xe6f6ff, 0xffffff]],
        count: 3,
        from: 0.75,
        to: 1.0,
        reach: 6,
        seconds: 1.2,
      },
      {
        motion: 'ring',
        shapes: ['dot', 'crescent', 'dot', 'dot'],
        inks: [[0xffd84a, 0xfff4c0]],
        count: 3,
        from: 0.88,
        to: 0.88,
        reach: 12,
        seconds: 5,
        tilt: 0.5,
      },
    ],
    throws: { shapes: ['wisp', 'star'], inks: [[0xb494f4, 0xe6f6ff]] },
  },
  // The fuse of the smallest gun of the Compromise. It has been lit since before anybody asked.
  'last-round-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['ember', 'dot'],
        inks: [[0xffe9a0, 0xf08a3c]],
        count: 3,
        from: 0.45,
        to: 0.55,
        reach: 12,
        seconds: 1.3,
        sway: 2,
      },
    ],
    throws: { shapes: ['flame', 'ember'], inks: [[0xffe9a0, 0xf08a3c]] },
  },
  // Nine lights, and the moths that have heard of them.
  'nine-lanterns-rod': {
    power: 1,
    layers: [
      {
        motion: 'stay',
        shapes: ['lamp'],
        inks: [
          [0xffb347, 0xfff4c0],
          [0xe0555c, 0xffe0a0],
        ],
        count: 3,
        from: 0.4,
        to: 0.95,
        reach: 5,
        seconds: 3,
        sway: 2,
      },
    ],
    throws: { shapes: ['lamp', 'dot'], inks: [[0xffb347, 0xfff4c0]] },
  },
  // Somebody has hold of the other end. Cold light goes up it, and an eye opens in it now and then.
  'old-hand-rod': {
    power: 2,
    layers: [
      {
        motion: 'rise',
        shapes: ['wisp', 'smallBubble', 'bubble'],
        inks: [[0x8fe3cf, 0xeafff4]],
        count: 5,
        from: 0.3,
        to: 0.95,
        reach: 16,
        seconds: 3.2,
        sway: 3,
      },
      {
        motion: 'ring',
        shapes: ['dot', 'eye', 'dot', 'dot'],
        inks: [[0x8fe3cf, 0xeafff4]],
        count: 4,
        from: 0.72,
        to: 0.72,
        reach: 11,
        seconds: 5,
        tilt: 0.5,
      },
    ],
    throws: { shapes: ['wisp', 'bubble'], inks: [[0x8fe3cf, 0xeafff4]] },
  },
  // It has kept something in for years, and lets a little of it out.
  'kettle-lid-rod': {
    power: 2,
    layers: [
      {
        motion: 'rise',
        shapes: ['steam'],
        inks: [[WHITE, 0xe6f6ff]],
        count: 5,
        from: 0.6,
        to: 0.95,
        reach: 20,
        seconds: 2.4,
        sway: 3,
      },
      {
        motion: 'run',
        shapes: ['dot', 'ember'],
        inks: [[0xe2a060, 0xfff4c0]],
        count: 3,
        from: 0.1,
        to: 0.8,
        reach: 2,
        seconds: 1.8,
      },
    ],
    throws: { shapes: ['steam', 'ember'], inks: [[WHITE, 0xe2a060]] },
  },
  // It was never made. It grew, and it is growing still: polyps open and shut on it.
  'reefheart-rod': {
    power: 1,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'bud', 'polyp', 'polyp', 'polyp', 'bud', 'dot'],
        inks: [[0xff8f86, 0xffd9a0]],
        count: 3,
        from: 0.3,
        to: 0.95,
        reach: 2,
        seconds: 3.6,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'smallBubble', 'bubble', 'bubble'],
        inks: [
          [0xffc2d4, WHITE],
          [0xffd9a0, WHITE],
        ],
        count: 4,
        from: 0.1,
        to: 0.9,
        reach: 16,
        seconds: 3.4,
        sway: 2,
      },
    ],
    throws: { shapes: ['smallBubble', 'bubble'], inks: [[0x6fd3d6, WHITE]] },
  },
  // It knows every yard of the bottom: rings of water go down it, as down a pole let in.
  'ferrypole-rod': {
    power: 1,
    layers: [
      {
        motion: 'run',
        shapes: ['wideRipple'],
        inks: [
          [0xdff6f0, 0x8fcfd0],
          [0x8fcfd0, 0x4f9aa6],
        ],
        count: 4,
        from: 0.95,
        to: 0.25,
        reach: 0,
        seconds: 4,
      },
      {
        motion: 'ring',
        shapes: ['moth', 'mothShut'],
        inks: [
          [0xffe49a, 0xf08a3c],
          [0xcfdcf6, WHITE],
        ],
        count: 2,
        from: 0.3,
        to: 0.3,
        reach: 10,
        seconds: 5,
        tilt: 0.5,
      },
    ],
    throws: { shapes: ['drop', 'ripple'], inks: [[0xbfe8e0, 0x4f9aa6]] },
  },
  // They raked the mere for the moon, and one of them got it.
  'moonrake-rod': {
    power: 2,
    layers: [
      {
        motion: 'stay',
        shapes: ['moon'],
        inks: [[WHITE, 0xcfe4ff]],
        count: 1,
        from: 1,
        to: 1,
        reach: 7,
        seconds: 4,
      },
      {
        motion: 'fall',
        shapes: ['wideRipple', 'ripple', 'dot'],
        inks: [
          [WHITE, 0xcfe4ff],
          [0xcfe4ff, 0xa58ae8],
          [0xa58ae8, 0x5a5fae],
        ],
        count: 4,
        from: 0.7,
        to: 1,
        reach: 15,
        sway: 2,
        seconds: 2.4,
      },
      {
        motion: 'ring',
        shapes: ['crescent', 'dot', 'star', 'dot'],
        inks: [
          [WHITE, 0xcfe4ff],
          [0xcfe4ff, 0xcfe4ff],
          [WHITE, 0xa58ae8],
          [0xa58ae8, 0xcfe4ff],
        ],
        count: 4,
        from: 0.6,
        to: 0.6,
        reach: 9,
        seconds: 6,
      },
    ],
    throws: {
      shapes: ['crescent', 'star', 'dot'],
      inks: [
        [WHITE, 0xcfe4ff],
        [0xcfe4ff, 0xa58ae8],
      ],
    },
  },
  // One bar of the giant's cradle: his lullaby goes round it, and he sleeps.
  'cradlerail-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['note', 'dot', 'notes', 'dot', 'note', 'dot'],
        inks: [
          [0xfff6d2, 0xf2c14e],
          [0xf2c14e, 0xf2c14e],
          [0xf2c14e, 0xfff6d2],
          [0xc9a8ff, 0xf2c14e],
          [0xc9a8ff, 0xfff6d2],
          [0xf2c14e, 0xf2c14e],
        ],
        count: 6,
        from: 0.62,
        to: 0.62,
        reach: 11,
        tilt: 0.45,
        seconds: 7,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'sleep', 'sleep', 'sleep'],
        inks: [
          [0xc9c4ff, 0x7f78d8],
          [0xfff6d2, 0x7f78d8],
        ],
        count: 4,
        from: 0.95,
        to: 1,
        reach: 16,
        sway: 3,
        seconds: 3.6,
      },
    ],
    throws: {
      shapes: ['note', 'notes'],
      inks: [
        [0xfff6d2, 0xf2c14e],
        [0xc9a8ff, 0xfff6d2],
      ],
    },
  },
  // What it has hold of drips, all the way up.
  'grabble-rod': {
    power: 2,
    layers: [
      {
        motion: 'fall',
        shapes: ['drop', 'drop', 'ripple'],
        inks: [
          [0x9fd8c8, WHITE],
          [0x5a8a7a, 0x9fd8c8],
        ],
        count: 6,
        from: 0.35,
        to: 1,
        reach: 16,
        seconds: 1.6,
      },
      {
        motion: 'ring',
        shapes: ['coin', 'dot', 'bubble', 'dot'],
        mixed: true,
        inks: [
          [0xf2c14e, 0xfff6d2],
          [0xa9bcc8, WHITE],
        ],
        count: 4,
        from: 0.92,
        to: 0.92,
        reach: 10,
        tilt: 0.45,
        seconds: 5,
      },
    ],
    throws: { shapes: ['drop', 'coin'], inks: [[0x9fd8c8, WHITE]] },
  },
  // Two strands, one over the other.
  'long-splice-rod': {
    power: 1,
    layers: [
      {
        motion: 'wind',
        shapes: ['dot', 'pair', 'dot'],
        inks: [
          [0xf6e7a0, 0xc9a878],
          [0xc9a878, 0xf6e7a0],
        ],
        count: 5,
        from: 0.2,
        to: 0.98,
        reach: 4,
        turns: 3,
        seconds: 4.2,
      },
    ],
  },
  // Seven things go round it, each in its turn, and none of them a rod.
  'jury-rig-rod': {
    power: 3,
    layers: [
      {
        motion: 'wind',
        shapes: ['coin', 'bone', 'note', 'pane', 'letter', 'star', 'eye'],
        mixed: true,
        inks: [
          [0xf2c14e, 0xfff6d2],
          [0xf4ead0, 0xc9a878],
          [0xc84c34, 0xffb0a0],
          [0x4a8a80, 0xb0e8d8],
        ],
        count: 7,
        from: 0.2,
        to: 1,
        reach: 7,
        turns: 1.5,
        seconds: 6,
      },
      {
        motion: 'flash',
        shapes: ['plus', 'star', 'plus'],
        inks: [[0xfff6d2, 0xf2c14e]],
        count: 3,
        from: 0.4,
        to: 1,
        reach: 6,
        seconds: 1.8,
      },
    ],
    throws: {
      shapes: ['coin', 'bone', 'note', 'star'],
      inks: [
        [0xf2c14e, 0xfff6d2],
        [0xc84c34, 0xffb0a0],
        [0x4a8a80, 0xb0e8d8],
      ],
    },
  },
  // A hundred times into the fire, and into the sea after each: flames wind up it and turn to steam.
  'hundredheat-rod': {
    power: 3,
    layers: [
      {
        motion: 'wind',
        shapes: ['flame', 'flameLeft', 'flame', 'flameLeft', 'flame', 'ember'],
        inks: [
          [0x3f7ac0, 0x9fe0ff],
          [0xb06a58, 0xffb347],
          [0xf2742c, 0xffe08a],
          [0xff9a3c, 0xfff4c0],
        ],
        count: 8,
        from: 0.18,
        to: 1,
        reach: 5,
        turns: 2.5,
        seconds: 3.2,
      },
      {
        motion: 'rise',
        shapes: ['steam', 'steam', 'bubble', 'dot'],
        inks: [
          [WHITE, 0xcfe4ea],
          [0xcfe4ea, 0x9fb8c8],
        ],
        count: 4,
        from: 0.9,
        to: 1,
        reach: 18,
        sway: 3,
        seconds: 2.2,
      },
      {
        motion: 'fall',
        shapes: ['drop', 'drop', 'dot'],
        inks: [[0x9fe0ff, WHITE]],
        count: 3,
        from: 0.2,
        to: 0.55,
        reach: 12,
        seconds: 1.4,
      },
    ],
    throws: {
      shapes: ['flame', 'flameLeft', 'ember', 'steam'],
      inks: [
        [0xff9a3c, 0xfff4c0],
        [0xf2742c, 0xffe08a],
        [0xcfe4ea, WHITE],
      ],
    },
  },
  // Frost takes it whole, over and over: great flakes go round it, and it snows from the tip.
  'slowfrost-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['bigFlake', 'dot', 'flake', 'dot', 'bigFlake', 'dot', 'flake', 'dot'],
        inks: [
          [WHITE, 0x8ff2ff],
          [0x8ff2ff, 0x8ff2ff],
          [0x8ff2ff, WHITE],
          [0x6a7fe0, 0x8ff2ff],
        ],
        count: 8,
        from: 0.68,
        to: 0.68,
        reach: 13,
        tilt: 0.42,
        seconds: 8,
      },
      {
        motion: 'fall',
        shapes: ['flake', 'flake', 'plus', 'dot'],
        inks: [
          [WHITE, 0x8ff2ff],
          [0x8ff2ff, 0x6a7fe0],
        ],
        count: 6,
        from: 0.75,
        to: 1,
        reach: 24,
        sway: 4,
        seconds: 3.4,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'crystal', 'crystal', 'crystal', 'plus'],
        inks: [[0x8ff2ff, WHITE]],
        count: 4,
        from: 0.2,
        to: 0.95,
        reach: 1,
        seconds: 2.6,
      },
    ],
    throws: {
      shapes: ['bigFlake', 'flake', 'crystal'],
      inks: [
        [WHITE, 0x8ff2ff],
        [0x8ff2ff, 0x6a7fe0],
      ],
    },
  },

  // ------------------------------------------------ the rods beside them
  // It points at treasure or at a bog: a light that leads one round it.
  // A small rain goes with it wherever it goes, and stands in rings on what it falls on. The twin of the Slowfrost.
  'rainstick-rod': {
    power: 3,
    layers: [
      {
        motion: 'fall',
        shapes: ['drop', 'drop', 'drop', 'ripple', 'wideRipple'],
        inks: [
          [0x8fe3cf, WHITE],
          [0x5f86f4, 0x8fe3cf],
          [WHITE, 0x4cc8c2],
        ],
        count: 9,
        from: 0.4,
        to: 1,
        reach: 26,
        sway: 1,
        seconds: 1.8,
      },
      {
        motion: 'ring',
        shapes: ['steam', 'dot', 'steam', 'dot'],
        inks: [
          [WHITE, 0xb4c5e8],
          [0x8fe3cf, WHITE],
        ],
        count: 5,
        from: 0.72,
        to: 0.72,
        reach: 12,
        tilt: 0.3,
        seconds: 9,
      },
      {
        motion: 'run',
        shapes: ['dot', 'plus'],
        inks: [[0x9fd03c, 0xf4ffd0]],
        count: 4,
        from: 0,
        to: 1,
        reach: 2,
        seconds: 3.6,
      },
    ],
    throws: {
      shapes: ['drop', 'wideRipple', 'ripple'],
      inks: [
        [0x8fe3cf, WHITE],
        [0x5f86f4, WHITE],
      ],
    },
  },
  // It lets go of a petal now and then, and has another at once.
  'sprig-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'bud', 'petal', 'petal', 'bud', 'dot'],
        inks: [
          [0x9fd03c, 0xf4ffd0],
          [0x3fa848, 0x9fd03c],
        ],
        count: 4,
        from: 0.3,
        to: 0.95,
        reach: 3,
        seconds: 3.2,
      },
      {
        motion: 'fall',
        shapes: ['petal', 'petal', 'dot'],
        inks: [[0xcdea7a, 0x3fa848]],
        count: 3,
        from: 0.4,
        to: 0.9,
        reach: 20,
        sway: 5,
        seconds: 4.4,
      },
    ],
    throws: { shapes: ['petal', 'bud'], inks: [[0x9fd03c, 0xf4ffd0]] },
  },
  // The buds glow, and let go of a warm fleck now and then.
  'cutting-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'bud', 'petal', 'bud', 'dot'],
        inks: [
          [0xf08a3c, 0xfff0c0],
          [0xe0555c, 0xffb0c8],
        ],
        count: 4,
        from: 0.35,
        to: 0.95,
        reach: 4,
        seconds: 3.6,
      },
      {
        motion: 'fall',
        shapes: ['petal', 'dot'],
        inks: [[0xffd08a, 0x8a3a30]],
        count: 3,
        from: 0.4,
        to: 0.95,
        reach: 18,
        sway: 6,
        seconds: 4.8,
      },
    ],
    throws: { shapes: ['petal', 'bud'], inks: [[0xf08a3c, 0xfff0c0]] },
  },
  // It drips from the rim, as one does that has only just been put down.
  'brolly-rod': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['drop', 'drop', 'ripple'],
        inks: [[0xc9f2e0, WHITE]],
        count: 4,
        from: 0.55,
        to: 0.7,
        reach: 18,
        seconds: 2.2,
      },
    ],
    throws: { shapes: ['drop', 'ripple'], inks: [[0xc9f2e0, WHITE]] },
  },
  // -------------------------------------------------------------- Stormcrown: weather, held on to
  // Salt that has dried on the rope, and falls off it.
  'mooring-rod': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['star', 'drop'],
        inks: [[0xdfeef0, WHITE]],
        count: 3,
        from: 0.3,
        to: 0.7,
        reach: 14,
        seconds: 2.4,
      },
    ],
    throws: { shapes: ['drop', 'star'], inks: [[0xdfeef0, WHITE]] },
  },
  // Its own small cloud rains, and its own small sun shines through it.
  'weatherwise-rod': {
    power: 2,
    layers: [
      {
        motion: 'fall',
        shapes: ['drop', 'drop', 'ripple'],
        inks: [[0x7cc8f6, WHITE]],
        count: 4,
        from: 0.5,
        to: 0.75,
        reach: 16,
        seconds: 1.8,
      },
      {
        motion: 'wind',
        shapes: ['star'],
        inks: [[0xffd84a, WHITE]],
        count: 3,
        from: 0.5,
        to: 0.8,
        reach: 14,
        sway: 4,
        seconds: 2.6,
      },
    ],
    throws: {
      shapes: ['drop', 'star'],
      inks: [
        [0x7cc8f6, WHITE],
        [0xffd84a, WHITE],
      ],
    },
  },
  // Rings, as from a bell that was struck under water.
  'count-of-seven-rod': {
    power: 2,
    layers: [
      {
        motion: 'fall',
        shapes: ['ripple'],
        inks: [[0x9fd8e8, WHITE]],
        count: 3,
        from: 0.6,
        to: 0.95,
        reach: 18,
        seconds: 2.8,
      },
      {
        motion: 'wind',
        shapes: ['star'],
        inks: [[0xffd84a, WHITE]],
        count: 4,
        from: 0.7,
        to: 1,
        reach: 12,
        sway: 3,
        seconds: 2.2,
      },
    ],
    throws: {
      shapes: ['ripple', 'star'],
      inks: [
        [0x9fd8e8, WHITE],
        [0xffd84a, WHITE],
      ],
    },
  },
  // It has not stopped being struck.
  // Two small lights that go to where the last one was, and stop.
  'stand-still-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'dot'],
        inks: [
          [0xe8dcc0, WHITE],
          [0xcab98c, WHITE],
        ],
        count: 4,
        from: 0.3,
        to: 1,
        reach: 4,
        seconds: 3.4,
      },
      {
        motion: 'ring',
        shapes: ['dot'],
        inks: [[0xffe49c, WHITE]],
        count: 2,
        from: 0.8,
        to: 0.8,
        reach: 9,
        seconds: 4,
      },
    ],
    throws: { shapes: ['dot', 'plus'], inks: [[0xe8dcc0, WHITE]] },
  },
  // It has been in the green for so long that some of it goes along.
  'elder-rod': {
    power: 2,
    layers: [
      {
        motion: 'fall',
        shapes: ['petal', 'dot', 'petal'],
        inks: [
          [0xb8d060, 0xf4ffd0],
          [0x5f8a3a, 0xb8d060],
        ],
        count: 4,
        from: 0.4,
        to: 1,
        reach: 20,
        sway: 5,
        seconds: 4.2,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'star', 'plus'],
        inks: [[0xffe49c, WHITE]],
        count: 3,
        from: 0.3,
        to: 1,
        reach: 4,
        seconds: 3,
      },
    ],
    throws: { shapes: ['petal', 'dot'], inks: [[0xb8d060, WHITE]] },
  },
  // Two small weights that go round one another, and never meet.
  'counterweight-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot', 'plus'],
        inks: [[0xf4c848, WHITE]],
        count: 2,
        from: 0.66,
        to: 0.66,
        reach: 14,
        seconds: 3.2,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'star', 'plus'],
        inks: [[0xa9bcc8, WHITE]],
        count: 4,
        from: 0.3,
        to: 1,
        reach: 4,
        seconds: 3,
      },
    ],
    throws: { shapes: ['dot', 'plus'], inks: [[0xf4c848, WHITE]] },
  },
  // Rings, as round a float: a small one, and after it the real one.
  'second-bite-rod': {
    power: 2,
    layers: [
      {
        motion: 'stay',
        shapes: ['ripple', 'wideRipple'],
        inks: [[0xd4f0ff, WHITE]],
        count: 2,
        from: 0.96,
        to: 0.96,
        reach: 2,
        seconds: 1.8,
      },
      {
        motion: 'fall',
        shapes: ['drop', 'drop', 'dot'],
        inks: [
          [0xf85c50, WHITE],
          [0xd4f0ff, WHITE],
        ],
        count: 5,
        from: 0.4,
        to: 1,
        reach: 18,
        seconds: 2.8,
      },
    ],
    throws: { shapes: ['ripple', 'drop'], inks: [[0xd4f0ff, 0xf85c50]] },
  },
  // Wisps of cloud wind up it, and out over the tip something goes on upwards. The twin of the Window.
  'skyhook-rod': {
    power: 3,
    layers: [
      {
        motion: 'wind',
        shapes: ['wisp', 'dot', 'star'],
        inks: [
          [0xd4ecff, WHITE],
          [0xffc8d4, WHITE],
          [0xffe49c, WHITE],
        ],
        count: 12,
        from: 0.3,
        to: 1,
        reach: 16,
        sway: 4,
        seconds: 3.4,
      },
      {
        motion: 'rise',
        shapes: ['plus', 'dot', 'dot'],
        inks: [[0xd4ecff, WHITE]],
        count: 8,
        from: 0.8,
        to: 1,
        reach: 30,
        seconds: 2.4,
      },
      {
        motion: 'ring',
        shapes: ['wisp', 'wisp'],
        inks: [[WHITE, 0xd4ecff]],
        count: 5,
        from: 0.62,
        to: 0.62,
        reach: 13,
        seconds: 5.4,
      },
    ],
    throws: {
      shapes: ['wisp', 'star', 'dot'],
      inks: [
        [0xd4ecff, WHITE],
        [0xffc8d4, WHITE],
      ],
    },
  },
  // Warm drops that run down it and never leave it, and a slow light round the last piece. The twin of the Prong.
  'amberline-rod': {
    power: 3,
    layers: [
      {
        motion: 'wind',
        shapes: ['dot', 'plus', 'star'],
        inks: [
          [0xf0a030, 0xfff0b8],
          [0xffc858, WHITE],
        ],
        count: 12,
        from: 0.3,
        to: 1,
        reach: 16,
        sway: 4,
        seconds: 3.2,
      },
      {
        motion: 'fall',
        shapes: ['drop', 'drop', 'dot'],
        inks: [
          [0xe08c28, 0xffe49c],
          [0xffc858, WHITE],
        ],
        count: 8,
        from: 0.4,
        to: 1,
        reach: 22,
        seconds: 2.6,
      },
      {
        motion: 'ring',
        shapes: ['dot', 'plus'],
        inks: [[0xffe49c, WHITE]],
        count: 5,
        from: 0.72,
        to: 0.72,
        reach: 12,
        seconds: 5,
      },
    ],
    throws: {
      shapes: ['drop', 'star', 'dot'],
      inks: [
        [0xf0a030, 0xfff0b8],
        [0xffc858, WHITE],
      ],
    },
  },
  'crown-prong-rod': {
    power: 3,
    layers: [
      {
        motion: 'wind',
        shapes: ['star', 'wisp'],
        inks: [
          [0xffc83d, WHITE],
          [0xfff0a0, WHITE],
        ],
        count: 12,
        from: 0.4,
        to: 1,
        reach: 18,
        sway: 6,
        seconds: 1.4,
      },
      {
        motion: 'fall',
        shapes: ['star'],
        inks: [[0x9fb4e8, WHITE]],
        count: 8,
        from: 0.6,
        to: 1,
        reach: 20,
        seconds: 1.6,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'streak', 'bigStar', 'streak', 'dot'],
        inks: [
          [0xffe49a, WHITE],
          [WHITE, 0xc4405c],
        ],
        count: 3,
        from: 0.3,
        to: 0.95,
        reach: 9,
        seconds: 1.4,
      },
    ],
    throws: {
      shapes: ['star', 'wisp'],
      inks: [
        [0xffc83d, WHITE],
        [0x9fb4e8, WHITE],
      ],
    },
  },
  // -------------------------------------------------------------- the Godsdeep: small lights, a long way down
  // What falls off it falls straight.
  'dead-weight-rod': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['drop'],
        inks: [[0xb8c8d8, WHITE]],
        count: 5,
        from: 0.3,
        to: 1,
        reach: 20,
        seconds: 1.2,
      },
    ],
    throws: { shapes: ['drop'], inks: [[0xb8c8d8, WHITE]] },
  },
  // One small flame, and what flies round it.
  'wick-rod': {
    power: 1,
    layers: [
      {
        motion: 'wind',
        shapes: ['wisp', 'star'],
        inks: [[0xffc060, WHITE]],
        count: 4,
        from: 0.8,
        to: 1,
        reach: 9,
        sway: 3,
        seconds: 1.5,
      },
    ],
    throws: { shapes: ['wisp', 'star'], inks: [[0xffc060, WHITE]] },
  },
  // ------------------------------------------------ between the late places
  'same-old-stick-rod': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['petal'],
        inks: [[0xf7aebf, WHITE]],
        count: 3,
        from: 0.55,
        to: 1,
        reach: 16,
        sway: 4,
        seconds: 3.6,
      },
    ],
    throws: { shapes: ['petal', 'bud'], inks: [[0xf7aebf, WHITE]] },
  },
  'pinhook-rod': {
    power: 1,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'dot'],
        inks: [[0xcfdcf6, WHITE]],
        count: 3,
        from: 0.7,
        to: 1,
        reach: 5,
        seconds: 0.9,
      },
    ],
    throws: { shapes: ['dot', 'plus'], inks: [[0xcfdcf6, WHITE]] },
  },
  'magpie-shelf-rod': {
    power: 1,
    layers: [
      {
        motion: 'ring',
        shapes: ['coin', 'star', 'pane'],
        mixed: true,
        inks: [
          [0xffd84a, WHITE],
          [0x8fc4de, WHITE],
          [0xe0555c, WHITE],
        ],
        count: 3,
        from: 0.62,
        to: 0.62,
        reach: 10,
        tilt: 0.4,
        seconds: 4,
      },
    ],
    throws: { shapes: ['coin', 'star'], inks: [[0xffd84a, WHITE]] },
  },
  'errand-pole-rod': {
    power: 1,
    layers: [
      {
        motion: 'run',
        shapes: ['letter'],
        inks: [[0xf4ead0, 0xe0555c]],
        count: 2,
        from: 0.2,
        to: 1,
        reach: 6,
        sway: 2,
        seconds: 2.6,
      },
    ],
    throws: { shapes: ['letter', 'plus'], inks: [[0xf4ead0, 0xe0555c]] },
  },
  'good-company-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['ember', 'dot'],
        mixed: true,
        inks: [
          [0x8fe3cf, WHITE],
          [0xffb0c8, WHITE],
          [0xffd84a, WHITE],
          [0xb494f4, WHITE],
        ],
        count: 4,
        from: 0.5,
        to: 0.5,
        reach: 11,
        tilt: 0.5,
        seconds: 5,
      },
    ],
    throws: {
      shapes: ['ember', 'dot'],
      inks: [
        [0x8fe3cf, WHITE],
        [0xffb0c8, WHITE],
        [0xffd84a, WHITE],
        [0xb494f4, WHITE],
      ],
    },
  },
  'two-waters-rod': {
    power: 2,
    layers: [
      {
        motion: 'wind',
        shapes: ['drop', 'smallBubble'],
        mixed: true,
        inks: [
          [0x8fe3cf, WHITE],
          [0xf08a3c, 0xffe9c4],
        ],
        count: 4,
        from: 0.3,
        to: 1,
        reach: 8,
        turns: 2,
        seconds: 3,
      },
    ],
    throws: {
      shapes: ['drop', 'smallBubble'],
      inks: [
        [0x8fe3cf, WHITE],
        [0xf08a3c, 0xffe9c4],
      ],
    },
  },
  'tin-banjo-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['note', 'notes', 'dot'],
        inks: [
          [0xffe49c, WHITE],
          [0xe0555c, 0xffe49c],
        ],
        count: 3,
        from: 0.4,
        to: 1,
        reach: 14,
        seconds: 2.6,
      },
    ],
    throws: {
      shapes: ['dot', 'plus'],
      inks: [
        [0xffe49c, WHITE],
        [0xe0555c, 0xffe49c],
      ],
    },
  },
  'soup-drum-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['note', 'notes', 'dot'],
        inks: [
          [0xf08a3c, WHITE],
          [0x8fc4de, WHITE],
        ],
        count: 3,
        from: 0.4,
        to: 1,
        reach: 16,
        seconds: 1.8,
      },
    ],
    throws: {
      shapes: ['dot', 'plus'],
      inks: [
        [0xf08a3c, WHITE],
        [0x8fc4de, WHITE],
      ],
    },
  },
  'squeezebox-rod': {
    power: 2,
    layers: [
      {
        motion: 'rise',
        shapes: ['note', 'notes', 'note', 'dot'],
        inks: [
          [0xf7aebf, WHITE],
          [0xb494f4, WHITE],
        ],
        count: 4,
        from: 0.4,
        to: 1,
        reach: 18,
        seconds: 3.4,
      },
    ],
    throws: {
      shapes: ['dot', 'plus'],
      inks: [
        [0xf7aebf, WHITE],
        [0xb494f4, WHITE],
      ],
    },
  },
  'bed-warmer-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['dot', 'dot', 'dot'],
        inks: [
          [0xf08a3c, 0xffe49c],
          [0xffc890, WHITE],
        ],
        count: 4,
        from: 0.7,
        to: 1,
        reach: 12,
        seconds: 1.8,
      },
    ],
    throws: {
      shapes: ['dot', 'plus'],
      inks: [
        [0xf08a3c, 0xffe49c],
        [0xffc890, WHITE],
      ],
    },
  },
  'toasting-fork-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['dot', 'plus', 'dot'],
        inks: [[0xffd27a, WHITE]],
        count: 3,
        from: 0.7,
        to: 1,
        reach: 12,
        seconds: 2.2,
      },
    ],
    throws: { shapes: ['dot', 'plus'], inks: [[0xffd27a, WHITE]] },
  },
  'stovepipe-rod': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['dot', 'dot', 'dot'],
        inks: [
          [0xa9bcc8, WHITE],
          [0xf08a3c, 0xffe49c],
        ],
        count: 5,
        from: 0.85,
        to: 1,
        reach: 20,
        seconds: 2.8,
      },
    ],
    throws: {
      shapes: ['dot', 'plus'],
      inks: [
        [0xa9bcc8, WHITE],
        [0xf08a3c, 0xffe49c],
      ],
    },
  },
  'whole-chord-rod': {
    power: 2,
    layers: [
      {
        motion: 'rise',
        shapes: ['note', 'notes', 'dot'],
        inks: [
          [0xffe49c, WHITE],
          [0xb494f4, WHITE],
        ],
        count: 4,
        from: 0.4,
        to: 1,
        reach: 18,
        sway: 3,
        seconds: 2.8,
      },
    ],
    throws: { shapes: ['note', 'notes'], inks: [[0xffe49c, WHITE]] },
  },
  'any-old-rod': {
    power: 2,
    layers: [
      {
        motion: 'wind',
        shapes: ['wisp', 'dot'],
        inks: [
          [0xf4ead0, WHITE],
          [0x8fe3cf, WHITE],
          [0xb494f4, WHITE],
        ],
        mixed: true,
        count: 5,
        from: 0.2,
        to: 1,
        reach: 9,
        turns: 3,
        seconds: 4,
      },
    ],
    throws: { shapes: ['wisp', 'star'], inks: [[0xf4ead0, WHITE]] },
  },
  'bare-hook-rod': {
    power: 3,
    layers: [
      {
        motion: 'flash',
        shapes: ['plus', 'bigStar', 'plus'],
        inks: [[WHITE, 0xffd84a]],
        count: 3,
        from: 0.3,
        to: 1,
        reach: 4,
        seconds: 1.4,
      },
    ],
    throws: { shapes: ['bigStar', 'star', 'plus'], inks: [[WHITE, 0xffd84a]] },
  },
  // Snow of the deep, and warm dust out of a box.
  'not-today-rod': {
    power: 2,
    layers: [
      {
        motion: 'fall',
        shapes: ['star'],
        inks: [[0xf0c890, WHITE]],
        count: 4,
        from: 0.4,
        to: 1,
        reach: 16,
        seconds: 3,
      },
      {
        motion: 'wind',
        shapes: ['ripple'],
        inks: [[0x58c8b0, WHITE]],
        count: 2,
        from: 0.6,
        to: 0.9,
        reach: 12,
        sway: 2,
        seconds: 2.8,
      },
    ],
    throws: {
      shapes: ['star', 'ripple'],
      inks: [
        [0xf0c890, WHITE],
        [0x58c8b0, WHITE],
      ],
    },
  },
  // A lamp by a bed, and small stars that go round it slowly.
  'night-light-rod': {
    power: 3,
    layers: [
      {
        motion: 'wind',
        shapes: ['star', 'wisp'],
        inks: [
          [0xffd88c, WHITE],
          [0xffa86c, WHITE],
          [0xa0a8ff, WHITE],
        ],
        count: 13,
        from: 0.5,
        to: 1,
        reach: 19,
        sway: 5,
        seconds: 2.4,
      },
      {
        motion: 'fall',
        shapes: ['star'],
        inks: [
          [0xffe8c0, WHITE],
          [0x7c84d8, WHITE],
        ],
        count: 8,
        from: 0.4,
        to: 1,
        reach: 22,
        seconds: 3,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'sleep', 'sleep', 'sleep'],
        inks: [
          [0xcfdcf6, WHITE],
          [0xffe6a0, WHITE],
        ],
        count: 3,
        from: 0.45,
        to: 0.75,
        reach: 18,
        seconds: 4.5,
        sway: 2,
      },
    ],
    throws: {
      shapes: ['star', 'wisp'],
      inks: [
        [0xffd88c, WHITE],
        [0xa0a8ff, WHITE],
      ],
    },
  },
  // -------------------------------------------------------------- the Sunken Choir: sound that one can see
  // One note, and then the same one again.
  'pitch-pipe-rod': {
    power: 1,
    layers: [
      {
        motion: 'wind',
        shapes: ['ripple'],
        inks: [[0xffe49c, WHITE]],
        count: 4,
        from: 0.6,
        to: 1,
        reach: 14,
        sway: 3,
        seconds: 1.6,
      },
    ],
    throws: { shapes: ['ripple', 'star'], inks: [[0xffe49c, WHITE]] },
  },
  // Bubbles that leave a little too early.
  'upbeat-rod': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['ripple', 'drop'],
        inks: [[0xa8ecff, WHITE]],
        count: 4,
        from: 0.4,
        to: 0.9,
        reach: 14,
        seconds: 1.8,
      },
    ],
    throws: { shapes: ['ripple', 'drop'], inks: [[0xa8ecff, WHITE]] },
  },
  // Three verses, kept.
  'spare-verse-rod': {
    power: 2,
    layers: [
      {
        motion: 'wind',
        shapes: ['star'],
        inks: [[0xffcf58, WHITE]],
        count: 3,
        from: 0.7,
        to: 1,
        reach: 12,
        sway: 3,
        seconds: 2.4,
      },
      {
        motion: 'fall',
        shapes: ['ripple'],
        inks: [[0xd0e8ff, WHITE]],
        count: 3,
        from: 0.5,
        to: 0.9,
        reach: 18,
        seconds: 2.8,
      },
    ],
    throws: {
      shapes: ['star', 'ripple'],
      inks: [
        [0xffcf58, WHITE],
        [0xd0e8ff, WHITE],
      ],
    },
  },
  // Panes of light, that fall off it and are never fewer.
  'rose-window-rod': {
    power: 3,
    layers: [
      {
        motion: 'wind',
        shapes: ['star', 'wisp'],
        inks: [
          [0xff9cb4, WHITE],
          [0xffd05c, WHITE],
          [0x8c9cf8, WHITE],
        ],
        count: 12,
        from: 0.4,
        to: 1,
        reach: 18,
        sway: 5,
        seconds: 1.8,
      },
      {
        motion: 'fall',
        shapes: ['star'],
        inks: [
          [0x58c8b0, WHITE],
          [0xff9cb4, WHITE],
        ],
        count: 8,
        from: 0.6,
        to: 1,
        reach: 20,
        seconds: 2,
      },
      {
        motion: 'ring',
        shapes: ['pane', 'paneTurned'],
        inks: [
          [0xff6c94, WHITE],
          [0xffb63c, WHITE],
          [0x4c78f0, WHITE],
          [0x38ccb4, WHITE],
        ],
        count: 4,
        from: 0.55,
        to: 0.55,
        reach: 13,
        seconds: 8,
        tilt: 0.5,
      },
    ],
    throws: {
      shapes: ['star', 'wisp'],
      inks: [
        [0xff9cb4, WHITE],
        [0xffd05c, WHITE],
        [0x8c9cf8, WHITE],
      ],
    },
  },
  'strayfire-rod': {
    power: 1,
    layers: [
      {
        motion: 'wind',
        shapes: ['wisp'],
        inks: [
          [0xb8fff0, WHITE],
          [0x5fd8d0, 0xb8fff0],
          [0x8a7ae0, 0xb8fff0],
        ],
        count: 2,
        from: 0.35,
        to: 1.05,
        reach: 8,
        turns: 1.5,
        seconds: 5,
      },
    ],
    throws: { shapes: ['wisp', 'dot'], inks: [[0x5fd8d0, WHITE]] },
  },
  // Nine old lamps go round the tenth, and a moth has found it.
  'tenth-lamp-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['pair'],
        inks: [
          [0xffe08a, 0xffe08a],
          [WHITE, WHITE],
          [0xe08a40, 0xe08a40],
        ],
        count: 9,
        from: 0.92,
        to: 0.92,
        reach: 9,
        tilt: 0.5,
        seconds: 9,
      },
      {
        motion: 'ring',
        shapes: ['moth', 'mothShut'],
        inks: [[0xfff9e0, 0xc9a878]],
        count: 1,
        from: 1,
        to: 1,
        reach: 6,
        tilt: 0.8,
        seconds: 2.7,
      },
    ],
    throws: { shapes: ['lamp', 'pair', 'dot'], inks: [[0xffe08a, WHITE]] },
  },
  // Three masks and a fourth face: eyes that open in turn, and never look the same way.
  'ithmere-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['mask'],
        inks: [
          [0xcfdcf6, 0x2a2f55],
          [0xf2c14e, 0x4a2f20],
          [0x6f86c8, WHITE],
        ],
        count: 3,
        from: 0.66,
        to: 0.66,
        reach: 11,
        tilt: 0.4,
        seconds: 9,
      },
      {
        motion: 'flash',
        shapes: ['eyeShut', 'eyeNarrow', 'eye', 'eye', 'eye', 'eyeNarrow', 'eyeShut'],
        inks: [[0xf2c14e, 0x2a2f55]],
        count: 2,
        from: 0.3,
        to: 1,
        reach: 5,
        seconds: 3.8,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'wisp', 'wisp', 'dot'],
        inks: [
          [0x9aa6ee, WHITE],
          [0xa8d8ff, WHITE],
        ],
        count: 4,
        from: 0.5,
        to: 0.95,
        reach: 15,
        seconds: 3.6,
        sway: 2,
      },
    ],
    throws: { shapes: ['eye', 'eyeNarrow', 'eyeShut'], inks: [[0xf2c14e, 0x2a2f55]] },
  },
  // One long fuse, and it has never gone out: the spark runs up it, and starts again.
  'quickmatch-rod': {
    power: 1,
    layers: [
      {
        motion: 'run',
        shapes: ['star', 'plus', 'bigStar', 'plus'],
        inks: [
          [0xffe08a, WHITE],
          [0xff9a3c, WHITE],
        ],
        count: 1,
        from: 0.1,
        to: 1,
        reach: 1,
        seconds: 2.4,
      },
      {
        motion: 'run',
        shapes: ['steam', 'dot'],
        inks: [[0x9a8f88, 0xcfc4b8]],
        count: 2,
        from: 0,
        to: 0.7,
        reach: 2,
        seconds: 2.4,
      },
    ],
    throws: { shapes: ['bigStar', 'plus', 'dot'], inks: [[0xffb347, WHITE]] },
  },
  // Everybody else drew a shorter one: luck drops out of it.
  'longstraw-rod': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['coin', 'star', 'coin', 'dot'],
        inks: [[0xf2c14e, 0xfff4c0]],
        count: 3,
        from: 0.5,
        to: 1,
        reach: 18,
        sway: 2,
        seconds: 2.8,
      },
    ],
    throws: { shapes: ['coin', 'star'], inks: [[0xf2c14e, 0xfff4c0]] },
  },
  // Polished by forty winters of being in a hurry.
  'sledge-runner-rod': {
    power: 2,
    layers: [
      {
        motion: 'run',
        shapes: ['streak', 'streak', 'streak', 'dot'],
        inks: [
          [0x8fc4de, WHITE],
          [WHITE, 0xb8dcea],
        ],
        count: 5,
        from: 0.1,
        to: 1,
        reach: 4,
        seconds: 0.9,
      },
      {
        motion: 'fall',
        shapes: ['flake', 'dot'],
        inks: [[WHITE, 0xb8dcea]],
        count: 3,
        from: 0.9,
        to: 1,
        reach: 14,
        sway: 3,
        seconds: 1.8,
      },
    ],
    throws: { shapes: ['streak', 'flake'], inks: [[WHITE, 0x8fc4de]] },
  },
  // What is on it stands still for a moment, as one does on a cold floor.
  'shinbone-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['bone', 'flake', 'bone', 'flake'],
        inks: [
          [0xf4ead0, 0xcdbf9c],
          [WHITE, 0xb9a5dd],
        ],
        count: 4,
        from: 0.6,
        to: 0.6,
        reach: 10,
        seconds: 8,
      },
      {
        motion: 'rise',
        shapes: ['steam', 'steam', 'dot'],
        inks: [[0xe0d2ec, 0xb9a5dd]],
        count: 3,
        from: 0.4,
        to: 1,
        reach: 9,
        sway: 2,
        seconds: 3,
      },
    ],
    throws: { shapes: ['bone', 'flake'], inks: [[0xf4ead0, 0xcdbf9c]] },
  },
  // One can see through it to the next hour: panes that turn, and a flash in each.
  'clearpane-rod': {
    power: 2,
    layers: [
      {
        motion: 'wind',
        shapes: ['pane', 'paneTurned', 'pane', 'paneTurned', 'pane'],
        inks: [
          [0x8fc4de, WHITE],
          [0xc8ecfa, 0xffe08a],
          [0x8fc4de, 0xffb0c8],
          [0xc8ecfa, WHITE],
        ],
        count: 4,
        from: 0.25,
        to: 1.05,
        reach: 8,
        turns: 1,
        seconds: 6,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'star', 'bigStar', 'plus'],
        inks: [[WHITE, 0xc8ecfa]],
        count: 2,
        from: 0.3,
        to: 1,
        reach: 3,
        seconds: 1.3,
      },
    ],
    throws: { shapes: ['pane', 'paneTurned', 'star'], inks: [[0xc8ecfa, WHITE]] },
  },
  // Small weather goes round it, and now and then it drops some.
  'weatherback-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'polyp', 'polyp', 'polyp', 'dot'],
        inks: [
          [0xc8dcf0, WHITE],
          [0x7a94c0, 0xe8eef8],
        ],
        count: 4,
        from: 0.4,
        to: 1,
        reach: 7,
        seconds: 3.6,
      },
      {
        motion: 'ring',
        shapes: ['dot', 'star', 'dot'],
        inks: [[0xffe070, WHITE]],
        count: 2,
        from: 0.6,
        to: 1,
        reach: 8,
        seconds: 2.4,
      },
      {
        motion: 'fall',
        shapes: ['streak', 'drop', 'drop', 'dot'],
        inks: [
          [0xcfe4ff, WHITE],
          [0xffd21f, WHITE],
        ],
        count: 5,
        from: 0.35,
        to: 0.6,
        reach: 15,
        seconds: 1.8,
      },
    ],
    throws: { shapes: ['dot', 'star', 'polyp'], inks: [[0xc8dcf0, WHITE]] },
  },
  // Struck twice: a ring runs out from it, and a second follows, for whoever did not hear the first.
  'still-on-line-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot', 'dot', 'dot'],
        inks: [
          [0x9cd8e0, WHITE],
          [0x4a7c98, 0x9cd8e0],
        ],
        count: 3,
        from: 0.6,
        to: 1,
        reach: 12,
        seconds: 4.8,
      },
      {
        motion: 'fall',
        shapes: ['dot', 'dot'],
        inks: [[0x4a7c98, 0x9cd8e0]],
        count: 3,
        from: 0.2,
        to: 1,
        reach: 9,
        seconds: 3.4,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'smallBubble', 'bubble', 'bubble'],
        inks: [
          [0xffe6a0, WHITE],
          [0xa8d4f0, WHITE],
        ],
        count: 4,
        from: 0.3,
        to: 0.8,
        reach: 16,
        seconds: 4,
        sway: 2,
      },
    ],
    throws: { shapes: ['dot', 'star'], inks: [[0x9cd8e0, WHITE]] },
  },
  'clamorne-rod': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['dot', 'star', 'dot'],
        inks: [
          [0xffe49c, WHITE],
          [0xc89a3c, 0xffe49c],
        ],
        count: 4,
        from: 0.5,
        to: 1,
        reach: 11,
        seconds: 1.8,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'star', 'dot'],
        inks: [[0x8ac4a4, WHITE]],
        count: 3,
        from: 0.2,
        to: 1,
        reach: 7,
        seconds: 3.6,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'note', 'notes', 'note'],
        inks: [
          [0xffe08c, WHITE],
          [0xff6c94, WHITE],
        ],
        count: 4,
        from: 0.4,
        to: 0.8,
        reach: 17,
        seconds: 3.2,
        sway: 2,
      },
    ],
    throws: { shapes: ['dot', 'star'], inks: [[0xffe49c, WHITE]] },
  },
  // It has buds on it, and it listens: they open one after another, and lamps come to see.
  'orrowen-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'bud', 'bud', 'polyp', 'polyp', 'polyp', 'bud', 'dot'],
        inks: [
          [0xffd27a, 0xfff8e2],
          [0x8ff2ff, WHITE],
        ],
        count: 4,
        from: 0.35,
        to: 1,
        reach: 6,
        seconds: 4.2,
      },
      {
        motion: 'ring',
        shapes: ['lamp', 'dot', 'flake', 'dot'],
        inks: [
          [0xffd27a, 0xfff8e2],
          [0xfff8e2, 0xfff8e2],
          [WHITE, 0x8ff2ff],
          [0x8ff2ff, 0x8ff2ff],
        ],
        count: 4,
        from: 0.72,
        to: 0.72,
        reach: 12,
        tilt: 0.4,
        seconds: 9,
      },
      {
        motion: 'fall',
        shapes: ['flake', 'flake', 'plus', 'dot'],
        inks: [[WHITE, 0x8ff2ff]],
        count: 5,
        from: 0.2,
        to: 0.95,
        reach: 15,
        seconds: 4,
        sway: 3,
      },
    ],
    throws: { shapes: ['bud', 'flake', 'lamp'], inks: [[0xffd27a, 0xfff8e2]] },
  },
  // Twenty years in the ice, and still on the way up: footprints climb it, and a small fire follows.
  'fortieth-step-rod': {
    power: 2,
    layers: [
      {
        motion: 'run',
        shapes: ['footLeft', 'footRight', 'footLeft', 'footRight', 'footLeft', 'footRight'],
        inks: [
          [0xf2c14e, 0xf2c14e],
          [0xfff4c0, 0xfff4c0],
        ],
        count: 5,
        from: 0.12,
        to: 1,
        reach: 3,
        seconds: 6,
      },
      {
        motion: 'stay',
        shapes: ['flame', 'flameLeft'],
        inks: [[0xff9a3c, 0xfff4c0]],
        count: 1,
        from: 1,
        to: 1,
        reach: 5,
        seconds: 0.7,
      },
    ],
    throws: { shapes: ['flame', 'ember', 'dot'], inks: [[0xffb347, 0xfff4c0]] },
  },
};

/** What a rod left in the water, for as long as it lies there: round the spot, some way out. */
export const LEFT_AURAS: Readonly<Record<string, GearAura>> = {
  // A lamp somebody left on the water, and a round of light about it.
  'latelight-rod': {
    power: 1,
    layers: [
      {
        motion: 'stay',
        shapes: ['lamp'],
        inks: [[0xffe0a0, WHITE]],
        count: 1,
        from: 0,
        to: 0,
        reach: 6,
        seconds: 4,
      },
      {
        motion: 'ring',
        shapes: ['dot', 'ripple', 'dot'],
        inks: [[0xffe0a0, 0xf08a3c]],
        count: 8,
        from: 0,
        to: 0,
        reach: 26,
        seconds: 20,
        tilt: 0.5,
      },
    ],
  },
  // A small storm stands over it (`effects/moments/LyingStorm.ts`), and this is its rain on the water.
  'weather-permitting-rod': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['ripple', 'drop', 'wideRipple'],
        inks: [[0xcfe8ff, 0x5c7ca8]],
        count: 9,
        from: 0,
        to: 0,
        reach: 40,
        seconds: 26,
        tilt: 0.5,
      },
      {
        motion: 'ring',
        shapes: ['ripple', 'drop'],
        inks: [[0xcfe8ff, WHITE]],
        count: 6,
        from: 0,
        to: 0,
        reach: 20,
        seconds: 18,
        tilt: 0.5,
      },
    ],
  },
  // What the kettle's lid kept in: warm water, and steam that goes round before it goes.
  'kettle-lid-rod': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['steam', 'smallBubble', 'bubble', 'steam'],
        inks: [
          [WHITE, 0xe6f6ff],
          [0xffe0a0, WHITE],
        ],
        count: 9,
        from: 0,
        to: 0,
        reach: 24,
        seconds: 2.2,
      },
      {
        motion: 'ring',
        shapes: ['wideRipple', 'dot', 'ripple', 'dot'],
        inks: [
          [0xffe0a0, WHITE],
          [0xe2a060, 0xffe0a0],
        ],
        count: 14,
        from: 0,
        to: 0,
        reach: 42,
        tilt: 0.55,
        seconds: 16,
      },
    ],
  },
  // The moon, where it was raked for, and its light broken up all about it.
  'moonrake-rod': {
    power: 3,
    layers: [
      {
        motion: 'flash',
        shapes: ['moon'],
        inks: [[WHITE, 0xcfe4ff]],
        count: 1,
        from: 0,
        to: 0,
        reach: 0,
        seconds: 9,
      },
      {
        motion: 'ring',
        shapes: ['wideRipple', 'dot', 'ripple', 'dot'],
        inks: [
          [0xcfe4ff, WHITE],
          [WHITE, 0xcfe4ff],
          [0xa58ae8, 0xcfe4ff],
        ],
        count: 16,
        from: 0,
        to: 0,
        reach: 50,
        tilt: 0.55,
        seconds: 30,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'ripple', 'wideRipple', 'wideRipple', 'ripple', 'dot'],
        inks: [
          [WHITE, 0xcfe4ff],
          [0xcfe4ff, 0xa58ae8],
        ],
        count: 12,
        from: 0,
        to: 0,
        reach: 26,
        seconds: 2.6,
      },
    ],
  },
};

/** Colours of the water a boat leaves behind it, from the freshest to the oldest. Left out, it is plain foam. */
export const BOAT_WAKES: Readonly<Record<string, readonly number[]>> = {
  catamaran: [0xf4fbf6, 0xbff0e4, 0x8fe3d6],
  'racing-cutter': [0xfff4d8, 0xffc47a, 0xf08a5c],
  ketch: [0xf4fbf6, 0xd8dcff, 0xb4b8f0],
  'paddle-steamer': [0xffffff, 0xffd8e4, 0xf4a8c4],
  'old-galleon': [0xe8fff0, 0x8ff0c0, 0x4fc0a8],
  bathtub: [0xffffff, 0xffe4f2, 0xd8f0ff],
  'paper-ship': [0xf4fbf6, 0xc4ccd8, 0x8a94ac],
  'overdue-ship': [0xd8fff0, 0x7fdcc4, 0x3aa8a0],
  // Pink with green after it; tea, and then more of it; the sheets; and the keys.
  'melon-slice': [0xfff0f4, 0xff8fa8, 0x7ad08a],
  'sailing-teapot': [0xfff4e0, 0xe0a868, 0xb07840],
  'four-poster': [0xffffff, 0xe0d8ff, 0xb0a4f0],
  'grand-piano': [0xffffff, 0x9a9ab0, 0x3a3a50],
  // The twenty of `moreBoats.ts`: bath foam, roses, petals, embers, frost, notes, stars, tar, icing.
  'rubber-duck': [0xffffff, 0xffeea0, 0xf6c84c],
  'narrow-boat': [0xf4fbf6, 0xf4b0a8, 0x7ab07a],
  'garden-shed': [0xf4fbf6, 0xc8e0a0, 0x7aa85c],
  'dragon-prow': [0xfff4e0, 0xf08a6c, 0xa83c34],
  carousel: [0xffffff, 0xffb8d0, 0xffd86c],
  scallop: [0xffffff, 0xffd9e0, 0xf4a49c],
  'lily-pad': [0xf4ffe0, 0xb8e87a, 0x4fa85c],
  'fire-basket': [0xffe9c0, 0xffb347, 0xe0603c],
  'ice-floe': [0xffffff, 0xcdeefa, 0x8fc4de],
  'blown-umbrella': [0xe6f1f0, 0x9ab8c4, 0x5a6675],
  'pipe-organ': [0xffffff, 0xffe08c, 0xb4c6e2],
  'night-barge': [0xe6f6ff, 0x8a94e0, 0x3a4488],
  'rib-boat': [0xf4ead0, 0xb89a78, 0x5a4438],
  'lost-cloud': [0xffffff, 0xe0e9f9, 0xb4c5e8],
  'big-mouth': [0xffffff, 0xffc89a, 0xf79a3e],
  'sea-chest': [0xfff4c8, 0xf2cc62, 0xc08a30],
  'little-niece': [0xffffff, 0xc6c4e8, 0x8a84c4],
  'layer-cake': [0xffffff, 0xffd9e0, 0xff8fa8],
};

export const BOAT_AURAS: Readonly<Record<string, GearAura>> = {
  // Cold fire along her rail, mist at her foot, and somebody still going round the deck with a lamp.
  'overdue-ship': {
    power: 3,
    layers: [
      {
        motion: 'rise',
        shapes: ['ember', 'flame', 'flameLeft', 'flame', 'wisp', 'dot'],
        inks: [
          [0x5ff0c8, 0xe8fff4],
          [0x3ac4d8, 0xb8f4ff],
        ],
        count: 14,
        from: 0,
        to: 1,
        reach: 26,
        sway: 3,
        seconds: 3.4,
        side: 1,
        over: 0.5,
      },
      {
        motion: 'run',
        shapes: ['dot', 'steam', 'steam', 'steam', 'dot'],
        inks: [
          [0x7fdcc4, 0xd8fff0],
          [0x4fb8c4, 0xb8f4ff],
        ],
        count: 12,
        from: 1,
        to: 0,
        reach: 4,
        sway: 4,
        seconds: 9,
        side: 1.5,
        over: -0.7,
      },
      {
        motion: 'ring',
        shapes: ['wisp', 'dot', 'dot', 'wisp', 'dot', 'dot'],
        inks: [[0xb8ffe4, WHITE]],
        count: 6,
        from: 0.5,
        to: 0.5,
        reach: 62,
        tilt: 0.42,
        seconds: 26,
        over: 3.4,
      },
    ],
  },
  // Built to win, and streaks run off it.
  'racing-cutter': {
    power: 1,
    layers: [
      {
        motion: 'run',
        shapes: ['streak', 'dot'],
        inks: [
          [0xffc47a, 0xfff4d8],
          [0xfff4d8, WHITE],
        ],
        count: 6,
        from: 1,
        to: 0,
        reach: 2,
        seconds: 2,
        side: 1,
        over: 0.1,
      },
    ],
  },
  // Lamps along the rail, for the friends aboard.
  ketch: {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['dot', 'lamp', 'lamp', 'lamp', 'dot'],
        inks: [[0xffe08a, WHITE]],
        count: 5,
        from: 0.1,
        to: 0.9,
        reach: 14,
        sway: 3,
        seconds: 5,
        side: 1,
        over: 0.3,
      },
    ],
  },
  // Everyone hears about it.
  'paddle-steamer': {
    power: 2,
    layers: [
      {
        motion: 'rise',
        shapes: ['note', 'notes', 'note', 'notes'],
        mixed: true,
        inks: [
          [0xffe08a, WHITE],
          [0xf4a8c4, WHITE],
          [0xc9a8ff, WHITE],
        ],
        count: 9,
        from: 0.15,
        to: 0.85,
        reach: 32,
        sway: 5,
        seconds: 4.2,
        side: 0.7,
        over: 2.2,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'star', 'plus', 'dot'],
        inks: [[0xffe08a, WHITE]],
        count: 6,
        from: 0,
        to: 1,
        reach: 2,
        seconds: 1.6,
        side: 1,
        over: 0.4,
      },
    ],
  },
  // She has seen things, and they have come along.
  'old-galleon': {
    power: 3,
    layers: [
      {
        motion: 'ring',
        shapes: ['wisp', 'dot', 'wisp', 'dot', 'wisp', 'dot', 'wisp', 'dot'],
        inks: [
          [0x8ff0c0, WHITE],
          [0x4fc0a8, 0x8ff0c0],
        ],
        count: 16,
        from: 0.5,
        to: 0.5,
        reach: 74,
        tilt: 0.42,
        seconds: 20,
        over: 2.4,
      },
      {
        motion: 'rise',
        shapes: ['dot', 'lamp', 'lamp', 'lamp', 'dot'],
        inks: [[0x8ff0c0, 0xe8fff0]],
        count: 13,
        from: 0,
        to: 1,
        reach: 40,
        sway: 6,
        seconds: 6,
        side: 1,
        over: 0.6,
      },
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'star', 'bigStar', 'star', 'plus', 'dot'],
        inks: [[0xfff4c0, WHITE]],
        count: 8,
        from: 0.1,
        to: 0.95,
        reach: 6,
        seconds: 1.8,
        side: 0.6,
        over: 5,
      },
    ],
  },
  // The plug is in, and so is the soap.
  bathtub: {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['dot', 'smallBubble', 'bubble', 'bubble', 'bubble', 'plus'],
        inks: [
          [0xffffff, 0xffd0e8],
          [0xd8f0ff, WHITE],
        ],
        count: 6,
        from: 0.2,
        to: 0.9,
        reach: 24,
        sway: 4,
        seconds: 3.6,
        side: 0.7,
        over: 0.3,
      },
    ],
  },
  // Folded from the front page, and the news falls out.
  'paper-ship': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['letter'],
        inks: [[0x3a4258, 0xf4ead0]],
        count: 3,
        from: 0,
        to: 0.8,
        reach: 16,
        sway: 6,
        seconds: 4.4,
        side: 0.6,
        over: 0.6,
      },
    ],
  },
};

/** Clothes that are earned, named `<part>:<style>` as in `LOOKS`. */
export const LOOK_AURAS: Readonly<Record<string, GearAura>> = {
  // Every fish of Coral Steps: bubbles about the shells.
  'hat:tiara': {
    power: 1,
    layers: [
      {
        motion: 'rise',
        shapes: ['dot', 'smallBubble', 'bubble', 'plus'],
        inks: [[0xffc0b8, WHITE]],
        count: 4,
        from: 0.9,
        to: 1.05,
        reach: 11,
        sway: 6,
        seconds: 2.8,
      },
    ],
  },
  // Ten Shinies: it flashes, and lets one see that it does.
  'hat:crown': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['star', 'dot', 'plus', 'dot'],
        inks: [
          [0xffe08a, WHITE],
          [0xf2c14e, WHITE],
        ],
        count: 6,
        from: 1.12,
        to: 1.12,
        reach: 10,
        tilt: 0.35,
        seconds: 5,
      },
    ],
  },
  'hat:moonhood': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['star', 'plus', 'dot'],
        inks: [[0xcfe4ff, WHITE]],
        count: 4,
        from: 1,
        to: 1.15,
        reach: 20,
        sway: 8,
        seconds: 3.2,
      },
    ],
  },
  'hat:moon': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['moon', 'crescent', 'dot', 'crescent', 'dot'],
        inks: [
          [WHITE, 0xcfe4ff],
          [0xcfe4ff, 0xa58ae8],
        ],
        count: 5,
        from: 1.1,
        to: 1.1,
        reach: 13,
        seconds: 8,
      },
    ],
  },
  'glasses:hollow': {
    power: 2,
    layers: [
      {
        motion: 'flash',
        shapes: ['eyeShut', 'eyeNarrow', 'eye', 'eye', 'eyeNarrow', 'eyeShut'],
        inks: [[0xb494f4, 0x1c1a34]],
        count: 4,
        from: 0.6,
        to: 1.15,
        reach: 14,
        seconds: 3.4,
      },
    ],
  },
  'topStyle:scales': {
    power: 1,
    layers: [
      {
        motion: 'flash',
        shapes: ['dot', 'plus', 'star', 'plus', 'dot'],
        inks: [
          [0x8fe3d6, WHITE],
          [0xffb0c8, WHITE],
          [0xffe08a, WHITE],
        ],
        mixed: true,
        count: 4,
        from: 0.4,
        to: 0.8,
        reach: 5,
        seconds: 1.1,
      },
    ],
  },
  // Fifteen full Tide Tables: the tide comes in about one's feet.
  'topStyle:tides': {
    power: 2,
    layers: [
      {
        motion: 'ring',
        shapes: ['wideRipple', 'ripple', 'wideRipple', 'drop'],
        inks: [
          [0x8fcfd0, WHITE],
          [0x4f9aa6, 0x8fcfd0],
        ],
        count: 8,
        from: 0.06,
        to: 0.06,
        reach: 13,
        tilt: 0.5,
        seconds: 6,
      },
    ],
  },
  // For a Mythic: feather-light.
  'back:rays': {
    power: 3,
    layers: [
      {
        motion: 'wind',
        shapes: ['wisp', 'wisp', 'star', 'dot'],
        inks: [
          [0x5a8fd8, 0xcfe4ff],
          [0xa58ae8, WHITE],
          [0xffb0e0, WHITE],
          [WHITE, WHITE],
        ],
        count: 7,
        from: 0,
        to: 1.2,
        reach: 12,
        turns: 1.5,
        seconds: 5,
      },
    ],
  },
  'back:tide': {
    power: 1,
    layers: [
      {
        motion: 'fall',
        shapes: ['drop', 'drop', 'ripple'],
        inks: [[0x8fcfd0, WHITE]],
        count: 4,
        from: 0.45,
        to: 0.8,
        reach: 14,
        sway: 6,
        seconds: 1.9,
      },
    ],
  },
  'back:longlights': {
    power: 2,
    layers: [
      {
        motion: 'rise',
        shapes: ['dot', 'lamp', 'lamp', 'lamp', 'dot'],
        inks: [[0xffe08a, WHITE]],
        count: 5,
        from: 0.3,
        to: 0.9,
        reach: 22,
        sway: 9,
        seconds: 4.6,
      },
    ],
  },
  'back:tenthlamp': {
    power: 1,
    layers: [
      {
        motion: 'ring',
        shapes: ['moth', 'mothShut', 'moth'],
        inks: [[0xfff9e0, 0xc9a878]],
        count: 2,
        from: 0.95,
        to: 0.95,
        reach: 11,
        tilt: 0.6,
        seconds: 4.4,
      },
    ],
  },
};
