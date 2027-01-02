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

import type { CardRules, DaftRules, RootWindowRules } from './askTypes.ts';
import type { BreathRules } from './bellowsTypes.ts';
import type { BillRules } from './billTypes.ts';
import type { BirdOdds, BirdRules } from './birdTypes.ts';
import type { Boss, BossSecret } from './bossTypes.ts';
import type { CandleRules } from './candlemouth.ts';
import type { CaveRules } from './caveTypes.ts';
import type { ChoirRules, Song } from './choirTypes.ts';
import type { ComfortRules } from './comfortTypes.ts';
import type { CrewId, CrewRules, HaggleRules, ParrotRules } from './crewTypes.ts';
import type { CupRules } from './cupTypes.ts';
import type { DailyRules } from './dailyTypes.ts';
import type { PuntRules } from './danglesPunts.ts';
import type { DanglesRules } from './danglesTypes.ts';
import type { DaylightRules } from './daylightTypes.ts';
import type { DraughtsRules } from './draughts.ts';
import type { DreamRules } from './dreamTypes.ts';
import type { DriftRules } from './driftTypes.ts';
import type { Drink } from './drinks.ts';
import type { DuskquillRules } from './duskquill.ts';
import type { BedRules, Blown, KilnRules, KiteRules } from './emberTypes.ts';
import type { EnoughRules, GoldOdds } from './enoughTypes.ts';
import type { HoldRules, ShadowOdds, ShadowRules } from './farTypes.ts';
import type { Festival, YearDay } from './festivalTypes.ts';
import type { ActId, FleetingRules } from './fleetingTypes.ts';
import type { FrostOdds, FrostRules } from './frostTypes.ts';
import type { FurnitureRules } from './furnitureTypes.ts';
import type {
  AltarRules,
  BenchRules,
  Enchant,
  GearGives,
  KeyThing,
  NetRules,
  Part,
  Recipe,
  Relic,
  StockRules,
  TrapRules,
  WeekRules,
} from './gearTypes.ts';
import type { GlideRules } from './gliders.ts';
import type { GloweringRules } from './glowering.ts';
import type { DeepRules, LedgeRules } from './godsdeepTypes.ts';
import type { GrabOdds, GrabRules } from './grabTypes.ts';
import type { GuestRules } from './guests.ts';
import type { GuildRules } from './guildTypes.ts';
import type { HalfMadeRules } from './halfMadeTypes.ts';
import type { HalfPintRules } from './halfPintTypes.ts';
import type { HallGuest, PrizeChoice } from './hallGuests.ts';
import type { HandRules } from './handActs.ts';
import type { HarbourRules, MachineId } from './harbourTypes.ts';
import type { HazardRules } from './hazardTypes.ts';
import type { HomeRules } from './homeTypes.ts';
import type { HuntRules, HuntSecret } from './huntTypes.ts';
import type { Inside } from './insideTypes.ts';
import type { JarRules } from './jar.ts';
import type { LampRules } from './lampTypes.ts';
import type { LateRules } from './lateTypes.ts';
import type { LendingRules } from './lendingTypes.ts';
import type { LineRules } from './lineTypes.ts';
import type { LongwhileRules } from './longwhile.ts';
import type { Dye } from './maps/dyes.ts';
import type { MarketRules } from './marketTypes.ts';
import type { OnceRules } from './onceFish.ts';
import type { FruitId } from './orchard.ts';
import type { LockRules } from './overlock.ts';
import type { HunterRules, OutlineId, PasserOdds, PasserRules } from './passerTypes.ts';
import type { CaseRules, PersuadeRound, Persuasion } from './persuadeTypes.ts';
import type { PetRules } from './petTypes.ts';
import type { JobRules, PostRules, RoundRules, Town } from './postTypes.ts';
import type { PourRules } from './pourTypes.ts';
import type { RideTask, Standing } from './rideTypes.ts';
import type { RingRules, SailCourse } from './ring.ts';
import type { LeadTask } from './shelterTypes.ts';
import type { Companion, HourLook, SkinPicture } from './skinTypes.ts';
import type { CrustRules } from './slagwaterTypes.ts';
import type { SocialRules } from './socialTypes.ts';
import type { StormDeed, StormRules } from './stormTypes.ts';
import type { SwallowRules } from './swallowTypes.ts';
import type { RainClock } from './swelterTypes.ts';
import type { Hints, OnceGift, Pose, Reply, Say, SomeFish, Topics } from './talkTypes.ts';
import type { TempleRules } from './templeTypes.ts';
import type { ThunderhearthRules } from './thunderhearth.ts';
import type { CompanyRules } from './together.ts';
import type { Follower, Inn, Knower, Walker } from './townTypes.ts';
import type { ToyRules } from './toys.ts';
import type { RaftmarketRules, StallRules, StopclockRules, WeighhouseRules } from './tradeTypes.ts';
import type { TravelRules } from './travellers.ts';
import type { TrialTask } from './trialTypes.ts';
import type { UndertowRules } from './undertowTypes.ts';
import type { UnlandedRules } from './unlandedTypes.ts';
import type { ArchesRules, DawdlerRules } from './wanderTypes.ts';
import type { WornShape, WornThing } from './wornTypes.ts';

export type * from './askTypes.ts';
export type * from './billTypes.ts';
export type * from './birdTypes.ts';
export type * from './comfortTypes.ts';
export type * from './crewTypes.ts';
export type * from './cupTypes.ts';
export type * from './danglesTypes.ts';
export type * from './daylightTypes.ts';
export type * from './dreamTypes.ts';
export type * from './frostTypes.ts';
export type * from './grabTypes.ts';
export type * from './homeTypes.ts';
export type * from './insideTypes.ts';
export type * from './lampTypes.ts';
export type * from './persuadeTypes.ts';
export type * from './petTypes.ts';
export type * from './postTypes.ts';
export type * from './rideTypes.ts';
export type * from './shelterTypes.ts';
export type * from './swelterTypes.ts';
export type * from './templeTypes.ts';
export type * from './tradeTypes.ts';
export type * from './trialTypes.ts';
export type * from './wanderTypes.ts';

export const RARITY_IDS = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'mythic',
  'exotic',
  'prismatic',
  'secret',
  'divine',
] as const;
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
  'open-sea',
  'room-below',
  'scullery',
  'mistmere-within',
  'emberjaw-within',
  'low-harbour',
  'undersold',
  'the-swallow',
  'candlemouth',
  'half-pint',
  'hearsay',
  'pot-luck',
  'off-the-top',
  'near-isles',
  'midway-isles',
  'far-isles',
  'ember-isles',
  'late-isles',
  'lending-rocks',
  'undertow',
  'swelter',
  'old-daylight',
  'the-dangles',
  'lashings',
  'unpaid-bill',
  'great-fish',
  'one-root',
  'wayfarers',
  'high-days',
] as const;
export type AreaId = (typeof AREA_IDS)[number];

export const TIMES_OF_DAY = ['dawn', 'day', 'dusk', 'night'] as const;
export type TimeOfDay = (typeof TIMES_OF_DAY)[number];

/** The weathers that come all the time, and are forecast. */
export const ORDINARY_WEATHERS = ['clear', 'rain', 'fog', 'wind', 'storm'] as const;
export type OrdinaryWeather = (typeof ORDINARY_WEATHERS)[number];
/** Spectacles that come seldom, bring luck, and are never forecast. */
export const RARE_WEATHERS = ['rainbow', 'eclipse', 'stars', 'aurora'] as const;
export type RareWeather = (typeof RARE_WEATHERS)[number];
export const WEATHERS = [...ORDINARY_WEATHERS, ...RARE_WEATHERS] as const;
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
  // The twelve of late waters, and two more. What each shows on the bar: `fightSigns.ts` in shared.
  'skater',
  'froster',
  'burrower',
  'bolter',
  'rider',
  'pair',
  'swaller',
  'shoulderer',
  'doubler',
  'listener',
  'singer',
  'bower',
  'shier',
  'slipper',
] as const;
export type Behaviour = (typeof BEHAVIOURS)[number];

/** The eight that need no more than the place of the marker: what a boss or a hunt may use, but for the leap. */
export const PLAIN_BEHAVIOURS: readonly Behaviour[] = BEHAVIOURS.slice(0, 8);

/**
 * The moves that one Mythic each makes, every now and then in its fight. The browser hears
 * the name of the move, never whose it is.
 */
export const OWN_MOVES = [
  'lamp-round',
  'sunbeam',
  'tolling',
  'loose-thread',
  'cloud-over',
  'sun-out',
  'answering',
  'nodding-off',
  'downpour',
  'candle-down',
  'first-light',
  'heaving',
  'wing-dust',
  'new-moon',
  'settling-up',
  'fins-up',
  'going-up',
] as const;
export type OwnMoveId = (typeof OWN_MOVES)[number];

export const TAIL_SHAPES = [
  'fork',
  'fan',
  'point',
  'lyre',
  'three',
  'sickle',
  'flukes',
  'none',
] as const;
export const FIN_SHAPES = ['sail', 'spikes', 'low', 'streamer', 'rays', 'steps'] as const;
export const SIDE_FIN_SHAPES = ['blade', 'fan', 'rays', 'lobed', 'wings'] as const;
export const PATTERN_KINDS = ['none', 'stripe', 'bars', 'spots', 'dots', 'net', 'ribs'] as const;
/** What an animal's body does as it swims: swing its tail, beat it up and down as a whale does, or hold still. */
export const SWIMS = ['side', 'up', 'still'] as const;
export const BILL_SHAPES = ['sword', 'saw', 'hammer', 'whorl'] as const;
export const SHELL_SHAPES = ['dome', 'spiral', 'turret', 'fan'] as const;
export const FEELER_WAYS = ['forward', 'back', 'up', 'down', 'out'] as const;

export const ROD_PATHS = ['main', 'sidegrade', 'quest', 'boss', 'crafted', 'guild'] as const;
export type RodPath = (typeof ROD_PATHS)[number];

// ---------------------------------------------------------------- public

export interface Rarity {
  id: RarityId;
  name: string;
  /** XP for a catch is the area's base XP times this. */
  xp: number;
  /**
   * A rarity past Mythic. Its fish are found by luck alone and nobody needs one:
   * they count for no page, no prize, no rod and no errand.
   */
  wonder?: Wonder;
}

/** What the rarest fish have about them, whatever variant they are. */
export interface Wonder {
  aura: readonly AuraLayer[];
  /** How far the aura reaches: 2 is a full one, 3 the greatest. */
  power: 2 | 3;
  /** The sparks of its reveal, first to last. */
  sparks: readonly [number, number, number];
  /** Seconds it is held up over its catcher's head, and seconds of those before its card comes. */
  held: number;
  alone: number;
  /** The whole sea gets a banner, not only a line in chat. */
  banner?: true;
}

/** A kind of water within an area, such as the shallows off a beach. */
export interface Habitat {
  id: string;
  name: string;
  /** What it is, if not water: lava takes only a rod that was born heat-proof. */
  liquid?: 'lava';
  /** The only rod it takes, by its id: any other is refused, whoever holds it. */
  takes?: string;
  /** XP for a Common fish out of it, where that is not its area's: for a page whose waters lie far apart. */
  baseXp?: number;
}

export interface Area {
  id: AreaId;
  name: string;
  /** The level band a player is expected to spend here, or nothing for the sea between, which is for every level. */
  levels: { from: number; to: number } | null;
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
    /** A colour of its own for its outer end, if it has one. */
    edge?: number;
  };
  /** The fin along the back. */
  dorsal: FinLook | null;
  /** A second fin along the back, for the few fish that have two. */
  secondDorsal?: FinLook;
  /** The fin under the body, near the tail. */
  anal: FinLook | null;
  /** Length of the side fins behind the head. 0 leaves them off. */
  pectoral: number;
  /** Length of the fin under the belly. 0 leaves it off. */
  pelvic: number;
  /**
   * What the side fins and the fins under the belly are like. A blade, for
   * most fish, if left out. Fans are round, rays are long separate spines,
   * lobed fins stand on fleshy stalks, and wings are a ray's.
   */
  sideFins?: { shape: (typeof SIDE_FIN_SHAPES)[number]; edge?: number };
  /** Eye size as a share of the tallest height. 0 for an animal with none. */
  eye: number;
  colors: FishColors;
  pattern: {
    kind: (typeof PATTERN_KINDS)[number];
    color: number;
    /** How many bars, or how thickly spotted from 0 to 1. Unused by the others. */
    amount: number;
    /** The first and last row spots, dots and nets keep to: 0 is the back and 4 the belly. */
    rows?: readonly [number, number];
    /** For dots on a ray's wings: a colour round each one. */
    ring?: number;
  };
  // ---- What only a few fish have. Each is left out by the rest.
  /** Bands of paint over the pattern: a beak, a saddle, the marks by a tail. */
  marks?: readonly PaintedBand[];
  /** Where the eyes are, if not low on the head just behind the nose. `up` is a share of the height over the centre line. */
  eyesAt?: {
    along: number;
    up: number;
    /** Further out than the head is wide, as a share of the length: the ends of a hammer. */
    out?: number;
    /** Raised on stalks this long, as a share of the length. */
    stalk?: number;
    /** Both on one side, as a flatfish has them. */
    oneSide?: boolean;
    /** Fast asleep: a lid with a dark line under it, in place of an open eye. */
    shut?: boolean;
  };
  /** How square the body is across, from 0, round, to 1, a box. */
  boxy?: number;
  /** A body that `peak`, `snout` and `stalk` cannot draw: how tall it is at places along it, as shares of its tallest. */
  profile?: readonly Corner[];
  /** A bump on the forehead: where, how high as a share of the tallest height, and how far it reaches each way. */
  hump?: { at: number; height: number; reach: number };
  /** A horn pointing forward from the forehead, as shares of the length. */
  horn?: { at: number; length: number };
  /** Spines all over the body, as a share of the length. */
  quills?: { length: number; color: number };
  /**
   * The line a body follows if it is not straight, from the nose to the base
   * of the tail, seen from the side: corners of a curve, each forward and up.
   * Any scale does, for `length` is measured along the curve.
   */
  spine?: readonly Corner[];
  /** Eight arms in place of a tail, as a share of the length, and the colour of their undersides. */
  arms?: {
    length: number;
    under: number;
    /** How far they splay and curl: 1 for an octopus, which is meant if left out, and 0 for straight. */
    curl?: number;
  };
  /** The share of it seen through, as of a ghost. */
  seeThrough?: number;
  /** Degrees it leans towards whoever looks at it from the side, to show its back. */
  lean?: number;
  /** Degrees its face is turned towards whoever looks at it from the side. */
  turn?: number;
  /** A tail that swings from side to side, if left out. */
  swim?: (typeof SWIMS)[number];
  /** What animals that are not fish are made with: any number of these, in any mix. */
  parts?: readonly ExtraPart[];
  /** Something it always has with it, drawn as what a coat puts on a fish is. */
  carries?: readonly WornThing[];
  /** Smaller animals that go along with it. */
  company?: readonly Companion[];
  picture?: SkinPicture;
  /** It looks otherwise at some hours. */
  byHour?: HourLook;
}

