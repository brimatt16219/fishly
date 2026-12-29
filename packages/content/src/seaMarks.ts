/**
 * The sea marks (tasks 5.73.7 and 5.55): thirteen odd things that stand by themselves in the
 * open sea, each with one fish of the sea in plenty about it. A mark is a model
 * and no place: nobody lands on one, and no chart has it. Which fish it is
 * nobody is told (`src/secret/seaMarks.ts`), but what is said of a mark gives a
 * hint of it. Where they stand was planned in `planned.ts`. The last five are signs: each
 * stands before a late area, and has come from there.
 */
export interface SeaMark {
  id: string;
  /** What stands there, and what is said to a boat that comes near. */
  name: string;
  words: string;
  x: number;
  z: number;
  /** Which way it faces, in degrees. */
  turn: number;
}

export interface SeaMarkRules {
  marks: readonly SeaMark[];
  /** Within this of one its fish is in plenty, and a boat is told what it is within the other, in metres. */
  reach: number;
  told: number;
  /**
   * The chair on the rock. On nights of fog somebody sits there with a light, for
   * whoever is no nearer than `shy`, and comes back once they have been `gone` off.
   */
  sitter: { mark: string; shy: number; gone: number };
}

export const SEA_MARKS_RULES: SeaMarkRules = {
  reach: 14,
  told: 13,
  marks: [
    {
      id: 'post',
      name: 'A post',
      words:
        'A post. Nothing is tied to it. Small quick things go round and round, as if they were.',
      x: -225,
      z: -75,
      turn: 20,
    },
    {
      id: 'doorframe',
      name: 'A doorframe',
      words: 'A doorframe, and the door in it ajar. Something with wings keeps jumping through.',
      x: -312,
      z: -40,
      turn: 45,
    },
    {
      id: 'nose',
      name: 'A stone nose',
      words: 'A nose, of stone. The rest is under water. What lives in the shade of it has teeth.',
      x: 176,
      z: 248,
      turn: 30,
    },
    {
      id: 'chain',
      name: 'A chain',
      words: 'A chain. It goes up. Whatever comes past here has been travelling for a while.',
      x: -260,
      z: 490,
      turn: 0,
    },
    {
      id: 'chair',
      name: 'A chair on a rock',
      words: 'A chair on a rock. It is dry. Something long lies coiled about the foot of it.',
      x: -560,
      z: -390,
      turn: 40,
    },
    {
      id: 'stair',
      name: 'Six steps down',
      words: 'Six steps, a handrail, and then the sea. Something heavy and slow is on the seventh.',
      x: 360,
      z: 712,
      turn: 25,
    },
    {
      id: 'signpost',
      name: 'A signpost',
      words:
        'A signpost with four arms, and all of them say DOWN. A whole crowd is taking its advice.',
      x: 960,
      z: -420,
      turn: 45,
    },
    {
      id: 'tap',
      name: 'A tap',
      words:
        'A tap, and somebody has left it running. So that is where it comes from. Something leaps in it.',
      x: -600,
      z: 860,
      turn: 45,
    },
    {
      id: 'ice-hole',
      name: 'A hole in the ice',
      words:
        'A round of ice, a hole in it, a stool, a line. It smells of snow from straight ahead.',
      x: -40,
      z: -680,
      turn: 10,
    },
    {
      id: 'weathercock',
      name: 'A weathercock',
      words:
        'A weathercock, up to its knees in the sea. Whatever the wind does, it points the same way.',
      x: 930,
      z: -126,
      turn: 0,
    },
    {
      id: 'flowerpot',
      name: 'A flowerpot',
      words: 'A flowerpot, as big as a house, and a palm in it. The water about it is warm.',
      x: 378,
      z: -774,
      turn: 30,
    },
    {
      id: 'egg',
      name: 'An egg',
      words: 'An egg. It is taller than you are. Something in it turned over when you came near.',
      x: 394,
      z: 850,
      turn: 0,
    },
    {
      id: 'tuning-fork',
      name: 'A tuning fork',
      words: 'A tuning fork, humming. Far off, somebody finds the note, and holds it.',
      x: -344,
      z: 480,
      turn: 20,
    },
  ],
  sitter: { mark: 'chair', shy: 11, gone: 42 },
};
