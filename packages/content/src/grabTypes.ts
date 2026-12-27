import type { TrayRules, TrayWay } from './placeTests.ts';

/** What a thing off the tray is good for, once it is on deck. */
export type GrabGood =
  /** So many minutes of what an hour of fishing brings its player, in coins and XP. */
  | { by: 'pay'; minutes: number }
  | { by: 'bait'; id: string; count: number }
  /** One plain part for the bench. */
  | { by: 'part' }
  /** A fish of the Drop, which was at home in it. */
  | { by: 'fish' }
  /** A corner of a map, of those they lack. */
  | { by: 'corner' }
  /** What a map led to. */
  | { by: 'chest' };

export interface GrabThing {
  id: string;
  name: string;
  /** Metres across on the tray, and how heavy. */
  wide: number;
  weight: number;
  good: GrabGood;
}

export interface GrabCrane {
  id: string;
  name: string;
  x: number;
  z: number;
  reach: number;
  /** How many things it takes hold of. */
  things: number;
  /** How much harder it swings than the easiest: each is `TrayRules.harder` more. */
  hard: number;
  /** The Strength that the rod in hand must have, in kilograms. None, if left out. */
  strength?: number;
}

/** Where the cross of a map may be: on an island that its player knows, or in open water. */
export interface GrabMark {
  id: string;
  name: string;
  /** The place it is on. Without one it is out at sea, and comes up on a tray from one's own boat. */
  island?: string;
  x: number;
  z: number;
}

/**
 * The cranes of Lashings (task 5.67.2, Proposed). A grab goes down into the Dregs, takes hold of
 * whatever is there and brings it up on a tray that swings. Whoever works it keeps the tray calm:
 * what is still on it at the top is theirs, and what slid off lies down there again. Among it are
 * corners of maps. Four make one map, which is laid together on Captain Maybury's table and leads
 * to a chest. The room draws every load and works out every tray (`packages/shared/src/grab.ts`).
 */
export interface GrabRules {
  /** The version of the tray, of the three in `docs/playtests/new-places.md`. One word to change. */
  way: TrayWay;
  tray: Omit<TrayRules, 'hauls' | 'things'>;
  things: readonly GrabThing[];
  cranes: readonly GrabCrane[];
  /** Where a grab can be let down from one's own boat, how near, and as which crane. */
  grounds: { reach: number; things: number; hard: number; at: readonly { x: number; z: number }[] };
  /** Captain Maybury's table. */
  table: { x: number; z: number; reach: number };
  corners: number;
  /** How near one digs, and how near the boat must be. */
  dig: number;
  hoist: number;
  marks: readonly GrabMark[];
  /** What is in a chest: so many minutes of an hour, parts, and bait. */
  chest: { minutes: number; parts: number; bait: { id: string; count: number } };
  /** Hours after a chest before the grab finds corners again. */
  rests: number;
}

/** The half of it that a page is not told. */
export interface GrabOdds {
  /** How often each thing is among what a grab takes hold of, beside the others. */
  weights: Readonly<Record<string, number>>;
  /** The chance of a corner in a load, and the haul since the last kept one at which it is certain. */
  corner: { chance: number; sure: number };
}
