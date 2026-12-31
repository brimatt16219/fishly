import type { AreaId, Season, TimeOfDay, Weather } from './types.ts';

/** The shapes of fish that are seen in the water, and what decides which water has them. */

/**
 * What a fish looks like from above, through water. Several fish share each. A
 * great one is any of the biggest in its water, whatever its shape. A skimmer
 * is of no water's own fish: it is what only a diving bird brings up (`bird.ts`).
 */
export const OUTLINE_IDS = ['fry', 'fish', 'ribbon', 'round', 'great', 'skim'] as const;
export type OutlineId = (typeof OUTLINE_IDS)[number];

export interface Outline {
  id: OutlineId;
  /** In a line of the book, after "From above it is". */
  name: string;
  /** Said to a player whose bobber came down beside one. */
  turns: string;
  /** Nose to tail as it is drawn, in metres. Larger than life, to be made out at all. */
  length: number;
  /** Metres a second, as it goes about. */
  speed: number;
  /** The quickest it goes round its beat, in radians a second, if quicker than others do. */
  round?: number;
  /** How far from the middle of its beat it goes, in metres. In a small pool, less. */
  roam: { least: number; most: number };
  /** How wide a school of them is, in metres. */
  spread: number;
  /** How near its middle a bobber has to come down, in metres. */
  near: number;
}

/** What a page may know of the fish that swim about: what they look like and how they move. */
export interface PasserRules {
  outlines: readonly Outline[];
}

/** Where an outline likes to be: by a shore, far from any, under a dock, or where water falls in. */
export type Haunt = 'edge' | 'open' | 'shade' | 'fall';

/** How many there are, when, and what a cast beside one is worth. Server only. */
export interface PasserOdds {
  /** Waters with none, by habitat, and why. */
  without: Readonly<Record<string, string>>;
  /** Singles and schools about a player at a time, in ordinary weather. */
  about: { usual: number; least: number; most: number };
  /**
   * Waters so clear and still that one sees whom one casts for, by habitat: so many about a player,
   * and a cast beside one draws its fish so many times as much.
   */
  clear: Readonly<
    Record<string, { about: { usual: number; least: number; most: number }; draw: number }>
  >;
  /** By what the hour, the weather and the season multiply that. 1 if left out. */
  stir: {
    time: Readonly<Partial<Record<TimeOfDay, number>>>;
    weather: Readonly<Partial<Record<Weather, number>>>;
    season: Readonly<Partial<Record<Season, number>>>;
  };
  /** Of those that come, the share that are great, where the water has great fish. */
  great: number;
  /** How often each comes as a school, and of how many. An outline left out swims alone. */
  schools: Readonly<Partial<Record<OutlineId, { share: number; least: number; most: number }>>>;
  haunts: Readonly<Record<OutlineId, readonly Haunt[]>>;
  /** Seconds each stays, and until another comes in its place. */
  lasts: { least: number; most: number };
  rest: { least: number; most: number };
  /** One is seen, and told of, by players within this many metres. */
  told: number;
  /** A boat under way sends off what is within so many metres of its side. */
  boat: number;
  /** The fish it stands for are this many times as likely, beside the others of their rarity. No rarity gets likelier. */
  draw: number;
  /** What the wait is multiplied by. The shortest wait counts, as everywhere. */
  wait: number;
  /** Of a great one alone: temporary luck, and how much likelier a Giant is. */
  greatGives: { luck: number; giants: number };
  /** The least a fish may weigh at its heaviest to be one of a water's great ones, in kilograms, and the most of them. */
  greatFrom: { kg: number; most: number };
  /** Where water falls into water. */
  falls: readonly { x: number; z: number }[];
}

/** Which species an outline may be, in one water. */
export type Kinds = Readonly<Partial<Record<OutlineId, readonly string[]>>>;

/** A water, by its area and its habitat. */
export interface WaterName {
  area: AreaId;
  habitat: string;
}

/** Hunters and prey: which fish live on others, and what a school of those is worth to them. */
export interface HunterRules {
  /** The outlines a species eats, by its id. */
  eats: Readonly<Record<string, readonly OutlineId[]>>;
  /** How many times likelier a hunter bites beside a school of its prey. */
  likelier: number;
  /** Within this many metres of the bobber, from the middle of the school. */
  within: number;
  /** How many times as often a great outline comes by where a school is about. */
  comes: number;
}
