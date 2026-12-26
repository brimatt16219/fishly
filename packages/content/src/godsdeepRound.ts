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
    'bench-raft': { fair: 336, swift: 291 },
    bathtub: { fair: 256, swift: 222 },
    'paper-ship': { fair: 215, swift: 186 },
    'melon-slice': { fair: 154, swift: 133 },
    'sailing-teapot': { fair: 180, swift: 155 },
    'four-poster': { fair: 135, swift: 117 },
    'grand-piano': { fair: 108, swift: 93 },
    'swan-pedalo': { fair: 215, swift: 186 },
    'rubber-duck': { fair: 180, swift: 155 },
    'narrow-boat': { fair: 186, swift: 161 },
    'garden-shed': { fair: 174, swift: 150 },
    'dragon-prow': { fair: 135, swift: 117 },
    carousel: { fair: 192, swift: 166 },
    'old-boot': { fair: 215, swift: 186 },
    scallop: { fair: 192, swift: 166 },
    'lily-pad': { fair: 234, swift: 202 },
    'fire-basket': { fair: 154, swift: 133 },
    'ice-floe': { fair: 216, swift: 186 },
    'blown-umbrella': { fair: 135, swift: 117 },
    'pipe-organ': { fair: 164, swift: 141 },
    'night-barge': { fair: 180, swift: 156 },
    'rib-boat': { fair: 135, swift: 117 },
    'lost-cloud': { fair: 146, swift: 126 },
    'big-mouth': { fair: 142, swift: 123 },
    'sea-chest': { fair: 180, swift: 155 },
    'little-niece': { fair: 146, swift: 126 },
    'layer-cake': { fair: 180, swift: 155 },
    'bailers-tub': { fair: 193, swift: 166 },
    'searchers-cutter': { fair: 142, swift: 123 },
    'overdue-ship': { fair: 120, swift: 104 },
  },
};
