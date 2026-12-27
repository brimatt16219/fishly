import type { FleetingGift } from './fleetingTypes.ts';
import type { AreaId } from './types.ts';

interface Spot {
  x: number;
  z: number;
}

/** What a thing that all seas make together needs, and how long it takes (`apps/server/src/db/woodStages.ts`). */
export interface StageRules {
  /** At least and at most, and how many hours of giving like that of the one before it is to take. */
  needs: { least: number; most: number; hours: number };
  /** It takes at least and at most so many hours, by the clock on the wall. */
  lasts: { least: number; most: number };
}

/** One of the things that everybody builds. Finished, it is towed to where it belongs, for good. */
export interface HalfWork {
  /** Saved with the player as a ribbon. Never change one. */
  id: string;
  name: string;
  /** What the plan on the nail says of it. */
  plan: string;
  /** Said to everybody as it is finished. */
  done: string;
  /** Where it goes, and how near its ribbon is cut. A long one lies along all of these spots. */
  goes: Spot & { reach: number; along?: readonly Spot[] };
  /** Said to whoever cuts the ribbon. */
  opens: string;
  /** What is left of the wait there, for a bobber within so many metres, and between which hours. */
  helps: { wait: number; within: number; hours?: { from: number; to: number } };
}

/** Where one of the three things that a plan asks for is laid down. */
export interface HalfStation extends Spot {
  id: 'plank' | 'rope' | 'pot';
  reach: number;
  /** The part that goes here. The pot takes any fish that is nothing special. */
  part?: string;
  /** What the button says, with the name of the fish for {fish}. */
  label: string;
  /** Said as something is laid down, and to whoever has nothing for it. */
  laid: string;
  none: string;
}

/**
 * The Half-Made Island (task 5.117.4): what all seas build together. How it goes on is
 * worked out in `packages/shared/src/halfMade.ts`.
 */
export interface HalfMadeRules extends Spot {
  place: string;
  area: AreaId;
  /** One after another, and never in another order: how many are finished is one number for all seas. */
  works: readonly HalfWork[];
  work: StageRules;
  /** What is built while no plan hangs on the nail: the other half of the island, again and again. */
  upkeep: StageRules & { name: string; plan: string; done: string };
  stations: readonly HalfStation[];
  nail: Spot & { reach: number };
  /** What a part and a fish are worth, by rarity. The pot takes no other rarities. */
  worth: { part: number; fish: Readonly<Partial<Record<string, number>>> };
  /** Nobody is asked for more than this on a day. */
  aDay: number;
  /** XP for each stroke. */
  xp: number;
  /** The cook's bowl, for whoever has done a day's share. */
  bowl: FleetingGift & { says: string };
  /** Given once each, as so much in all is a player's. */
  thanks: readonly (FleetingGift & { at: number; says: string })[];
  /** For each ribbon, once. */
  ribbon: FleetingGift;
  /** After something is finished fish come to look, for so many hours. */
  party: { hours: number; wait: number };
  words: { enough: string; board: string };
}
