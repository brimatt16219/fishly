/**
 * The shape of every piece of game data. Nothing here runs: these are the
 * forms that the data files fill in, and `validate.ts` checks what the type
 * checker cannot, such as ranges and names that must match.
 *
 * The data is in two halves. The public half is what a browser downloads:
 * names, looks and what a shop or catch card shows. The secret half says how
 * and when a fish is caught, and only the server reads it, because the book
 * is meant to reveal that as a player masters each fish.
 */

export const RARITY_IDS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'] as const;
export type RarityId = (typeof RARITY_IDS)[number];

export const AREA_IDS = [
  'lanternquay',
  'coral-steps',
  'mistmere-fen',
  'emberjaw-caldera',
  'frostspire-reach',
  'stormcrown-isles',
  'sunken-choir',
  'godsdeep',
] as const;
export type AreaId = (typeof AREA_IDS)[number];

export const TIMES_OF_DAY = ['dawn', 'day', 'dusk', 'night'] as const;
export type TimeOfDay = (typeof TIMES_OF_DAY)[number];

export const WEATHERS = ['clear', 'rain', 'fog', 'wind', 'storm'] as const;
export type Weather = (typeof WEATHERS)[number];

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export type Season = (typeof SEASONS)[number];

/** How a fish moves along the reel bar. Section 5 of the design bible describes each. */
export const BEHAVIOURS = [
  'drifter',
  'darter',
  'diver',
  'sulker',
  'feinter',
  'circler',
  'leaper',
  'thrasher',
] as const;
export type Behaviour = (typeof BEHAVIOURS)[number];

export const TAIL_SHAPES = ['fork', 'fan', 'point'] as const;
export const FIN_SHAPES = ['sail', 'spikes', 'low'] as const;
export const PATTERN_KINDS = ['none', 'stripe', 'bars', 'spots'] as const;

export const ROD_PATHS = ['main', 'sidegrade', 'quest', 'boss'] as const;
export type RodPath = (typeof ROD_PATHS)[number];

// ---------------------------------------------------------------- public

export interface Rarity {
  id: RarityId;
  name: string;
  /** Whether the fish gets away when reel progress runs out. */
  canEscape: boolean;
  /** XP for a catch is the area's base XP times this. */
  xp: number;
}

/** A kind of water within an area, such as the shallows off a beach. */
export interface Habitat {
  id: string;
  name: string;
}

export interface Area {
  id: AreaId;
  name: string;
  /** The level band a player is expected to spend here. */
  levels: { from: number; to: number };
  /** XP for catching a Common fish here. 0 until the area has fish. */
  baseXp: number;
  /** Empty until the area has fish. */
  habitats: readonly Habitat[];
}

/**
 * Everything that makes one species look the way it does. A fish is never
 * modelled by hand: the client builds it from these numbers.
 *
 * Lengths are shares of the body length unless they say otherwise, so a
 * look keeps its shape when the fish is made bigger or smaller.
 */
export interface FishLook {
  /** Nose to the base of the tail, in metres. */
  length: number;
  /** Height of the body at its tallest, as a share of its length. */
  depth: number;
  /** Thickness at its thickest, as a share of its tallest height. */
  girth: number;
  /** Where along the body it is tallest: 0 is the nose, 1 the base of the tail. */
  peak: number;
  /** 0 is a long pointed snout, 1 a blunt round head. */
  snout: number;
  /** Height where the tail joins, as a share of the tallest height. */
  stalk: number;
  /** Share of the body's height that hangs below its centre line. 0.5 is even. */
  belly: number;
  tail: {
    shape: (typeof TAIL_SHAPES)[number];
    length: number;
    /** How far each half of the tail reaches above and below the centre line. */
    spread: number;
  };
  /** The fin along the back. */
  dorsal: FinLook | null;
  /** The fin under the body, near the tail. */
  anal: FinLook | null;
  /** Length of the side fins behind the head. 0 leaves them off. */
  pectoral: number;
  /** Length of the fin under the belly. 0 leaves it off. */
  pelvic: number;
  /** Eye size as a share of the tallest height. */
  eye: number;
  colors: FishColors;
  pattern: {
    kind: (typeof PATTERN_KINDS)[number];
    color: number;
    /** How many bars, or how thickly spotted from 0 to 1. Unused by the others. */
    amount: number;
  };
}

export interface FinLook {
  shape: (typeof FIN_SHAPES)[number];
  /** Where the fin starts and ends along the body, 0 nose to 1 tail. */
  from: number;
  to: number;
  height: number;
}

