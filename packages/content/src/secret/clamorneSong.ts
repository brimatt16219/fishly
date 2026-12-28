import type { SongPhrase } from '../bossTypes.ts';

/**
 * What Clamorne sings while it is on the line, a tune of our own: `[eighth, how long to
 * hold, how high, the Calm from which it falls away]`. An echo gives back what was sung
 * four beats before, and is to be let pass. How it sounds is the page's.
 */

/** It walks: long steps, and every now and then one of them comes back. */
export const WALKING: readonly SongPhrase[] = [
  {
    id: 'left foot',
    eighths: 16,
    notes: [
      [0, 0, 0],
      [2, 0, 3],
      [4, 0, 2],
      [7, 0, 4],
      [8, 2, 3],
      [12, 2, 1],
    ],
  },
  {
    id: 'right foot',
    eighths: 16,
    notes: [
      [0, 2, 5],
      [4, 0, 3],
      [6, 0, 4],
      [7, 0, 3, 30],
      [8, 0, 2],
      [10, 0, 1],
      [12, 2, 0],
    ],
  },
  {
    id: 'over the step',
    eighths: 16,
    notes: [
      [0, 0, 3],
      [3, 0, 5],
      [6, 0, 4],
      [9, 0, 1],
      [13, 0, 2],
    ],
    echo: 8,
  },
  {
    id: 'round the pier',
    eighths: 16,
    notes: [
      [0, 0, 2],
      [2, 0, 2],
      [3, 0, 3, 34],
      [4, 2, 6],
      [8, 0, 5],
      [10, 0, 3],
      [12, 0, 4],
      [14, 0, 2],
    ],
  },
];

/** Under the bell: long notes, and more that comes back than goes out. */
export const MUFFLED: readonly SongPhrase[] = [
  {
    id: 'who is there',
    eighths: 16,
    notes: [
      [0, 0, 1],
      [2, 0, 2],
      [5, 0, 4],
      [11, 0, 3],
      [14, 0, 0],
    ],
    echo: 8,
  },
  {
    id: 'nobody',
    eighths: 16,
    notes: [
      [0, 3, 0],
      [5, 0, 1],
      [6, 0, 2],
      [8, 3, 3],
      [13, 0, 2],
      [14, 0, 1, 30],
    ],
  },
  {
    id: 'it is dark in here',
    eighths: 16,
    notes: [
      [0, 0, 4],
      [1, 0, 3, 34],
      [2, 0, 4],
      [6, 0, 6],
      [12, 0, 5],
    ],
    echo: 8,
  },
  {
    id: 'and it hums',
    eighths: 16,
    notes: [
      [0, 2, 2],
      [4, 2, 4],
      [8, 0, 3],
      [10, 0, 1],
      [12, 2, 2],
    ],
  },
];

/** With nothing on it runs, and so does the song. */
export const RUNNING: readonly SongPhrase[] = [
  {
    id: 'out',
    eighths: 16,
    notes: [
      [0, 0, 0],
      [1, 0, 1],
      [2, 0, 3],
      [4, 0, 5],
      [5, 0, 4, 30],
      [6, 0, 3],
      [8, 0, 1],
      [9, 0, 2],
      [10, 0, 4],
      [12, 2, 6],
    ],
  },
  {
    id: 'behind the lamp',
    eighths: 16,
    notes: [
      [0, 0, 6],
      [2, 0, 5],
      [3, 0, 3],
      [6, 0, 4],
      [9, 0, 2],
      [12, 0, 1],
      [13, 0, 2],
      [15, 0, 0, 34],
    ],
    echo: 8,
  },
  {
    id: 'do not look',
    eighths: 16,
    notes: [
      [0, 2, 3],
      [3, 0, 2],
      [4, 0, 1],
      [6, 0, 2],
      [7, 0, 3],
      [8, 2, 5],
      [11, 0, 4],
      [12, 0, 3],
      [14, 0, 1],
    ],
  },
  {
    id: 'a draught',
    eighths: 16,
    notes: [
      [0, 0, 4],
      [1, 0, 5],
      [3, 0, 2],
      [7, 0, 3],
      [10, 0, 6],
      [13, 0, 1],
      [14, 0, 0],
    ],
    echo: 8,
  },
];