/**
 * A part laid onto a body to make an animal that is not a plain fish. `at` is
 * a place along the body, 0 the nose and 1 the base of the tail, and lengths
 * and sizes are shares of the body's length. Paired parts grow on both sides.
 */
export type ExtraPart =
  /** On the end of the snout: a sword, a saw, a hammer's head, or a curl of teeth under the jaw. */
  | { part: 'bill'; shape: (typeof BILL_SHAPES)[number]; length: number; color: number }
  /** A pair of broad paddles. */
  | { part: 'flippers'; at: number; length: number; width: number; color: number }
  /** Pairs of legs: thin with a high knee, or stumpy. */
  | {
      part: 'legs';
      pairs: number;
      from: number;
      to: number;
      length: number;
      color: number;
      stumpy?: boolean;
    }
  /** A pair of claws held out in front. */
  | { part: 'claws'; at: number; length: number; size: number; color: number }
  /** Whiskers, antennae, horns and tusks: `up` is where on the head, from -1, its underside, to 1, its top. */
  | {
      part: 'feelers';
      at: number;
      up: number;
      way: (typeof FEELER_WAYS)[number];
      pairs: number;
      length: number;
      thick: number;
      color: number;
      /** How far they bend along their length, in degrees. */
      bend?: number;
    }
  /** Feathery gills: a tuft on each side. */
  | { part: 'gills'; at: number; length: number; color: number }
  /** A shell over the body, or in place of most of it. */
  | {
      part: 'shell';
      shape: (typeof SHELL_SHAPES)[number];
      at: number;
      size: number;
      /** A dome's width against its length, or how thick any other is. */
      width: number;
      color: number;
      mark: number;
    }
  /** A wavy hem along both sides. */
  | { part: 'skirt'; from: number; to: number; width: number; color: number }
  /** Trailing from the end of the body, or hanging along its underside. */
  | {
      part: 'tentacles';
      from: 'end' | 'under';
      count: number;
      length: number;
      thick: number;
      color: number;
      glows?: boolean;
    }
  /** Broad arms spread like a star's points, seen from the side. */
  | { part: 'star'; points: number; length: number; width: number; color: number; mark: number }
  /** A light on a rod from the forehead. */
  | { part: 'lure'; at: number; length: number; color: number };

/** Paint over part of the body, from one place along it to another. */
export interface PaintedBand {
  color: number;
  from: number;
  to: number;
  /** The first and last of the five rows it covers: 0 is the back and 4 the belly. All, if left out. */
  rows?: readonly [number, number];
  /** It gives off a little light, as porcelain by a lamp does. */
  glows?: boolean;
}

export interface FinLook {
  shape: (typeof FIN_SHAPES)[number];
  /** Where the fin starts and ends along the body, 0 nose to 1 tail. */
  from: number;
  to: number;
  height: number;
  /** A colour of its own for its outer edge, if it has one. */
  edge?: number;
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
  /** One true thing about what it is after, told in the book once it has been caught. */
  fact?: string;
  /**
   * It came to a page that players may have finished before it. The book shows it under that
   * page, and it is not counted on it, so that nothing earned by the page is ever taken back.
   */
  later?: true;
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
  /**
   * In kilograms. The rod never hooks a species whose lightest fish is
   * heavier than this. One it can hook may still come up heavier.
   */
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
  /**
   * The level asked for where it is sold, made or given. Whoever has it uses it at
   * any level: nobody is ever kept from a rod that is theirs.
   */
  level: number;
  /**
   * The main rod it stands beside on the climb, by its id: as dear and as good in another way, and sold
   * somewhere else. Nobody needs both, and like a main rod it asks for a deed.
   */
  twin?: string;
  /** What a player must have done before it is sold to them, besides the coins and its deed (`Quest.opens`). */
  needs?: Earn;
  /** For one that comes by itself once this is done, as charms do. */
  earn?: Earn;
  stats: RodStats;
  /** A coat this rod puts on the fish it lands, and how often, whatever the water. */
  coat?: { id: string; chance: number };
  /** For a rod that is never sold: what it would cost, in coins. Only the altar's fee and a trade's limits read it. */
  worth?: number;
  /** What it does besides its stats. */
  gives?: GearGives;
  /** Born heat-proof: it can be cast into lava, which burns any other. */
  heatproof?: true;
  /** What it gives off in the hand. Only a look. */
  effect?: GearEffect;
}

/**
 * The small lights that rods and bobbers give off, drawn by
 * `apps/client/src/effects/GearEffects.ts`. The first tools a player has give
 * off nothing, and each step up gives off a little more.
 *
 * - glint: a flash now and then, on the spot.
 * - drip: drops that fall from it.
 * - bubbles: rings that rise and wander.
 * - petals: flecks that drift down slowly.
 * - embers: sparks that rise.
 */
export const GEAR_EFFECTS = ['glint', 'drip', 'bubbles', 'petals', 'embers'] as const;
export type GearEffectKind = (typeof GEAR_EFFECTS)[number];

export interface GearEffect {
  kind: GearEffectKind;
  /** The colours a spark passes through, first to last. */
  colors: readonly number[];
  /** Sparks a second. */
  rate: number;
  /** Sparks thrown at once at a bite. None if left out. */
  burst?: number;
}

// ---------------------------------------------------------------- loadout

/** The rod stats that bait and charms can push up or down. Strength is the rod's alone. */
export type StatChange = Partial<Record<'lure' | 'luck' | 'control' | 'calm', number>>;

/**
 * Bait: optional, bought by the piece, and used up when a fish bites. Which
 * fish prefer a bait is the server's to know (`FishSecret.prefers.bait`).
 */
export interface Bait {
  id: string;
  name: string;
  description: string;
  /** `null` for one that is caught and never sold (`moths.ts`). */
  soldIn: AreaId | null;
  /** Coins for one piece. For one that is not sold, what a trade counts it as. */
  price: number;
  /** The level needed to buy it. */
  level: number;
  /** Added to the rod's stats while it is on the hook. */
  stats?: StatChange;
  /** Percent likelier that a fish that prefers it bites, at most 100: twice as likely. */
  draw?: number;
  /** Times likelier that a fish wears one of the ordinary coats. */
  coats?: number;
  /** A coat this bait can give, found no other way, and its chance. */
  coat?: { id: string; chance: number };
  /** An hour that fish believe it is while it is on the hook (`GearGives.lends`). */
  lends?: { time?: TimeOfDay; weather?: Weather };
  /** What gear gives besides its stats, of which a bait has only these. */
  gives?: Pick<GearGives, 'xp' | 'heavier' | 'giants' | 'outOfHours' | 'reel' | 'bait'>;
  /**
   * It calls what is great: with this chance a cast counts as beside a great dark shape, and each
   * fish landed on it counts so many times towards a hunt that catches bring on.
   */
  calls?: { chance: number; counts: number };
  /** With `draw`: it draws every fish of this outline, in every water, and no fish has it for a favourite. */
  kin?: Exclude<OutlineId, 'great' | 'skim'>;
  /**
   * The one fish that wants it, by id. In its own water it bites whatever the hour, and as often
   * as its rarity ever may with all the luck there is. To every other fish it is no bait at all.
   */
  only?: string;
  /** Percent likelier that a Common fish bites, beside all others. */
  plain?: number;
  /** It does nothing to a catch but make a scene of it (`oddBaits.ts`). */
  daft?: DaftId;
}

export const DAFT_IDS = ['tears', 'hiccups', 'squeaks'] as const;
export type DaftId = (typeof DAFT_IDS)[number];

/**
 * What earns a charm, a bobber or a boat. The room gives the thing the moment this
 * is met, and it is then the player's for good.
 */
export type Earn =
  /** Every species of an area caught, or this share of them. */
  | { by: 'page'; area: AreaId; share?: number }
  /** Every fish of every page that can be finished: the whole book. */
  | { by: 'book' }
  /** So many species at a mastery tier. */
  | { by: 'mastery'; tier: number; species: number }
  /** A species of this rarity, or a rarer one, caught. */
  | { by: 'rarity'; rarity: RarityId }
  /** So many fish landed, of any kind. */
  | { by: 'catches'; catches: number }
  /** So many fish that got away in the fight. */
  | { by: 'lost'; fish: number }
  /** So many species caught as a Giant, or as a Shiny. */
  | { by: 'giant'; species: number }
  | { by: 'shiny'; species: number }
  /** So many different coats seen on caught fish. */
  | { by: 'coats'; coats: number }
  /** Buried chests dug up: certain by this many, and with luck sooner. */
  | { by: 'chests'; chests: number }
  /** A quest finished: the thing is its prize. */
  | { by: 'quest'; quest: string }
  /** So many fish brought to somebody who asks for them (`REQUESTS`). */
  | { by: 'asked'; person: string; count: number }
  /** So many fish brought to all of those people together, by somebody of this level. */
  | { by: 'requests'; count: number; level: number }
  /** So many rods owned, the first among them. */
  | { by: 'rods'; rods: number; level: number }
  /** From a guild: bought from the clerk, a gift or a trophy. `thing` is its own id. Nothing gives it by itself. */
  | { by: 'guild'; thing: string }
  /** Grown in the Unpicked Garden (`glowering.ts`), as often as one likes. Nothing gives it by itself. */
  | { by: 'grown' }
  /** Comes only with a letter from the maker of the game (`pnpm post`). `thing` is its own id. */
  | { by: 'post'; thing: string }
  /** So many points earned for guilds, over all months. */
  | { by: 'guildPoints'; points: number }
  /** So many evenings stood in the ring of Old Daylight while it breathed (`daylight.ts`). */
  | { by: 'evenings'; count: number }
  /** The card of the Unlanded picked up, or so many lost fish told there, or landed out of its pool (`unlanded.ts`). */
  | { by: 'unlanded'; did: 'card' | 'told' | 'landed'; count: number }
  /** So many minutes in all on a boat beside the travelling whales (`pod.ts`). */
  | { by: 'pod'; minutes: number }
  /** So many of the ways down by glider flown (`gliders.ts`). */
  | { by: 'glides'; courses: number }
  /** So many times first at the sea, before the old pike of the Long Way Down (`lines.ts`). */
  | { by: 'chase'; wins: number }
  /** Something done with somebody else (`together.ts`): the late bench, sitting in company, or both errands. */
  | { by: 'together'; did: 'bench' | 'raft' | 'errands' }
  /** So many on the page of Firsts (`firsts.ts`). */
  | { by: 'firsts'; count: number }
  /** A level reached. */
  | { by: 'level'; level: number }
  /** So many weekly cards filled. Never in a row, only in all. */
  | { by: 'cards'; cards: number }
  /** Made at a workbench. The one recipe that makes it says what it takes. */
  | { by: 'made' }
  /** Blown by the player at the kiln of Glasswrack (`glasswrackKiln.ts`). */
  | { by: 'blown' }
  /** Given for fish at a stall of Raftmarket (`raftmarket.ts`). Nothing gives it by itself. */
  | { by: 'swap' }
  /** Bought at a stall of Undersold (`undersold.ts`). `thing` is its own id. Nothing gives it by itself. */
  | { by: 'stall'; thing: string }
  /** Sold at a festival, or given there for a day's work (`festivals.ts`). `thing` is its own id. */
  | { by: 'festival'; festival: string; thing: string }
  /**
   * Bought at a wardrobe, for good. `thing` is its own id. Nothing gives it by itself.
   * With `at`, only at the wardrobe of that person (`Wardrobe.of`); else at any.
   */
  | { by: 'wardrobe'; thing: string; price: number; at?: string }
  /** Out of a crate of looks (`crates.ts`), or bought at a wardrobe for its price. `thing` is its own id. */
  | { by: 'crate'; crate: string; thing: string; price: number }
  /** Bought out of the hatch of Frostspire Reach that opens only in a blizzard (`frost.ts`). Nothing gives it by itself. */
  | { by: 'whiteout' }
  /** All of these fish caught, which belong together: `name` as in "the fish of the marrow". */
  | { by: 'fish'; name: string; fish: readonly string[] }
  /** So many of one species landed, by somebody of this level. */
  | { by: 'species'; fish: string; catches: number; level: number }
  /** Hidden places found, all of these. */
  | { by: 'places'; ids: readonly string[] }
  /** So many pieces broken off stars that came down (`comforts.ts`). */
  | { by: 'stars'; pieces: number }
  /** So many of one's own old whispers met again in the Cloakroom (`cloakroom.ts`). */
  | { by: 'whispers'; count: number }
  /** The old beast on the slab of Old Daylight laid out whole (`bones.ts`). */
  | { by: 'laid' }
  /** A fish landed beside one cup on so many of the waters of its way (`cups.ts`). */
  | { by: 'cup'; waters: number }
  /** People of the past seen home in Mistmere Fen, to so many different houses (`homes.ts`). */
  | { by: 'homes'; count: number }
  /** A fish landed in so many different dreams of the giant of Emberjaw (`dreams.ts`). */
  | { by: 'dreams'; count: number }
  /** The lamplighter's round of Lanternquay walked in a quick time (`lamps.ts`). */
  | { by: 'lamps'; swift: true }
  /** So many whole rounds served to the dead in the Unpaid Bill (`unpaidBill.ts`). */
  | { by: 'rounds'; count: number }
  /** A boss beaten so many times, or once with at most the hits its trophy allows. */
  | { by: 'boss'; boss: string; wins: number; unhurt?: true }
  /** One of the great fish of a hunt landed so many times, or so many different ones. */
  | { by: 'hunt'; hunt: string; landings: number }
  | { by: 'hunts'; kinds: number }
  /** This rank with one of the crews of Lashings (`places/crews`). */
  | { by: 'crew'; crew: CrewId; rank: number }
  /** So many things had of Jethro Knockdown for the least he takes. */
  | { by: 'bargains'; count: number };

