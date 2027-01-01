import type { Corner } from './types.ts';

/**
 * The whales that travel (task 5.77): the Swallow's nieces, four of them. Once in every
 * hour of real time they come up far out, go to where their aunt breathes, lie beside her
 * for as long as she does, swim above her to her next place, lie there again, and go down
 * far out on the other side. Where they are follows from the time alone
 * (`packages/shared/src/pod.ts`), so it is the same for everybody and on every server.
 *
 * They are a sight and nothing to walk on: a boat never touches one, for a whale with a
 * boat over her goes under it. How often their own fish bite is secret (`secret/pod.ts`).
 */
export interface PodRules {
  id: string;
  name: string;
  /** Said to a boat that comes within `told` metres of one, once for each crossing. */
  words: string;
  told: number;
  /** Seconds from one crossing to the next. Each joins the Swallow one place later than the last. */
  every: number;
  /** Seconds they are on their way to her, and away again. */
  comes: number;
  /** Seconds that they set off before she goes under, and come after she is up. */
  slack: number;
  /** Seconds they take to come up at the one end, and to go down at the other. */
  rises: number;
  /** One for each place where the Swallow breathes, in her order. */
  roads: readonly {
    /** Where they lie beside her there. */
    rest: Corner;
    /** The corners from there out to where they come up or go down. */
    out: readonly Corner[];
    /** The corners from there to where they lie at her next place, both left out. */
    on: readonly Corner[];
  }[];
  /** How far on each side of a corner they begin to turn, in metres. */
  rounds: number;
  /** Each of them: metres behind the first, metres to one side of the road, and how large against the first. */
  whales: readonly { behind: number; aside: number; size: number }[];
  /** The water where they have just been: so many seconds back along the road, and so many metres to each side. */
  wake: { seconds: number; wide: number };
  /** Whoever is on a boat within so many metres of one keeps them company. */
  beside: number;
  /** Their own fish, by species. */
  fish: readonly string[];
}

export const POD: PodRules = {
  id: 'pod',
  name: 'The Nieces',
  words: 'Whales. Four of them, on their way to see their aunt. The smallest looks at you first.',
  told: 34,
  every: 3600,
  comes: 480,
  slack: 25,
  rises: 12,
  roads: [
    {
      rest: [-125, -394],
      out: [
        // Between Rosewater and Gracefall, and round the ice.
        [-151, -500],
        [-151, -660],
        [-300, -760],
        [-400, -900],
        [-480, -1010],
      ],
      on: [
        // Between Simmerdown and Rosewater.
        [20, -400],
        [200, -395],
        [430, -350],
        // Between Highlorn and the Overlock.
        [570, -250],
        [597, -150],
        [597, -80],
        [690, 20],
      ],
    },
    {
      rest: [710, 60],
      out: [
        [780, 810],
        [780, 930],
        [730, 980],
      ],
      on: [
        // Between Duskquill and the Stormcrown Isles, and round Burnishaw.
        [650, 140],
        [700, 230],
        [712, 310],
        [690, 420],
        [590, 500],
        [480, 700],
        [310, 800],
        [180, 900],
      ],
    },
    {
      rest: [170, 1120],
      out: [
        [730, 980],
        [1010, 690],
      ],
      on: [
        [150, 1066],
        [-310, 1043],
      ],
    },
    {
      rest: [-1010, 440],
      out: [
        [-1005, 385],
        [-955, 410],
        [-940, 470],
        [-640, 890],
        [-350, 1150],
      ],
      on: [
        [-1150, 190],
        [-1160, 140],
        [-1140, -40],
        [-1050, -130],
      ],
    },
    {
      rest: [-1050, -150],
      out: [
        [-690, -610],
        [-680, -660],
        [-630, -1010],
      ],
      on: [
        // South of the Half-Made Island, clear of its pier.
        [-440, -350],
        [-400, -365],
        [-330, -380],
        [-250, -395],
      ],
    },
  ],
  rounds: 24,
  whales: [
    { behind: 0, aside: 0, size: 1 },
    { behind: 7, aside: 6.5, size: 0.9 },
    { behind: 9, aside: -6, size: 0.82 },
    { behind: 14, aside: 1, size: 0.5 },
  ],
  wake: { seconds: 60, wide: 11 },
  beside: 26,
  fish: ['slipstreamer', 'hanger-on', 'second-helping', 'the-understudy'],
};
