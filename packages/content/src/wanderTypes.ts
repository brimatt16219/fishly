import type { AreaId, Boat, Corner, Townsperson, Weather } from './types.ts';

/** The forms of the places of task 4.4: the Whistling Arches (`arches.ts`) and the Dawdler (`dawdler.ts`). */

// ---------------------------------------------------------------- the Whistling Arches

/** An opening that boats go through: it lies along x at one z, in metres in the sea. */
export interface Arch {
  /** As it is spoken of: "small arch". */
  name: string;
  left: number;
  right: number;
  z: number;
  /** How high its middle is over the water. */
  clear: number;
}

/** One arch of the course, and which way it is gone through: -1 towards -z, 1 towards +z. */
export interface CourseGate {
  arch: number;
  way: -1 | 1;
}

/** The times to beat in one boat, in seconds. */
export interface CourseTimes {
  fair: number;
  swift: number;
}

export interface ArchesRules {
  /** The place in the sea they stand at, and who keeps the times. */
  place: string;
  keeper: string;
  arches: readonly Arch[];
  /** Which arch hums in each weather, by day and by night. */
  hums: Readonly<Record<Weather, { day: number; night: number }>>;
  /** The water under the one that hums, by its id. */
  humming: string;
  /** How far to each side of the row that water reaches, in metres, and what the wait there is multiplied by. */
  under: number;
  wait: number;
  course: readonly CourseGate[];
  /** Seconds after which a run is given up. */
  most: number;
  times: Readonly<Record<string, CourseTimes>>;
}

// ---------------------------------------------------------------- the Dawdler

/** A round part of its body as boats meet it, round its own middle: x, z and how far it reaches. */
export type Girth = readonly [x: number, z: number, radius: number];

/** Where a boat is tied up beside it: on which side, how far out from it, and where its bow lies along it. */
export interface HitchSpot {
  side: -1 | 1;
  out: number;
  bow: number;
}

/**
 * A place that is not always in one spot, and carries players and the boats
 * tied up to it along, as a boat carries its crew. What is on it is in metres
 * from its own middle.
 */
export interface CarrierRules {
  /** A short word that players' charts are saved with, and that boats' owners never have. Never change it. */
  id: string;
  name: string;
  note: string;
  /** Everything of it is within this of its middle. */
  radius: number;
  /** Whose page its fish are on. */
  area: AreaId;
  /** What a player stands on, as a boat has it. Nobody steers it, buys it or calls it. */
  body: Boat;
  /** What a boat is nudged off. The first is what boats are tied up beside. */
  girths: readonly Girth[];
  /** How near a hull comes to its side for whoever is aboard to climb over. */
  climb: number;
  /** Deck no higher than this is by the water, where boats are boarded. */
  ledge: number;
  hitches: readonly HitchSpot[];
  /** Where a boat is called, or a player without one asks to be taken home. */
  bell: { x: number; z: number; reach: number };
  /** Who lives on it. Their place is on it too. */
  people: readonly Townsperson[];
}

/** A place that walks, with its head at +z, as a boat's bow is; `round` is in the sea. */
export interface DawdlerRules extends CarrierRules {
  /** What the chart says of it to whoever has not been on it. */
  rumour: string;
  /** Its two waters. */
  pondWater: string;
  stirredWater: string;
  /** The corners of its round, joined by a smooth line, and how many seconds once round takes. */
  round: readonly Corner[];
  roundSeconds: number;
  /** Metres of one stride, and how unevenly it goes within one: 0 as a boat does, up to 0.9. */
  stride: number;
  surge: number;
  /** Where no bobber lies. */
  solid: readonly Girth[];
  /** The pond on its shell, and how high its water is. */
  pond: { outline: readonly Corner[]; y: number };
  /** How far from its middle its feet stir up the sea. */
  stirs: number;
  /** From how far off its gulls are seen from a boat. */
  gulls: number;
}