/** A few words to wear under one's name, for something other than mastering a fish. */
export interface Title {
  /** Saved with the player. Never change one. */
  id: string;
  name: string;
  earn: Earn;
}

/**
 * A place with something in it that nothing points to. It is found by standing
 * there, or by a button if it has a label; each player finds it once, and
 * comes back as often as they like.
 */
export interface HiddenPlace {
  /** Saved with the player. Never change one. */
  id: string;
  /** The place in the sea it is on. */
  island: string;
  /** What carries it along, by its id, if it is on something that moves: its spot is on the deck of that. */
  on?: string;
  name: string;
  /** What the quest book says of it before it is found. */
  hint: string;
  x: number;
  y: number;
  z: number;
  reach: number;
  /** What the button there says. Without one, being there is enough. */
  label?: string;
  /** It is only there while its player is in this dream of the giant's, by the word for it (`dreams.ts`). */
  dream?: string;
  /** The hours of the day at which there is anything to it, and what is said at any other. */
  hours?: { from: number; to: number; else: string };
  /** It shows only from a cap of Toadstools that has sunk so many steps, and what is said until then. */
  low?: { cap: string; steps: number; else: string };
  /** It is there only while the boat of Turnturtle is right way up. With `else` only for whoever has set her right, and that is said to others. */
  righted?: { else?: string };
  /** What is to be seen there during those hours. */
  shows?: { model: string; x: number; y: number; z: number; turn: number };
  /** It takes the flame of the lantern that the mist of its island asks for. */
  light?: true;
  /** Where whoever presses the button comes out. */
  leads?: { x: number; z: number };
  /** What is read there. */
  lines: readonly string[];
  /** What lies in it, once. */
  prize?: QuestPrize;
  /** What stands there from then on, for whoever has found it. */
  leaves?: {
    model: string;
    variant?: number;
    x: number;
    y: number;
    z: number;
    turn: number;
    scale?: number;
  };
}

/** A charm: a small bonus that lasts while it is worn. Earned, never bought or traded. */
export interface Charm {
  id: string;
  name: string;
  description: string;
  earn: Earn;
  stats?: StatChange;
  /** The parts of the day its stats count in; always if left out. */
  time?: readonly TimeOfDay[];
  /** The area whose waters its stats count in; everywhere if left out. */
  area?: AreaId;
  /** Times likelier that a fish wears one of the ordinary coats. */
  coats?: number;
  /** The chance that a bite leaves the bait on the hook. */
  keepsBait?: number;
  /** What else it does. */
  gives?: GearGives;
}

/** A bobber: only a look. Its model is `bobber-<id>`, built in Blender. */
export type Bobber = {
  id: string;
  name: string;
  /** What it says of itself in the shop and the bag. */
  description: string;
  /** What it gives off on the water. */
  effect?: GearEffect;
  /** One that a player blew at the kiln: what it is made of. */
  blown?: Blown;
} & (
  | { soldIn: AreaId; price: number; earn?: undefined }
  /** Earned, or everyone's from the start with no `earn`. */
  | { soldIn: null; price: 0; earn?: Earn }
);

// ---------------------------------------------------------------- secret

/** What some fish bite only during. */
export type FishOnly = 'bell' | MachineId | 'turned';

/** The half of a species that only the server knows. */
export interface FishSecret {
  /** Which of its area's waters it lives in. */
  habitats: readonly string[];
  /**
   * It bites at no other time: `bell`, only while the Spirit Bell has the village of the past
   * standing; one of the machines of Burnishaw, only while that is awake (`burnishaw.ts`); or
   * `turned`, only while the great lever has the seasons of Longwhile elsewhere (`longwhile.ts`).
   */
  only?: FishOnly;
  /** It comes up only among fallen fruit of one of these kinds (`orchard.ts`). */
  under?: readonly FruitId[];
  /** It comes up only where the water of so many jugs has come down together (`pour.ts`). */
  poured?: number;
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
    /** Baits, by id. These only help: a fish bites as ever on any other, or on none. */
    bait?: readonly string[];
  };
  /**
   * Of the likings above, those that take nothing away over the days: what the fish gives up
   * outside of one it has back within it. Every liking is one that a fish gets once players
   * know it without.
   */
  even?: readonly ('time' | 'weather' | 'season')[];
  fight: {
    /** One to three, combined. */
    behaviours: readonly Behaviour[];
    /** How fast it moves, from 0 to 1. */
    tempo: number;
    /** How long it keeps fighting, from 0 to 1. */
    stamina: number;
    /** A Mythic's own move, which no other fish has. */
    own?: OwnMoveId;
  };
}

export interface CatchOdds {
  /**
   * The chance of each rarity on a plain cast, and the most that luck can
   * raise it to. The plain chances add up to 1, without those of the wonders:
   * where one lives, its chance comes off the Common fish of that water alone.
   */
  tiers: Readonly<Record<RarityId, { chance: number; most: number }>>;
  /** A fish outside its hours or its weather has its share multiplied by this, for each. */
  offPreference: number;
  /** The same for an even liking (`FishSecret.even`), which is mild: a fish is about twice as likely in its hours as out of them. */
  offEven: number;
  /** The same outside its season. Gentler, since a season is hours away and not minutes. */
  offSeason: number;
  /** The same where the place has the hour, weather or season it wishes for, and the real sky has not. */
  borrowed: number;
}

/** When a coat comes and how often. A list left out means at any time. */
export interface CoatOdds {
  chance: number;
  /** The one area whose fish it comes on. */
  area?: AreaId;
  /** The one place in the sea whose water it comes in, whatever fish that is. */
  place?: string;
  time?: readonly TimeOfDay[];
  weather?: readonly Weather[];
  season?: readonly Season[];
  /** Weathers that make it this many times likelier. */
  favours?: Readonly<Partial<Record<Weather, number>>>;
}

/** How often each weather comes. Server only: a rare one is always a surprise. */
export interface WeatherOdds {
  /** Shares of each other. */
  ordinary: Readonly<Record<OrdinaryWeather, number>>;
  /** The chance that each takes the place of the weather that was due. */
  rare: Readonly<
    Record<
      RareWeather,
      {
        chance: number;
        /** The half of the day it can come in. */
        half: 'day' | 'night';
        /** It comes only straight after one of these. */
        after?: readonly Weather[];
      }
    >
  >;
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
  /** The most that weather, offerings and events together may multiply luck by. */
  mostTemporaryLuck: number;
  /** XP multiplier for a clean catch: one where the fish hardly left the bar. */
  cleanXp: number;
  /** The most that variants together may multiply a sale by. */
  mostSaleMultiplier: number;
  /** The chances of what makes one fish special, besides Shiny's, which is public. */
  variants: {
    /** Chance of a Blessed fish, in an area that has a Blessed look. */
    blessed: number;
    /** A clean catch multiplies every variant's chance by this. */
    clean: number;
    /** The chance that one of a species with a famous fish is that one. Nothing changes it. */
    famous: number;
    /**
     * Each ordinary coat's chance, by its id, and when it comes. A coat that
     * only a bait gives is not here.
     */
    coats: Readonly<Record<string, CoatOdds>>;
  };
  bite: {
    /**
     * Extra seconds the server allows, on top of the cast rules' `hookSeconds`,
     * for the bite to reach the browser and the press to come back. The
     * browser keeps the player to `hookSeconds` on their own screen, so this
     * only covers the connection.
     */
    lateSeconds: number;
    /**
     * After a fish let go at the bite the next one waits this many seconds longer: about what
     * its fight would have taken. The bite says how rare a fish is, so without this it would
     * pay to leave every plain one alone. `pnpm choosy` plays both.
     */
    wary: number;
  };
  /** False twitches of the bobber before the real bite. They change nothing but the player's nerve. */
  nibbles: {
    /** The most there can be in one wait. */
    most: number;
    /** A nibble comes between these shares of the wait. */
    earliest: number;
    latest: number;
    /** Seconds two nibbles are kept apart; one too close to the last is dropped. */
    gapSeconds: number;
  };
  /**
   * The splash at the bite hints at the weight. A fish lighter than the
   * first number of grams makes the smallest, and one of the second or over
   * the biggest.
   */
  splashGrams: readonly [number, number];
  /** Gold that comes up with a fish out of lava, stuck to it: how often, and how many coins it melts down to. */
  slag: { chance: number; coins: Span };
}

/**
 * How a cast is thrown. Public: the browser draws the meter, the aim mark and
 * the bobber's flight by these, and the server works out where it landed.
 */
export interface CastRules {
  /**
   * A cast let go with the meter between these shares is a perfect one: its bite comes this
   * many times as late. Missing it costs nothing. Not for a kite or a line that is let down.
   */
  perfect: { from: number; to: number; wait: number };
  /** Metres from the player to where the bobber lands, with no charge and with a full one. */
  distance: { least: number; most: number };
  /** Seconds of holding that give a full charge. */
  chargeSeconds: number;
  /** Seconds the bobber is in the air. The wait for a bite starts when it lands. */
  flightSeconds: number;
  /**
   * Seconds the player has to press once the bobber goes under, counted on
   * their own screen, before the fish leaves. Public: the browser keeps to it.
   */
  hookSeconds: number;
}

/** What a weather changes for everyone on the island. */
export interface WeatherEffects {
  /** Added to every rod's stats. */
  lure?: number;
  calm?: number;
  /** Multiplies luck, inside the limit on temporary luck. */
  luck?: number;
  /** Times likelier each is. */
  coats?: number;
  giants?: number;
  shiny?: number;
}

export interface WeatherKind {
  id: Weather;
  name: string;
  /** What it does, for the notice board. */
  note: string;
  /** For a rare weather: what the island is told as it begins. */
  rare?: string;
  effects: WeatherEffects;
}

/** Weather and seasons, as far as players may know them. */
export interface WeatherRules {
  /** One for each of `WEATHERS`, in that order. */
  kinds: readonly WeatherKind[];
  /** How many coming changes of weather are forecast. */
  forecast: number;
  /** One for each of `SEASONS`, in that order. */
  seasons: readonly { id: Season; name: string }[];
  /** How long a season lasts, in real seconds. Every server keeps the same one. */
  seasonSeconds: number;
}

/**
 * The world every player shares. Public: the browser runs the clock and the
 * walk by these, and the server checks against them.
 */
export interface WorldRules {
  /** One game day, in real seconds. */
  dayLengthSeconds: number;
  /** How fast a player walks, in metres a second. The server allows a little over this. */
  walkSpeed: number;
}

/**
 * How the reel bar plays. Public: the browser moves the bar by these numbers
 * the moment the player presses, and the server replays the same presses.
 * Positions and widths are shares of the track, from 0 at the left to 1.
 */
export interface ReelRules {
  /** The fight moves in fixed steps, this many a second, on both sides. */
  stepsPerSecond: number;
  bar: {
    /** Width with no Control. */
    width: number;
    /** Width gained for each point of a rod's Control. */
    perControl: number;
    /** The widest any rod can make it. */
    widest: number;
    /** How hard holding pushes the bar right, in track lengths a second, each second. */
    push: number;
    /** How hard it falls back left when released. */
    drift: number;
    /** Its fastest, in track lengths a second. */
    topSpeed: number;
    /** The share of its speed it keeps, reversed, when it hits an end. */
    bounce: number;
  };
  progress: {
    /** Where progress starts, from 0 to 1. The fish is landed at 1 and lost at 0. */
    start: number;
    /** Seconds at the start in which progress cannot fall. */
    graceSeconds: number;
    /** How fast progress falls with the fish outside the bar, as a multiple of how fast it fills. */
    drain: number;
    /**
     * Seconds to fill from empty to full with the fish inside the bar
     * throughout, for a fish of no stamina and one of the most.
     */
    fillSeconds: { least: number; most: number };
  };
  /**
   * How long the fish may be outside the bar, after the grace, in a catch
   * that still counts as clean: this many seconds, or this share of the
   * fish's fill time if that is longer, so a long fight is not held to the
   * same few moments as a short one.
   */
  cleanSlack: { seconds: number; share: number };
  /** A fish not landed by now gets away. */
  mostSeconds: number;
}

/** A value for the slowest fish (tempo 0) and the fastest (tempo 1). */
export interface ByTempo {
  slow: number;
  fast: number;
}

/** How one behaviour moves the fish marker. */
export interface MoveRules {
  /** Track lengths a second while it moves. */
  speed: ByTempo;
  /** How far one move goes, as a share of the track. */
  reach: ByTempo;
  /** Seconds it holds still before a move. */
  pause: ByTempo;
}

/** How fish move in a fight. Server only. */
export interface FightRules {
  /**
   * Each point of a rod's Calm takes this share off how far and how fast a
   * fish moves, down to `least` of its movement. Calm below nothing, as in a
   * storm, adds to it, up to `most`.
   */
  calm: { perPoint: number; least: number; most: number };
  /** Seconds a fish with several behaviours keeps to one before changing. */
  spell: { least: number; most: number };
  /** One entry for each behaviour that is built. */
  moves: Readonly<Partial<Record<Behaviour, MoveRules>>>;
  /** Seconds a diver rests at one end before pulling for the other. */
  diverRest: ByTempo;
  /**
   * A feinter's false start: the share of its moves that begin with one, and
   * how far it goes the wrong way, as a share of the move that follows.
   */
  feint: { share: number; reach: number };
  /**
   * A circler's swings: each is this much quicker than the one before, for
   * this many swings. Then it rests and begins slowly again.
   */
  circle: { quicken: number; swings: number };
  /** Seconds a leaper is out of the water, where no bar can hold it. */
  leapSeconds: ByTempo;
  /** A thrasher's shakes: how far to each side, and how many a second. */
  shake: { reach: ByTempo; perSecond: number };
  ways: WayRules;
  /** When a Mythic makes its own move: seconds to the first, and from one to the next. */
  ownEvery: { first: number; least: number; most: number };
  own: Readonly<Record<OwnMoveId, OwnMoveRules>>;
}

