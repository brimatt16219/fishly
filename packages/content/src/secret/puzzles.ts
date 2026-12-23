import type { PuzzleAnswer } from '../types.ts';

/** How each puzzle in `quests.ts` is solved. Only the room knows. */
export const PUZZLE_ANSWERS: Readonly<Record<string, PuzzleAnswer>> = {
  // Each owl looks at the lighthouse, to the nearest eighth of a turn.
  'old-watchers': { pieces: [3, 2, 2, 0, 1] },
  // From the top of the stair down to the beach.
  'jugs-song': { pieces: [4, 3, 2, 1, 0] },
};
