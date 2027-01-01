import type { FishingHand, RodMoment } from './momentTypes.ts';
import type {
  AreaId,
  Earn,
  FloorRect,
  GearEffect,
  Place,
  RarityId,
  Season,
  StatChange,
  TimeOfDay,
  Weather,
} from './types.ts';

/** What gear can give, and what a player gathers and makes. `types.ts` holds the rest. */

// ---------------------------------------------------------------- what gear gives

/**
 * What a piece of gear gives besides the numbers it already has. Enchants, crafted
 * rods and crafted charms all use it, so each effect is learned in one place.
 * What is left out changes nothing. "Times" means times the plain chance or size.
 */
export interface GearGives {
  /** Always. */
  stats?: StatChange;
  /** On top of that, but only then or there. */
  when?: {
    time?: readonly TimeOfDay[];
    weather?: readonly Weather[];
    area?: AreaId;
    stats: StatChange;
  };
  /** On top of that, by the weather over the water. */
  byWeather?: Readonly<Partial<Record<Weather, StatChange>>>;
  /** Lure for each clean catch in a row, up to `most` of them. One that is not clean takes `back` of them away. */
  streak?: { lure: number; most: number; back: number };
  /** Times the rod's own Strength. */
  strength?: number;
  /** The reel: how fast the catch fills, how much of it is there at the start, how fast it slips away, seconds and slack. */
  reel?: { fill?: number; start?: number; drain?: number; slack?: number };
  /** The chance that a fish setting off is pulled in, as far as so many seconds on it would, if the bar is on it. */
  strike?: { chance: number; seconds: number };
  /** The chance that a fish waits so many seconds longer before a move. */
  hold?: { chance: number; seconds: number };
  /**
   * Frost that creeps over the fish while the bar is on it and melts while it is
   * off. After so many seconds of it the fish is frozen over, stays so, and wears
   * the coat for certain, unless it has a dearer one. It melts `melts` times as
   * fast. A fish that is landed without a fight wears it with the chance `quick`.
   * It does so in the waters of one area alone, whose income it is reckoned into:
   * anywhere else a rod must be worth its price without it.
   */
  frost?: {
    area: AreaId;
    coat: string;
    seconds: number;
    melts: number;
    quick: number;
    /** What it is, if not frost: the light that stands in a jug of Swelter. The rule is the same. */
    of?: 'light';
  };
  /** In the waters of one area alone, whose income it is reckoned into: the chance of a coat on a fish that has none. */
  home?: { area: AreaId; coat: string; chance: number };
  /** The hole a player fishes through in the Rime Lake never skins over. */
  keepsHole?: true;
  /** Seconds the bar stands still on the reel after the hand lets go, before it begins to fall. */
  stands?: number;
  /**
   * The bar stays where the hand lets go of it for so many seconds, and each press takes it
   * the other way than the last: the first to the right, the second to the left.
   */
  swaps?: number;
  /**
   * The bar is a building stone: so many times as wide as its control makes it, up to the widest
   * there is, and so many times as slow to start, to stop and to go.
   */
  brick?: { wide: number; slow: number };
  /**
   * Two shadows come up under the bobber some seconds before the bite, and a press of the second
   * button says which of them is to have the bait. The page is told how big each is and how it
   * moves, as any bite tells it, and no more. It is the seconds before the bite.
   */
  asks?: number;
  /** Once in a fight, the first time the bar slips off costs nothing for so many seconds. */
  spares?: number;
  /** The bar is so many times as wide, narrows to its own width in so many seconds on the fish, and swells again off it. */
  breathes?: { wide: number; narrows: number; swells: number };
  /** Something bright on the track, `every` so many seconds: the bar over it brings the catch on by so many `seconds`. */
  glints?: { every: number; stays: number; seconds: number };
  /**
   * A post in the track at `at`. A fish that crosses it at `dart` track lengths a second or faster
   * runs into it and stands still for so many seconds, up to `times` in a fight.
   */
  peg?: { at: number; dart: number; stops: number; times: number };
  /** With the fish so near to either end of the track, what a slip costs is multiplied by `drain`. */
  ends?: { within: number; drain: number };
  /**
   * In one of these weathers a fish swims towards its player as the fight begins: for so
   * many seconds it keeps still on the bar, and so much of the catch is there already.
   */
  tow?: { weather: readonly Weather[]; seconds: number; start: number };
  /** Where a line is let down (`godsdeep.ts`): what is left of all that depth costs it. */
  plumb?: number;
  /** Seconds a fish lies still when the fight begins. */
  nap?: number;
  /** Nearer to the top of its weight. Over 1 is heavier. */
  heavier?: number;
  /** Times as many giants. */
  giants?: number;
  /** Times as many of the ordinary coats. */
  coats?: number;
  /** A coat of the gear's own on a fish that has none. */
  coat?: { id: string; chance: number };
  shiny?: number;
  blessed?: number;
  xp?: number;
  /** The chance that a second fish of the same water comes up with the first. */
  second?: number;
  /** The same, after a clean catch alone. It counts with `second` towards the most of both. */
  follows?: number;
  /** The chance that another of the very same kind comes up with it. It counts with `second` towards the most of both. */
  again?: number;
  /** After a bite that was let go by, the next fish is so many times as likely to be a Giant. */
  knock?: number;
  /** The chance that a bite leaves the bait, and how many times as strong bait is. */
  bait?: { kept: number; stronger: number };
  /** Times as many parts. Never relics. */
  parts?: number;
  /** Times as often a relic, of those that come up beside a fish. The certain one comes no sooner. */
  relics?: number;
  /** Times as likely, for fish out of the hour, weather or season they like. */
  outOfHours?: number;
  /** In a shoal, what it multiplies the wait by, in place of the shoal's own. */
  shoal?: number;
  /** Times as far as a full cast goes else. */
  cast?: number;
  /** Times as long as a bite waits for the hand. */
  hook?: number;
  /**
   * An hour or a weather that lies over the water the line is in, for its player alone: fish that
   * wish for it bite, though less often than when it is really so (`CatchOdds.borrowed`).
   */
  lends?: { time?: TimeOfDay; weather?: Weather };
  /** Lure for each new kind of fish landed in a row, up to `most` of them. One that has just been and they are all gone. */
  sprouts?: { lure: number; most: number };
  /** Times as much for the boss's meter. */
  stir?: number;
  /**
   * A beat in the fight, `every` so many seconds. A press of the second button at that
   * moment, give or take `window`, with the bar on the fish, pulls it in as far as so many
   * `seconds` on it would. A press before that moment costs the beat, and no more. With `once`
   * it comes a single time in a fight, and the fish `sleeps` for so many seconds after it.
   */
  beat?: { every: number; window: number; seconds: number; once?: true; sleeps?: number };
  /**
   * The longer the bar stays on the fish the faster it tires: `fill` more for every so many
   * `seconds`, up to `most` times. One slip and it starts again.
   */
  heat?: { seconds: number; most: number; fill: number };
  /** Each clean catch saves a heart, up to `most`. A fight all but lost takes one and goes on with the reel `back` full. */
  hearts?: { most: number; back: number };
  /** Each fish in a row that got away on it has the next fight start with the reel so much fuller, up to `most` of them. */
  falls?: { start: number; most: number };
  /** Every so many clean catches somebody brings up a second fish of the same water. `who` is said on the card. */
  helper?: { every: number; who: string };
  /** Every so many fish landed on it, the last of them counts as a clean catch, however it was landed. */
  seventh?: { every: number };
  /** What it gives besides, by what the bait on the hook is for (`baitClassOf`). */
  byBait?: Readonly<Record<BaitClass, GearGives>>;
  /**
   * The longer its player has been out in the cold the better it is: `each` for every so
   * many `seconds` of it, up to `most` times. Out of doors but out of the cold it loses
   * them again as slowly; indoors they are gone at once.
   */
  chill?: { seconds: number; most: number; each: StatChange };
  /** It eats fish that wear a coat, and grows with so many `meals` of them: all that it has come to counts. */
  grows?: { coat: string; steps: readonly { meals: number; name: string; gives: GearGives }[] };
  /** Times as many Tiny ones. */
  tinies?: number;
  /** Fish that somebody has asked its player for are so many times as likely, beside the others of their rarity. */
  asked?: number;
  /** For each other angler within `radius` metres, up to `most`, bites come so much sooner for everybody there. */
  company?: { each: number; most: number; radius: number };
  /** The chance that what bites is of the nearest other water of the same place, within so many metres. */
  waters?: { chance: number; metres: number };
  /** Each clean catch adds a voice. With `every` of them the next fish wears the coat, if it has none. */
  chord?: { every: number; coat: string };
  /** A ring for each of these areas with so much of its page in the book: `each` once more, and so many times the Strength. */
  rings?: { areas: readonly AreaId[]; share: number; each: StatChange; strength: number };
  /** It does what any one other rod of its player's does, in place of a gift of its own (`borrows` in packages/shared). */
  borrows?: true;
  /**
   * It takes a flower of Cinderbloom, one at a time, and with each it gives something else in
   * place of a gift of its own (`headed` in packages/shared).
   */
  heads?: readonly RodHead[];
  /** It is an instrument, and so its player is in the band of others who play one near them (`BAND`). */
  plays?: Instrument;
  /** The kind that was landed on it last is so many times as likely, beside the others of its rarity. */
  refrain?: number;
  /**
   * The chance that a fish of these rarities which its player has caught before, and which lives in the
   * water the line is in, comes in place of a Common one.
   */
  recalls?: { chance: number; of: readonly RarityId[] };
  /** After every so many clean catches the next bite takes only `wait` times as long. */
  encore?: { every: number; wait: number };
  /** The chance that a fish which got away in the fight takes the very next hook that comes into its water. */
  returns?: number;
  /** What it gives besides, in the cold (`COLD`). */
  inCold?: Pick<GearGives, 'stats' | 'reel' | 'bait'>;
  /** In the cold, what it multiplies the wait by for everybody who fishes so near to it, its player too. */
  hearth?: { wait: number; radius: number };
  /** A clean catch counts so many times towards the mastery of its species. */
  mastery?: number;
  /** Fed so many plain `fish` it is full, and the next catch comes `heavier`. Then it is empty again. */
  cup?: { fish: number; heavier: number };
  /**
   * Every so many clean catches it leaves something in the water where the fish was, for so
   * many seconds: whoever fishes there, the player or anybody, waits less and may get the coat.
   */
  leaves?: {
    every: number;
    seconds: number;
    radius: number;
    wait: number;
    coat?: { id: string; chance: number };
    /** Times the luck in it, for whoever fishes there: it counts towards the ceiling of all that is temporary. */
    luck?: number;
    /** What it is, if not light in the water: a small storm that stands over it. The rule is the same. */
    of?: 'storm';
  };
  /**
   * It is made of so many pieces, and one of them does the work at a time: each fish landed on it
   * hands on to the next, clean or not, and after the last the first comes round again.
   */
  pieces?: readonly RodPiece[];
  /** What a grab brings up from the Dregs counts so many times, all but charts and chests (`grab.ts`). */
  hauls?: number;
  /**
   * Once for each fish: if it gets away in the fight the line is spliced, and for so many `seconds`
   * the same fish may be taken up again, with the reel so much fuller at the `start`.
   */
  splice?: { seconds: number; start: number };
  /** What it does in a fight that one can see: on the track, on the water and in the hand (`rodMoments.ts`). */
  moments?: readonly RodMoment[];
  /** A hand that fishes for itself. */
  hand?: FishingHand;
  /** Times the luck, for a while: it counts towards the ceiling of all that is temporary. */
  luckier?: number;
  /** It is another rod at another hour. Each hour of the day belongs to one of them. */
  forms?: readonly RodForm[];
  /**
   * At these hours each clean catch in a row, up to `most` of them, changes its stats by `each` and
   * makes what bites `heavier`. One that is not clean, or gets away, and all of it is gone. At any
   * other hour it is neither won nor lost.
   */
  risk?: { times: readonly TimeOfDay[]; most: number; each: StatChange; heavier: number };
  /** It dreams: at each cast the room picks one of these, and that is what it gives besides. */
  dreams?: readonly RodDream[];
  /** Now and then a catch comes with one of these drinks (`DRINKS`, by id). One at a time helps. */
  drinks?: { chance: number; of: readonly string[] };
  /**
   * After `every` catches it copies the next fish that somebody lands within `radius` metres, in the
   * same water, and no rarer than `rarest`. They lose nothing. A copy is plain: no coat, not Shiny.
   */
  copies?: { every: number; radius: number; rarest: RarityId };
  /**
   * After `every` catches the next is for everybody: whoever fishes within `radius` metres in the
   * same water, `most` of them, has a plain copy of it, if it is no rarer than `rarest`.
   */
  gifts?: { every: number; radius: number; rarest: RarityId; most: number };
  /**
   * After `every` catches something else comes up beside the fish: a crate, or now and then a
   * bottle with a map, or a chest, with so many coins in it. All of them count towards the most
   * of an hour (`FLOTSAM`), beside what floats by a boat.
   */
  finds?: {
    every: number;
    bottle: number;
    chest: number;
    coins: Record<'crate' | 'chest', { least: number; most: number }>;
  };
  /**
   * A tank. Each fish landed on it fills it a little, and after `every` of them it is full. Then its
   * player lets go of all of it when they like, at the reel (the moment `steam`): for as long as that
   * lasts bites come in `wait` times the time, and what bites is `heavier`.
   */
  tank?: { every: number; wait: number; heavier: number };
  /**
   * After `every` catches a parcel comes down on the shore near its player, who has to fetch it
   * within `stays` seconds. In it are coins and bait, as in a crate, and it counts towards
   * the most of an hour as one does (`finds`).
   */
  parcels?: { every: number; stays: number; coins: { least: number; most: number } };
  /** It has another strength in each season, by the season of the water its line is in. */
  seasons?: Readonly<Record<Season, RodSeason>>;
  /** While this weather lasts it is awake, and gives all of this besides. */
  wakes?: {
    weather: Weather;
    gives: Pick<GearGives, 'stats' | 'reel' | 'heavier' | 'coat' | 'second' | 'moments'>;
  };
  /** What it gives besides after a perfect cast (`CAST.perfect`), and only then. */
  perfect?: Pick<GearGives, 'stats' | 'heavier'>;
  /** One half of a pair. */
  half?: RodHalf;
}