/** The numbers of the later ways to fight. Seconds, track lengths, and shares of the track. */
export interface WayRules {
  /** How far a skater slides on, as a share of its way, and how much longer the whole takes. */
  skate: { over: number; longer: number };
  /** Frost lies where the marker lingers for `after`, and for `melts`. The bar goes at `slow` of its fastest on it. */
  frost: { after: number; melts: number; slow: number };
  /** The bump shows for `digs` before the marker is gone, and it is gone for `most` at the longest. */
  burrow: { digs: number; most: number };
  /** One blink at the mark. There are three. */
  bolt: { blink: ByTempo };
  /** Streaks for `warns` before a gust, and how fast it carries the bar. */
  gust: { warns: number; speed: number };
  /** Half of what is between the two markers. */
  pair: { least: number; most: number };
  /** Big, small, and the time from one to the other. While small it counts in `least` of the bar's half. */
  swell: { big: number; small: number; turns: number; least: number };
  /** It pushes a bar that has it beyond `edge` of its half, this fast, and not again for `rests`. */
  shoulder: { edge: number; speed: number; rests: number };
  /** The share of its moves on which a doubler shows the false one too. */
  double: { share: number };
  /** It is deaf for `deaf` after a move, and listens for `most` at the longest. */
  listen: { deaf: ByTempo; most: number };
  sing: { beat: ByTempo; notes: number };
  /** Seconds to the first bow and between bows, of warning, of the bow; how many, and how many times faster it fills. */
  bow: { every: number; warns: number; lasts: number; times: number; fill: number };
  /** A bar that meets it faster than `quick` sends it `jump` away in `seconds`. It comes back at `back`, and is not startled again for `rests`. */
  shy: { quick: number; jump: number; seconds: number; rests: number; back: number };
  /** How fast it slides to the nearer edge of the bar that holds it. */
  slip: { speed: number };
}

/** What a Mythic does in its own move: how the marker goes, and what counts for as long as it lasts. */
export interface OwnMoveRules {
  /** Rests, swims from end to end, wanders, wanders unseen, or answers from the other side. */
  way: 'still' | 'sweep' | 'wander' | 'unseen' | 'answer';
  warns: number;
  lasts: number;
  /** Times, on what the bar gains and loses. A gain asks for a hand on the line, as all help does. */
  fill?: number;
  drain?: number;
  /** The share of the bar's half that holds it: below 1 it must be nearer the middle. */
  holds?: number;
  /** Times, on the bar's fastest. */
  bar?: number;
  /** What carries the bar, in track lengths a second: a current, below 0 to the left, or toward the fish. */
  current?: number;
  toFish?: number;
  /** The gain holds only while the bar goes no faster than this. */
  gentle?: number;
  /** Seconds of filling it gives at the end of each of `parts` that the bar was on it from first to last. */
  gift?: { seconds: number; parts: number };
}

/** XP from level L to L+1 is `scale * (L + L * L / 100)`, times what `ease` leaves of it, rounded. */
export interface Levels {
  cap: number;
  scale: number;
  /**
   * The first levels ask for less: for this share of it at the very beginning, rising smoothly
   * to all of it at level `until`. It may be eased further and never made steeper: a player's
   * level is worked out from their XP, and nobody may lose one.
   */
  ease: { least: number; until: number };
  /**
   * What reaching a level opens, besides rods, which say their own level.
   * A level gives nothing else: no coins or items (design bible, section 7).
   * List only what is built, so the banner never promises what is not there.
   */
  unlocks: readonly LevelUnlock[];
  /** The levels that each open one more place for a charm. */
  charmSlots: readonly number[];
  /** XP for finding things. */
  found: FindingRules;
}

/** XP for a place landed on, a rod come by and a page finished, once each (`findings.ts` in packages/shared). */
export interface FindingRules {
  /** So much, and more for each metre between it and home. `wanders` is how far off one counts that goes about. */
  place: { least: number; perMetre: number; wanders: number };
  /** So much, and more for each level that the rod asks for. */
  rod: { least: number; perLevel: number };
  /** For each fish on the page, so many times what the least fish of its waters gives. */
  page: { perFish: number };
}

/** Something a level opens, in the words the level-up banner shows. */
export interface LevelUnlock {
  level: number;
  /** Short, such as "Trading with other players". */
  words: string;
}

/** The collection book: when mastery rises, and what each tier shows. */
/** What the book tells of a species' likings, one after another. */
export type TellsOf = 'bait' | 'time' | 'weather' | 'season';

/** The words the book hints with at what a fish likes: a phrase for each, and for some choices of several (`secret/riddles.ts`). */
export interface RiddleWords {
  time: Readonly<Record<TimeOfDay, string> & Record<string, string>>;
  weather: Readonly<Record<Weather, string> & Record<string, string>>;
  season: Readonly<Record<Season, string> & Record<string, string>>;
  /** For one that has none of the three. */
  none: string;
}

export interface BookRules {
  /** Catches of one species that reach each mastery tier, from tier 1 up. */
  mastery: readonly number[];
  /** After how many catches of a species the book says plainly what it likes. From the first there is a riddle. */
  tells: Readonly<Record<TellsOf, number>>;
  /** The tier at which a fish has a second line of its own. */
  secondLine: number;
  /** The tier at which the book shows its exact odds. */
  reveal: { odds: number };
  /** From this tier a hooked fish of these rarities is landed at once, as a clean catch. */
  quickReel: { tier: number; rarities: readonly RarityId[] };
  /** From this tier merchants pay this many times as much for the species. */
  sale: { tier: number; multiplier: number };
  /** The tier that turns the entry gold and gives the species' title. */
  title: number;
}

// ---------------------------------------------------------------- variants

/**
 * How a variant changes the look of any fish, made of parts that each may be
 * left out. Colours are written as 0xRRGGBB.
 */
/**
 * The parts an aura is made of. Each is drawn pixel by pixel round the fish by
 * `apps/client/src/aura/painter.ts`, on the catch card, in the book and in
 * the world.
 *
 * - haze: a living halo that hugs the fish and licks upward. Three colours, inside to out.
 * - shade: the same halo in the dark: two blacks, then the thin rim that shows it.
 * - spectrum: the same in even bands, one for each colour, that run outward.
 * - flames: fire off the back, hottest colour first.
 * - flares: loops of fire that rise off the edge and fall back.
 * - bolts: lightning along the edge: the core's colour, then its light.
 * - smoke: soft puffs that pour up or down.
 * - motes: small shapes that leave the fish and drift up or down.
 * - orbit: shapes that circle the fish, before it and behind it.
 * - rays: turning beams of light behind it.
 * - curtain: waves of light hanging above it, bottom colour first.
 * - tendrils: curling arms: the arm's colour, then its rim.
 * - halo: a ring over the head.
 * - echo: pale copies of the fish trailing behind it.
 * - glints: flashes on its edge.
 * - stars: a night sky inside the body: a cloud's colour, then the stars'.
 * - lights: spots on the body that blink on and off.
 */
export const AURA_KINDS = [
  'haze',
  'shade',
  'spectrum',
  'flames',
  'flares',
  'bolts',
  'smoke',
  'motes',
  'orbit',
  'rays',
  'curtain',
  'tendrils',
  'halo',
  'echo',
  'glints',
  'stars',
  'lights',
] as const;
export type AuraKind = (typeof AURA_KINDS)[number];

/** The small shapes that drift off a fish or circle it. */
export const AURA_SHAPES = [
  'dot',
  'plus',
  'star',
  'flake',
  'bubble',
  'drip',
  'feather',
  'shard',
  'rune',
  'wisp',
] as const;
export type AuraShape = (typeof AURA_SHAPES)[number];

export interface AuraLayer {
  kind: AuraKind;
  colors: readonly number[];
  /** How many of the thing there are at once, where it is made of things. */
  count?: number;
  /** For motes and orbit. */
  shape?: AuraShape;
  /** For motes and smoke: which way it goes. Up if left out. */
  drift?: 'up' | 'down';
}

export interface VariantLook {
  /** Colours laid over the species' own. */
  colors: Omit<FishColors, 'eye'>;
  /** How far the fish's colours go toward those, from 0 to 1. */
  blend: number;
  /** Colour of the stripe, bars or spots, if it is not blended like the rest. */
  mark?: number;
  /** Patches of skin in other colours: how much of the skin, and where. */
  patches?: {
    colors: readonly number[];
    amount: number;
    where: 'back' | 'all';
    /** Whether they give off light. */
    glows?: true;
  };
  /** Light given off by the whole skin. */
  glow?: { color: number; strength: number };
  /** Three colours that run along the body in turn, as on mother of pearl. */
  shimmer?: readonly [number, number, number];
  /** The share of the fish that can be seen through, as a pattern of gaps. */
  seeThrough?: number;
  /** The colour its eyes are lit in, if they are. */
  eye?: number;
  /** Things that it puts on the fish, and what it does to the fish's own shape (`wornTypes.ts`). */
  wears?: readonly WornThing[];
  shape?: WornShape;
  /** Colours of its sparks, from first to last. */
  sparks: readonly [number, number, number];
  /** What surrounds it, drawn first to last. How far it reaches comes from the price. */
  aura: readonly AuraLayer[];
}

/** A coat: one fish wears one at most. */
export interface Coat {
  id: string;
  name: string;
  /** What it multiplies the sale value by. */
  price: number;
  look: VariantLook;
  /** So rare that everyone on the island is told of a catch. */
  announce?: true;
  /** It is no coat but the one fish of a species that has a name, and what the book says of it (`famous.ts`). */
  famous?: { fish: string; story: string };
}

export interface VariantRules {
  /** `guarantee`: the most catches of one species there can be without a Shiny one. */
  shiny: {
    name: string;
    price: number;
    chance: number;
    guarantee: number;
    aura: readonly AuraLayer[];
  };
  /** The touch of the sleeping gods: one look, wherever the fish lives. */
  blessed: { name: string; price: number; look: VariantLook };
  coats: readonly Coat[];
}

