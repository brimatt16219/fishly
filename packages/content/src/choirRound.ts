import { onSpire } from './places/choir/at.ts';
import type { RingRules } from './ring.ts';

/**
 * On One Breath (task 5.25): once round the ring of bells of the Sunken Choir by boat, by
 * the same rules as the round of Stormcrown (`ring.ts`). Its gates lie outside the reach
 * of both whirlpools wherever they wander, and a run in which the water has drawn the boat
 * is over (the room's `Ring.stop`), so that nobody is carried to a time. No suit is needed.
 * Running pays nothing by itself: two quests do, each once (`choirErrands.ts`).
 */
export const CHOIR_ROUND: RingRules = {
  place: 'sunken-choir',
  ...onSpire(0, 0),
  inner: 224,
  outer: 246,
  // From before the quay of the Spire, on to the west and round by the north.
  gates: [0, -45, -90, -135, 180, 135, 90, 45],
  most: 660,
  times: {
    rowboat: { fair: 446, swift: 385 },
    'sailing-skiff': { fair: 298, swift: 257 },
    'fishing-boat': { fair: 275, swift: 237 },
    'outrigger-canoe': { fair: 238, swift: 206 },
    catamaran: { fair: 199, swift: 172 },
    'racing-cutter': { fair: 163, swift: 141 },
    ketch: { fair: 298, swift: 257 },
    'paddle-steamer': { fair: 275, swift: 238 },
    'old-galleon': { fair: 325, swift: 281 },
    'barrel-raft': { fair: 525, swift: 453 },
    'bench-raft': { fair: 557, swift: 482 },
    bathtub: { fair: 425, swift: 367 },
    'paper-ship': { fair: 357, swift: 308 },
    'melon-slice': { fair: 255, swift: 221 },
    'sailing-teapot': { fair: 298, swift: 257 },
    'four-poster': { fair: 223, swift: 193 },
    'grand-piano': { fair: 179, swift: 155 },
    'swan-pedalo': { fair: 357, swift: 308 },
    'rubber-duck': { fair: 298, swift: 257 },
    'narrow-boat': { fair: 308, swift: 266 },
    'garden-shed': { fair: 288, swift: 249 },
    'dragon-prow': { fair: 223, swift: 193 },
    carousel: { fair: 319, swift: 275 },
    'old-boot': { fair: 357, swift: 308 },
    scallop: { fair: 319, swift: 275 },
    'lily-pad': { fair: 388, swift: 335 },
    'fire-basket': { fair: 255, swift: 221 },
    'ice-floe': { fair: 357, swift: 308 },
    'blown-umbrella': { fair: 223, swift: 193 },
    'pipe-organ': { fair: 271, swift: 234 },
    'night-barge': { fair: 298, swift: 257 },
    'rib-boat': { fair: 223, swift: 193 },
    'lost-cloud': { fair: 241, swift: 209 },
    'big-mouth': { fair: 235, swift: 203 },
    'sea-chest': { fair: 298, swift: 257 },
    'little-niece': { fair: 241, swift: 209 },
    'layer-cake': { fair: 298, swift: 257 },
    'bailers-tub': { fair: 319, swift: 276 },
    'searchers-cutter': { fair: 235, swift: 203 },
    'overdue-ship': { fair: 199, swift: 172 },
  },
};