/** One half of a pair: it gives a little beside anybody who fishes near, and much beside the other half. */
export interface RodHalf {
  /** What they are together, by a word, and which of the two this is. */
  pair: string;
  of: 'night' | 'day';
  /** In metres. */
  radius: number;
  near: Pick<GearGives, 'stats'>;
  whole: Pick<GearGives, 'stats' | 'heavier'>;
}

/** What a rod is at some hours of the day, in the order of the model's versions. */
export interface RodForm {
  name: string;
  times: readonly TimeOfDay[];
  gives: Pick<GearGives, 'stats' | 'reel' | 'stands' | 'moments' | 'heavier' | 'coat'>;
}

/** What a rod is in one season, in the order of the model's versions: spring, summer, autumn, winter. */
export interface RodSeason {
  name: string;
  gives: Pick<GearGives, 'stats' | 'moments' | 'heavier'>;
}

/** A dream of a rod's. It only ever adds to what the rod is awake. */
export interface RodDream {
  id: string;
  /** What it dreams of, as in "It dreams of a long fall". */
  of: string;
  gives: Pick<GearGives, 'stats' | 'nap' | 'heavier' | 'luckier' | 'xp'>;
}

/** Everything a rod does in a fight that one can see, at whatever hour. */
export const allMoments = ({ moments, forms, seasons }: GearGives = {}): RodMoment[] => [
  ...(moments ?? []),
  ...(forms ?? []).flatMap(({ gives }) => gives.moments ?? []),
  ...Object.values(seasons ?? {}).flatMap(({ gives }) => gives.moments ?? []),
];
/** Whether there is anything of it to see at all, in a fight or before one. */
export const isShowy = (gives: GearGives = {}): boolean =>
  allMoments(gives).length > 0 ||
  gives.dreams !== undefined ||
  gives.drinks !== undefined ||
  gives.copies !== undefined ||
  gives.gifts !== undefined ||
  gives.finds !== undefined ||
  gives.parcels !== undefined;

