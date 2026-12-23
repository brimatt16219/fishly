import type { AreaId } from './types.ts';

/** One crack in the crust of Slagwater Cut: a slit that is widest in its middle and ends in points. */
export interface CrustCrack {
  id: string;
  /** Its middle in the sea, and how it lies: at 0 it runs along x, as a model turned by so many radians would. */
  x: number;
  z: number;
  turn: number;
  /** From point to point, and across its middle, in metres. */
  long: number;
  wide: number;
  /** How far its two ends lie behind its middle: a smile has some, a straight one none. */
  bend: number;
  /** The first hour of the day it opens at. */
  first: number;
  /** Which of the two rhythms it keeps. */
  kind: 'small' | 'grin';
}

/** A rhythm, in hours of the day, which are real minutes. */
export interface CrustBeat {
  /** From one opening to the next. */
  every: number;
  /** How long it stays open; for the last `dulls` of it, it says that it will shut. */
  open: number;
  dulls: number;
  /** How long it glows before it parts. */
  glows: number;
  /** The water in it. */
  habitat: string;
}

/**
 * The crust of Slagwater Cut: a field of lava under a lid of slag that parts
 * and shuts by the hour of the day, so page and room reckon it alike
 * (`packages/shared/src/slagwater.ts`). On its other side slag drips into the
 * sea, at one spot after another, and fish come to the warm.
 */
export interface CrustRules {
  place: string;
  area: AreaId;
  /** The field on the map. What of it is no open crack is no water. */
  habitat: string;
  beats: Readonly<Record<CrustCrack['kind'], CrustBeat>>;
  cracks: readonly CrustCrack[];
  /** What a player reads who aims at the crust, and whose line was out as a crack shut. */
  covered: string;
  shuts: string;
  drips: {
    /** Where it drips, in the sea. One drips after another, in this order, and then the first again. */
    spots: readonly { x: number; z: number }[];
    /** Hours from one to the next, and for how many of them the water there is warm. */
    every: number;
    warm: number;
    /** How far round it, in metres, and what the wait for a bite is multiplied by there. */
    radius: number;
    wait: number;
  };
}