/** Colours are written as 0xRRGGBB. */
export interface FishColors {
  back: number;
  side: number;
  belly: number;
  fin: number;
  eye: number;
}

/** The half of a species that a browser may know. */
export interface FishSpecies {
  id: string;
  name: string;
  area: AreaId;
  rarity: RarityId;
  /** What the book says under the silhouette before the fish is caught. */
  hint: string;
  /** Lightest and heaviest ordinary fish, in kilograms. A Tiny or Giant one falls outside. */
  weight: { min: number; max: number };
  /** Coins a merchant pays for one kilogram, before variants. */
  pricePerKg: number;
  look: FishLook;
}

/**
 * Each stat has one job. They are percentages, where 0 is the starter rod,
 * except strength. The formulas in `packages/shared` hold the limits.
 */
export interface RodStats {
  /** Percent shorter wait for a bite. */
  lure: number;
  /** Percent more chance of the rarer tiers. */
  luck: number;
  /** Percent wider bar. */
  control: number;
  /** Percent less movement from the fish. */
  calm: number;
  /** The heaviest fish it can hold, in kilograms. A heavier one bites but is far harder to land. */
  strength: number;
}

export interface Rod {
  id: string;
  name: string;
  description: string;
  path: RodPath;
  /** Where its shop is. `null` for a rod that is not bought. */
  soldIn: AreaId | null;
  /** Coins. 0 for the rod every player starts with. */
  price: number;
  /** The level needed to use it. */
  level: number;
  stats: RodStats;
}

// ---------------------------------------------------------------- secret

/** The half of a species that only the server knows. */
export interface FishSecret {
  /** Which of its area's waters it lives in. */
  habitats: readonly string[];
  /** Its share of catches among fish of the same rarity in the same water. 1 is ordinary. */
  share: number;
  /**
   * When it bites best. A list that is left out means no preference. Outside
   * a listed preference the fish is much less likely, never impossible.
   */
  prefers: {
    time?: readonly TimeOfDay[];
    weather?: readonly Weather[];
    season?: readonly Season[];
  };
  fight: {
    /** One to three, combined. */
    behaviours: readonly Behaviour[];
    /** How fast it moves, from 0 to 1. */
    tempo: number;
    /** How long it keeps fighting, from 0 to 1. */
    stamina: number;
  };
}

export interface CatchOdds {
  /**
   * The chance of each rarity on a plain cast, and the most that luck can
   * raise it to. The plain chances add up to 1.
   */
  tiers: Readonly<Record<RarityId, { chance: number; most: number }>>;
  /** A fish outside one of its preferences has its share multiplied by this. */
  offPreference: number;
}

/**
 * The numbers the catch formulas in `packages/shared` run on. First-pass
 * targets, all of them.
 */
export interface CatchRules {
  /** Seconds before a bite with a starter rod, and the least any rod can reach. */
  wait: { least: number; most: number; floor: number };
  weight: {
    /** Above 1, most fish are nearer the light end of their range. */
    skew: number;
    /** Chance of a Tiny fish, lighter than the species' range. */
    tinyChance: number;
    /** A Tiny fish weighs from this share of the lightest, up to the lightest. */
    tinyLeast: number;
    /** Chance of a Giant fish, heavier than the species' range. */
    giantChance: number;
    /** A Giant fish weighs from the heaviest up to this many times it. */
    giantMost: number;
  };
  /**
   * A fish heavier than the rod's strength still bites, but reel progress
   * fills slower: by (strength / weight) to this power, and never slower
   * than `least`.
   */
  strain: { power: number; least: number };
  /** The most that weather, offerings and events together may multiply luck by. */
  mostTemporaryLuck: number;
  /** XP multiplier for a catch whose progress never dropped. */
  cleanXp: number;
  /** The most that variants together may multiply a sale by. */
  mostSaleMultiplier: number;
}

/** XP from level L to L+1 is `scale * (L + L * L / 100)`, rounded. */
export interface Levels {
  cap: number;
  scale: number;
}

/** All the data, as the checker takes it. */
export interface Content {
  rarities: readonly Rarity[];
  areas: readonly Area[];
  fish: readonly FishSpecies[];
  rods: readonly Rod[];
  secrets: Readonly<Record<string, FishSecret>>;
  odds: CatchOdds;
  rules: CatchRules;
  levels: Levels;
}