/** One piece of a rod that is made of several. */
export interface RodPiece {
  name: string;
  gives: Pick<GearGives, 'stats' | 'heavier' | 'xp' | 'coats' | 'giants' | 'second' | 'hook'>;
}

export const INSTRUMENTS = ['strings', 'drum', 'reeds', 'pipes'] as const;
export type Instrument = (typeof INSTRUMENTS)[number];

/** A flower that sits on a rod. It is its player's once they have landed the fish that comes to it. */
export interface RodHead {
  /** The id of a flower of the beds (`cinderbloom.ts`), in the order of the model's versions. */
  flower: string;
  name: string;
  fish: string;
  gives: Pick<GearGives, 'stats' | 'nap' | 'lends' | 'second' | 'heavier'>;
}

/** What a bait is for: the first of these that it has. */
export const BAIT_CLASSES = ['coat', 'luck', 'lure', 'steady', 'plain'] as const;
export type BaitClass = (typeof BAIT_CLASSES)[number];

/**
 * What a rod remembers of its player from one catch to the next, saved with them.
 * Which of these a rod counts follows from what it gives; the others stay at 0.
 */
export interface RodKept {
  hearts: number;
  /** Fish in a row that got away. */
  falls: number;
  /** Fish it has eaten. For one that is a cup, since it was last empty; for a hand, those it holds. */
  meals: number;
  /** Clean catches since the helper last came, or since it last left something in the water; the voices of a chord, the piece of a rod whose turn it is, how far a risk has grown, or the catches since one that copies last did. */
  turns: number;
  /**
   * The last kinds of fish landed on it, none of them twice, by id: for one that sprouts, or has a
   * refrain. For one whose fish return it is the last that got away.
   */
  kinds?: readonly string[];
}
export const NOTHING_KEPT: RodKept = { hearts: 0, falls: 0, meals: 0, turns: 0 };

