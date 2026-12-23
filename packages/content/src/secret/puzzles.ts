import type { PuzzleAnswer } from '../types.ts';

/** How each puzzle in `quests.ts` is solved. Only the room knows. */
export const PUZZLE_ANSWERS: Readonly<Record<string, PuzzleAnswer>> = {
  // Each owl looks at the lighthouse, to the nearest eighth of a turn.
  'old-watchers': { pieces: [3, 2, 2, 0, 1] },
  // From the top of the stair down to the beach.
  'jugs-song': { pieces: [4, 3, 2, 1, 0] },
  // Each looks at the next, and the last at the bell-wright's yard.
  'five-sunk-lamps': { pieces: [7, 6, 4, 3, 4] },
  // As the old houses put out their windows: the eels, the tiles, the boat, the oar, the flowers.
  'lights-out': { pieces: [3, 2, 0, 4, 1] },
};
