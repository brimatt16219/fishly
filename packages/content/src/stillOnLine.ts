import type { BedBoss } from './bossTypes.ts';
import { LEDGES_AT } from './places/godsdeep/at.ts';
import type { Corner } from './types.ts';

/**
 * The One Still on the Line, the great boss of the Godsdeep. Thole saw all the others to bed,
 * sat down with a line and nodded off, and something has been on it ever since: nobody may
 * lie down with a fish still on. So it is landed for him, by everybody, quietly, its hook is
 * taken out, and it is let go. There is no villain and it is not an end: it likes the bait.
 * The rules are in `packages/shared/src/boss/bedGround.ts`, how it fights in
 * `secret/bosses.ts`, and its numbers are tried with stand-in players by
 * `pnpm boss still-on-line`.
 */

/** The middle of the Bedside (`insides/godsdeepInsides.ts`). */
const MIDDLE = { x: LEDGES_AT.x - 100, z: LEDGES_AT.z + 100 } as const;
const spot = (x: number, z: number): Corner => [MIDDLE.x + x, MIDDLE.z + z];

export const STILL_ON_LINE: BedBoss = {
  id: 'still-on-line',
  ground: 'bed',
  name: 'The One Still On',
  title: 'The One Still on the Line',
  area: 'godsdeep',
  book: {
    unmet: 'His rod dips now and then. Somebody ought to see to that, and he is asleep.',
    met: [
      'The clerk measured the line that came in. It had forty marks more on it than were ever let out.',
      'It came back within the week. It does not mind the hook, and it is fond of the bait.',
    ],
  },
  news: {
    called:
      'The great rod at the Bedside has begun to dip. There is still a fish on his line! Come quietly.',
    way: 'Go down through the Ink to the Bedside, in a Pressure Suit. By his chin you may go on fishing.',
    sank: 'The line at the Bedside has gone slack again. He has not noticed. It is still on.',
    beaten: 'It is off the hook, and it has gone home. He is smiling a little. Good night.',
  },
  coat: 'lampless',
  shard: { id: 'rod-splinter', names: 'Splinters of his Rod' },
  rod: { id: 'still-on-line-rod', shards: 12 },
  phases: [
    {
      id: 'nibble',
      name: 'A Nibble',
      says: 'Let your line down to the mark it lies at. Quietly!',
    },
    {
      id: 'seas',
      name: 'Up Through the Seas',
      says: 'It has been everywhere. Pull only as he breathes in.',
    },
    {
      id: 'heavy',
      name: 'Heavy',
      says: 'All together now, on his breath!',
    },
    {
      id: 'hook',
      name: 'The Hook',
      says: 'It is here. Lay a hand on the hook, and keep still.',
    },
  ],
  arena: {
    x: MIDDLE.x,
    z: MIDDLE.z,
    y: 1,
    room: 'deep-bed',
    wide: 36,
    from: -3.4,
    to: 25,
    pool: [
      [-12, 2],
      [-7, -3],
      [7, -3],
      [12, 2],
      [12, 11],
      [7, 15],
      [-7, 15],
      [-12, 11],
    ],
    lies: [0, 6],
    wakes: [spot(0, 23), spot(-1.8, 23.6), spot(1.8, 23.6), spot(3.4, 22.6)],
    told: 60,
  },
  flames: 3,
  seconds: {
    called: 240,
    ready: 12,
    entrance: 12,
    stays: 500,
    alone: 45,
    down: 5,
    shatter: 7,
    end: 18,
  },
  marks: {
    circle: { size: 1.9, warning: 1.8 },
    hush: { size: 40, warning: 2 },
  },
  breath: { in: [2.2, 2, 1.8, 2.2], out: 5.4, looks: 2.2 },
  depths: {
    marks: [
      { name: 'Day', metres: 40 },
      { name: 'Dusk', metres: 100 },
      { name: 'Table', metres: 300 },
      { name: 'Ink', metres: 900 },
      { name: 'His', metres: 2_000 },
    ],
    runs: 0.6,
    at: [
      [4, 3],
      [3, 2],
      [1, 0],
      [0, 0],
    ],
  },
  haul: {
    grips: [
      [-14, 0.5],
      [-14, 9],
      [-7.5, 17],
      [4.5, 17],
      [12, 14.4],
      [14.2, 9.4],
    ],
    reach: 2.2,
    breaths: 4,
    together: 0.25,
  },
  quiet: { calms: 0.02, wrong: 0.34, struck: 0.28, snap: 0.4, crowd: 0.4, gives: 0.2 },
  hook: { at: [0, 15.4], reach: 2.8, share: 0.5, most: 6, seconds: 14 },
  line: {
    stepsPerSecond: 60,
    bar: {
      width: 0.24,
      perControl: 0.003,
      widest: 0.5,
      push: 3,
      drift: 3,
      topSpeed: 1.2,
      bounce: 0.25,
    },
    grip: { start: 0.6, fillSeconds: 7, drainSeconds: 4.5, graceSeconds: 1.2 },
    whirl: { least: 0.6, shrinkSeconds: 1.1, growSeconds: 1.6 },
    beam: { cost: 0.34 },
    hands: { heldSeconds: 0.5, restSeconds: 0.8 },
    beat: { cost: 0.4 },
    gust: { push: 1.4 },
    echo: { after: 2, push: 1.6 },
    hush: { slow: 0.4, cost: 0.08 },
    recastSeconds: 2.5,
  },
  // Catches in the Godsdeep make the rod dip. It wants no gifts.
  stir: { lost: 1 / 3, gifts: 0, giftRestSeconds: 0 },
  prizes: {
    won: { coins: 5_000, xp: 18_000, shards: 2, coated: 1 },
    lost: { coins: 1_000, xp: 3_600, shards: 0, coated: 0 },
    unhurt: 1,
    trophy: 'title',
  },
};
