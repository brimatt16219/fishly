import type { HuntThing } from '@fishly/content';
import type { HuntPlayer, HuntRun } from '../run.ts';

/** What a great fish is about, as all see it. */
export type HuntMood =
  /** Not here yet: its news is out. */
  | 'coming'
  | 'swims'
  | 'sleeps'
  | 'draws'
  | 'yawns'
  | 'shuts'
  | 'under'
  | 'up'
  | 'rings'
  /** The ship: it strikes its bell, listens, and opens its mouth. */
  | 'drifts'
  | 'calls'
  | 'listens'
  | 'opens'
  /** The house goes its way, and so does the light under the ice, which stops to look up. */
  | 'walks'
  | 'looks'
  /** With its crust on, and with it off. */
  | 'cools'
  | 'glows'
  /** Its mouth is in the river; a mouthful is on its way down. */
  | 'drinks'
  | 'gulps'
  /** It pulls at the town, is about to lean on it, and has slipped every line. */
  | 'pulls'
  | 'leans'
  | 'slips'
  /** It is over. */
  | 'lands'
  | 'leaves';

/** What it is about while lines hold. */
const HOLDING: ReadonlySet<HuntMood> = new Set([
  'yawns',
  'up',
  'opens',
  'glows',
  'gulps',
  'pulls',
  'leans',
]);
export const holdsLines = (mood: HuntMood): boolean => HOLDING.has(mood);

/** What pages are told of the one thing a hunt has to itself, besides its mood. */
export interface ThingSight {
  /** Lights at first, meetings won, strokes of its bell or on the anvils, mouthfuls poured, or ropes needed. */
  count: number;
  /** By their place in its list: lights off the chain, lit windows, the anvil struck last, or ropes that are held. */
  taken: readonly number[];
  /** Metres along its way of the next place where there will be something to do, or 0. */
  next: number;
}

/**
 * The rule that only one hunt has. A new kind is a class of its own in this
 * folder, a name in `HuntThing`, and a picture on the page
 * (`apps/client/src/hunts`).
 */
export abstract class Thing<Rules extends HuntThing = HuntThing> {
  protected readonly run: HuntRun;
  protected readonly rules: Rules;

  constructor(run: HuntRun, rules: Rules) {
    this.run = run;
    this.rules = rules;
  }

  /** It has just come. */
  abstract begin(now: number): void;
  abstract tick(now: number): void;

  /** Its strength is gone. */
  tired(now: number): void {
    this.run.finish(true, now);
  }

  /** Its time is up. It may go now, or has to finish something first. */
  get mayLeave(): boolean {
    return true;
  }

  /** It is over, and there is still something to see. */
  after(_now: number): void {}

  /** Somebody does its other work. Whether it counted, or nothing if there is none to do just now. */
  work(_player: HuntPlayer, _now: number): boolean | undefined {
    return undefined;
  }

  /** What a bobber at a spot has hold of, for the form `each`: a number of its own, or nothing. */
  hold(_x: number, _z: number, _now: number): number | undefined {
    return undefined;
  }

  /** Somebody has hooked one of them, and it is off; or it has got away and is back. */
  take(_one: number): void {}
  giveBack(_one: number): void {}

  get sight(): ThingSight {
    return { count: 0, taken: [], next: 0 };
  }
}