/** All the data, as the checker takes it. */
export interface Content {
  rarities: readonly Rarity[];
  areas: readonly Area[];
  fish: readonly FishSpecies[];
  rods: readonly Rod[];
  baits: readonly Bait[];
  charms: readonly Charm[];
  bobbers: readonly Bobber[];
  bags: readonly BagSize[];
  boats: readonly Boat[];
  boatDocks: readonly BoatDock[];
  secrets: Readonly<Record<string, FishSecret>>;
  odds: CatchOdds;
  rules: CatchRules;
  levels: Levels;
  book: BookRules;
  variants: VariantRules;
  reel: ReelRules;
  fight: FightRules;
  cast: CastRules;
  world: WorldRules;
  weather: WeatherRules;
  weatherOdds: WeatherOdds;
  looks: LookCatalogue;
  shops: ShopRules;
  townsfolk: TownsfolkRules;
  /** Folk of the past, who can be talked to only while the spirit bell rings. */
  pastFolk: readonly Townsperson[];
  guide: GuideRules;
  /** Each island's walk map and waters. */
  maps: readonly IslandMap[];
  /** The sea they stand in: every place a boat can go. */
  sea: SeaRules;
  flotsam: FlotsamRules;
  flotsamOdds: FlotsamOdds;
  shoals: ShoalRules;
  lights: LightRules;
  riddles: RiddleWords;
  quickWaters: QuickWaters;
  isles: IslesRules;
  sleeper: SleeperRules;
  shadows: ShadowRules;
  shadowOdds: ShadowOdds;
  /** Fish one can see, in every other water. */
  passers: PasserRules;
  passerOdds: PasserOdds;
  hunters: HunterRules;
  travels: TravelRules;
  /** The chance of a traveller where it is that day, out of all casts, by its rarity. */
  strayOdds: Readonly<Partial<Record<RarityId, number>>>;
  travellerOdds: Readonly<Partial<Record<RarityId, number>>>;
  /** Fish of one water that spend a week in another, what fish do in the hand, and those that come once. */
  guests: GuestRules;
  hands: HandRules;
  once: OnceRules;
  /** The chance of one that comes once with each cast in its area. */
  onceChance: number;
  /** The chance of an animal of the sea with each cast into its water (`seaAnimals.ts`). */
  seaAnimalChance: number;
  hold: HoldRules;
  crust: CrustRules;
  /** The jugs of Swelter, and the Basin they are poured into. */
  pour: PourRules;
  /** The five rooms of the temple of Swelter, and the wheel they turn. */
  temple: TempleRules;
  /** The light of Old Daylight, its twelve beasts and their ring in the evening. */
  daylight: DaylightRules;
  /** The isles that hang on lines from the clouds, and the ride up to them. */
  dangles: DanglesRules;
  /** The punts on the sea of clouds, and what lies out there. */
  punts: PuntRules;
  /** The seventh wave and the lightning of the Stormcrown Isles. */
  storm: StormRules;
  /** The whirlpools of the Sunken Choir, and the song that moves its water. */
  choir: ChoirRules;
  /** The line that is let down at the Godsdeep, and the light that answers. */
  godsdeep: DeepRules;
  /** The Draught and the Dormitory below it. */
  ledges: LedgeRules;
  /** Hush, the Moon Basin, the Toll Rock and the Toe. */
  late: LateRules;
  /** The inn in a whale, her road and what is done in her. */
  swallow: SwallowRules;
  candle: CandleRules;
  /** The lift of the Overlock, and what carries one along a way of its own. */
  lock: LockRules;
  lines: readonly LineRules[];
  /** What moves in Burnishaw (`burnishaw.ts`). */
  harbour: HarbourRules;
  /** Longwhile, the island of hours. */
  longwhile: LongwhileRules;
  /** Thunderhearth, the island of fire and lightning. */
  thunderhearth: ThunderhearthRules;
  /** Glowering, the high cliffs with their caverns. */
  glowering: GloweringRules;
  /** The castle school of Duskquill. */
  duskquill: DuskquillRules;
  /** The wood that everybody grows, and what comes with rain, fog and a rainbow. */
  fleeting: FleetingRules;
  /** What all seas build together. */
  halfMade: HalfMadeRules;
  /** The lights that go over the sea by night, and the raft among them. */
  drift: DriftRules;
  /** The island of gold, the haze before it and the map in five corners. */
  enough: EnoughRules;
  goldOdds: GoldOdds;
  /** The library on a sea stack, and the rule of each of its books. */
  lending: LendingRules;
  /** The cards of the Lending Rocks that lost their heading, Nuisance, and the window that One Root gives. */
  cards: CardRules;
  daft: DaftRules;
  rootWindow: RootWindowRules;
  /** The Plughole, the Rehearsal and the Upright Fleet, round the Sunken Choir. */
  undertow: UndertowRules;
  /** The boat that dives, her parts, and the layers of the deep. */
  halfPint: HalfPintRules;
  /** The Unlanded, and what its members lost. */
  unlanded: UnlandedRules;
  /** The great jar of Lee Harbour, and the copper forks. */
  jar: JarRules;
  /** The round of the crown by boat, and the times to beat. */
  ring: RingRules;
  /** The round of the bells of the Sunken Choir, by the same rules. */
  bells: RingRules;
  /** The round of Soundings with the end of a rope, by the same rules. */
  rope: RingRules;
  breath: BreathRules;
  /** Frostspire Reach: its ice, its lantern, its slide and its blizzards. */
  frost: FrostRules;
  frostOdds: FrostOdds;
  aquarium: AquariumRules;
  quests: readonly Quest[];
  puzzles: readonly Puzzle[];
  /** How each puzzle is solved, by its id. */
  answers: Readonly<Record<string, PuzzleAnswer>>;
  requests: RequestRules;
  stock: StockRules;
  parts: readonly Part[];
  relics: readonly Relic[];
  bench: BenchRules;
  recipes: readonly Recipe[];
  keyThings: readonly KeyThing[];
  traps: TrapRules;
  nets: NetRules;
  bird: BirdRules;
  birdOdds: BirdOdds;
  pets: PetRules;
  hidden: readonly HiddenPlace[];
  passages: readonly Passage[];
  /** Every inside: its rooms and the doors between them. */
  insides: readonly Inside[];
  cups: CupRules;
  comforts: ComfortRules;
  glides: GlideRules;
  together: CompanyRules;
  daily: DailyRules;
  festivals: readonly Festival[];
  /** The chance of a fish of a festival in its waters, out of all casts, by its rarity. */
  festivalOdds: Readonly<Partial<Record<RarityId, number>>>;
  /** What people may be asked about, and what each of them gives once. */
  topics: readonly Topics[];
  onceGifts: readonly OnceGift[];
  /** Potions and daft drinks, and who pours them. */
  drinks: readonly Drink[];
  pourers: readonly string[];
  /** Fireworks and toys, the draughts board, and who comes to look at an aquarium. */
  toys: ToyRules;
  draughts: DraughtsRules;
  hallGuests: readonly HallGuest[];
  /** Quests after which one of two things for a tank is chosen. */
  prizeChoices: readonly PrizeChoice[];
  /** The caves under the old islands, and the pieces of a boat in them. */
  caves: CaveRules;
  homes: HomeRules;
  dreams: DreamRules;
  /** Undersold, the night market below the harbour. */
  market: MarketRules;
  lamps: LampRules;
  bill: BillRules;
  /** The cranes of Lashings, and what only the room knows of them. */
  grab: GrabRules;
  grabOdds: GrabOdds;
  /** What there is to be found out, and by the id of its quest what talks somebody round. */
  cases: readonly CaseRules[];
  persuasions: Readonly<Record<string, Persuasion>>;
  titles: readonly Title[];
  /** Emotes, seats, friends and trading. */
  social: SocialRules;
  guilds: GuildRules;
  bosses: readonly Boss[];
  /** How each fights, by its id. */
  bossSecrets: Readonly<Record<string, BossSecret>>;
  /** The great fish that come by, and how each fights, by its id. */
  hunts: HuntRules;
  huntSecrets: Readonly<Record<string, HuntSecret>>;
  bell: BellRules;
  arches: ArchesRules;
  dawdler: DawdlerRules;
  kiln: KilnRules;
  beds: BedRules;
  kite: KiteRules;
  stopclock: StopclockRules;
  weighhouse: WeighhouseRules;
  raftmarket: RaftmarketRules;
  stalls: StallRules;
  crates: readonly Crate[];
  shrine: ShrineRules;
  enchants: readonly Enchant[];
  altar: AltarRules;
  week: WeekRules;
  /** The large towns, their boards of jobs, and letters. */
  towns: readonly Town[];
  jobs: JobRules;
  post: PostRules;
  round: RoundRules;
  /** Their inns, those who know it all, and whoever goes about their day. */
  inns: readonly Inn[];
  /** A bunk at each hut on the way up Frostspire, which is a bed like those of the inns. */
  camps: readonly Inn[];
  knowers: readonly Knower[];
  walkers: readonly Walker[];
  followers: readonly Follower[];
  hazards: HazardRules;
  crews: CrewRules;
  haggle: HaggleRules;
  parrot: ParrotRules;
}

// ---------------------------------------------------------------- looks

/** Parts of a look with several shapes to choose from. */
export const LOOK_STYLE_PARTS = [
  'build',
  'face',
  'hairStyle',
  'beard',
  'hat',
  'glasses',
  'ears',
  'neck',
  'topStyle',
  'bottomStyle',
  'shoeStyle',
  'hands',
  'back',
  'costume',
  'lamp',
  'over',
  'trail',
  'rodGlow',
  'wake',
  'glider',
] as const;
export type LookStylePart = (typeof LOOK_STYLE_PARTS)[number];
/** Those that are no clothes and have no model: what `lookTrails.ts` holds. */
export const LOOK_EFFECT_PARTS = [
  'trail',
  'rodGlow',
  'wake',
  'glider',
] as const satisfies readonly LookStylePart[];
/** Parts of a look that are a colour, picked from a row of swatches. */
export const LOOK_COLOUR_PARTS = [
  'skin',
  'eyes',
  'hair',
  'hatColor',
  'hatTrim',
  'glassesColor',
  'earsColor',
  'neckColor',
  'top',
  'topTrim',
  'bottom',
  'bottomTrim',
  'shoes',
  'handsColor',
  'backColor',
  'costumeColor',
  'lampColor',
  'overColor',
] as const;
export type LookColourPart = (typeof LOOK_COLOUR_PARTS)[number];
export type LookPart = LookStylePart | LookColourPart;

/**
 * What a character looks like, as players show it to each other. Styles are
 * ids from the look catalogue; colours are 0xRRGGBB numbers from its swatches.
 */
export type CharacterLook = Record<LookStylePart, string> & Record<LookColourPart, number>;

export interface LookStyle {
  id: string;
  /** Shown in the creator. */
  name: string;
  /** What earns it. Left out, it is everyone's from the start. */
  earn?: Earn;
  /** A top that hangs outside the trousers and hides their belt, or the bib of overalls as well. */
  over?: 'belt' | 'bib';
  /** A hat that sits in the hair instead of covering the top of it. */
  showsHair?: true;
  /** A hat that is a mask over the whole head: no face, hair, beard, glasses or earrings are seen. The name over it always is. */
  whole?: true;
}

/** A crate of looks, sold for coins. All of it is shown before anybody pays (`crates.ts`). */
export interface Crate {
  id: string;
  name: string;
  tells: string;
  price: number;
  /** The best of it is certain by this crate at the latest. */
  sure: number;
  best: string;
  /** What may be in it, by the `thing` of its `earn`, and how likely each is among the others. */
  holds: readonly { thing: string; weight: number }[];
}

/** A spot on an island where players do something, and how near they must stand. */
export interface Place {
  area: AreaId;
  /** Where it is, in metres on the island. */
  x: number;
  z: number;
  /** Metres from the spot within which it can be used. */
  reach: number;
}

/** A corner of an outline on an island: [x, z] in metres. */
export type Corner = readonly [x: number, z: number];

/** A model standing somewhere on an island. */
export interface Placement {
  model: string;
  variant?: number;
  x: number;
  y: number;
  z: number;
  /** Turned about the upright axis, in radians. */
  turn?: number;
  /** Its size, where 1 is as built. */
  scale?: number;
  /** Tipped over sideways, in radians, as a boat pulled up a beach is. */
  lean?: number;
  /** Other colours than its own, for a model of the kits. */
  dye?: Dye;
}

/**
 * The ground each model covers seen from above, for each of its versions:
 * [lowest x, lowest z, highest x, highest z] in metres, before it is turned or
 * scaled. Written by `pnpm models` from the model catalogue.
 */
export type Footprints = Readonly<
  Record<string, readonly (readonly [number, number, number, number])[]>
>;

/**
 * Where players may walk on an island, and which water is where. The room
 * and the page both read it, so a player the page lets through is not
 * stopped by the room.
 */
export interface IslandMap {
  area: AreaId;
  /** Nobody goes farther than this from the middle, in metres. */
  reach: number;
  /** How far past the edge of the land a player may wade, in metres. */
  wade: number;
  /** The habitat of water no outline in `waters` covers. */
  openWater: string;
  /** Halls that boats sail about in, far past `reach`: their walls, which hold a boat in, and how far they go round their middle. */
  basins?: readonly { x: number; z: number; radius: number; outline: readonly Corner[] }[];
  /** Outlines of the land, by name. Together they are the ground; Blender builds it from them. */
  land: Readonly<Record<string, readonly Corner[]>>;
  /** Lines no one may cross, such as the edge of a raised terrace. */
  walls: readonly (readonly Corner[])[];
  /** Water by habitat. The first outline a spot is in wins. `area` is the map's own if left out. */
  waters: readonly { habitat: string; area?: AreaId; outline: readonly Corner[] }[];
  /** Water lying on the land, over the sea, that is fished: `y` is how high its surface is. */
  pools?: readonly {
    habitat: string;
    area?: AreaId;
    y: number;
    outline: readonly Corner[];
    /** As its habitat has it. Nobody ever stands in lava, whatever else the map says of the spot. */
    liquid?: 'lava';
    /** Gone while the spirit bell rings: nothing is cast into it then. */
    drains?: true;
    /** Which water it is follows from its player's own dream. Without one it is none. */
    dreamt?: true;
    /** Under a cliff: a throw over its edge that falls short runs on until it lies here (`WalkMap.runsOn`). */
    below?: true;
    /** A hole in the ice, hard to hit: a throw that goes by its middle this near, in metres, slips in (`WalkMap.runsOn`). */
    slips?: number;
  }[];
  /** Raised ground beside such pools and how high it is, the highest first. All other ground counts as the shore. */
  terraces?: readonly { y: number; outline: readonly Corner[] }[];
  /** Ways that come and go. All are shut on the map as it stands. */
  ways?: readonly Way[];
  /** The sea past the area's own water, if the map has any. */
  beyond?: WatersBeyond;
  /** Water that is not fished, such as a stream. A bobber there is refused. */
  stillWaters: readonly (readonly Corner[])[];
  /** Built things that can be walked on, off the land: docks, quays, steps. */
  walkways: readonly Placement[];
  /**
   * Models of walkways that boats go under: every boat, or those with these ids. Nobody steps up
   * onto one from a deck.
   */
  spans?: Readonly<Record<string, 'all' | readonly string[]>>;
  /** Things that may stand in the way. Only models in `blocking` do. */
  obstacles: readonly Placement[];
  /** Things afloat that a boat sails round, such as buoys. */
  afloat: readonly Placement[];
  /** Models that block, and how much of the box each fits in counts, from 0 to 1. */
  blocking: Readonly<Record<string, number>>;
  footprints: Footprints;
}

/** The waters of the sea round an island, by how far out they are. */
export interface WatersBeyond {
  area: AreaId;
  /** Within this of the middle, in metres, the water is still the island's own. */
  from: number;
  near: string;
  /** Farther out than `from` it is deep, except within `clear` metres of a place's edge. */
  deep: { habitat: string; from: number; clear: number };
  places: readonly SeaPlace[];
}

/** What opens a way: the bell while it rings, the giant while he breathes in, a boss while it is awake, or something the player has done. */
export type WayKey =
  | { by: 'bell' }
  | { by: 'breath' }
  /**
   * The water of the Lowering has gone under this ledge of it (`lowering.ts`), the sea has left
   * this stair of Ebb Street (`ebb.ts`), or this hedge of the Unmoved is open (`unmoved.ts`).
   */
  | { by: 'drained'; ledge: string }
  /** The song of the Sunken Choir that fills it is not being sung. */
  | { by: 'song'; fills: Song }
  /** How the boat of Turnturtle lies: right way up, or as she always does. */
  | { by: 'turtle'; up: boolean }
  | { by: 'awake'; boss: string }
  /** The two isles of the Dangles that this bridge joins hang level, and still (`dangles.ts`). */
  | { by: 'level'; bridge: string }
  /** The Courtesy of Burnishaw is down (`harbour.ts`). */
  | { by: 'courtesy' }
  /** That a festival is not on: its dress is in the way only while it is. */
  | { by: 'plain'; festival: string }
  /** A quest finished, or with `step`, come as far as that step of it, counted from 0. */
  | { by: 'quest'; quest: string; step?: number }
  | { by: 'puzzle'; puzzle: string };

/**
 * A way that is not there for everybody, or not always. Any one of its keys
 * opens it. Casting, boats and stepping ashore go by the map without it.
 */
export interface Way {
  id: string;
  /** What is walked on while it is open. */
  walkways: readonly Placement[];
  /** What bars it while it is shut. */
  walls?: readonly (readonly Corner[])[];
  open: readonly WayKey[];
}

/**
 * The spirit bell of Mistmere Fen. While it rings the village is there as it
 * was, for everybody in the room at once; then it rests.
 */
export interface BellRules {
  /** The place it is heard in. */
  place: string;
  /** Seconds it rings, and rests after that. */
  rings: number;
  rests: number;
  /** While it rings fish bite after this share of the usual wait, anywhere in this area's water. */
  area: AreaId;
  wait: number;
  /** The fish it answers with a stroke of its own, for everybody, once somebody lands one. */
  answers: string;
  /** Where it can be rung from, and what the button there says. Some only for whoever has done a quest. */
  ropes: readonly (Place & { label: string; quest?: string })[];
  /** Floors that stay when the only way to them has gone, and where a punt takes whoever is left there. */
  stranded: readonly (Place & { to: { x: number; z: number } })[];
}

