import type { AreaId } from './types.ts';

/** The kinds of shadow over Skyglass Flats and under the ice of the Rime Lake. Each is an outline that several fish share. */
export const SHADOW_KINDS = ['dart', 'leaf', 'kite', 'hulk'] as const;
export type ShadowKindId = (typeof SHADOW_KINDS)[number];

/** What everybody can see of one kind of shadow, and what it minds. */
export interface ShadowKind {
  id: ShadowKindId;
  /** The water a cast is in that this kind has turned to: which fish it can be. */
  habitat: string;
  /** Nose to tail, and how wide, in metres. */
  length: number;
  width: number;
  /** Metres a second as it cruises. */
  speed: number;
  /** Metres of one straight stretch of its way. */
  leg: { least: number; most: number };
  /** Seconds it hangs still between two stretches. */
  rests: { least: number; most: number };
  /** How far ahead of its nose it sees a bobber land, in metres, and over how many degrees to each side. */
  sees: number;
  half: number;
  /** A bobber that lands nearer than this frightens it away. */
  spooked: number;
  /** Somebody walking within this keeps it off; somebody running within `bolts` sends it fleeing. */
  wary: number;
  bolts: number;
}

/**
 * The shadows of Skyglass Flats. The page draws them, and marks a cast that one
 * would turn to by the same rule as the room has. Which fish a shadow is, nobody
 * knows, the room included, until somebody's cast has been taken.
 */
export interface ShadowRules {
  /** The place they are at, and the area its waters are in. */
  place: string;
  area: AreaId;
  /** The water there for a cast that no shadow turns to. */
  habitat: string;
  /** They keep within this of the place's middle, in metres. */
  within: number;
  /** Circles they swim round, from the place's middle. */
  avoid: readonly { x: number; z: number; radius: number }[];
  kinds: readonly ShadowKind[];
  /** Metres a second from which walking through the water is running. */
  running: number;
  /** How fast one flees, in metres a second, and how far at least. */
  flees: { speed: number; far: number };
}

/** How many shadows there are and how often. Server only. */
export interface ShadowOdds {
  /** With one player there, for each one more, and at most. */
  count: { least: number; each: number; most: number };
  /** Seconds until another comes for one that was taken or fled over the edge. */
  back: { least: number; most: number };
  /** How often each kind comes, against the others. */
  shares: Readonly<Partial<Record<ShadowKindId, number>>>;
  /** What the wait for a bite is multiplied by with a shadow on its way, and without. */
  wait: number;
  blind: number;
  /** Players within this of the place's middle are told of them, in metres. */
  told: number;
}

/** The Low Hold: the way in and out of it, and the lamp. */
export interface HoldRules {
  /** Its id among the hidden places, whose button is the hatch. */
  hidden: string;
  /** A key lies in one of a player's first so many buried chests: which one is their own luck. */
  sure: number;
  /** What the hatch says to whoever has no key. */
  locked: string;
  /** What is read when the key turns up under a chest's coins. */
  found: readonly string[];
  /** Where a player comes in, and the ladder they climb out by, in the sea's metres. */
  entrance: { x: number; z: number; facing: number };
  ladder: { x: number; z: number; reach: number };
  /** Where they are put when they come out. */
  out: { x: number; z: number };
  area: AreaId;
  /** Its water on the map, and what it is to somebody whose lamp is lit or out. */
  habitat: string;
  lit: string;
  dark: string;
}