// ---------------------------------------------------------------- parts and relics

/** How often something comes up beside a fish: one in `every` on average, and certain by three times that. */
export interface Drop {
  every: number;
  /** The level it starts at. Left out, from `StockRules.level`. */
  level?: number;
}

/** A crafting part. */
export interface Part {
  /** Saved with players' pouches. Never change one. */
  id: string;
  name: string;
  description: string;
  /** Where it belongs. Its colour in lists is the area's. */
  area: AreaId;
  /** Coins one of it counts as in a trade (3.14). Nobody ever pays it. 0 for a boss's, which is never traded. */
  worth: number;
  /** Something nobody would miss. Its tier is Trash, and no prize or chest ever gives it. */
  junk?: true;
  from:
    | ({ by: 'area' } & Drop)
    /** Only beside these fish, and `every` counts only them. */
    | ({ by: 'species'; fish: readonly string[] } & Drop)
    /** So many for each win. */
    | { by: 'boss'; boss: string; count: number }
    /** Chipped out of a cave's wall, once a day at each seam of it (`gems.ts`). */
    | { by: 'seam' }
    /** Off the tongue of a clam of Coral Steps, one a day from each (`clams.ts`). */
    | { by: 'clam' }
    /** Dug out of a pit on Old Daylight, one a day (`bones.ts`). */
    | { by: 'pit' };
}

