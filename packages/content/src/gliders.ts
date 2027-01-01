import { byRope, byWind, type Ends, ROPES, WINDS } from './places/highlorn/carries.ts';
import { KITEHOOK_AT } from './places/kitehookBluff.ts';
import { LEAPS } from './places/nodaway/leaps.ts';
import type { AreaId, LookStyle } from './types.ts';

/**
 * Gliders (task 5.111): from a board on a high point of a big island down to one fixed
 * landing on the same island. The way is written here and never steered, so everybody who
 * takes it comes down on the same mat. It is a short cut down and nothing else: every
 * board and every mat can be walked to by whoever may stand on the other
 * (`packages/shared/src/glide.test.ts`).
 *
 * Which glider somebody hangs from is a part of their look, as a hat is, and helps with nothing.
 */

/** A spot in the sea, and how high over the water the feet are there, in metres. */
export type GlidePoint = readonly [x: number, y: number, z: number];

export interface GlideCourse {
  /** Part of what the room says a player does (`glide:<id>`). */
  id: string;
  area: AreaId;
  name: string;
  /** Said at the board, over the button. */
  words: string;
  /** Where one stands to begin, and the way the board points, in degrees. */
  from: GlidePoint;
  turn: number;
  /** Through the air, in order. */
  through: readonly GlidePoint[];
  /** Where one is set down. */
  to: GlidePoint;
  /** Metres a second, once under way. */
  pace: number;
}

/** What carries somebody without a glider: a column of wind, up, a rope, down, or one long leap where little weighs much. */
export interface CarryCourse extends GlideCourse {
  kind: 'wind' | 'rope' | 'leap';
}

export interface GlideRules {
  /** How near the middle of the board one has to stand, in metres. */
  reach: number;
  /** Seconds in which it gets up to its pace, and in which it comes to rest. */
  gather: number;
  settle: number;
  courses: readonly GlideCourse[];
  /** Ways that need no glider and are kept in no record: they are there to be used. */
  carries: readonly CarryCourse[];
}

/** A way whose points are written round the middle of its island. */
const round = (x: number, z: number, course: GlideCourse): GlideCourse => {
  const at = ([dx, y, dz]: GlidePoint): GlidePoint => [x + dx, y, z + dz];
  return {
    ...course,
    from: at(course.from),
    through: course.through.map(at),
    to: at(course.to),
  };
};

const wind = (id: string, name: string, words: string, ends: Ends): CarryCourse => ({
  ...{ id, name, words, kind: 'wind', area: 'midway-isles', pace: 4.4 },
  ...byWind(ends),
});
const rope = (id: string, name: string, words: string, ends: Ends): CarryCourse => ({
  ...{ id, name, words, kind: 'rope', area: 'midway-isles', pace: 9 },
  ...byRope(ends),
});
const leap = (id: keyof typeof LEAPS, name: string, words: string): CarryCourse => ({
  ...{ id, name, words, kind: 'leap', area: 'late-isles', pace: 5 },
  ...LEAPS[id],
});