/** Something the shrine can be asked for. Every wish is granted to the whole server. */
export type Wish = { id: string; name: string; price: number } & (
  | { by: 'weather'; weather: OrdinaryWeather }
  /** The clock runs on to dawn or to dusk. */
  | { by: 'hour'; part: 'dawn' | 'dusk' }
  /** It comes at the next dawn or dusk, whichever is its own. */
  | { by: 'rare'; weather: RareWeather; part: 'dawn' | 'dusk' }
);

/**
 * The offering shrine on the Quiet Mound. It takes coins or fish, and its
 * wishes are for everybody. Knocked-out players wake beside it.
 */
export interface ShrineRules {
  /** Where it is used from. */
  altar: Place;
  /** Shrines elsewhere that hear the same wishes, at the same prices and with the same rest. */
  elsewhere: readonly Place[];
  wishes: readonly Wish[];
  /** Seconds a wish rests for the whole server after it was granted. */
  rests: number;
  /** A wished weather holds until the next dawn or dusk, or the one after if that is nearer than this, in seconds. */
  leastHold: number;
  /** In the bowl a fish is worth this many times what a stall pays for it. */
  fishWorth: number;
  /** Waking the boss: what one gift costs, and how much of the meter it fills. */
  stir: { price: number; share: number };
  /** Where somebody wakes. */
  wakes: readonly { x: number; z: number }[];
  /** Blue lights over the water by night, each at some hours: where it hangs, and where a player follows it from. */
  lights: readonly (Place & { from: number; to: number; light: { x: number; z: number } })[];
}

/** One size of fish bag. Bought in order, and the largest bought is the one in use. */
export interface BagSize {
  id: string;
  name: string;
  /** How many fish it holds. */
  holds: number;
  /** In coins. The first is free, and everyone's. */
  price: number;
  /** The level it can be bought from. */
  level: number;
}

// ---------------------------------------------------------------- the sea

/** Round a place's own middle: metres to +x, over the sea, and to +z. */
export type FlightStop = readonly [x: number, y: number, z: number];

/** What the camera shows of a place at the first landing on it. */
export interface Flight {
  /** The place's id on the chart, or of a room that is on none. */
  place: string;
  /** Said under its name. */
  line: string;
  /** From leaving the player to being back with them. */
  seconds: number;
  /** What it passes on its way, and last what it rests at. */
  stops: readonly FlightStop[];
  /** Something heard as it sets off. */
  sound?:
    | 'spiritToll'
    | 'crownRings'
    | 'iceSings'
    | 'leavesRoll'
    | 'choirSings'
    | 'lightHums'
    | 'ropesHum';
}

/** An island or an islet in the sea. */
export interface SeaPlace {
  /** A short word, unique, that players' charts are saved with. Never change one. */
  id: string;
  name: string;
  /** What it is good for, in a line on the sea chart. */
  note: string;
  /** Its middle, in metres from the middle of the sea. */
  x: number;
  z: number;
  /** Everything on it is within this of its middle. */
  radius: number;
  /** Half its length along x and along z, for a place that is far longer than it is wide: how near it is goes by these. */
  half?: readonly [x: number, z: number];
  /** A sky of its own over it, whatever it does elsewhere. */
  sky?: PlaceSky;
}

/**
 * A part of a big island that was a place of its own before the islands were made fewer and
 * bigger (`districts.ts`). It keeps its id, its name and its find on the chart; `x` and `z`
 * are where its old middle came to lie, so what is written round that needs no change.
 */
export interface District extends SeaPlace {
  /** The island it is on now. */
  of: string;
  /** Water of its own, from its middle: where a trap lies now that was set round it before. Only what was a place needs it. */
  trap?: Corner;
}

/**
 * A sky that a place keeps for itself. Fish that wish for it bite there at any
 * time, though less often than under the real one (`CatchOdds.borrowed`), and
 * the coats of a weather or a season come only from the real sky.
 */
export interface PlaceSky {
  /** How far past the place's edge it reaches, in metres, so that a boat is under it before it lands. */
  reach?: number;
  weather?: OrdinaryWeather;
  /** The same season all over, or four: to its +z, +x, -z and -x sides. */
  season?: Season | readonly [Season, Season, Season, Season];
  /** A round hole in it, from the place's own middle, where the sky is always clear. */
  eye?: { x: number; z: number; radius: number };
  /** Rain by the clock, over this place alone. */
  rains?: RainClock;
  /** Degrees the four are turned on by, from +z towards +x: 45 has them meet along x and z. */
  turned?: number;
}

/**
 * A bank of mist round a place, which turns back whoever has no light that it
 * knows. All in metres, round its middle.
 */
export interface MistRules {
  /** The place in it, whose middle is the mist's. */
  place: string;
  /** How far out the mist reaches. A boat let through is asked again once it has been this far off. */
  edge: number;
  /** A boat without a light is turned round here, and never gets nearer than `nearest`. */
  turns: number;
  nearest: number;
  /** Nearer than this, a boat with a light keeps to the way in: an outline in the sea. */
  narrows: number;
  lane: readonly Corner[];
  /** The quest that gives the light, and the first of its steps, counted from 0, on which the player has it. */
  quest: string;
  from: number;
  /** What a turned player reads the first time, and after that. */
  turned: readonly [string, string];
  /** What a guest without a light of their own reads as they step ashore. */
  guest: string;
}

export interface SeaRules {
  /** Nobody sails farther than this from the middle, in metres. */
  reach: number;
  /** Every place a player can land. The first is home. */
  places: readonly SeaPlace[];
  /** The parts of them that were places of their own once. A chart keeps those a player has found. */
  districts: readonly District[];
  /** Spots held for places still to be built: no shoal goes there. */
  keptClear: readonly { x: number; z: number; radius: number }[];
  /** Where the home island's own water ends, and where the deep begins, in metres from the middle. */
  waters: { home: number; deep: number; clear: number };
  mists: readonly MistRules[];
  /** Places that are never where they were, by id. Charts keep them beside the rest. */
  wanderers: readonly string[];
}

/** What a player is told of the things they find afloat. */
export interface FlotsamRules {
  /** A find is taken when the side of its player's boat comes this near, in metres. */
  reach: number;
  /** The most one player finds in an hour. */
  hourly: number;
  /** How near a buried chest a player digs from, in metres. */
  digReach: number;
  /** A bobber found only in chests: its chance in each, and the chest it is certain by. */
  prize: { bobber: string; chance: number; chests: number };
}

/** From the least to the most of something. */
export interface Span {
  least: number;
  most: number;
}

/** How finds come and what they hold. Server only. */
export interface FlotsamOdds {
  /** Seconds under way between one find and the next. */
  every: Span;
  /** How far ahead of the boat it is put, in metres, and how far to either side. */
  ahead: Span;
  aside: number;
  /** Seconds before one nobody took sinks. */
  lasts: number;
  /** The chance that a find is a bottle with a map, for a player with none. */
  bottle: number;
  /** Coins, and bait worth about this many coins, though never more than `mostBait` pieces. */
  crate: { coins: Span; baitWorth: number };
  chest: { coins: Span; baitWorth: number };
  mostBait: number;
  /** Where chests are buried, by the place's id, in metres from its middle. */
  spots: Readonly<Record<string, readonly Corner[]>>;
}

/** Patches of water where fish bite sooner, which drift and move on. Server only. */
export interface ShoalRules {
  /** One shoal for each, kept to this habitat of the sea. */
  waters: readonly string[];
  /** Metres from its middle to its edge. */
  radius: number;
  /** What the wait for a bite is multiplied by. */
  wait: number;
  /** Seconds one lasts, and seconds before the next in the same water. */
  lasts: Span;
  rest: Span;
  /** Metres a second. */
  drift: Span;
  /** How far it keeps from the edge of every place, and from the edge of the sea. */
  fromPlaces: number;
  fromEdge: number;
}

/**
 * What the small places do by the hour of the day, and by nothing else: the
 * room and the page work it out alike (`packages/shared/src/isles.ts`).
 * Lengths of time are in hours of the game's day, which are real minutes.
 */
/** By the id of a water: what the wait for a bite there is multiplied by. */
export type QuickWaters = Readonly<Record<string, number>>;

export interface IslesRules {
  /** The pool of Kettle Rock: at every so many hours it boils, and before that it whistles. */
  kettle: { every: number; whistles: number; boils: number };
  /**
   * The lamp of the Snuffed Light. Once somebody who has brought it oil has
   * lit it, after `from`, it burns until `to`, and its beam goes round over the
   * water. Fish bite sooner where the beam lies.
   */
  beam: {
    place: string;
    from: number;
    to: number;
    /** Hours the beam takes to go round once: out over the +z side first, and on by way of +x. */
    round: number;
    /** Degrees it lies over to each side of its middle, and from where to where, in metres from the lamp. */
    half: number;
    near: number;
    far: number;
    /** What the wait for a bite is multiplied by there. */
    wait: number;
    /** Where somebody stands to light it, the quest that fills it for them, and the first of its steps, counted from 0, on which it is full. */
    lamp: Place;
    quest: string;
    step: number;
  };
  /** The Open Palm: the hours its fingers begin to close and to open, and how long either takes. */
  hand: { closes: number; opens: number; takes: number };
  /** The Upbeat: from which hour of every so many something hums in its middle, until they are over. */
  hum: { place: string; every: number; from: number };
  /** Water that is another water for a time, with fish of its own. */
  turns: readonly {
    area: AreaId;
    habitat: string;
    becomes: string;
    /** `boil`: while the kettle boils. `closed`: while the hand is shut. `hums`: while the Upbeat hums. A clock of rain: while the water stands high after it. */
    while: 'boil' | 'closed' | 'hums' | RainClock;
  }[];
}

/**
 * The giant that Emberjaw Caldera is. At every so many hours he stirs in his
 * sleep, and players strike the town's four anvils to lull him. He then
 * breathes out warm, and fish bite sooner. When he stirs follows from the hour
 * alone (`packages/shared/src/sleeper.ts`); how far the lullaby has got is the
 * room's. Lengths of time are in hours of the game's day, which are real minutes.
 */
export interface SleeperRules {
  /** The place he is, and the area whose fish bite sooner in his warm breath. */
  place: string;
  area: AreaId;
  /** He stirs at `first`, and every so many hours after it, for `stirs` hours at most. */
  first: number;
  every: number;
  stirs: number;
  /** Where each anvil is struck from, the lowest note first. */
  anvils: readonly Place[];
  /** The lullaby: which anvil each stroke falls on, by its place in the list. */
  tune: readonly number[];
  /** How long his warm breath lasts, and what the wait for a bite is multiplied by in it. */
  breath: number;
  wait: number;
  /** The fish that is what he dreams of: he sighs for it as for the lullaby, whoever lands one. */
  answers: string;
}

/** A spot of water where a drifting light may lie. */
export interface LightSpot {
  id: string;
  /** Where that is, in words that follow "on the water". */
  words: string;
  /** Its area's water that it lies on. */
  habitat: string;
  x: number;
  z: number;
  /** Where somebody stands to cast into it, and which way they face, in degrees. */
  stand: { x: number; z: number; turn: number };
}

/**
 * A pale light that settles on the water at one place after another, where
 * fish bite sooner. Server only: the page is told where it is, and no more.
 */
export interface LightRules {
  area: AreaId;
  /** Metres from it within which fish bite sooner, and what the wait is multiplied by there. */
  radius: number;
  wait: number;
  /** Seconds it lies in one place, and seconds before it lies in the next. */
  lasts: number;
  rest: Span;
  /** It never lies twice running on the same water. */
  spots: readonly LightSpot[];
}

// ---------------------------------------------------------------- boats

/** What a boat is for, which is how the boatyard sorts them. */
export const BOAT_FLEETS = ['working', 'fast', 'deck', 'odd', 'joke'] as const;
export type BoatFleet = (typeof BOAT_FLEETS)[number];

/** A flat piece of deck: [lowest x, lowest z, highest x, highest z, height over the sea], in metres. */
export type DeckPiece = readonly [number, number, number, number, number];
/** Something standing on a deck: [x, z, how near its middle a player gets]. */
export type DeckPost = readonly [number, number, number];

/** A boat. Its model is `boat-<id>`, built in Blender, with its bow at +z. */
export type Boat = {
  id: string;
  name: string;
  description: string;
  fleet: BoatFleet;
  /** The level needed to buy it. */
  level: number;
  /** How many may be aboard, its owner among them. */
  places: number;
  /** Metres a second with all sail set. Players walk at `WORLD_RULES.walkSpeed`. */
  speed: number;
  /** Degrees a second it swings round at speed. */
  turn: number;
  /** Seconds from lying still to full speed. */
  gather: number;
  /** The size of its hull on the water, in metres, for keeping it off land and docks. */
  length: number;
  beam: number;
  /** Where the owner stands to sail it. */
  helm: { x: number; z: number };
  deck: readonly DeckPiece[];
  posts: readonly DeckPost[];
  /** It has sails: two more models, `-set` for under way and `-furled` for lying still. */
  sails?: true;
  /** One sees through it, and it leaves no wake. */
  ghost?: true;
} & ({ soldIn: AreaId; price: number; earn?: undefined } | { soldIn: null; price: 0; earn: Earn });

/** A place where a boat lies when it is called. `turn` is in degrees, 0 with its bow to +z. */
export interface Mooring {
  x: number;
  z: number;
  turn: number;
  /** The longest and widest boat it takes. */
  length: number;
  beam: number;
}

/** A spot on a dock where players call their boats. */
export interface BoatDock extends Place {
  /** Seconds after which an empty boat is put away here, where berths are few and players many. */
  clears?: number;
  /** What the button for calling a boat says, where it is not the usual words. */
  calls?: string;
  name: string;
  /** A landing out at sea, where a player who owns no boat is taken home if they ask. */
  ferry?: boolean;
  /** Whether boats are sold here too. */
  sells: boolean;
  /** The longest and the broadest boat that gets here, where that is not every boat. */
  most?: { length: number; beam: number };
  moorings: readonly Mooring[];
}

