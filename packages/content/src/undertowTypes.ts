import type { AreaId, Corner } from './types.ts';

/** Which voice of the Rehearsal: each has a pipe of its own. */
export const NOTES = ['low', 'middle', 'high'] as const;
export type Note = (typeof NOTES)[number];

interface Spot {
  x: number;
  z: number;
}
type Reached = Spot & { reach: number };

/** The hole that the city left, and its plug. */
export interface PlugRules {
  place: string;
  /** The room with the wall of falling water, and the one under the plug. */
  bowl: string;
  bed: string;
  /** The waters of the wall, from the top down, and that of the bed. */
  falls: readonly string[];
  bedWater: string;
  /** Fish out of the wall that bring the whole chain up, a link for each, whoever lands them. */
  links: number;
  /** Seconds that the plug stays out, and how long before the end it is said. */
  lasts: number;
  warns: number;
  /** What is left of the wait at the wall while it is out, and in the bed. */
  wait: { falls: number; bed: number };
  chain: Reached;
  /** Where whoever is in the bed is set down as the water comes back. */
  lifts: readonly Spot[];
  /** The hole in the bed itself. Whoever can breathe down there may go on through it. */
  drain: Reached;
  /** Where that comes out. */
  drops: Spot;
  words: Readonly<
    Record<'link' | 'ready' | 'out' | 'warns' | 'back' | 'short' | 'suit' | 'through', string>
  >;
}

/** The room under the Nave where one says oneself which voice is loud. */
export interface TuneRules {
  room: string;
  water: string;
  pipes: readonly (Reached & { note: Note; habitat: string })[];
  /** All three at once. */
  chord: string;
  /** Notes that the pool plays after the one that was struck. */
  more: number;
  /** Seconds that a voice is loud, and after which a tune that nobody answers is forgotten. */
  lasts: number;
  forgets: number;
  wait: number;
  words: Readonly<Record<'asks' | 'wrong' | 'chord' | 'over' | Note, string>>;
}

export interface FleetShip {
  id: string;
  name: string;
  /** The middle of its hull, and where its capstan stands on the landing before it. */
  x: number;
  z: number;
  capstan: Reached;
  /** Its own water, in the sea's metres: what is in it depends on the deck that is down there. */
  outline: readonly Corner[];
  /** The deck that is at the water when the room opens. */
  deck: number;
}

/** Ships that stand on their sterns, and are hauled up and down by whoever fishes at them. */
export interface FleetRules {
  room: string;
  /** Between the ships. */
  water: string;
  decks: readonly { habitat: string; name: string }[];
  ships: readonly FleetShip[];
  /** What each water of theirs is while all three show the same deck, for so many seconds. */
  dressed: string;
  lasts: number;
  /** For so many seconds after a haul a ship stays where it is if somebody else has a line there. */
  rests: number;
  wait: number;
  words: Readonly<Record<'dressed' | 'over' | 'others' | 'hauled', string>>;
}

/**
 * The places round the Sunken Choir (task 5.26): the Plughole, the Rehearsal and the
 * Upright Fleet. The room decides all of it (`packages/shared/src/undertow.ts`).
 */
export interface UndertowRules {
  area: AreaId;
  plug: PlugRules;
  tune: TuneRules;
  fleet: FleetRules;
}
