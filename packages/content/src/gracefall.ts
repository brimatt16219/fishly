import { LEVEL, onGracefall } from './places/gracefall/at.ts';
import { GATE, PLINTHS } from './places/gracefall/dress.ts';
import { SHAPE } from './places/gracefall/shape.ts';

/** A side of the Turnabout, by the compass. */
export type MazeSide = 'north' | 'south' | 'west' | 'east';

/**
 * The Turnabout, a hedge maze that is laid anew each game day. What it is like on a day follows
 * from the number of the day alone (`packages/shared/src/maze.ts`), on the page as in the room.
 */
export interface MazeRules {
  /** Its middle in the sea, and how high its ground lies. */
  x: number;
  y: number;
  z: number;
  /** So many cells a side, each so many metres wide. The hedge all round them never moves. */
  count: number;
  cell: number;
  /** Cells a side of the open place in the middle, round the pool. */
  middle: number;
  /** The ways in, by their side and the number of the cell there, from the north or the west. */
  gates: readonly { side: MazeSide; cell: number }[];
  /** No gate is nearer the middle than so many cells of walking. */
  least: number;
  /** Hedges left out at chance besides, so that there is more than one way. */
  gaps: number;
  /** What a hedge is, laid along x. */
  hedge: string;
  kinds: number;
  /** Whoever is within so many metres of it keeps the maze they went into. */
  keeps: number;
  /** Who is told which one is theirs: whoever is within so many metres. */
  told: number;
}

const { maze } = SHAPE;
export const TURNABOUT: MazeRules = {
  ...onGracefall(maze.x, maze.z),
  y: LEVEL.garden,
  count: maze.count,
  cell: maze.cell,
  middle: maze.middle,
  gates: [
    { side: 'west', cell: GATE },
    { side: 'south', cell: GATE },
  ],
  least: 13,
  gaps: 7,
  hedge: 'grace-hedge',
  kinds: 3,
  keeps: 12,
  told: 90,
};

/**
 * The Listeners: guests of the last ball, in stone. Each stands on one of ten plinths and goes to
 * another while nobody is near enough to see either. The room decides it, for everybody alike.
 */
export interface ListenerRules {
  /** `faces`: which way one looks who stands there, in degrees: at something. */
  plinths: readonly { id: string; x: number; y: number; z: number; faces: number }[];
  /** How many they are: fewer than there are plinths. */
  statues: number;
  /** Nobody may be so near the plinth that one leaves or the one that it goes to, in metres. */
  unseen: number;
  /** Seconds that one stays at the least and at the most, before it thinks of going. */
  stays: { least: number; most: number };
  told: number;
}

/** What each looks at, from its plinth: written as a spot of the island. */
const LOOKS_AT: readonly (readonly [number, number])[] = [
  [-6, -58],
  [-24, -22],
  [-6, -58],
  [-64, -45],
  [60, -4],
  [-6, -58],
  [60, -4],
  [34, -42],
  [-82.4, -38],
  [-6, -58],
];

export const LISTENERS: ListenerRules = {
  plinths: PLINTHS.map(({ x, y, z }, i) => {
    const [toX, toZ] = LOOKS_AT[i] ?? [0, 0];
    return {
      id: `listener-${i + 1}`,
      ...onGracefall(x, z),
      y,
      faces: Math.round((Math.atan2(toX - x, toZ - z) * 180) / Math.PI),
    };
  }),
  statues: 6,
  unseen: 34,
  stays: { least: 40, most: 110 },
  told: 170,
};
