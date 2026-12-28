import type { AreaId, RarityId } from './types.ts';

interface Spot {
  x: number;
  z: number;
}

/**
 * What a corner of the map in five corners comes with. Each is another kind of play: a fish
 * landed somewhere, the chest of an ordinary map, traps emptied, a job done for one of the
 * boards in the towns, or looking in the right spot.
 */
export type GoldFrom =
  | { by: 'fish'; area: AreaId; rarities: readonly RarityId[] }
  | { by: 'chest' }
  | { by: 'trap' }
  | { by: 'job' }
  | ({ by: 'look'; reach: number; label: string } & Spot);

export interface GoldCorner {
  /** Counted with the player for as long as it is missing. Never change one. */
  id: string;
  from: GoldFrom;
  /** Said as it is found. */
  found: string;
  /** What the map table says of it while it is missing, for whoever has another. */
  clue: string;
}

/** How likely each corner is with every try, and the try that is certain to bring it. Server only. */
export type GoldOdds = Readonly<Record<string, { chance: number; sure: number }>>;

/**
 * Enough, the island where all is gold (task 5.123.2), the map in five corners and the haze
 * before it. How it goes is worked out in `packages/shared/src/enough.ts`.
 */
export interface EnoughRules {
  room: string;
  area: AreaId;
  /** No corner of the map comes to anybody below this level. Never told to players. */
  level: number;
  /** In their order on the table: along the top, and then along the foot. */
  corners: readonly GoldCorner[];
  /** The bank of haze in the open sea. A boat goes into it this near, and lies so far off when it is out again. */
  haze: Spot & { enters: number; outside: number };
  /** Where a boat comes out before the island, round the middle of its room, and how far from that it goes out again. */
  arrives: Spot & { facing: number };
  leaves: number;
  scales: Spot & {
    reach: number;
    /** What a fish weighs there by its rarity: the plainer, the more. What is not named weighs nothing. */
    worth: Readonly<Partial<Record<RarityId, number>>>;
    /** The golden fish of the island, which weigh nothing, and its plain ones, which weigh most. */
    gilt: readonly string[];
    plain: Readonly<Record<string, number>>;
    /** The pan is full after so much on one day. */
    aDay: number;
    /** Minutes of fishing that each weight brings, in XP alone. */
    minutes: number;
    /** What the drawer under a full pan has in it. Never coins. */
    drawer: { minutes: number; bait: { id: string; count: number } };
  };
  words: {
    first: string;
    whole: string;
    laid: string;
    seen: string;
    in: string;
    guest: string;
    out: string;
    turned: string;
    bare: string;
    weighed: string;
    gilt: string;
    drawer: string;
    full: string;
    none: string;
  };
}
