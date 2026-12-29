import { at } from './maps/quayPlaces.ts';
import { ORCHARD_AT } from './places/windfallOrchard.ts';
import type { RarityId } from './types.ts';

/**
 * Small things that a whole sea shares (task 5.108): a night that builds, a cake of many
 * fish, tiny festivals, one of them found broken, an hour that the owner calls, and a little
 * for fishing beside a friend. When each comes follows from the clock of the world, so that
 * every sea has it at the same time. What is done in it belongs to one sea. The rules are in
 * `packages/shared/src/seaEvents.ts`, and the room's `SeaEvents.ts` decides.
 *
 * Every pay is a share of what a player of that band earns in an hour, is had once for each
 * coming, and only by whoever did something.
 */

type Spot = { x: number; z: number };

/** Comes every `every` seconds, `after` seconds into each round, and lasts so long. */
export interface Round {
  every: number;
  after: number;
  lasts: number;
}

export interface TinyFestival {
  id: string;
  name: string;
  /** Where it is, in words that follow "at". */
  where: string;
  /** Said as it comes up. */
  comes: string;
  /** What to do, for the line over the game. */
  asks: string;
  pole: Spot;
  /** Which fish count: only lighter ones than this many grams, or only kinds one has not landed for it yet. */
  under?: number;
  kinds?: true;
  /** It is found broken, and its parts lie about. */
  broken?: { finds: string; mended: string; parts: readonly (Spot & { name: string })[] };
}

export interface Joke {
  id: string;
  name: string;
  /** Said to everybody as it begins, and on the owner's page. */
  line: string;
  /** Times the luck of everybody in every sea, under the limit of 2 that all such luck shares. */
  luck: number;
  /** How large everybody is drawn. */
  size?: number;
  /** What a landed fish says. */
  says?: readonly string[];
}

export interface SeaEventRules {
  night: {
    name: string;
    /** One night in each round of so many seconds: the first whose evening begins in it. */
    every: number;
    /** From this hour of the sea until that one. */
    from: number;
    to: number;
    steps: number;
    /** Fish that a step takes: for one who fishes, and more for each other who does, up to `most`. */
    needs: { least: number; each: number; most: number };
    /** Whoever landed one within so many seconds counts as fishing. */
    fishing: number;
    /** What each step takes off the wait for a bite. */
    sooner: number;
    /** A whole pay is for so many fish of one's own, and less for fewer. */
    whole: number;
    pay: number;
    words: { comes: string; steps: readonly string[]; done: string };
  };
  cake: {
    name: string;
    round: Round;
    table: Spot & { reach: number };
    needs: number;
    /** So many kinds may be from one player at first, and one more after each `more` seconds. */
    each: number;
    more: number;
    takes: readonly RarityId[];
    pay: number;
    slice: number;
    words: { comes: string; done: string };
  };
  tiny: {
    round: Round;
    /** How far from its pole a bobber may lie. */
    radius: number;
    reach: number;
    /** Fish that a player's pay takes, and those that light all its lamps. */
    asks: number;
    lamps: number;
    wait: number;
    allLit: number;
    pay: number;
    /** Seconds more that the broken one has, to be mended in. */
    mending: number;
    /** A part that is carried for so long goes back, and does not come to the same hands for as long. */
    carried: number;
    festivals: readonly TinyFestival[];
  };
  joke: { lasts: number; jokes: readonly Joke[] };
  beside: { radius: number; seconds: number; xp: number };
  /** For so many seconds after a sea opens, those who come back bring what they had done. */
  rejoins: number;
}

const MINUTE = 60;
const HOUR = 60 * MINUTE;

