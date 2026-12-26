import { onCrown } from './places/stormcrown/at.ts';
import type { CourseTimes } from './types.ts';

/**
 * The three rounds there are, as a quest names them: of the crown, of the bells
 * (`choirRound.ts`), and with a rope round Soundings (`godsdeepRound.ts`).
 */
export type SailCourse = 'ring' | 'bells' | 'rope';

/**
 * Against the Letter (task 5.22): one round of the crown by boat, on the outside, past
 * eight pairs of buoys and with the storm. As at the Whistling Arches a run is set against
 * the times of the boat it is sailed in, and never against another boat. Running pays
 * nothing by itself: two quests do, each once (`stormErrands.ts`).
 */
export interface RingRules {
  place: string;
  /** The middle that is gone round, and how far out from it the two buoys of each gate lie. */
  x: number;
  z: number;
  inner: number;
  outer: number;
  /** Where each gate lies, as degrees round the middle: 0 is south, 90 is east. The first begins and ends the round. */
  gates: readonly number[];
  /** A run that takes longer is over, in seconds. */
  most: number;
  /** For each boat, by its id. `pnpm ring` works them out. */
  times: Readonly<Record<string, CourseTimes>>;
}

export const RING: RingRules = {
  place: 'stormcrown-isles',
  ...onCrown(0, 0),
  inner: 214,
  outer: 236,
  // From off the end of the breakwater, on to the west and round by the north.
  gates: [20, -25, -70, -115, -160, 155, 110, 65],
  most: 600,
  times: {
    rowboat: { fair: 426, swift: 368 },
    'sailing-skiff': { fair: 284, swift: 246 },
    'fishing-boat': { fair: 263, swift: 227 },
    'outrigger-canoe': { fair: 228, swift: 197 },
    catamaran: { fair: 190, swift: 164 },
    'racing-cutter': { fair: 155, swift: 134 },
    ketch: { fair: 285, swift: 246 },
    'paddle-steamer': { fair: 263, swift: 227 },
    'old-galleon': { fair: 310, swift: 268 },
    'barrel-raft': { fair: 501, swift: 433 },
    'bench-raft': { fair: 533, swift: 460 },
    bathtub: { fair: 406, swift: 351 },
    'paper-ship': { fair: 341, swift: 295 },
    'melon-slice': { fair: 244, swift: 211 },
    'sailing-teapot': { fair: 285, swift: 246 },
    'four-poster': { fair: 214, swift: 185 },
    'grand-piano': { fair: 171, swift: 148 },
    'swan-pedalo': { fair: 341, swift: 295 },
    'rubber-duck': { fair: 284, swift: 246 },
    'narrow-boat': { fair: 294, swift: 254 },
    'garden-shed': { fair: 275, swift: 238 },
    'dragon-prow': { fair: 214, swift: 185 },
    carousel: { fair: 305, swift: 263 },
    'old-boot': { fair: 341, swift: 295 },
    scallop: { fair: 305, swift: 263 },
    'lily-pad': { fair: 371, swift: 320 },
    'fire-basket': { fair: 244, swift: 211 },
    'ice-floe': { fair: 341, swift: 295 },
    'blown-umbrella': { fair: 213, swift: 185 },
    'pipe-organ': { fair: 259, swift: 224 },
    'night-barge': { fair: 285, swift: 246 },
    'rib-boat': { fair: 214, swift: 185 },
    'lost-cloud': { fair: 231, swift: 199 },
    'big-mouth': { fair: 225, swift: 194 },
    'sea-chest': { fair: 284, swift: 246 },
    'little-niece': { fair: 231, swift: 199 },
    'layer-cake': { fair: 284, swift: 246 },
    'bailers-tub': { fair: 305, swift: 263 },
    'searchers-cutter': { fair: 225, swift: 194 },
    'overdue-ship': { fair: 190, swift: 164 },
  },
};
