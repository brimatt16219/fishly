import type { AreaId, Corner } from './types.ts';

/** The five isles of the Dangles that stand open to the sky; the sixth, the Hook, is inside First Bite. */
export type DangleId = 'first' | 'drippings' | 'askew' | 'sunny' | 'loose';

export interface DangleIsle {
  id: DangleId;
  /** As it is called in the middle of a sentence. */
  name: string;
  x: number;
  z: number;
  radius: number;
  /** How many heights up it hangs when nobody has tugged. */
  rest: number;
  outline: readonly Corner[];
  /** What one tugs at, if it can be moved. */
  post?: { x: number; z: number };
  /** Its pond, and which water that is. */
  pond?: { habitat: string; outline: readonly Corner[] };
}

export interface DangleBridge {
  /** The way of the map is `bridge-<id>`. */
  id: string;
  a: DangleId;
  b: DangleId;
  /** Its middle and the way it runs from `a`, in degrees. */
  x: number;
  z: number;
  turn: number;
  /** Steps, between two that never move. */
  stair?: true;
}

export interface DangleFall {
  from: DangleId;
  to: DangleId;
  /** Where the water leaves the gutter, and where it comes down if `from` hangs higher. */
  x: number;
  z: number;
  into: { x: number; z: number };
}

/** The Dangles (`dangles.ts`). All spots are the sea's own. */
export interface DanglesRules {
  /** The place in the sea, the room in the sky and the one inside the bobber. */
  place: string;
  area: AreaId;
  room: string;
  bobber: string;
  /** The middle of the isles. */
  at: { x: number; z: number };
  /** Metres between two heights, how many there are over the lowest, and how high the lowest hang. */
  height: number;
  heights: number;
  lowest: number;
  isles: readonly DangleIsle[];
  bridges: readonly DangleBridge[];
  falls: readonly DangleFall[];
  /** The water of a pond with a fall in it: how often a fish is one that comes only where two meet. */
  met: { habitat: string; share: number };
  /** The same, where that fall is itself fed by one from higher still: one water through three isles. */
  through: { habitat: string; share: number };
  /** How near the post a hand must be. */
  reach: number;
  /** Seconds of one swing of a line, and how near the end of it a tug has to come. */
  swings: number;
  window: number;
  /** How many good tugs a cloud needs to think that it has a bite. */
  tugs: number;
  /** Seconds after the last tug at which it forgets all of them. */
  forgets: number;
  /** Seconds that are told before an isle goes up, and before it comes down. */
  warns: { up: number; down: number };
  /** Seconds that one height takes, and that an isle hangs before the cloud loses interest. */
  rises: number;
  hangs: number;
  /** The way up: which door, how long, when the bobber twitches and when it goes under. */
  ride: {
    door: string;
    seconds: number;
    twitches: readonly number[];
    under: number;
    /** Where those who come up stand, each a little beside the last. */
    lands: readonly { x: number; z: number }[];
  };
  /** The bobber on the sea: its middle, and how wide it is. */
  float: { x: number; z: number; radius: number };
}
