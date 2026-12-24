/**
 * The sea marks (task 5.73.7): eight odd things that stand by themselves in the
 * open sea, each with one fish of the sea in plenty about it. A mark is a model
 * and no place: nobody lands on one, and no chart has it. Which fish it is
 * nobody is told (`src/secret/seaMarks.ts`), but what is said of a mark gives a
 * hint of it. Where they stand was planned in `planned.ts`.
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
      x: -112,
      z: 104,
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
      x: -152,
      z: 464,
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
  ],
  sitter: { mark: 'chair', shy: 11, gone: 42 },
};
