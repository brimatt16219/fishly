import {
  LOWERING_AT,
  QUARRY_FINGERS,
  QUARRY_HEIGHTS,
  QUARRY_LEDGES,
  QUARRY_SUMP,
} from './places/theLowering.ts';
import type { AreaId, Corner } from './types.ts';

/** A ledge of the quarry, or its floor, in the sea's metres. */
export interface QuarryLedge {
  /** The id of the way that opens its stair on the walk map. */
  id: string;
  /** How high it lies. */
  y: number;
  /** It, and all that lies farther in and lower down. */
  outline: readonly Corner[];
  /** Where the water sets down whoever stands on it as it comes back: at the head of its stair. */
  head: { x: number; z: number };
}

/**
 * The Lowering's one rule: each fish that is landed out of it lowers the water by a
 * finger, for everybody, and before dawn it comes back. How many have been landed since
 * is all that the room keeps (`packages/shared/src/lowering.ts`).
 */
export interface QuarryRules {
  place: string;
  /** How high the water stands when it is full and when no more goes, and how many fingers lie between. */
  brim: number;
  low: number;
  fingers: number;
  /** The highest first. */
  ledges: readonly QuarryLedge[];
  /** What is still water at the very end. */
  sump: readonly Corner[];
  /** How far the water has to be under a ledge before one walks on it, in metres. */
  clear: number;
  /** The hours between which it fills again, at dawn. */
  fills: { from: number; until: number };
  /** Its water as the walk map has it, and what it is from so many fingers down, the deepest last. */
  area: AreaId;
  habitat: string;
  waters: readonly { from: number; habitat: string }[];
  /** What is said as each ledge comes out, as the water comes back, and of being carried up by it. */
  words: { out: readonly string[]; fills: string; carried: string };
}

const inSea = ([x, z]: Corner): Corner => [LOWERING_AT.x + x, LOWERING_AT.z + z];

export const QUARRY: QuarryRules = {
  place: 'the-lowering',
  brim: QUARRY_HEIGHTS.brim,
  low: QUARRY_HEIGHTS.low,
  fingers: QUARRY_FINGERS,
  ledges: QUARRY_LEDGES.map(({ id, y, outline, head }) => ({
    id,
    y,
    outline: outline.map(inSea),
    head: { x: LOWERING_AT.x + head.x, z: LOWERING_AT.z + head.z },
  })),
  sump: QUARRY_SUMP.map(inSea),
  clear: 0.04,
  fills: { from: 4, until: 5 },
  area: 'midway-isles',
  habitat: 'brim-water',
  waters: [
    { from: 0, habitat: 'brim-water' },
    { from: 8, habitat: 'ledge-water' },
    { from: 23, habitat: 'old-water' },
  ],
  words: {
    out: [
      'A ledge comes out of the water, and a stair down to it.',
      'The second ledge is out. The water is darker now, and so is what swims in it.',
      'The third ledge, and on it a hut. It has been under there all along, with its door shut.',
      'The floor. There is something on it that nobody cut.',
    ],
    fills: 'It is nearly dawn. The water is coming back, a ledge at a time.',
    carried: 'The water lifts you, quite politely, and sets you down a ledge higher.',
  },
};
