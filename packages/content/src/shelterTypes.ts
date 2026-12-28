import type { Corner } from './types.ts';

/**
 * The Lie-Down of Lanternquay (task 5.52): a shed that fills with tired sea animals, one
 * from every hunt that a player helps in, and something small that is walked home on dry
 * land (a step `lead` of a quest). `shelter.ts` holds both.
 */

/** Something that is said on the way home, once so much of the way is behind them, from 0 to 1. */
export interface LeadWord {
  at: number;
  line: string;
}

/**
 * Walk something small home. It waits at `from`, comes along at the player's heel once it is
 * asked to, and must not get wet: whoever wades or swims, or gets into a boat, finds it back
 * where it waited. That is the whole of the rule, and it costs nothing but the way.
 */
export interface LeadTask {
  by: 'lead';
  /** What it is called, as in "Clamp is waiting". */
  name: string;
  /** The model of it. */
  model: string;
  /** What the button says that has it come along. */
  label: string;
  from: { x: number; y: number; z: number; turn: number };
  to: { x: number; z: number; reach: number };
  /** The goal line once it comes along. */
  along: string;
  /** What it says on the way, the first first. */
  says: readonly LeadWord[];
  /** What is read once it has got wet. */
  wet: string;
  /** What is read as it comes home. */
  reads?: readonly string[];
}

/** One tired animal: who it is, what it saw, and what is on its bed before it comes. */
export interface Lodger {
  /** The hunt it comes from. There is one for each. */
  hunt: string;
  /** What it is, for the list on the wall. */
  name: string;
  /** What it says to whoever listens. Its model is `tired-<hunt>`, in the pack of the room. */
  line: string;
  /** What the label on its bed says until it is there. It never says which hunt. */
  label: string;
}

export interface ShelterRules {
  /** The room they lie in, by its id. */
  room: string;
  name: string;
  /** Where it is, in words, for whoever has just been followed by somebody. */
  where: string;
  /** Out in the world: before its door. */
  door: Corner;
  /** The beds, round the room's middle, in the order of `lodgers`, and which way each is turned, in degrees. */
  beds: readonly { x: number; z: number; turn: number }[];
  /** How near one stands to a bed to hear who is in it. */
  reach: number;
  /** The list on the wall, round the room's middle. */
  list: { x: number; z: number; reach: number };
  lodgers: readonly Lodger[];
}