export const ENCHANT_POOLS = ['plain', 'strong', 'bargain', 'second', 'unwritten'] as const;
export type EnchantPool = (typeof ENCHANT_POOLS)[number];

/** A small old figure of a fish. Given to the altar, it draws one enchant from its pool. */
export interface Relic {
  id: string;
  name: string;
  description: string;
  pool: EnchantPool;
  /** The player's level before the altar takes it. */
  level: number;
  /** Beside any fish, anywhere. */
  drop: Drop;
  /** What the altar's keeper asks for one, in coins, and from which level. Left out, it is never sold. */
  sold?: { price: number; level: number };
  /** Only the enchanting table of Duskquill Castle takes it, and the altar does not. */
  onlyAtTable?: true;
}

export interface StockRules {
  /** Parts begin to come up at this level. */
  level: number;
  /** Certain by this many times `every`. */
  sureAfter: number;
  /** The most of one part or relic a player holds. */
  most: number;
  /** Parts that come up less often than one in this many are rare: no prize gives them. */
  rare: number;
  /** Every so many chests hold a relic. */
  chestRelic: { chests: number; relic: string };
  /** Every chest holds so many plain parts of this area. */
  chestParts: { count: number; area: AreaId };
}

// ---------------------------------------------------------------- the workbench

export type MadeKind =
  'rod' | 'charm' | 'bobber' | 'decor' | 'trap' | 'net' | 'key' | 'bait' | 'relic';