export const GLIDES: GlideRules = {
  reach: 1.6,
  gather: 1.2,
  settle: 1.6,
  courses: [
    round(KITEHOOK_AT.x, KITEHOOK_AT.z, {
      id: 'kitehook',
      area: 'ember-isles',
      name: 'The Drying Line',
      words: 'Over the cloud, down to the boats.',
      from: [3.4, 4.4, -9.4],
      turn: 90,
      through: [
        [14, 7, -10],
        [25, 6.8, 0],
        [24, 5.6, 14],
        [15, 3.8, 23],
        [6, 2, 23.5],
      ],
      to: [-1.4, 0.5, 19],
      pace: 7,
    }),
    round(128, 380, {
      id: 'coral',
      area: 'coral-steps',
      name: 'All Steps at Once',
      words: 'Past every pool, and never wet.',
      from: [-5, 10, -24.4],
      turn: -90,
      through: [
        [-14, 12.4, -30],
        [-34, 12, -30],
        [-50, 9.6, -14],
        [-52, 6.8, 6],
        [-46, 4, 22],
      ],
      to: [-30.5, 0.5, 23],
      pace: 8,
    }),
    round(520, -470, {
      id: 'caldera',
      area: 'emberjaw-caldera',
      name: 'One Warm Breath',
      words: 'He breathes out, and that is most of it.',
      from: [-12, 8, -14],
      turn: 90,
      through: [
        [6, 11.4, -20],
        [28, 11.6, -20],
        [46, 9.4, -4],
        [48, 6.4, 16],
        [40, 3.6, 30],
      ],
      to: [26, 0.5, 32],
      pace: 8,
    }),
    round(-316, -236, {
      id: 'fen',
      area: 'mistmere-fen',
      name: 'Over the Roofs',
      words: 'Over drowned roofs. Mind the chimneys.',
      from: [-39, 4, 38],
      turn: 100,
      through: [
        [-26, 7, 40],
        [-10, 8.6, 36],
        [6, 8.4, 34],
        [20, 6, 36],
        [32, 3.4, 36],
      ],
      to: [32, 0.6, 25],
      pace: 7.5,
    }),
    round(-60, -960, {
      id: 'spire',
      area: 'frostspire-reach',
      name: 'The Long Way Down',
      words: 'All those steps up, and none down.',
      from: [-118, 12.9, -58],
      turn: 90,
      through: [
        [-98, 16.6, -50],
        [-66, 16.8, -28],
        [-34, 15.6, 2],
        [2, 13.6, 30],
        [38, 11.4, 56],
        [66, 7.4, 70],
      ],
      to: [85, 0.5, 73],
      pace: 11,
    }),
    round(500, -935, {
      id: 'canopy',
      area: 'swelter',
      name: 'Between Two Rains',
      words: 'Over the leaves, while it is dry.',
      from: [30, 10.1, -62],
      turn: 60,
      through: [
        [50, 15, -50],
        [66, 16.5, -22],
        [66, 15.5, 14],
        [52, 13.4, 50],
        [28, 9.4, 82],
      ],
      to: [2, 1, 104],
      pace: 11,
    }),
    round(600, 820, {
      id: 'daylight',
      area: 'old-daylight',
      name: 'As Old Birds Did',
      words: 'They are said to have begun from here.',
      from: [21, 13, -67],
      turn: 60,
      through: [
        [36, 16.4, -56],
        [58, 16.6, -30],
        [64, 15, 4],
        [52, 12, 38],
        [28, 7.6, 64],
      ],
      to: [6, 1, 80],
      pace: 11,
    }),
  ],
  carries: [
    wind('first', 'The First Breath', 'Up to Stillsteps. Hold on to your hat.', WINDS.lee),
    wind('second', 'The Second Breath', 'Up to the Cloudbrink.', WINDS.village),
    wind('third', 'The Long Breath', 'Up to the Crown. It is cold at the top.', WINDS.brink),
    rope('lastrope', 'The Long Line', 'Over the sea, all the way to Kitehook.', ROPES.needle),
    rope('bellrope', 'The Bell Rope', 'Down to Stillsteps, past the chimneys.', ROPES.crown),
    rope('washrope', 'The Short Line', 'Down to Stillsteps, by the stream.', ROPES.brink),
    leap('brinkone', 'The First Stone', 'Over the edge. Most of it is waiting.'),
    leap('onebrink', 'Back to the Brink', 'To the near side, where things weigh more.'),
    leap('onetwo', 'The Second Stone', 'To the next one up.'),
    leap('twoone', 'To the First', 'Down one. There is no hurry.'),
    leap('twothree', 'The Third Stone', 'Up, and a little to the left.'),
    leap('threetwo', 'To the Second', 'Down one.'),
    leap('threefour', 'The Top Stone', 'As high as they go.'),
    leap('fourthree', 'To the Third', 'Down one. The long look is free.'),
    leap('twofive', 'The Far Stone', 'Towards the Far Rim.'),
    leap('fivetwo', 'To the Middle', 'Back to the one with all the ways.'),
    leap('fiverim', 'The Far Rim', 'Down to where the ground goes on.'),
    leap('rimfive', 'Out from the Rim', 'The same stars, from behind.'),
    leap('fourdown', 'The Long Drop', 'All the way down, and it takes its time.'),
  ],
};

/**
 * What they hang from. The first is there for everybody; the rest are earned by play, and
 * never sold. Each has a model of its own, `glider-<id>` (`tools/models/gliders.py`).
 */
export const GLIDER_STYLES: readonly LookStyle[] = [
  { id: 'sheet', name: 'Bed sheet' },
  { id: 'washing', name: 'Full line', earn: { by: 'glides', courses: 3 } },
  { id: 'kipper', name: 'Big kipper', earn: { by: 'catches', catches: 300 } },
  { id: 'moth', name: 'Lamp moth', earn: { by: 'page', area: 'midway-isles', share: 0.5 } },
  { id: 'leaf', name: 'One leaf', earn: { by: 'page', area: 'swelter', share: 0.5 } },
  { id: 'dinghy', name: 'Dry dinghy', earn: { by: 'chests', chests: 25 } },
  { id: 'patchwork', name: 'Patchwork', earn: { by: 'glides', courses: 7 } },
  { id: 'pair', name: 'Two hands', earn: { by: 'together', did: 'errands' } },
];
