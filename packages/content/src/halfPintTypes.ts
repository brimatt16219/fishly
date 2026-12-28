import type { OutlineId } from './passerTypes.ts';
import type { AreaId, Boat, Corner } from './types.ts';

/** The forms of the Half-Pint, a boat the size of a bath that dives (`halfPint.ts`). */

/** The parts that are found for her, in the order in which they are met. Saved with the player: never change one. */
export const PINT_PIECES = [
  'lamp',
  'second-pane',
  'stove',
  'hand',
  'ear',
  'third-pane',
  'bell',
  'nose',
] as const;
export type PintPieceId = (typeof PINT_PIECES)[number];

export interface PintPiece {
  id: PintPieceId;
  name: string;
  /** What she can do from then on, said as it is screwed on and in her list of parts. */
  does: string;
  /** For a pane: how many metres one sees across from then on. */
  wide?: number;
}

/** Something that lies in a layer for whoever comes over it, once for each player. */
export interface PintFind {
  /** Saved with the player. Never change one. For a part of her it is that part. */
  id: string;
  name: string;
  /** Round the middle of the layer. Left out for what is had by meeting it. */
  x?: number;
  z?: number;
  /** What it stands there as until it is taken. */
  model?: string;
  /** What is said as it is had. */
  says: string;
  xp: number;
  /** The part she needs for it, or what must have been found before, and what is said of it without. */
  needs?: PintPieceId;
  after?: readonly string[];
  without?: string;
}

/** Fish that go round and round in a layer, alone or in a school. */
export interface PintSwim {
  kind: Exclude<OutlineId, 'skim'>;
  count: number;
  x: number;
  z: number;
  /** How far the round goes each way, and the seconds that it takes. */
  wide: number;
  deep: number;
  seconds: number;
}

/** A way on from a layer, by a button that shows over it. */
export interface PintWay {
  id: string;
  x: number;
  z: number;
  reach: number;
  label: string;
  /**
   * To another layer; or everybody who is aboard to a spot in a room, round the
   * middle of that. With `leaves` she does not wait for them there.
   */
  to: { layer: string } | { room: string; x: number; z: number; facing: number; leaves?: true };
  needs?: PintPieceId;
  without?: string;
  /** Nobody gets out here but in a suit for so deep, everybody aboard, and what is said to them otherwise. */
  suit?: { grade: number; without: string };
  /** What is said once one is through, if it is no pipe. */
  says?: string;
}

/** One of those that travel together: how long, how far behind the first and how far aside, in metres. */
export interface PintWhale {
  long: number;
  back: number;
  aside: number;
}

/** What goes by on a road of its own: whales, or the great jelly. Where they are follows from the time alone. */
export interface PintWhales {
  /** Seconds from one time that they come to the next, and that they take over the whole of it. */
  every: number;
  takes: number;
  /** A jelly is round, and counts as met by whoever is under it. */
  form?: 'jelly';
  /** Their road over the layer, as corners of a smooth line. */
  road: readonly Corner[];
  pod: readonly PintWhale[];
  /** Fish go after them: within so many metres of one the wait for a bite is this share of what it was. */
  wake: number;
  wait: number;
  /** What is had by the first sight of them, by its id among the finds. */
  find: string;
}

/** Something that stands in a layer: model, x, z, turn in degrees, variant, size. */
export type PintThing = readonly [
  model: string,
  x: number,
  z: number,
  turn?: number,
  variant?: number,
  size?: number,
];

export interface PintLook {
  /** One colour rules it and one breaks it. */
  rules: number;
  breaks: number;
  /** What lies out of the lamp's light. */
  dark: number;
  bed: number;
  patches: number;
  light: { color: number; strength: number };
  soft: { above: number; below: number; strength: number };
  /** What drifts in it: metres a second up, below nothing if it sinks, and how many are in sight. */
  flakes: { colors: readonly number[]; rise: number; count: number };
  /** How much darker than elsewhere it is out of the light: 1 if left out. */
  night?: number;
  /** What gives a light of its own there: where, and how far, in metres. */
  glows?: readonly (readonly [x: number, z: number, radius: number])[];
}

export interface PintSpot {
  x: number;
  z: number;
}

/** One of the light-buoys that burn again once a flame has been brought to them. */
export interface PintBuoy extends PintSpot {
  /** Which version of its model it is once it burns. */
  burns: number;
  /** Kept among what a player has found. Never change one. */
  id: string;
  name: string;
  says: string;
}

/**
 * Sunk light-buoys. Her lamp takes a flame at the pilot or at any buoy that burns, and it
 * lasts for so many seconds from there. A buoy she reaches with it burns, for good for
 * everybody in the layer; and in a layer burns whatever anybody who is there has lit.
 */
export interface PintLights {
  pilot: PintSpot & { reach: number };
  burns: number;
  reach: number;
  /** How far one that burns lights up the sea, in metres, and the wait for a bite in there, as a share of what it was. */
  round: number;
  wait: number;
  xp: number;
  buoys: readonly PintBuoy[];
}

/**
 * Milestones along a road, passed in their order or not at all. For whoever has passed
 * them all, and whoever has found it before, there is something at the end.
 */
