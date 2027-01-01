import type { AreaId, Boat, Corner, Weather } from './types.ts';

/**
 * Something that carries players along a way of its own (task 5.17): the cars of the
 * Ninepenny Line and the rafts of the Long Way Down. A way is a row of legs, out in the
 * sea or in a room of an inside. The rules are in `packages/shared/src/line.ts`.
 */
export const LINE_IDS = [
  'ninepenny-line',
  'long-way-down',
  'pumice-run',
  'glow-cart',
  'glow-raft',
] as const;
export type LineId = (typeof LINE_IDS)[number];

export interface LineLeg {
  id: string;
  /** Said as they come into it, and `says` with it. Nothing is said of one that only goes on. */
  name?: string;
  says?: string;
  /** The room it is in, or out in the world. */
  room?: string;
  /** In the sea's metres, a corner about every metre, the way it goes. */
  path: readonly Corner[];
  /** How high what goes along it lies. */
  y: number;
  /** What comes after it, by its id. Of two, which one it is goes by how they lean: left, then right. */
  next: readonly string[];
  /** What each side of a fork at its end is called. */
  sides?: readonly [left: string, right: string];
  /** Where whoever gets off on it is put down, if not at the start. */
  off?: { x: number; z: number };
  /** It ends elsewhere than the last leg does: where those are who arrive by it, and what is said. */
  arrives?: readonly { x: number; z: number }[];
  ends?: string;
}

/** Something that hangs beside the way, to be snatched in passing. */
export interface LineHook {
  id: string;
  name: string;
  leg: string;
  /** Metres along that leg. */
  at: number;
  /** Where it hangs, in the sea's metres. */
  x: number;
  y: number;
  z: number;
}

/**
 * Something that comes after a raft while the river is high (`packages/shared/src/chase.ts`). All
 * along the way the quick water goes by one side of a stone. Whoever leans that way draws ahead.
 */
export interface ChaseRules {
  /** While it does this the river is high, and for so many hours of the clock after. */
  weathers: readonly Weather[];
  after: number;
  /** Where it is first seen, and the leg that one has to come into before it. */
  from: { leg: string; s: number };
  to: string;
  /** Metres a second, for as long as it lasts. */
  speed: number;
  /** Metres from one stone to the next, from the start of a leg to the first, and from the last to its end. */
  every: number;
  first: number;
  last: number;
  /** Metres that it is behind at the start, and at most. */
  lead: number;
  most: number;
  /** Metres a second by which it draws nearer, and in the last leg before the end. */
  closes: number;
  pushes: { leg: string; closes: number };
  /** Metres won in the quick water, and lost against a stone. */
  gains: number;
  loses: number;
  /** What the first time of a day is worth, and every other, in minutes of what a player of that level earns. */
  pays: { first: number; again: number };
  words: {
    /** On the button at the landing for whoever wants none of it. */
    quiet: string;
    /** Said at the landing while the river is high. */
    high: string;
    comes: string;
    how: string;
    howTouch: string;
    first: string;
    passed: string;
    /** No line goes out while it lasts. */
    line: string;
  };
}

export interface LineRules {
  id: LineId;
  name: string;
  place: string;
  area: AreaId;
  /** How many go at once. */
  cars: number;
  /** What riders stand on, as a boat has it. */
  body: Boat;
  /** Metres a second. */
  speed: number;
  /** Seconds it waits for others once somebody is aboard. */
  waits: number;
  /** Metres it keeps from the one ahead. */
  gap: number;
  /** Where one gets on, where one is put down who gets off, and where those are who arrive. */
  board: { x: number; z: number; reach: number };
  off: { x: number; z: number };
  arrives: readonly { x: number; z: number }[];
  /** Where on land that is, if one gets on under the ground. */
  out?: { x: number; z: number };
  legs: readonly LineLeg[];
  /** Seconds that the brake holds at most, if it has one. */
  brake?: number;
  /** What may come after it, if anything does. */
  chase?: ChaseRules;
  /** How far before a fork one may begin to lean, in metres. */
  leans?: number;
  hooks: readonly LineHook[];
  /** How near one has to be along the way to snatch what hangs there, in metres. */
  snatch: number;
  words: {
    board: string;
    aboard: string;
    /** Told as it sets off. */
    goes: string;
    /** On the button for getting off, and what is said then. */
    off: string;
    left: string;
    arrives: string;
    /** A line that is still out as the water ends. */
    ends: string;
    /** It stands because somebody has a fish on. */
    fish: string;
    /** It stands because another is ahead. */
    behind: string;
    /** All of them are out. */
    none: string;
  };
}
