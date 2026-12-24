import type { AreaId } from './types.ts';

/** A plant like a jug that holds rain, and can be tipped into either of two on the shelf below. */
export interface PourJug {
  /** 0 is the highest shelf. */
  shelf: number;
  /** Its foot, in the sea. */
  x: number;
  y: number;
  z: number;
  /**
   * The jugs it can be tipped into, by their place in the list, the left one first.
   * None for those of the lowest shelf, which pour into the Basin.
   */
  to: readonly [number, number] | null;
  /** For those of the lowest shelf: which road into the Basin it is. */
  road?: number;
}

/** One road into the Basin: the water at the foot of one jug of the lowest shelf. */
export interface PourRoad {
  /** What the water there is while it runs. */
  habitat: string;
  /** Said as it comes down. */
  words: string;
  /** The middle of its stretch of the Basin. */
  x: number;
}

/**
 * The jugs of Swelter (`pour.ts`). Each player may tip each jug once between one
 * rain and the next, so that nobody can empty one for anybody else. What has been
 * poured goes on down with whatever is added to it, and turns a stretch of the
 * Basin into another water for a while: for everybody. All times are in seconds.
 */
export interface PourRules {
  place: string;
  area: AreaId;
  /** The Basin as it is when nothing has come down. */
  habitat: string;
  jugs: readonly PourJug[];
  roads: readonly PourRoad[];
  /** How near a jug's middle one tips it from, in metres. */
  reach: number;
  /** How long water is in the air from one jug to the next. */
  flight: number;
  /** For so long after it has come down in a jug, only whoever poured it, their friends and their guild may send it on. */
  own: number;
  /** How long it stands in a jug before the plant has drunk it. */
  stands: number;
  /** The Basin is another water for so long for each jug that came down in one pour, and at most so long in all. */
  lasts: number;
  most: number;
  /** A pour of so many jugs or more brings what only a great one does. */
  whole: number;
}
