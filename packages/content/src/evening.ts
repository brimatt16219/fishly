import { LAWN } from './maps/rows.ts';
import { EVENING_AT } from './places/crookgable/at.ts';
import { EVENING_SHAPE } from './places/crookgable/evening.ts';
import type { AreaId } from './types.ts';

/** One stone of the pier, and the part that it plays: which of the sixteen steps of a bar sound, and how high. */
export interface EveningStone {
  x: number;
  y: number;
  z: number;
  /** What it sounds like: one of the page's instruments. */
  voice: 'drum' | 'bass' | 'strum' | 'tune' | 'answer' | 'shaker' | 'bell' | 'hum';
  /** Steps of the bar, from 0 to 15, each with half tones over the root of the bar. */
  steps: readonly (readonly [step: number, tone: number])[];
  /** Its colour, by its name in the palette of the models. */
  colour: string;
}

/**
 * The tune of Everybody's Evening. Whoever stands on a stone plays its part, in time with
 * everybody else, as the beat goes by the room's clock. From dusk on there is a band: while
 * somebody plays, townsfolk get up one after another and take the stones that are still free,
 * so nobody needs a crowd. By day there are only the players themselves. How many parts there
 * are decides who comes to listen (`packages/shared/src/evening.ts`).
 */
export interface EveningRules {
  place: string;
  area: AreaId;
  x: number;
  z: number;
  /** Whoever is within this of its middle is told who plays. */
  radius: number;
  stones: readonly EveningStone[];
  /** How near the middle of a stone one stands on it. */
  on: number;
  /** Seconds of a step, and half tones of the roots of the bars, one after another. */
  step: number;
  roots: readonly number[];
  /** Hours of the band, from dusk into the night. */
  band: { from: number; to: number };
  /** Seconds until the next of the townsfolk gets up, and until they sit down when nobody plays. */
  joins: number;
  leaves: number;
  /** The water with nobody playing, and from so many parts on. The last asks for all. */
  quiet: string;
  crowds: readonly { parts: number; habitat: string; says: string }[];
  words: { near: string; day: string; band: string; joins: string; over: string };
}

const STONES: readonly Omit<EveningStone, 'x' | 'y' | 'z'>[] = [
  {
    voice: 'tune',
    colour: 'paintRed',
    steps: [
      [0, 12],
      [3, 16],
      [6, 19],
      [8, 16],
      [11, 14],
      [14, 12],
    ],
  },
  {
    voice: 'bass',
    colour: 'paintBlue',
    steps: [
      [0, 0],
      [6, 7],
      [8, 0],
      [14, 7],
    ],
  },
  {
    voice: 'shaker',
    colour: 'wheat',
    steps: [
      [2, 0],
      [4, 0],
      [6, 0],
      [10, 0],
      [12, 0],
      [14, 0],
    ],
  },
  {
    voice: 'strum',
    colour: 'clothGreen',
    steps: [
      [4, 12],
      [7, 12],
      [12, 12],
    ],
  },
  {
    voice: 'drum',
    colour: 'coralOrange',
    steps: [
      [0, 0],
      [5, 0],
      [8, 0],
      [13, 0],
    ],
  },
  {
    voice: 'hum',
    colour: 'clothPurple',
    steps: [
      [0, 7],
      [8, 4],
    ],
  },
  {
    voice: 'bell',
    colour: 'lampYellow',
    steps: [
      [2, 24],
      [10, 19],
    ],
  },
  {
    voice: 'answer',
    colour: 'poolTurquoise',
    steps: [
      [9, 19],
      [10, 21],
      [12, 24],
      [15, 21],
    ],
  },
];

export const EVENING: EveningRules = {
  place: 'everybodys-evening',
  area: 'midway-isles',
  ...EVENING_AT,
  radius: 30,
  stones: STONES.map((stone, i) => {
    const { x, z } = EVENING_SHAPE.stones[i] ?? { x: 0, z: 0 };
    return { ...stone, x: EVENING_AT.x + x, y: LAWN, z: EVENING_AT.z + z };
  }),
  on: 1.3,
  step: 0.24,
  // Home, up, a sadder one, and back by the way of the kitchen.
  roots: [0, 5, -3, 7],
  band: { from: 17.5, to: 25 },
  joins: 8,
  leaves: 10,
  quiet: 'pier-water',
  crowds: [
    {
      parts: 1,
      habitat: 'some-listen',
      says: 'Somebody is listening. The water by the pier has eyes in it.',
    },
    { parts: 4, habitat: 'many-listen', says: 'Four parts! They are coming from farther out.' },
    {
      parts: 8,
      habitat: 'all-listen',
      says: 'All eight! Everybody plays, and everything that swims has come to hear it.',
    },
  ],
  words: {
    near: 'Every stone along the rim plays a part of one tune while somebody stands on it. You can fish from it too.',
    day: 'The band sleeps by day. Bring friends, or come back at dusk, when the townsfolk join in.',
    band: 'The lamps are lit, and the band tunes up. Stand on a stone, and the others will join you.',
    joins: 'One of the townsfolk gets up and joins in.',
    over: 'The band packs up. The stones still play, for whoever stands on them.',
  },
};
