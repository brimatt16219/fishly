import type { OutlineId } from './passerTypes.ts';
import type { AreaId, Boat, Corner } from './types.ts';

/** The forms of the Half-Pint, a boat the size of a bath that dives (`halfPint.ts`). */

/** The parts that are found for her, in the order in which they are met. Saved with the player: never change one. */
export const PINT_PIECES = ['lamp', 'second-pane', 'stove', 'hand', 'ear', 'third-pane'] as const;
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
  /** The part she needs for it, and what is said of it without. */
  needs?: PintPieceId;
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
}

/** One of those that travel together: how long, how far behind the first and how far aside, in metres. */
export interface PintWhale {
  long: number;
  back: number;
  aside: number;
}

/** Whales on their road. Where they are follows from the time alone. */
export interface PintWhales {
  /** Seconds from one time that they come to the next, and that they take over the whole of it. */
  every: number;
  takes: number;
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
  things: readonly PintThing[];
  /** What grows between: so many of each model, spread by the seed, and none on the chain or on a thing. */
  grows: {
    seed: number;
    models: readonly (readonly [model: string, variants: number, count: number])[];
  };
  finds: readonly PintFind[];
  swims: readonly PintSwim[];
  ways: readonly PintWay[];
  whales?: PintWhales;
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
  /** The banker's hall: the way back into her out of its pool, and what lies in it, on the sea's own map. */
  hall: {
    room: string;
    x: number;
    z: number;
    reach: number;
    find: PintFind & { x: number; z: number };
  };
  /** Seconds in which whoever lost the connection under water sits where they sat. */
  keeps: number;
  /** Seconds after which the helm of somebody who is gone passes to the next. */
  helm: number;
}
