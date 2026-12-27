import {
  EBB_AT,
  EBB_HEIGHTS,
  EBB_PIT,
  EBB_STAIRS,
  EBB_TUB_Y,
  EBB_TUBS,
} from './places/ebbStreet.ts';
import type { AreaId, Corner } from './types.ts';

/** From `goes` on the sea draws back, and from `comes` on it returns, in hours of the clock. */
export interface EbbTide {
  goes: number;
  comes: number;
}

/**
 * The one rule of Ebb Street: how high its water stands follows from the hour alone, so
 * that the room and every page agree with nothing sent (`packages/shared/src/ebb.ts`).
 */
export interface EbbRules {
  place: string;
  x: number;
  z: number;
  brim: number;
  floor: number;
  /** Hours that it takes to go, and to come back. */
  takes: number;
  tides: readonly EbbTide[];
  /** How deep it may still be, or be again, while one walks there: to the ankles. */
  wade: number;
  /** Hours before it comes back at which the bell rings, the first first. */
  bells: readonly number[];
  pit: readonly Corner[];
  /** The two stairs, by the ids of their ways, and where the water sets one down at the head of each. */
  stairs: readonly { id: string; head: { x: number; z: number } }[];
  area: AreaId;
  /** Its water as the map has it: while it is in, while it comes and goes, by the gate and in a tub. */
  high: string;
  turning: string;
  gate: string;
  tub: string;
  tubs: readonly { x: number; z: number }[];
  /** How high the water in a tub stands, and how far from its middle a line still counts as in it. */
  tubY: number;
  tubReach: number;
  words: {
    goes: string;
    dry: string;
    bells: readonly string[];
    comes: string;
    carried: string;
    kept: string;
    rim: string;
    filled: string;
  };
}

export const EBB: EbbRules = {
  place: 'ebb-street',
  ...EBB_AT,
  brim: EBB_HEIGHTS.brim,
  floor: EBB_HEIGHTS.floor,
  takes: 1,
  tides: [
    { goes: 6, comes: 11 },
    { goes: 18, comes: 23 },
  ],
  wade: 0.32,
  bells: [1, 0.25],
  pit: EBB_PIT.map(([x, z]): Corner => [EBB_AT.x + x, EBB_AT.z + z]),
  stairs: EBB_STAIRS.map(({ id, head }) => ({
    id,
    head: { x: EBB_AT.x + head.x, z: EBB_AT.z + head.z },
  })),
  area: 'midway-isles',
  high: 'street-high',
  turning: 'turning-tide',
  gate: 'gate-pool',
  tub: 'kept-tub',
  tubs: EBB_TUBS.map(({ x, z }) => ({ x: EBB_AT.x + x, z: EBB_AT.z + z })),
  tubY: EBB_TUB_Y,
  tubReach: 1.2,
  words: {
    goes: 'The gate groans, and the sea begins to go out of the street.',
    dry: 'The stairs are clear. There is a street down there, and its lamps are lit.',
    bells: [
      'The bell. In one hour the sea comes back.',
      'The bell again, and quicker. Time to come up.',
    ],
    comes: 'The sea is coming in at the gate. It knows the way.',
    carried: 'The sea lifts you like a parcel, and sets you down at the head of the stairs.',
    kept: 'This tub has given you what it kept. The next tide leaves something new in it.',
    rim: 'Too near. Take two steps back from the tub, and throw from there.',
    filled: 'Something has moved into every tub again.',
  },
};
