import type { AreaId, Corner, RarityId, Weather } from './types.ts';

/** The forms of the places of task 4.12: Glasswrack, Cinderbloom Beds and Kitehook Bluff. */

// ---------------------------------------------------------------- Glasswrack: the kiln

/** What makes one blown bobber what it is, each by its id in the kiln's lists. */
export interface Blown {
  color: string;
  shape: string;
  heart: string;
}

export interface KilnRules {
  /** The kiln, in metres in the sea. */
  spot: { x: number; z: number; reach: number };
  /** Coins for one bobber, over the fire that burns there anyway. */
  price: number;
  /** And with a live coal of the player's own in it, from the end of this quest on. */
  coal: { quest: string; price: number };
  /** The colours of glass. A fish gives the one its own side is nearest to. */
  colors: readonly { id: string; name: string; glass: number; pale: number }[];
  /** The shapes, and the parts that give each. `bubble` is where the heart sits on the model, in metres. */
  shapes: readonly {
    id: string;
    name: string;
    parts: readonly string[];
    bubble: { y: number; z: number };
  }[];
  /** What sits in the bubble inside, and the baits that give each, in the order of the model's versions. */
  hearts: readonly { id: string; name: string; says: string; baits: readonly string[] }[];
}

// ---------------------------------------------------------------- Cinderbloom Beds: a bed for each player

/** What a scale can grow into. */
export interface BedFlower {
  id: string;
  name: string;
  /** Scales of these fish grow into it. */
  scales: readonly RarityId[];
  /** Hours of real time from planting to flower. */
  hours: number;
  /** The water the pool is to its owner while it flowers: that of its one visitor. */
  habitat: string;
}

export interface BedRules {
  /** The player's own bed, in metres in the sea. The same spot for everybody, each with their own in it. */
  spot: { x: number; y: number; z: number; turn: number; reach: number };
  area: AreaId;
  /** The pool's water while nothing flowers. */
  habitat: string;
  /** The bed is cleared, and the player's, once this quest is done. */
  quest: string;
  /** What is said to whoever has not cleared it. */
  shut: string;
  /** In the order of the model's versions. */
  flowers: readonly BedFlower[];
}

// ---------------------------------------------------------------- Kitehook Bluff: a bait on a kite

/** One layer of air over the cloud, and the water a bait hanging in it is in. */
export interface KiteBand {
  habitat: string;
  /** From this share of the string on. The first begins at 0. */
  from: number;
  /** What the gauge calls it, in a word or two. */
  name: string;
}

export interface KiteRules {
  area: AreaId;
  /** The water of the map that is fished by kite, and the ground one does it from. */
  habitat: string;
  top: readonly Corner[];
  /** How far out from the player the bait hangs, in metres, whatever the height. */
  out: number;
  /** Over the cloud, in metres, with the least string and with all of it. */
  hangs: { least: number; most: number };
  /** Seconds the string takes to run all the way out. It then comes in again, and so on while the button is held. */
  climbs: number;
  /** Times as long in a weather whose wind lifts less, or more. */
  wind: Readonly<Partial<Record<Weather, number>>>;
  bands: readonly KiteBand[];
  /** From the end of this quest on a player flies a kite of their own, not a lent one. */
  own: string;
}