export interface Recipe {
  id: string;
  makes: { kind: MadeKind; id: string; count?: number };
  level: number;
  /** The area whose page of the bench it is on. */
  area: AreaId;
  /** Parts, and for a few recipes relics, by id. */
  parts: readonly { id: string; count: number }[];
  /**
   * Fish out of the player's bag: of one species, or any in one coat. Never a favourite,
   * nor one that is more special than what is asked for.
   */
  fish?: { species?: string; coat?: string; count: number };
  /** In coins. */
  coins: number;
  /** XP for making it, the first time. Only for what is made once. */
  xp?: number;
  /** What the player must have done, besides. Every charm has one, so that a charm is always earned. */
  needs?: Earn;
}

/** Something owned once that opens a way, such as the line for the Caldera. */
export interface KeyThing {
  id: string;
  name: string;
  description: string;
}

export interface BenchRules {
  level: number;
  /** What is made again and again, up to 20 at a time. Everything else is owned once and made once. */
  again: readonly MadeKind[];
  /** Where a player stands to use one. The model `workbench` is a row of the map. */
  benches: readonly Place[];
}

// ---------------------------------------------------------------- traps and nets

export interface TrapKind {
  id: string;
  name: string;
  description: string;
  /** Minutes for each fish, by the real clock. */
  minutes: number;
  /** The most fish it holds. */
  holds: number;
  /** The heaviest fish that gets in, in kg, going by the least its species weighs. */
  heaviest: number;
}

export interface TrapRules {
  /** The levels at which another one may be out. The number of rows is the most. */
  places: readonly number[];
  /** How far from the player it is let down, how near they stand to see to it, which is more, and how far apart they lie. */
  ahead: number;
  reach: number;
  apart: number;
  /** The share of a catch's XP. */
  xp: number;
  /** The most pieces of bait one holds. */
  mostBait: number;
  /** The page of what comes up only in traps, and the chance that a fish in one is from it. */
  only: { area: AreaId; chance: number };
  kinds: readonly TrapKind[];
}

export interface NetKind {
  id: string;
  name: string;
  description: string;
  /** The most fish in a haul. */
  holds: number;
}

export interface NetRules {
  /** Metres towed through a shoal for each fish. */
  metres: number;
  /** Rarities it takes. */
  takes: readonly RarityId[];
  xp: number;
  kinds: readonly NetKind[];
}

// ---------------------------------------------------------------- the altar

