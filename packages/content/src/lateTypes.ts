import type { AreaId } from './types.ts';

/** A spot on the sea's map where something can be done, and from how near. */
export interface LateSpot {
  x: number;
  z: number;
  reach: number;
}

/** One of the eight moons, by how it lies in the basin. */
export interface MoonPhase {
  id: string;
  name: string;
  /** Whose water the basin is under it. */
  habitat: string;
  /** Said as somebody comes to the basin under it. */
  words: string;
}

/** One of the five doors of the Toll Rock: a round lid over a pool of somebody else's sea. */
export interface TollDoor {
  id: string;
  name: string;
  /** What lies behind it, as the rock has it. */
  behind: string;
  /** The middle of its pool on the sea's map, and how wide the pool is, half of it. */
  x: number;
  z: number;
  radius: number;
  /** The water behind it: another area's, so its fish count there. */
  area: AreaId;
  habitat: string;
  /** The fish it may ask for, by their ids. Each day it names another of them. */
  asks: readonly string[];
}

/** A door of Nodaway that stands by itself in the grass, with nothing behind it. */
export interface LoneDoor extends LateSpot {
  id: string;
  /** Where it stands, as in "You come out by Forty Winks". */
  name: string;
  /** Where somebody who comes out of it is set down. */
  lands: LateLanding;
}

export interface LateLanding {
  x: number;
  z: number;
  /** In degrees. */
  facing: number;
}

/**
 * What the last four small places of the sea do (task 5.28): Hush, the Moon Basin, the Toll
 * Rock and the Toe. The room decides all of it (`packages/shared/src/late.ts`).
 */
export interface LateRules {
  area: AreaId;
  /** The hour at which another day of the sea begins, for the moon and for the tolls: while the basin is dry. */
  turns: number;
  hush: {
    place: string;
    x: number;
    z: number;
    /** Metres from its middle within which nothing is heard, and over how many more it dies away. */
    ring: number;
    fades: number;
    water: string;
    /** The water of whoever has kept still for so many seconds. */
    deep: string;
    still: number;
    /** How much longer a bite waits, as nobody is told of it by ear. */
    hook: number;
  };
  moon: {
    place: string;
    /** The middle of the basin, and how far its water reaches. */
    x: number;
    z: number;
    radius: number;
    /** The basin's water on the map, whatever moon is in it. */
    habitat: string;
    /** The hours between which there is water in it. */
    rises: number;
    sets: number;
    /** From no moon at all, round to the last of it. */
    phases: readonly MoonPhase[];
    /** Where the days are told. */
    board: LateSpot;
    /** The seven that hang below, by their place in `phases`. */
    hooks: readonly (LateSpot & { phase: number })[];
  };
  toll: {
    place: string;
    /** Before its mouth. */
    mouth: LateSpot;
    /** Seconds for which a door that was paid for stays down. */
    lasts: number;
    doors: readonly TollDoor[];
    /** Everything behind them is one size larger: how many times likelier a Giant is, and what is left of the wait. */
    giants: number;
    wait: number;
  };
  toe: {
    place: string;
    x: number;
    z: number;
    /** Whoever tickles it stands here. */
    sole: LateSpot;
    water: string;
    /** What the water about it is after that, how far from its middle, and for how many seconds. */
    stirred: string;
    reach: number;
    lasts: number;
    /** Seconds after which it can be tickled again, from the last time. */
    rests: number;
    /** Where the one who did it is set down. */
    lands: LateLanding;
    /** At the other end of the sea, meanwhile: whose fish come up, and what is left of the wait for them. */
    far: { area: AreaId; wait: number };
  };
  /** Six doors, each of which leads to another of them, and every night to a different one. */
  doors: {
    all: readonly LoneDoor[];
    /** Whoever goes on through the next within so many seconds is still on the same walk. */
    within: number;
    /** Where the walk through all of them ends. */
    last: LateLanding;
  };
}
