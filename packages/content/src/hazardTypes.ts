import type { Corner, Place } from './types.ts';

/** What stops a player who has not the gear for it. Never change one: the page and the room count them by their place here. */
export const HAZARD_KINDS = ['cold', 'storm', 'depth'] as const;
export type HazardKind = (typeof HAZARD_KINDS)[number];

/** Ground that asks for gear, as its place writes it: round the place's own middle. */
export interface HazardGround {
  kind: HazardKind;
  /** 1 is the mildest. Gear of this grade or a higher one, and the hazard is not there. */
  grade: number;
  outline: readonly Corner[];
  /** What the ground is called, for the page of the gear that opens it: "the Shin Road". The place's own name, if left out. */
  name?: string;
  /** It reaches those on the deck of a boat as well. A deck is shelter, if left out. */
  afloat?: true;
}

/** The same as it lies in the sea. */
export interface HazardZone extends HazardGround {
  /** The place it is of. */
  place: string;
  /** For the ground of a room, which lies far off the chart: where in the sea it is under, from which the nearest shrine is chosen. */
  under?: { x: number; z: number };
}

/** Something worn against a hazard: bought or earned once, kept for good, never traded, and never worn out. */
export interface SafeGear {
  /** Saved with what players own, among the key things. Its models are `gear-<id>-<joint>`. Never change one. */
  id: string;
  name: string;
  description: string;
  against: HazardKind;
  grade: number;
  /** In coins. */
  price: number;
  /** The other way to it: a recipe of the workbench, or a quest, by its id. */
  way?: { by: 'made'; recipe: string } | { by: 'quest'; quest: string };
}

/** Where such gear is sold. */
export interface GearShop extends Omit<Place, 'area'> {
  place: string;
  /** As the page says it: "Coats and oilskins". */
  name: string;
  /** By id. */
  sells: readonly string[];
}

export interface HazardRules {
  /** Seconds that somebody without the gear holds out, in how many plain steps it shows, and seconds until all of it has passed again. */
  holdsOut: number;
  steps: number;
  passes: number;
  /** `line` is said where it begins, `out` on waking, and `noCast` to whoever would fish there. */
  kinds: Readonly<Record<HazardKind, { name: string; line: string; out: string; noCast: string }>>;
  gear: readonly SafeGear[];
  shops: readonly GearShop[];
  zones: readonly HazardZone[];
  /** Where whoever is knocked out wakes, by the shrines of the sea: at the nearest. */
  wakes: readonly { x: number; z: number }[];
}