export interface Enchant {
  /** Saved with players' rods. Never change one, and never make one worse. */
  id: string;
  name: string;
  pool: EnchantPool;
  /** What it does, in one line. */
  words: string;
  /** What it costs the rod, for the ones with a price attached. */
  cost?: string;
  gives: GearGives;
  /** What the rod gives off with it on, over its own. */
  effect?: GearEffect;
}

export interface AltarRules {
  /** The level the way down opens at. */
  level: number;
  /** Where on the islet the way down is. */
  way: Place;
  /** The hours it takes a relic in, from dusk to dawn. */
  awake: { from: number; to: number };
  /** What each trip down costs, in coins. The first is free. */
  candle: number;
  /** The key thing that pays for every trip from then on, sold by the keeper. */
  lantern: { id: string; price: number };
  /** The relic given on the first visit. */
  gift: string;
  /** The grotto: one floor far off on the sea's own map, as an aquarium hall is, in metres from `GROTTO_AT`. */
  grotto: {
    floor: FloorRect;
    height: number;
    entrance: { x: number; z: number; facing: number };
    exitReach: number;
    /** The altar's stone. */
    stone: { x: number; z: number; reach: number };
    /** Who sells relics there, said as the aquarium's keeper is. */
    keeper: {
      person: string;
      x: number;
      z: number;
      turn: number;
      reach: number;
      greeting: string;
      welcome: readonly string[];
      lines: readonly string[];
    };
    furniture: readonly { model: string; x: number; z: number; turn?: number; foot?: FloorRect }[];
  };
}

// ---------------------------------------------------------------- the Tide Table

/** What moves a weekly task on. */
export type WeekCount =
  | {
      on: 'landed';
      water?: 'dealt';
      fish?: 'dealt';
      rarity?: RarityId;
      time?: readonly TimeOfDay[];
      weather?: readonly Weather[];
      clean?: true;
      /** Starts again at one that is not clean. */
      inARow?: true;
      coat?: true;
      sized?: true;
      baited?: true;
      /** On a bare hook. */
      bare?: true;
      shoal?: true;
      /** Out of lava. */
      lava?: true;
      /** What is added up. Fish, if left out. */
      sum?: 'kilos' | 'xp' | 'species' | 'waters' | 'rods';
    }
  /** The coins for fish the player landed on the line: none out of a trap or a net, and none from a trade. */
  | { on: 'sold' }
  | {
      on:
        | 'brought'
        | 'crate'
        | 'chest'
        | 'trapped'
        | 'hauled'
        /** Brought up by the diving bird. */
        | 'dived'
        | 'part'
        | 'made'
        | 'drawn'
        | 'visited'
        /** The giant of Emberjaw sung back to sleep while the player is there. */
        | 'lulled'
        /** A great fish landed, and one landed or helped with. */
        | 'great'
        | 'helped';
    };

/** What a player must have before a kind of task is dealt to them. */
export type WeekNeed =
  | 'boat'
  | 'trap'
  | 'net'
  | 'bird'
  | 'altar'
  | 'halls'
  | 'lullaby'
  | 'heatproof'
  /** As many rods as the kind for them asks for. */
  | 'rods';

export interface WeekKind {
  /** Saved with players' weeks. Never change one. */
  id: string;
  /** Three of the nine come from each. */
  group: 'line' | 'where' | 'else';
  /** With {n} for the goal and {x} for a dealt water or fish. */
  words: string;
  count: WeekCount;
  /** The same for everyone, or by the player's band, in the order of `bands`. */
  goal: number | readonly number[];
  needs?: WeekNeed;
}

export interface WeekRules {
  level: number;
  tasks: number;
  swaps: number;
  /** What each task pays, by the last of these areas the player has reached the level of and landed a fish in. */
  bands: readonly { area: AreaId; coins: number; xp: number }[];
  kinds: readonly WeekKind[];
  /** Given at so many tasks done. */
  prizes: readonly {
    tasks: number;
    /** Bait worth so many coins. */
    bait?: number;
    relic?: { id: string; level: number };
    /** So many plain parts, or with `card` so many of one the player chooses. */
    parts?: number;
    card?: true;
  }[];
}