/** A tackle shop: it sells the rods and bobbers whose `soldIn` is its `wares`, and every bait. */
export interface RodShop extends Place {
  name: string;
  wares: AreaId;
  /** Only these of the rods sold in those waters, which no other shop there has then. */
  rods?: readonly string[];
  /** Behind a door that asks for something (`OFFERINGS`): nobody buys while it is shut. */
  behind?: string;
  /** Whether larger bags are sold here too. */
  bags: boolean;
}

/** Selling fish and buying rods and other gear. */
export interface ShopRules {
  /** Where fish are sold. Every merchant pays the same. `person` is talked to over the counter. */
  merchants: readonly (Place & { person?: string })[];
  /** Where rods are bought, with bait, bobbers and, at some, bags. */
  rodShops: readonly RodShop[];
  /** Where bait is bought and nothing else. */
  baitShops: readonly Place[];
  /** Selling a fish of this rarity or rarer asks the player first. */
  askBeforeSelling: RarityId;
}

export interface Wardrobe {
  area: AreaId;
  /** Whose it is, where somebody sells looks at it that no other has (`Earn`, `at`), and how one says where that is. */
  of?: string;
  name?: string;
  /** Where it stands, in metres on the island. */
  x: number;
  z: number;
}

export interface LookCatalogue {
  /**
   * Shapes for each styled part. A style other than `none` is a Blender model
   * named `<part>-<id>`; tops, trousers and shoes are several, one for each
   * joint they cover, named `<part>-<id>-<joint>`.
   */
  styles: Record<LookStylePart, readonly LookStyle[]>;
  swatches: Record<LookColourPart, readonly number[]>;
  /** Chosen once, at sign-up; and once more by players from before there was so much to choose. */
  body: readonly LookPart[];
  /** Changed at a wardrobe. */
  worn: readonly LookPart[];
  /** Shown before a player has chosen. */
  starting: CharacterLook;
  wardrobes: readonly Wardrobe[];
  /** How near a wardrobe a player must stand to use it, in metres. */
  wardrobeReach: number;
}

/** What notice boards say. */
export interface NoticeRules {
  /** Where notice boards are read. */
  boards: readonly Place[];
  /** Tips pinned to every board, one a line. Weekly tasks join them later. */
  tips: readonly string[];
}

// ---------------------------------------------------------------- townsfolk

/**
 * Someone who lives on an island and stands in one spot, like the quest
 * givers of older role-playing games. Standing within `reach` lets a player
 * talk to them. They decide nothing of value, so the page alone shows them.
 */
export interface Townsperson extends Place {
  /** A short word, unique, that also names the models: `townsfolk-<id>`. */
  id: string;
  /** Whose models they have, if not their own: for people who only stand in while a place is tried out. */
  model?: string;
  /** Their name, as the talk panel heads it. */
  name: string;
  /** What they do, a word or two: "Shipwright". */
  role: string;
  /** Height of the ground they stand on, in metres above the sea. */
  y: number;
  /** Which way they face, in degrees: 0 faces +z, 90 faces +x. */
  turn: number;
  /** What the bubble over their head says when a player comes near. */
  greeting: string;
  /** What they say when talked to, a line each. */
  lines: readonly string[];
  /** For somebody who says one line in a day of the game and no more: what there is to see of them after that. */
  daily?: string;
  /** What they say first, once the player has finished a quest. */
  after?: { quest: string; line: string };
  /** What else they say, each when its time is right: the hour, the weather, what the player has done. */
  says?: readonly Say[];
  /** How they hold themselves, if they do not simply stand there. */
  pose?: Pose;
  /** How high over the ground their neck is, in metres, if not where a grown person's is. */
  neck?: number;
  /** The hours they sleep, if they do: chin on chest, where they are. A talk wakes them for a while. */
  asleep?: readonly TimeOfDay[];
  /**
   * Where they are instead for a player who has finished a quest, and for good.
   * Such a one stands in nobody's way, as the map is the same for everybody.
   */
  later?: { quest: string; x: number; y: number; z: number; turn: number };
  /**
   * A quest takes them along or puts them elsewhere for as long as a step of it lasts
   * (`rideTypes.ts`). Such a one stands in nobody's way.
   */
  travels?: true;
  /** The quest after which nobody meets them where they lived any more. */
  gone?: string;
  /** The same, but they live nowhere: they are about only while a step says where. */
  called?: true;
  /**
   * They are there at these hours or in this weather and at no other time, and
   * in nobody's way. With `alone`, only for a player with nobody else within so
   * many metres: that part is the page's, as each page draws its own.
   */
  comes?: { time: readonly TimeOfDay[]; weather: readonly Weather[]; alone?: number };
  /**
   * They are there on these days of the calendar only, every year, the last one counted,
   * and in nobody's way (`berthVisitors.ts`).
   */
  stays?: readonly { from: YearDay; to: YearDay }[];
}

/** Every island's townsfolk, and how near a player comes before they speak. */
export interface TownsfolkRules {
  /** Metres within which a townsperson greets a player and turns to look. */
  greetReach: number;
  people: readonly Townsperson[];
}

// ---------------------------------------------------------------- the guide

/** What the room must see to move a player on from a step of the guide. */
export const GUIDE_DONE_BY = ['talk', 'landed', 'sold', 'bought', 'ashore', 'look'] as const;
export type GuideDoneBy = (typeof GUIDE_DONE_BY)[number];
/** A window that a step may ask a player to look into. */
export const GUIDE_LOOKS = ['bag', 'book', 'shop', 'chart'] as const;
export type GuideLook = (typeof GUIDE_LOOKS)[number];
/** Where a step's marker points: the guide, a fish stall or a rod shop. */
export const GUIDE_MARKERS = ['guide', 'merchant', 'rodShop'] as const;
export type GuideMarker = (typeof GUIDE_MARKERS)[number];

/** One step of the guided first catch. */
export interface GuideStep {
  /** A short word, unique among the steps. */
  id: string;
  /**
   * `talk`: talking to the guide. `landed`: landing any fish. `sold`: selling
   * any fish. `bought`: buying the guide's rod, or already owning it. `ashore`:
   * being rowed in to the pier. `look`: looking into the window that `looks` names.
   */
  doneBy: GuideDoneBy;
  looks?: GuideLook;
  /** Done aboard the guide's boat, on the way in (`opening.ts`). */
  aboard?: true;
  /** The step after it, by id, or nothing after the last. The one that follows in the list if left out. */
  next?: string | null;
  /** The goal line at the top of the screen. */
  goal: string;
  /** For `bought`: the goal line once the player has the coins. */
  ready?: string;
  /** Where the marker bobs, if anywhere. */
  marker?: GuideMarker;
  /** What the guide says when talked to during this step. */
  lines: readonly string[];
}

/** The guided first catch. */
export interface GuideRules {
  /** The townsperson who guides, by id. */
  guide: string;
  /** The rod a new player is guided to save for, by id. */
  rod: string;
  /** Players are saved with a step's place in this list: new ones go at its end, and none is ever moved. */
  steps: readonly GuideStep[];
  /** The step of the opening that a new character begins with, by id. */
  opens: string;
  /** Where somebody goes on ashore whose page cannot show the boat, by the step they were on. */
  ashore: Readonly<Record<string, string>>;
}

// ---------------------------------------------------------------- quests

/**
 * An errand is one small favour, a chain several steps for one prize, a main
 * quest the tale of a place, a riddle the long one across every island, and a
 * deed the small adventure that a main rod asks for (`deeds.ts`). An exam is three small
 * tasks for whoever has a main rod, and gilds it (`exams.ts`). A job is one of a crew's,
 * which is never in the list of quests and may come again (`crewTypes.ts`).
 */
export const QUEST_KINDS = ['errand', 'chain', 'main', 'riddle', 'deed', 'exam', 'job'] as const;
export type QuestKind = (typeof QUEST_KINDS)[number];

/** Somewhere a quest leads: a spot in the world, with the height of the ground there. */
export interface QuestSpot {
  id: string;
  x: number;
  y: number;
  z: number;
  /** Which way what stands there is turned, in degrees. */
  turn?: number;
  /** Times its size, for a piece of a puzzle whose pieces differ. */
  scale?: number;
  /** For a `find`: what stands here until then, where each spot has something of its own. */
  stands?: string;
  /** For a `find`: what stands here once it is seen to, where each spot has something of its own. */
  leaves?: string;
  /** For a `find`: what is read as this one is seen to. */
  tells?: readonly string[];
}

/**
 * What a player can see at a place a quest sends them to, so that nobody is
 * asked about something that was never there. Only the page draws it.
 *
 * - lights: a few small lights going slowly round, whenever the step's hours
 *   and weather hold, from that step until the quest is done.
 * - flare: a burst of gold light as the step ends.
 * - answer: as the step ends, the old houses in the water of Mistmere Fen say
 *   good night one after another.
 */
export const QUEST_SIGHTS = ['lights', 'flare', 'answer', 'bottle'] as const;
export interface QuestSight {
  kind: (typeof QUEST_SIGHTS)[number];
  /** Its middle, which is up in the air. */
  x: number;
  y: number;
  z: number;
}

/**
 * What finishes a step of a quest. The room sees it done. With `bell` it counts
 * only while the spirit bell rings, from so many seconds after the stroke on.
 */
export type QuestTask =
  /** Talk to somebody, who says these lines. */
  | {
      by: 'talk';
      person: string;
      lines: readonly string[];
      /** What they want for it, in coins. */
      coins?: number;
      bell?: number;
      /** What the player may answer. It changes nothing. */
      replies?: readonly Reply[];
    }
  /**
   * Show somebody a fish of one's own from the bag, a favourite or a special
   * one too. They only look: it stays in the bag. `wrong` is said of any other.
   */
  | {
      by: 'show';
      person: string;
      wants: SomeFish;
      lines: readonly string[];
      wrong: string;
    }
  /**
   * Talk somebody round, or tell them who did it (`persuadeTypes.ts`): in each round one
   * of several answers. Which of them get anywhere only the room knows. A wrong one
   * costs nothing but the breath. They say `lines` once it is done.
   */
  | {
      by: 'persuade';
      person: string;
      rounds: readonly PersuadeRound[];
      lines: readonly string[];
    }
  /** Bring somebody fish of a species from the bag. They say the lines once they have them. */
  | {
      by: 'bring';
      person: string;
      fish: string;
      count: number;
      lines: readonly string[];
      bell?: number;
    }
  /** Land fish that fit everything named here. */
  | {
      by: 'catch';
      count: number;
      fish?: string;
      area?: AreaId;
      habitat?: string;
      /** This rarity, or a rarer one. */
      rarity?: RarityId;
      time?: readonly TimeOfDay[];
      weather?: readonly Weather[];
      clean?: true;
      /** On this rod and no other, by its id. */
      rod?: string;
    }
  /**
   * Go to each spot and do something there, by a button that says `label`.
   * `model` stands there until it is done, and `leaves` from then on.
   */
  | {
      by: 'find';
      label: string;
      model?: string;
      leaves?: string;
      reach: number;
      spots: readonly QuestSpot[];
      bell?: number;
      /** Only while the spirit bell does not ring: what the past has left, and not what is there in it. */
      still?: true;
      time?: readonly TimeOfDay[];
      weather?: readonly Weather[];
      /** Only while snow comes down the Arm of Frostspire (`frost.ts`). */
      sliding?: true;
      /** In the order of the list: one out of its turn, and they begin again. */
      inOrder?: true;
      /** So many of them are enough, where not all of them have to be found. */
      enough?: number;
      /** Only while no Listener stands there: each spot has the id of its plinth (`gracefall.ts`). */
      bare?: true;
      /** What is written there, read out once the last of them is seen to. */
      reads?: readonly string[];
    }
  /** Stand somewhere, at an hour or in a weather if they are named. */
  | {
      by: 'visit';
      x: number;
      z: number;
      reach: number;
      time?: readonly TimeOfDay[];
      weather?: readonly Weather[];
      bell?: number;
      /** Only while the rain of Swelter does not fall (`swelterRain.ts`). */
      dry?: true;
      /** Out on the water: it counts aboard a boat, their own or somebody else's, and only there. */
      afloat?: true;
      /** What is read there as it ends. */
      reads?: readonly string[];
      /** What there is to see there. Without one, the words must not speak of any. */
      sight?: QuestSight;
    }
  /** Bring in a fish of paper under one rule, as often as one likes (`trialTypes.ts`). */
  | TrialTask
  /** Take somebody along by boat (`rideTypes.ts`). */
  | RideTask
  /** Walk something small home without its getting wet (`shelterTypes.ts`). */
  | LeadTask
  /** Have so many tired animals in the Lie-Down, from hunts before the quest as well (`shelter.ts`). */
  | { by: 'shelter'; count: number }
  | { by: 'solve'; puzzle: string }
  /** Cast something somewhere: a letter, into the net beside another rock. The spot is in water. */
  | { by: 'post'; x: number; z: number; reach: number }
  /** Catch so many moths in Mothwick Wood. */
  | { by: 'net'; count: number }
  /** Have the diving bird bring up so many fish (`bird.ts`). It comes along for as long as the step lasts. */
  | { by: 'dive'; count: number }
  /**
   * Sail the course through the Whistling Arches, round the crown of Stormcrown (`ring.ts`)
   * round the bells of the Sunken Choir (`choirRound.ts`) or round Soundings (`godsdeepRound.ts`),
   * within the fair or the swift time of the boat if one is named.
   */
  | { by: 'sail'; within?: 'fair' | 'swift'; course?: SailCourse }
  /** Be on Emberjaw Caldera when its giant is sung back to sleep, whoever strikes the anvils. */
  | { by: 'lull' }
  /** Light the nine old lamps of Lanternquay in one round. */
  | { by: 'lamps' }
  /** Have let so many rains back in at the temple of Swelter, before or since. */
  | { by: 'rains'; count: number }
  /** Bring a pour of so many jugs from the highest shelf of Swelter to its Basin, every tip by their own hand. */
  | { by: 'pour'; water: number }
  /**
   * Stand in the thirteenth place of the ring of Old Daylight on so many evenings
   * (`daylight.ts`). With `ever` those before the quest count as well.
   */
  | { by: 'ring'; count: number; ever?: true }
  /** Go beside the oldest beast of Old Daylight all the way into the surf, in one night. */
  | { by: 'walk' }
  /** Hang something on the loose line of the Dangles, leave the nibbles be and pull at the bite (`dangles.ts`). */
  | { by: 'cloud' }
  /** Snatch so many things that hang beside a line, each of them once, while the car goes by (`lines.ts`). */
  | { by: 'snatch'; count: number }
  /** Let fish go in the Overnight Wood, stop up a rain bowl, or fill the plate of Doubtful Isle (`fleeting.ts`). Pull the plug, play a tune back, or haul the ships level (`undertow.ts`). Put strokes into what everybody builds (`halfMade.ts`). Set a light down on the Lantern Drift (`drift.ts`). Lay something plain on the scales of Enough (`enough.ts`). Play a tune back, or count a strike right, in a book of the Lending Rocks (`lending.ts`). */
  | { by: 'act'; act: ActId; count: number }
  /**
   * On the Stormcrown Isles (`storm.ts`), so many times: ring the bell with the seventh
   * wave, stand through one where it comes over, pick up the splinter of a strike, or
   * stand by the glass tree that is struck.
   */
  | { by: 'storm'; what: StormDeed; count: number }
  /** Stand in a room of the Sunken Choir as its song changes, so many times (`choir.ts`). */
  | { by: 'song'; room: string; count: number }
  /** Let so many of the game's days go by, here or away. Nothing is lost by coming late. */
  | { by: 'wait'; days: number }
  /** Use an emote somewhere: a wave, a bow. */
  | {
      by: 'emote';
      emote: string;
      x: number;
      z: number;
      reach: number;
      time?: readonly TimeOfDay[];
      weather?: readonly Weather[];
      reads?: readonly string[];
    }
  /** Stand somewhere and keep still for so many seconds. */
  | {
      by: 'still';
      x: number;
      z: number;
      reach: number;
      seconds: number;
      time?: readonly TimeOfDay[];
      weather?: readonly Weather[];
      reads?: readonly string[];
    }
  /** Several things, in any order. Each is ticked off in the quest book. */
  | { by: 'gather'; parts: readonly GatherPart[] };

