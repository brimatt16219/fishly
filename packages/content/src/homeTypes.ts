import type { AreaId } from './types.ts';

/** Somebody of the past who has lost their way, and where they stand while the bell rings. */
export interface Stray {
  id: string;
  /** Which figure they are (`past.ts`). */
  as: 'man' | 'woman' | 'child' | 'old';
  x: number;
  y: number;
  z: number;
  /** Degrees. */
  turn: number;
  /** Where they stand, in what the goal line says: "Somebody is lost ...". */
  where: string;
}

/** One of the old houses, as somebody who has forgotten the way would tell you of it. */
export interface LostHome {
  /** Its id among the houses of the island's map, which is saved with the player. */
  house: string;
  /** What it is called once somebody has been seen home to it. */
  name: string;
  /** Its doorstep, which can be walked to while the bell rings. */
  x: number;
  y: number;
  z: number;
  /** What they say of it at first, and after a wrong door. The second is plain. */
  hints: readonly [string, string];
  /** What they say at the right one. */
  thanks: string;
  /** Where its light falls on the water afterwards: the middle of what it draws fish to. */
  light: { x: number; z: number };
}

/**
 * Seeing somebody home, the thing to do in Mistmere Fen at every ring of the
 * bell (`homes.ts`). While it rings each player finds one of the old folk who
 * cannot find their house, takes them by the hand and works out from what they
 * say which door is theirs. Its windows are lit from then on for a while, for
 * that player, also once the village has gone, and fish come to the light.
 */
export interface HomeRules {
  /** The place in the sea it is on, and how far round its middle one is told of it. */
  place: string;
  within: number;
  strays: readonly Stray[];
  houses: readonly LostHome[];
  /** How near one must stand to take a hand, and to a doorstep. */
  reach: { hand: number; door: number };
  /** Another one calls if there are at least so many seconds of the ring left. */
  least: number;
  /** Seconds the light of the house draws fish, how far round it, and what water that is. */
  lit: { seconds: number; within: number; area: AreaId; habitat: string; wait: number };
}
