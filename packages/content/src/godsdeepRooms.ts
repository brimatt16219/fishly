import type { LedgeRules } from './godsdeepTypes.ts';
import { HEM, ROW_BEGINS } from './insides/godsdeepLater.ts';
import { inRoom } from './insides/index.ts';

/**
 * What the later rooms below the Godsdeep do (`insides/godsdeepLater.ts`).
 *
 * The Draught blows for whoever has not yet tucked the blanket in: its fish are cross, bite
 * soon, are of a better sort, and have a little of the catch before the reel begins. Once
 * the quest is there it lies still for good, and a corner of the hem lets the draught back
 * in for whoever would sooner have that, for as long as they stay.
 *
 * In the Dormitory one walks while the seven snore and stands while they do not. Whoever
 * moves in the hush is blown back to the door. Both spans together go into a game's day a
 * whole number of times, so that nothing jumps at midnight.
 */
export const LEDGE_RULES: LedgeRules = {
  draught: {
    room: 'deep-draught',
    habitat: 'table-water',
    calm: { quest: 'a-wrinkle', step: 2 },
    corner: { ...inRoom('deep-draught', HEM.corner.x, HEM.corner.z), reach: 2.2 },
    wait: 0.8,
    luck: 1.25,
    longer: 0.08,
  },
  row: {
    room: 'deep-dormitory',
    x: inRoom('deep-dormitory', 0, 0).x,
    snores: 4.4,
    hushes: 2.8,
    grace: 0.7,
    slack: 0.6,
    ends: 26.4,
    back: { ...inRoom('deep-dormitory', ROW_BEGINS.x, ROW_BEGINS.z), facing: ROW_BEGINS.facing },
  },
};