export interface PintMiles {
  /** From the farthest to the last before nought. */
  stones: readonly PintSpot[];
  reach: number;
  /** Its variants are the numbers, from one up. */
  model: string;
  ends: PintSpot & { model: string };
  /** The find that is had by getting there, and the way that opens. */
  find: string;
  way: string;
  /** Said at the end to whoever has not passed them all. */
  nothing: string;
}

/** Somewhere that one looks into a room of the city, and is seen from in there. */
export interface PintPeek extends PintSpot {
  id: string;
  reach: number;
  room: string;
  /** Said to whoever is in there. */
  within: string;
}

/**
 * Floats of a net, each as big as a cart. She nudges one, and the bump goes out through all
 * of them as a ring; it carries along whoever is under way where it passes, and leaves
 * whoever lies still where they lie. One bump at a time, for everybody in the layer.
 */
export interface PintCorks {
  model: string;
  variants: number;
  spots: readonly Corner[];
  /** How near one she has to come to nudge it, in metres. */
  touch: number;
  /** Metres a second at which the ring goes out, how far, and how wide it is behind its edge. */
  runs: number;
  goes: number;
  wide: number;
  /** Seconds after it before another begins. */
  rests: number;
  /** Fish come to see: for so many seconds after it has passed, the wait for a bite is this share of what it was. */
  stirs: number;
  wait: number;
  /** The find that is had by being carried so many metres by one bump. */
  ride: number;
  find: string;
}

/**
 * One layer of the deep, as data: a further one is a further entry. It lies on
 * the sea's own map far past the chart, where `planned.ts` has kept it room.
 */
export interface PintLayer {
  id: string;
  name: string;
  /** What is said as she comes down into it. */
  says: string;
  /** The level it is meant for. It keeps nobody out. */
  level: number;
  /** The part that opens it, found in the layer above, and what is said of it without. */
  needs?: PintPieceId;
  without?: string;
  area: AreaId;
  habitat: string;
  x: number;
  z: number;
  /** How far she goes from its middle, in metres. */
  radius: number;
  look: PintLook;
  /** The pale chain on the bed, from where she comes down to one thing after another. */
  chain: readonly Corner[];
  /** What the chain is laid of, one so many metres from the next, and how far off it anything grows. */
  link?: { model: string; every: number; clear: number };
  things: readonly PintThing[];
  /** Where nothing grows: x, z and how far round it. */
  bare?: readonly (readonly [x: number, z: number, radius: number])[];
  /** What grows between: so many of each model, spread by the seed, and none on the chain or on a thing. */
  grows: {
    seed: number;
    models: readonly (readonly [model: string, variants: number, count: number])[];
  };
  finds: readonly PintFind[];
  swims: readonly PintSwim[];
  ways: readonly PintWay[];
  whales?: PintWhales;
  lights?: PintLights;
  miles?: PintMiles;
  peeks?: readonly PintPeek[];
  corks?: PintCorks;
}

/** A room that one gets out into from below, with no door: the way back into her, and what lies in it, on the sea's own map. */
export interface PintHall {
  room: string;
  x: number;
  z: number;
  reach: number;
  /** Said as one comes in, and why somebody is sent up whose boat is gone. */
  says: string;
  sends: string;
  /** How high the floor is, if it is not at the height of the sea. */
  floor?: number;
  /** What the button by the find says. */
  label: string;
  find: PintFind & { x: number; z: number };
}

/** Somewhere at the surface that she goes down from and comes up to. */
export interface PintEntry {
  id: string;
  name: string;
  /** Said of where it is: "at the yard". */
  words: string;
  x: number;
  z: number;
  /** How near one comes for it, on foot or by boat. */
  reach: number;
  /** Where the first lies, which way she looks in degrees, and how far each further one lies from it. */
  lies: { x: number; z: number; facing: number; apart: { x: number; z: number } };
}

export interface HalfPintRules {
  id: string;
  name: string;
  /** Whoever has done this errand has the loan of her for good. */
  errand: string;
  /** The place of her yard, and where one climbs out there, with the way one faces in degrees. */
  yard: { place: string; x: number; z: number; facing: number };
  /** What carries players, as a boat does. Nobody buys it. */
  body: Boat;
  /** The first is at the yard. */
  entries: readonly PintEntry[];
  /** How many of them there may be at once in one sea. */
  most: number;
  /** Fixed steps a second, metres a second, how fast she gathers way and how fast she loses it. */
  steps: number;
  speed: number;
  gathers: number;
  drags: number;
  /** Metres that one sees across by her first window. */
  wide: number;
  pieces: readonly PintPiece[];
  /** The light: its radius, how far off the middle it can be turned, as a share of the window, and how fast. */
  lamp: { radius: number; turns: number; speed: number };
  /** Seconds in the light until a fish stops for it, that it stays, and until it would again. */
  charms: number;
  stays: number;
  rests: number;
  /** A line goes down only under this speed, and a fish within so many metres is the one it is beside. */
  still: number;
  beside: number;
  /** The wait for a bite beside a fish, as a share of what it was. */
  wait: number;
  /** Seconds that a fish which was fished for is not there. */
  back: number;
  /** How far the ear hears, in metres. */
  hears: number;
  /** How near she must be to take something. */
  takes: number;
  layers: readonly PintLayer[];
  halls: readonly PintHall[];
  /** Seconds in which whoever lost the connection under water sits where they sat. */
  keeps: number;
  /** Seconds after which the helm of somebody who is gone passes to the next. */
  helm: number;
}
