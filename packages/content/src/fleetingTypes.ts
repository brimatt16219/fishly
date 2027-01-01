import type { AreaId, Corner, Weather } from './types.ts';

/** One age of the Overnight Wood. */
export interface WoodAge {
  id: 'seed' | 'spring' | 'summer' | 'orchard' | 'winter';
  name: string;
  /** Which water its pond is then. */
  habitat: string;
  /** And which by night, in an age whose nights are wicked. */
  wicked?: string;
  /** Said to everybody there as it begins. */
  begins: string;
}

/**
 * A fish that bites back: outside the bar for a while it takes a piece out of it, and again
 * after a while more. Kept inside for long enough, the bar is whole again.
 */
export interface BiteRules {
  /** Seconds outside the bar until the first piece is gone, and from one to the next. */
  after: number;
  every: number;
  /** How much of the whole bar is in a piece, and the most pieces that can be gone. */
  piece: number;
  most: number;
  /** Seconds inside, without a slip, until it is whole. */
  heals: number;
}

/** The nights of the wood from its summer on. */
export interface WickedRules {
  /** Hours of the clock. */
  from: number;
  until: number;
  bites: BiteRules;
  /** The one who takes hats: how near one has to come, how often he gets away first, and seconds until he takes another. */
  thief: { reach: number; flees: number; every: number };
  words: {
    comes: string;
    there: string;
    goes: string;
    pinched: string;
    fled: string;
    caught: string;
    mine: string;
    dropped: string;
  };
}

/** What is given once: coins, XP and bait. */
export interface FleetingGift {
  coins: number;
  xp: number;
  bait: { id: string; count: number };
}

export interface WoodRules {
  place: string;
  x: number;
  z: number;
  area: AreaId;
  ages: readonly WoodAge[];
  /** What a fish of the wood is worth to it, by its rarity. */
  worth: Readonly<Partial<Record<string, number>>>;
  /** The root takes these rarities all at once. Any rarer one is let go by itself, out of the bag. */
  takes: readonly string[];
  /** What an age needs, at least and at most, and how many hours of giving like that of the age before it is to take. */
  needs: { least: number; most: number; hours: number };
  /** An age lasts at least and at most so many hours, by the clock on the wall. */
  lasts: { least: number; most: number };
  root: { x: number; z: number; reach: number };
  tally: { x: number; z: number; reach: number };
  /** XP for each point given. */
  xp: number;
  /** What a player gets, once each, as so much of theirs in all has gone into the wood. */
  thanks: readonly (FleetingGift & { at: number; says: string })[];
  words: { given: string; none: string; tended: string };
  wicked: WickedRules;
}

export interface BowlRules {
  area: AreaId;
  habitat: string;
  /** The stone bowls, each on its island. */
  bowls: readonly { id: string; place: string; x: number; z: number; base: number }[];
  /** Out to its rim, and to the edge of its water, and how high that stands over its foot when full. */
  rim: number;
  inner: number;
  tall: number;
  reach: number;
  weathers: readonly Weather[];
  /** Hours of the clock: for a dry bowl to fill, for a full one to run dry, and with the stopper in. */
  fills: number;
  drains: number;
  kept: number;
  /** The least there must be in it for a fish, of 1. */
  least: number;
  words: { fills: string; plugged: string; dries: string; dry: string; near: string };
}

export interface DoubtfulRules {
  room: string;
  area: AreaId;
  habitat: string;
  /** Where it may stand, one spot for each night. */
  spots: readonly Corner[];
  hours: { from: number; to: number };
  weathers: readonly Weather[];
  /** Hours before the morning at which it is said that it will go. */
  warns: number;
  /** A boat goes into the fog this near to it. */
  enters: number;
  /** Where the boat comes out in its room, and how far from the middle of that it goes out again. */
  arrives: { x: number; z: number; facing: number };
  leaves: number;
  /** How far from its spot a boat lies that has sailed out of it. */
  outside: number;
  plate: { x: number; z: number; reach: number };
  /** Rarities of a fish that is laid on the plate. */
  takes: readonly string[];
  /** What lies there the next time, for each time that somebody was thought of. The last goes on for ever. */
  answers: readonly (FleetingGift & { note: string })[];
  words: {
    far: string;
    in: string;
    out: string;
    warns: string;
    gone: string;
    laid: string;
    none: string;
    waits: string;
  };
}

export interface BrightRules {
  room: string;
  area: AreaId;
  weather: Weather;
  /** Where it stands on the ground of Lanternquay. */
  foot: { x: number; z: number };
  /** Hours of the clock that each light lasts. */
  turns: number;
  lights: readonly { habitat: string; name: string; colours: readonly number[]; says: string }[];
  words: { shows: string; fades: string };
}

export interface FleetingRules {
  wood: WoodRules;
  bowls: BowlRules;
  doubtful: DoubtfulRules;
  bright: BrightRules;
}

/**
 * What a player does at one of these places, for a step that asks for it. In Copperwood
 * (`copper.ts`): put an ear to a tree, say rightly which is struck next, or stand by it as it is. At
 * Fort Pretend (`forts.ts`): hit a ring, or be there as the kettle boils.
 * At Everybody's Evening (`evening.ts`): begin a part, or play as all eight sound.
 * At Brushwork Cove (`brushwork.ts`): help to free a bone, or be there as an animal comes up.
 * On the Long Way Down (`lines.ts`): be first at the sea, or be passed by the old pike.
 * Under the Half-Pint: be carried by a bump of the Corks (`halfPintCorks.ts`).
 * On Longwhile (`longwhile.ts`): pull the great lever, saw a hole in the ice, ride up in the Works.
 * On Thunderhearth (`thunderhearth.ts`): raise the great rod, ring the whole tune.
 * Under Glowering (`glowering.ts`): bring light to a door, give one's crystal a colour, take it home.
 * On the sea of clouds: bring in a sheet of the inn (`danglesPunts.ts`).
 */
export const ACTS = [
  'let-go',
  'stopper',
  'hat',
  'plate',
  'listen',
  'guess',
  'struck',
  'ring-hit',
  'tea',
  'part',
  'all-parts',
  'bone',
  'beast',
  'plug',
  'tune',
  'dress',
  'haul',
  'map',
  'chest',
  'build',
  'set-light',
  'first-at-sea',
  'let-by',
  'weigh',
  'corks',
  'sheet',
  'answer',
  'count',
  'card',
  'daft',
  'lever',
  'saw',
  'works',
  'raise',
  'tune',
  'chain',
  'colour',
  'crystal',
  'lesson-signs',
  'lesson-kettle',
  'lesson-stars',
  'lesson-unwritten',
] as const;
export type ActId = (typeof ACTS)[number];
