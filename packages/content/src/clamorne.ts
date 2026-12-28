import type { NaveBoss } from './bossTypes.ts';
import { BELOW_AT } from './places/choir/at.ts';
import type { Corner } from './types.ts';

/**
 * Clamorne, the great boss of the Sunken Choir: a hermit crab as high as a house, and shy,
 * that has moved into the greatest bell of the city. When it takes fright it draws in its
 * legs, the bell strikes, and the water of its hall goes or comes. The rules are in
 * `packages/shared/src/boss/naveGround.ts`, how it fights in `secret/bosses.ts`. Its
 * numbers are tried with stand-in players by `pnpm boss clamorne`.
 */

/** In the Nave, from its own middle. */
const spot = (x: number, z: number): Corner => [BELOW_AT.x + x, BELOW_AT.z + z];

/** The stout piers in either hall of the Nave (`insides/choirInsides.ts`), `[out, along]`. */
export const NAVE_PIERS: readonly Corner[] = [
  [19.5, -5.5],
  [19.5, 5.5],
  [31.5, -5.5],
  [31.5, 5.5],
];

export const CLAMORNE: NaveBoss = {
  id: 'clamorne',
  ground: 'nave',
  name: 'Clamorne',
  title: 'Clamorne, the Bell That Walks',
  area: 'sunken-choir',
  book: {
    unmet:
      'The greatest bell of the city fell through the floor. Something down there needed a house.',
    met: [
      'It outgrows every bell in the end. It has never found the words to ask for a larger one.',
      'It does not know that it rings. It believes that something is always ringing at it.',
    ],
  },
  news: {
    called:
      'The stone singers have all gone quiet. Clamorne is walking up to the Nave of the Sunken Choir!',
    way: 'It takes the side of the Nave that lies dry. Go down in a suit, or in the bell of the Spire.',
    sank: 'Clamorne has found its old bell again, and sighed. It has gone back under the square.',
    beaten: 'A new bell rings in the Sunken Choir, and it walks. Clamorne has gone home in it.',
  },
  coat: 'bellcast',
  shard: { id: 'bell-shard', names: 'Bell Shards' },
  rod: { id: 'clamorne-rod', shards: 12 },
  phases: [
    {
      id: 'walks',
      name: 'The Bell That Walks',
      says: 'Tie its ropes to the piers. Stand behind a pier when it rings!',
    },
    {
      id: 'muffled',
      name: 'Muffled',
      says: 'Voices, under the bell! Count the strokes, and answer at that stand.',
    },
    {
      id: 'bare',
      name: 'Nothing On',
      says: 'It has run out! Hold the new bell low, and keep away from it.',
    },
  ],
  arena: {
    x: BELOW_AT.x,
    z: BELOW_AT.z,
    y: 1,
    aisleY: 2.05,
    room: 'choir-nave',
    aisle: 13,
    bank: 38,
    from: 4,
    wide: 44,
    deep: 18,
    steps: [
      [14.8, -7],
      [14.8, 12.1],
      [36.2, 4],
    ],
    piers: NAVE_PIERS,
    pool: [25.5, 0],
    wakes: [spot(0, 13.6), spot(-1.8, 14.6), spot(1.8, 14.6), spot(0, 11.8)],
    told: 60,
  },
  flames: 3,
  seconds: {
    called: 240,
    ready: 12,
    entrance: 12,
    stays: 540,
    alone: 45,
    down: 5,
    shatter: 7,
    end: 16,
  },
  marks: {
    circle: { size: 1.8, warning: 1.8 },
    toll: { size: 26, warning: 2.6 },
  },
  toll: { speed: 9, quiet: { wide: 1.15, long: 5 } },
  walk: { along: 7, speed: 1.3, hurries: 5.5 },
  ropes: {
    ends: [
      [-4.4, 3],
      [4.4, 3],
      [-4.4, -3],
      [4.4, -3],
    ],
    needs: [2, 3, 4],
    reach: 1.9,
    ties: 2.2,
    slips: 13,
  },
  water: { takes: 2.6, lifts: 0.45, knee: 0.36 },
  voices: {
    seat: [0, -3],
    // One stroke for the trebles, and four for the basses.
    staves: [
      [12.2, -11.1],
      [12.2, 7.5],
      [-12.2, -11.1],
      [-12.2, 7.5],
    ],
    reach: 2.3,
    seconds: 13,
  },
  bare: { old: [25.5, -11], ring: [25.5, 9.5], pier: 1, reach: 2.6, shy: 4, creeps: 2.6, runs: 6 },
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
    // Its line is sung, not reeled (`packages/shared/src/boss/song.ts`), with the grip above.
    song: {
      window: { steps: 5.8, perControl: 0.1, widest: 9 },
      costs: { stray: 0.03, echo: 0.08, missed: 0.01 },
    },
    recastSeconds: 2.5,
  },
  // Catches in the city and round the Spire stir it. It wants no gifts.
  stir: { lost: 1 / 3, gifts: 0, giftRestSeconds: 0 },
  prizes: {
    won: { coins: 3_000, xp: 14_000, shards: 2, coated: 1 },
    lost: { coins: 600, xp: 2_800, shards: 0, coated: 0 },
    unhurt: 1,
    trophy: 'title',
  },
};
