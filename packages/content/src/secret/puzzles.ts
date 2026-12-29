import type { PuzzleAnswer } from '../types.ts';

/** How each puzzle in `quests.ts` is solved. Only the room knows. */
export const PUZZLE_ANSWERS: Readonly<Record<string, PuzzleAnswer>> = {
  // Each owl looks at the lighthouse, to the nearest eighth of a turn.
  'old-watchers': { pieces: [3, 2, 2, 1, 1] },
  // From the top of the stair down to the beach.
  'jugs-song': { pieces: [4, 3, 2, 1, 0] },
  // Each looks at the next, and the last at the bell-wright's yard.
  'five-sunk-lamps': { pieces: [7, 6, 4, 3, 4] },
  // As the stone hand pats: the little finger, the middle, the thumb, the ring finger, the pointing one.
  'iron-hand': { pieces: [4, 2, 0, 3, 1] },
  // By what the clocks of the forge, the smokehouse and the inn are fast.
  'wrong-time': { pieces: [2, 5, 3] },
  // Another order for each player: this one is only shuffled.
  'marrow-cells': { pieces: [0, 1, 2, 3, 4, 5], drawn: true },
  // As the old houses put out their windows: the eels, the tiles, the boat, the oar, the flowers.
  'lights-out': { pieces: [3, 2, 0, 4, 1] },
  // As the drips fall, another way for each player.
  'runs-of-wax': { pieces: [0, 1, 2, 3], drawn: true },
  // Each pipe blows into the next, round the foot of the kettle, and the last under it.
  'steam-pipes': { pieces: [0, 6, 6, 4, 3] },
  // Excuse me; and how are you; if it is no trouble; some rain; and then nothing.
  'asking-properly': { pieces: [0, 3, 2, 1, 4] },
};
