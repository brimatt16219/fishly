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
  /** Lightning is about to find it. */
  | 'hums'
  /** No lamp burns; it lies at one, and cannot decide between two. */
  | 'dark'
  | 'basks'
  | 'dithers'
  /** It sits in a pool, hauls itself up to the next, and lets itself down. */
  | 'sits'
  | 'climbs'
  | 'slides'
  /** It is a ship, and it is not. */
  | 'poses'
  | 'gapes'
  /** A line of robes goes by, to a drum. */
  | 'marches'
  /** It lies at one of its marks, and is on its way to another. */
  | 'lies'
  | 'sinks'
  /** Rays come down out of the air; then they lie there and cool. */
  | 'falls'
  /** Two of them at it, and one is about to give the other a bite. */
  | 'bickers'
  | 'feeds'
  /** It goes its way, begins to sway, and rolls over. */
  | 'lumbers'
  | 'sways'
  | 'rolls'
  /** It goes along with whoever leads it, and swings out again. */
  | 'follows'
  | 'strays'
  /** It plays with a line, takes it down, and is on it. */
  | 'nibbles'
  | 'bites'
  | 'hauls'
  /** It is over. */
  | 'lands'
  | 'leaves';

/** What it is about while lines hold. */
const HOLDING: ReadonlySet<HuntMood> = new Set([
  'yawns',
  'up',
  'glows',
  'gulps',
  'pulls',
  'leans',
  'hums',
  'basks',
  'dithers',
  'sits',
  'gapes',
  'lies',
  'bickers',
  'feeds',
  'lumbers',
  'sways',
  'rolls',
  'follows',
  'strays',
  'hauls',
]);
export const holdsLines = (mood: HuntMood): boolean => HOLDING.has(mood);

/** What pages are told of the one thing a hunt has to itself, besides its mood. */
export interface ThingSight {
  /** Lights or robes at first, meetings won, strokes on the anvils, mouthfuls poured, ropes or lines needed, strikes so far, lamps lit, pools climbed, or bells rung. */
  count: number;
  /** By their place in its list: lights off the chain, robes with nobody in them, lit windows, the anvil struck last, ropes that are held, lamps that burn, or marks it is not at. Or numbers of its own (`quarrel.ts`, `sides.ts`). */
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

  /**
   * A line was thrown at it while it holds none. What the player is told of that, if there is
   * more to say than that it does not hold.
   */
  touched(_now: number): string | undefined {
    return undefined;
  }

  /**
   * A line gets to it that was let down so far, as a share of what there is. What its thrower
   * is told if it finds nothing there; without anything it holds.
   */
  misses(_out: number | undefined): string | undefined {
    return undefined;
  }

  /** Somebody's line has just taken hold. */
  hooked(_player: HuntPlayer, _now: number): void {}

  /** Somebody has pulled off so much of its strength. What is left of it all. */
  drain(_player: string, amount: number): number {
    return Math.max(0, this.run.strength - amount);
  }

  /** It is over, and there is still something to see. */
  after(_now: number): void {}

  /** Somebody does its other work. Whether it counted, or nothing if there is none to do just now. */
  work(_player: HuntPlayer, _now: number): boolean | undefined {
    return undefined;
  }

  /** What a bobber at a spot has hold of, for the form `each`: a number of its own, or nothing. `player` threw it. */
  hold(_x: number, _z: number, _now: number, _player?: string): number | undefined {
    return undefined;
  }

  /** Somebody has hooked one of them, and it is off; or it has got away and is back. */
  take(_one: number): void {}
  giveBack(_one: number): void {}

  get sight(): ThingSight {
    return { count: 0, taken: [], next: 0 };
  }
}