/** What a part of a `gather` step may be: anything that is done or not, or counted. */
export type PartTask = Extract<
  QuestTask,
  { by: 'talk' | 'bring' | 'show' | 'catch' | 'visit' | 'emote' | 'still' | 'net' }
>;
export interface GatherPart {
  /** A short word, unique in its step. Saved with the player. */
  id: string;
  /** What it says in the list, such as "Ask Gideon Burr". */
  goal: string;
  task: PartTask;
}

export interface QuestStep {
  /** The goal line at the top of the screen. A count is added to it. */
  goal: string;
  task: QuestTask;
  /** What the giver says if asked meanwhile. */
  waiting?: string;
  /** What the giver says to whoever asks for a hint, and asks again (`questHints.ts`). */
  hints?: Hints;
  /** Set for a step whose place is for the player to work out: no marker leads there. */
  hidden?: true;
  /** Who is somewhere else than at home while the step lasts (`rideTypes.ts`). */
  stands?: readonly Standing[];
}

/** What a quest pays at its end, besides the things whose `earn` names it. */
export interface QuestPrize {
  coins: number;
  xp: number;
  bait?: { id: string; count: number };
  /** A rod that nothing else gives. */
  rod?: string;
  /** A trap of a kind the workbench makes, for whoever has none of it. */
  trap?: string;
  /** Gear against cold, storm or depth, for whoever has none of it. */
  gear?: string;
}

/** A way between two places that are not joined, for whoever has finished a quest. */
export interface Passage {
  id: string;
  label: string;
  quest: string;
  x: number;
  z: number;
  reach: number;
  /** Where whoever takes it comes out. */
  to: { x: number; z: number };
}

/** A favour or a tale. It ends beside a person, who gives the prize. Done once by each player. */
export interface Quest {
  /** Saved with the player. Never change one. */
  id: string;
  name: string;
  kind: QuestKind;
  /** The townsperson who asks, by id. */
  giver: string;
  /** What must come first: a level, quests finished, places landed on. */
  needs?: {
    level?: number;
    quests?: readonly string[];
    visited?: string;
    /** A quest that must not have been begun: after it, this one would make no sense. */
    before?: string;
  };
  /** What the giver says, after their own lines, to a player who has not yet what it needs. */
  soon?: string;
  /**
   * A place and an hour at which it begins by itself, for whoever may take it.
   * Its giver never offers it, but knows what to say about it once it is under
   * way. `sight` is there to see for whoever it waits for, and `ask` is read.
   */
  starts?: {
    x: number;
    z: number;
    reach: number;
    /** What the button says, where the player has to use what is there: merely coming by does not begin it. */
    use?: string;
    time?: readonly TimeOfDay[];
    weather?: readonly Weather[];
    sight: QuestSight;
  };
  /** What the giver says in asking. */
  ask: readonly string[];
  /** What the player may answer besides yes and no. The offer stands. */
  replies?: readonly Reply[];
  /** What the giver says to a no, and calls after somebody who simply walks off. They ask again. */
  no?: string;
  off?: string;
  steps: readonly QuestStep[];
  prize: QuestPrize;
  /**
   * From this step on it cannot be given up: the player has been given something for
   * good that hangs on it, such as a light that the mist knows. What a step has taken
   * from them (`bring`, or `talk` with coins) keeps it by itself.
   */
  keepsFrom?: number;
  /**
   * For a deed: the main rod, by its id, that its shop sells only to whoever has
   * finished this. Nobody who has the rod is asked for it. `stands` is where the rod
   * itself is to be seen in the world until it is theirs, and `lean` how far it leans,
   * in degrees, until the deed is done.
   */
  opens?: string;
  stands?: Omit<QuestSpot, 'id'> & { lean?: number };
  /** For an exam: the main rod it is of. Only whoever has the rod is asked, and nothing hangs on it but a gilded mark. */
  exams?: string;
  /** What stands in the world from then on, for whoever has finished it. */
  leaves?: readonly (QuestSpot & { model: string; variant?: number })[];
}

/**
 * A quest as it is written down. Its coins and its XP are worked out from its level and its
 * length, and if it pays well so is the level it asks for, where it says none (`questWorth.ts`).
 */
export type QuestDraft = Omit<Quest, 'prize'> & {
  prize?: Omit<QuestPrize, 'coins' | 'xp'>;
};

/**
 * Things standing in the world that a player turns or strikes. Each player has
 * them as they left them, and once solved they stay so for that player.
 *
 * - turn: each piece faces one of eight ways, and a touch turns it one on.
 * - order: each piece is struck once, in the right order.
 */
export interface Puzzle {
  id: string;
  kind: 'turn' | 'order';
  /** What the button by a piece says. */
  label: string;
  reach: number;
  /** The part that turns, or lights up as it is struck: a model of its own. */
  model: string;
  /** How high over the ground that part sits. */
  lift: number;
  /** `turn` is which way a piece faces at first, in eighths of a whole turn. */
  pieces: readonly QuestSpot[];
  /**
   * Where one stands to have the pieces play their tune, for a puzzle whose
   * answer is another one for each player (`PuzzleAnswer.drawn`).
   */
  sings?: { label: string; x: number; z: number; reach: number };
  /** No piece shows that it is right before all of them are, so that looking beats trying. */
  together?: true;
}

/** Which way each piece must face in eighths of a turn, or the order they are struck in, by place in the list. */
export interface PuzzleAnswer {
  pieces: readonly number[];
  /** Another order for each player, drawn by who they are: `pieces` is only the first one shuffled. */
  drawn?: true;
  /** The parts of the day it answers in; always if left out. */
  time?: readonly TimeOfDay[];
}

/** Somebody who asks for one fish after another, with no end. */
export interface Requester {
  person: string;
  /** The page of the book they choose from. */
  area: AreaId;
  /** What they say in asking, before the fish they would like are shown; and once they have one. */
  ask: readonly string[];
  thanks: readonly string[];
}

/**
 * People who would like a fish: each shows a few they would be glad of, and has
 * whichever a player likes to bring, landed since it was asked for. Nothing
 * counts down. Things that cannot be bought come after so many (`Earn`, `asked`).
 */
export interface RequestRules {
  people: readonly Requester[];
  /** How many fish they show at once. */
  shows: number;
  /** Times what a fish stall gives for the fish, and times the XP of its catch. A whole number. */
  pays: number;
  /** The least paid for one, by rarity. The smallest fish would else pay less than an ordinary cast brings. */
  least: Readonly<Partial<Record<RarityId, number>>>;
  /** Which rarities are asked for once a player has done so many for somebody. */
  rungs: readonly { from: number; rarities: readonly RarityId[] }[];
  /** Bait on top, every so many. */
  gift: { every: number; bait: { id: string; count: number } };
}

// ---------------------------------------------------------------- the aquarium

/** A flat rectangle on the floor: [lowest x, lowest z, highest x, highest z]. */
export type FloorRect = readonly [minX: number, minZ: number, maxX: number, maxZ: number];

/**
 * A room of an aquarium hall. Places are metres from the middle of the first
 * room; the way in is on its +z side. A room opens with the first tank
 * bought for it.
 */
export interface HallRoom {
  id: string;
  name: string;
  floor: FloorRect;
  /** How high its walls are, in metres. */
  height: number;
  /** The room it is reached from and the gap in the wall between them. Left out for the first. */
  from?: { room: string; doorway: FloorRect };
}

/** A tank, bought once and kept. Each has one place in the hall. */
export interface Tank {
  /** Saved with the player. Never change one. */
  id: string;
  name: string;
  description: string;
  room: string;
  /** The middle of its foot, in the hall. Its long side runs along x. */
  x: number;
  z: number;
  /** The water inside it, in metres: across, front to back, and how deep. */
  size: readonly [width: number, depth: number, height: number];
  /** Its frame: `tank-<frame>` in Blender, and how high over the floor its water begins. */
  frame: string;
  stand: number;
  /** The most fish it takes. */
  holds: number;
  /** The longest fish it takes, in metres, tail and all. */
  fits: number;
  /** In coins. The first is a gift. */
  price: number;
  level: number;
  /** How many places it has for plants and for ornaments. Every tank has one for a light. */
  places: { plant: number; ornament: number };
  /** How large plants and ornaments stand in it, where 1 is as built. */
  decorSize: number;
}

/** What a tank is made to look like. Bought once, and then for every tank. */
export interface TankHabitat {
  id: string;
  name: string;
  description: string;
  price: number;
  /** The area whose waters it is made after. */
  area?: AreaId;
  /** The bed's colour and its darker patches; the water at the top, the middle and the foot. */
  colors: { bed: number; bedDark: number; water: readonly [number, number, number] };
}

export const DECOR_KINDS = ['plant', 'ornament', 'light'] as const;
export type DecorKind = (typeof DECOR_KINDS)[number];

/**
 * Something to set in a tank. Each one bought is a thing of its own, so two
 * tanks with the same plant need two. The model is `decor-<id>`.
 */
export interface Decor {
  id: string;
  name: string;
  kind: DecorKind;
  /** In coins. Nothing for one that is earned. */
  price: number;
  earn?: Earn;
  /** One of two to choose from after this quest, and for its price from then on (`hallGuests.ts`). */
  choice?: string;
  /** For a light: the colour it gives the water. */
  tint?: number;
}

/** Food for the whole hall: for some hours everything it earns is more. */
export interface FishFood {
  id: string;
  name: string;
  description: string;
  /** In coins. */
  price: number;
  /** What it multiplies the hall's coins, XP and bait by. */
  multiplier: number;
  hours: number;
}

/**
 * What fish earn by living in a hall. It is the same whether their owner is
 * playing or away, and waits in the hall until they collect it.
 */
export interface AquariumIncome {
  /** Only this many of its fish earn, the best first. The rest are for show. */
  earners: number;
  /** Each hour, this share of what a usual fish of the species sells for. */
  coins: number;
  /**
   * The most coins that a great fish of the hunts counts as, before its weight and
   * looks. They come by the clock, so a tank is not to live off them alone.
   */
  great: number;
  /** The same for a wonder (`Rarity.wonder`). */
  wonder: number;
  /** And this share of the XP its catch gives. */
  xp: number;
  /** Each further fish of a species already earning brings this much of the one before. */
  duplicate: number;
  /** How much of a special fish's higher price counts, and of a fish's weight over the usual. */
  special: number;
  weight: number;
  /** A species at this mastery tier earns more. */
  mastery: { tier: number; multiplier: number };
  /** So does a fish in a habitat made after its own area. */
  habitat: number;
  /** The hours of earnings that wait before no more come, and how many more each wing adds. */
  hours: { first: number; wing: number };
  /** The pieces of bait a fish of each rarity finds an hour, and the kinds: each species has one of them. */
  bait: Record<RarityId, { hourly: number; kinds: readonly string[] }>;
  /** From the least to the richest. */
  foods: readonly FishFood[];
}

/** Everything about players' own aquarium halls. */
export interface AquariumRules {
  /** The level the doors open to a player from. */
  level: number;
  /** Where on the island the doors are, and where the player stands on coming in. */
  doors: Place;
  entrance: { x: number; z: number; facing: number };
  /** Standing within this of the entrance, a player can leave. */
  exitReach: number;
  /** How near a tank's glass a player stands to see to it. */
  tankReach: number;
  rooms: readonly HallRoom[];
  /** The first is the gift. */
  tanks: readonly Tank[];
  /** The first comes with every tank. */
  habitats: readonly TankHabitat[];
  decor: readonly Decor[];
  income: AquariumIncome;
  /** The guest book: where it stands, and the stickers a visitor chooses from. */
  guestBook: {
    x: number;
    z: number;
    reach: number;
    stickers: readonly { id: string; name: string }[];
  };
  /** The keeper, inside. */
  keeper: {
    person: string;
    x: number;
    z: number;
    turn: number;
    reach: number;
    /** Over their head as a player comes near. */
    greeting: string;
    /** Said on a player's first visit, and after that. */
    welcome: readonly string[];
    lines: readonly string[];
  };
  /** Other things standing on the floors, which a player walks round. */
  furniture: readonly {
    model: string;
    room: string;
    x: number;
    z: number;
    turn?: number;
    /** Its foot, if it is in the way. */
    foot?: FloorRect;
  }[];
  /** What players buy and stand where they like (`furniture.ts`). */
  pieces: FurnitureRules;
}
