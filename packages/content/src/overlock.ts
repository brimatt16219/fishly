import type { GateSide } from './candlemouth.ts';
import { inRoom } from './insides/index.ts';
import { OVERLOCK_AT, OVERLOCK_TUB } from './places/overlock.ts';
import type { AreaId } from './types.ts';

/**
 * The Overlock (task 5.17): a wooden tub on ropes that lifts a boat, with whoever is
 * aboard, from the sea to a lake twelve metres above it. Page and room both have this; the
 * room keeps it by the rules of `packages/shared/src/lock.ts`.
 */
export interface LockRules {
  place: string;
  area: AreaId;
  /** The room that is the lake. */
  lake: string;
  /** The tub, down in the sea: its middle, and how long and wide it is within. */
  tub: { x: number; z: number; long: number; wide: number };
  /** How high it goes, in metres. */
  high: number;
  /** The mouth of the tub on the sea and that on the lake, each as a boat goes in by it. */
  foot: GateSide;
  top: GateSide;
  /** How near the bow has to come to a mouth, and how far off it a boat is put that comes out or is sent back. */
  reach: number;
  clear: number;
  /** Seconds: to draw a boat in or out, to go up or down with one, and to come for one empty. */
  draws: number;
  lifts: number;
  comes: number;
  /** Seconds that the tub rests at the top before it goes down again by itself. */
  rests: number;
  /** Where somebody is put whose boat goes from under them up there. */
  shore: { x: number; z: number };
  words: Readonly<
    Record<'up' | 'down' | 'top' | 'foot' | 'comes' | 'busy' | 'fishing' | 'back', string>
  >;
}

export const OVERLOCK_RULES: LockRules = {
  place: 'overlock',
  area: 'far-isles',
  lake: 'overlock-lake',
  tub: {
    x: OVERLOCK_AT.x + OVERLOCK_TUB.x,
    z: OVERLOCK_AT.z + OVERLOCK_TUB.z,
    long: OVERLOCK_TUB.long,
    wide: OVERLOCK_TUB.wide,
  },
  high: 12,
  foot: {
    x: OVERLOCK_AT.x + OVERLOCK_TUB.x,
    z: OVERLOCK_AT.z + OVERLOCK_TUB.z + 9.4,
    way: 180,
  },
  top: { room: 'overlock-lake', ...inRoom('overlock-lake', -10, 20.4), way: 0 },
  reach: 2.4,
  clear: 1.2,
  draws: 3,
  lifts: 14,
  comes: 7,
  rests: 6,
  shore: inRoom('overlock-lake', 21, 10),
  words: {
    up: 'Hold on to something. Patience lets go of a rope, and up you go.',
    down: 'Constance leans on a wheel. Mind your ears.',
    top: 'The lake. The sea is down there somewhere, being busy.',
    foot: 'Down again. The sea has kept your place.',
    comes: 'A bell rings. The tub is on its way to you. Wait here.',
    busy: 'There is a boat in the tub. It is your turn next.',
    fishing: 'Somebody aboard has a fish on. The tub can wait.',
    back: 'Not under the tub, please! Wait outside until it is down.',
  },
};