export const SEA_EVENTS: SeaEventRules = {
  night: {
    name: 'The night of small lights',
    every: 2 * HOUR,
    from: 20,
    to: 4.5,
    steps: 5,
    needs: { least: 2, each: 1, most: 12 },
    fishing: 3 * MINUTE,
    sooner: 0.03,
    whole: 4,
    pay: 0.06,
    words: {
      comes:
        'Small lights lie under the water tonight. Every fish that anybody lands lets some up.',
      steps: [
        'The first small lights are up.',
        'More lights are up. The water has noticed.',
        'There are lights all about you now.',
        'So many lights. One more push.',
      ],
      done: 'Every small light is up. Nobody will say who started it.',
    },
  },
  cake: {
    name: 'The cake of many fish',
    round: { every: 2 * HOUR, after: 38 * MINUTE, lasts: 20 * MINUTE },
    table: { ...at.clearing(1.6, 6.8), reach: 2.6 },
    needs: 8,
    each: 3,
    more: MINUTE,
    takes: ['common', 'uncommon', 'rare'],
    pay: 0.08,
    slice: 0.02,
    words: {
      comes: 'Somebody has begun a cake in the west of Lanternquay. It wants 8 different fish.',
      done: 'The cake is done. There is a slice for whoever comes by.',
    },
  },
  tiny: {
    round: { every: HOUR / 2, after: 0, lasts: 8 * MINUTE },
    radius: 24,
    reach: 2,
    asks: 3,
    lamps: 5,
    wait: 0.88,
    allLit: 0.8,
    pay: 0.03,
    mending: 8 * MINUTE,
    carried: MINUTE,
    festivals: [
      {
        id: 'small-fry',
        name: 'The Feast of Small Fry',
        where: 'the west shore of Lanternquay',
        comes: 'Large fish are not invited.',
        asks: 'land some under 250 g',
        pole: { x: -38.8, z: 19.8 },
        under: 250,
      },
      {
        id: 'no-two',
        name: 'No Two Alike Day',
        where: 'the pools of Coral Steps',
        comes: 'Nobody may bring what they have brought already.',
        asks: 'land different kinds',
        pole: { x: 126, z: 375 },
        kinds: true,
      },
      {
        id: 'mend',
        name: 'The Fair That Fell Over',
        where: 'the south beach of Lanternquay',
        comes: 'It is up again, and leans only a little.',
        asks: 'land anything',
        pole: at.beach(16, -43),
        broken: {
          finds: 'A tiny festival has fallen over. Its parts lie about, and it wants them back.',
          mended: 'The last part is in. The fair stands, and pretends it always did.',
          parts: [
            { ...at.beach(-4, -41), name: 'the flags' },
            { ...at.beach(20, -33), name: 'the lamps' },
            { ...at.beach(10, -31), name: 'the drum' },
            { ...at.beach(0, -35), name: 'the gold knob' },
          ],
        },
      },
      {
        id: 'dry-socks',
        name: 'The Festival of Dry Socks',
        where: 'Windfall Orchard',
        comes: 'It is held in memory of a pair.',
        asks: 'land anything',
        pole: { x: ORCHARD_AT.x + 10, z: ORCHARD_AT.z - 5 },
      },
    ],
  },
  joke: {
    lasts: HOUR,
    jokes: [
      {
        id: 'opinions',
        name: 'The fish have opinions',
        line: 'For an hour, every fish has something to say about being caught.',
        luck: 1.25,
        says: [
          'I was just leaving.',
          'You again.',
          'Is this the queue for the shop?',
          'I would like to speak to the sea.',
          'My cousin said this would happen.',
          'Put me down. I am late.',
          'That was my good side.',
          'I had plans for Thursday.',
          'Do you know how long I have been damp?',
          'I only came up to look.',
          'Tell nobody it was a worm.',
          'Fine. But I am not smiling.',
        ],
      },
      {
        id: 'enormous',
        name: 'Everybody is enormous',
        line: 'For an hour, everybody is far too large. The doors have been told.',
        luck: 1.25,
        size: 1.7,
      },
      {
        id: 'little',
        name: 'Everybody is little',
        line: 'For an hour, everybody is very small. The fish are not.',
        luck: 1.25,
        size: 0.6,
      },
    ],
  },
  beside: { radius: 14, seconds: 150, xp: 1.05 },
  rejoins: 5 * MINUTE,
};
