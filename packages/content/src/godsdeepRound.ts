import { SOUNDINGS_AT } from './places/godsdeep/at.ts';
import type { RingRules } from './ring.ts';

/**
 * The Long Rope: once round Soundings by boat with the end of a rope aboard, by the same
 * rules as the round of Stormcrown (`ring.ts`). It is the shortest of the three rounds and
 * the closest turned. Its gates lie outside the last of the weighted lines. Two quests pay for it, each once
 * (`godsdeepErrands.ts`). The times are what `pnpm ring` prints.
 */
export const ROPE_ROUND: RingRules = {
  place: 'godsdeep',
  ...SOUNDINGS_AT,
  inner: 134,
  outer: 154,
  // From before the dock, on to the west and round by the north.
  gates: [0, -45, -90, -135, 180, 135, 90, 45],
  most: 420,
  times: {
    rowboat: { fair: 269, swift: 233 },
    'sailing-skiff': { fair: 180, swift: 155 },
    'fishing-boat': { fair: 166, swift: 144 },
    'outrigger-canoe': { fair: 144, swift: 124 },
    catamaran: { fair: 120, swift: 104 },
    'racing-cutter': { fair: 98, swift: 85 },
    ketch: { fair: 180, swift: 155 },
    'paddle-steamer': { fair: 166, swift: 144 },
    'old-galleon': { fair: 196, swift: 170 },
    'barrel-raft': { fair: 316, swift: 274 },
    bathtub: { fair: 256, swift: 222 },
    'paper-ship': { fair: 215, swift: 186 },
    'melon-slice': { fair: 154, swift: 133 },
    'sailing-teapot': { fair: 180, swift: 155 },
    'four-poster': { fair: 135, swift: 117 },
    'grand-piano': { fair: 108, swift: 93 },
    'bailers-tub': { fair: 193, swift: 166 },
    'searchers-cutter': { fair: 142, swift: 123 },
    'overdue-ship': { fair: 120, swift: 104 },
  },
};
