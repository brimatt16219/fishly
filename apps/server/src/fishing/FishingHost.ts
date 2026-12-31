import type {
  AreaId,
  BiteRules,
  CalmRules,
  FishingHand,
  FruitId,
  GearGives,
  OutlineId,
  Rod,
  RodHalf,
  RodKept,
  RodMoment,
  Season,
  TimeOfDay,
  Weather,
} from '@fishly/content';
import { isWonder, NOTHING_KEPT, seaAnimalOf } from '@fishly/content';
import type { Content, Plenty } from '@fishly/content/secret';
import {
  type Beside,
  biteRarity,
  borrowing,
  type Catch,
  type CatchConditions,
  type CaughtFish,
  type ClientMessage,
  type Coming,
  castLanding,
  castRulesWith,
  catchXp,
  type Deepness,
  type DropRoll,
  dearerCoat,
  eased,
  type Fight,
  type Gear,
  gearOf,
  type HauledFish,
  handed,
  hasSecond,
  headed,
  isCold,
  isLendable,
  isPerfectCast,
  isSeventh,
  keptAfterCatch,
  keptAfterLoss,
  keptShown,
  type LandedIn,
  type Loadout,
  letGoOf,
  levelAt,
  MOST_GEAR,
  masterySale,
  masteryTier,
  mayCastInto,
  pageFinished,
  pickCall,
  placeOf,
  quickReels,
  type ReelResult,
  type ReelSetup,
  type ReelState,
  refusedHere,
  remembers,
  replayReel,
  ringsOn,
  rollCatch,
  rollDrops,
  rollNibbles,
  rollSecond,
  rollVariant,
  rollWeight,
  type ServerMessage,
  type Standing,
  saleValue,
  shipComes,
  slagOf,
  startFight,
  streakAfter,
  stream,
  streamSeed,
  swallowedBy,
  type Tell,
  type TrialEnd,
  TWO_GONE,
  tellOf,
  turned,
  twoInOne,
  variantPrices,
  WOULD_BURN,
  type Worn,
  waryFor,
  weatherKind,
} from '@fishly/shared';
import type { FightTrace } from '../watching/signs.ts';
import type { WatchSight } from '../watching/Watch.ts';
import { readClientMessage } from './readMessage.ts';

/** Seconds of the fish's path the browser is given ahead of time. */
const LEAD_SECONDS = 1.5;
/** How often more of the path is sent, in milliseconds. */
const STREAM_MS = 500;
/**
 * A fight cannot be played faster than time passes. This many seconds are
 * allowed for clocks that disagree a little.
 */
const EARLY_SECONDS = 0.5;
/** After the longest a fight can last, the server waits this long for the browser to report. */
const OVERDUE_SECONDS = 10;
/**
 * How far behind real time a reel press may arrive, in seconds. On a slow
 * connection presses arrive late, and a cheat could slow its clock to get
 * longer to react; past this the fish is lost. The owner chose 2 seconds.
 */
export const LATE_SECONDS = 2;

/** A fish that this player has lost and told, waiting in the pool of the Unlanded (`room/Unlanded.ts`). */
export interface ToldFish {
  id: string;
  fishId: string;
  grams: number;
  size: Catch['size'];
  /** Where it was lost: its XP is what a fish pays there. */
  area: AreaId;
  /** What its player said that it weighed. None for one that came back by itself to where it was lost. */
  said?: number;
}

/** The water where a bobber landed, and the conditions over it. */
export interface Water {
  area: AreaId;
  habitat: string;
  /** The place in the sea that it belongs to, if any, by its id. */
  place?: string;
  /** What it is, if not water. */
  liquid?: 'lava';
  /** The tongs of Thunderhearth hold the line over it, whatever the rod is. */
  held?: true;
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  /** Something lies over it just now, and the words that say so. Nothing is cast into it. */
  shut?: string;
  /** Where fish bite sooner: what the wait for a bite is multiplied by. */
  wait?: number;
  /** What the player is told of why they do: a shoal, or the drifting light. */
  shoal?: boolean;
  light?: boolean;
  /** A weather or a season that the place keeps for itself, besides the real one. */
  borrowed?: { time?: TimeOfDay; weather?: Weather; season?: Season };
  /** Whether the Spirit Bell has the past standing: some fish bite only then. */
  past?: boolean;
  /** The machines of Burnishaw that are awake (`Harbour.ts`). */
  awake?: readonly string[];
  /** Only one fish is in it: none comes up beside it. */
  lone?: true;
  /** What bites here for this player, whatever else is in it. It wears nothing and brings nothing. */
  told?: ToldFish;
  /** A fish that is in plenty there. */
  plenty?: Plenty;
  /** The fallen fruit it lies among, and the luck that golden fruit brings. */
  fruit?: FruitId;
  temporaryLuck?: number;
  /** How many jugs' water came down together where it lies, in the Basin of Swelter. */
  poured?: number;
  /** It came down beside a fish that swims by, of this outline, which turns to it. */
  seen?: OutlineId;
  /** Fish on their way that are here today, by id, and the outlines of schools about the bobber. */
  visitors?: readonly string[];
  prey?: readonly OutlineId[];
  /** Fish that may come to this cast, each with its chance (`packages/shared/src/catch.ts`). */
  comes?: readonly Coming[];
  /** A great fish is what takes the hook here. */
  hunt?: GreatWater;
  /** What XP is multiplied by for the others who play an instrument beside this player. */
  band?: number;
  /** A coat that whoever fishes here may get, which somebody's rod left in it. */
  gift?: { id: string; chance: number };
  /** How much likelier a Giant is here. */
  giants?: number;
  /** Times as long as usual that a bite waits here, where it can only be seen. */
  hook?: number;
  /** What its depth costs a line that was let down (`packages/shared/src/deep.ts`). */
  depth?: Deepness;
  /** The fish here bite back, and by these rules (`packages/shared/src/reel.ts`). */
  bites?: BiteRules;
  /** The fish here settle on this player's line, and by these rules. */
  calms?: CalmRules;
}

/** The water about a great fish that has come by (`room/Hunts.ts`). */
export interface GreatWater {
  /** The hunt, and this visit of it. */
  id: string;
  visit: string;
  /** Milliseconds until it takes the hook, in place of the usual wait. */
  bites: { least: number; most: number };
  /** XP for it, before its rarity and a clean catch. */
  baseXp: number;
  /** What somebody is told whose rod is too weak for it. */
  weak: string;
  /** Whoever fights it for longer than so many seconds has this fish instead (`things/flight.ts`). */
  late?: { seconds: number; fishId: string };
  /** That has happened: it is theirs, and no landing. */
  cooled?: true;
}

/**
 * What other players may see of this player's fishing. Nothing here names a
 * fish until `landed`, which comes after the player's own reveal.
 */
export type Sight =
  /** A bobber is on the water here, or hangs over it from a kite with this share of its string out. `bites` is for the room alone, and never sent: milliseconds until it is taken. */
  | { type: 'out'; x: number; z: number; bites: number; flown?: number }
  | { type: 'bite'; tell: Tell }
  | { type: 'fight' }
  /** What clean catches call up is under the bobber. */
  | { type: 'ship' }
  /** What the rod dreams of on this cast, by its place among its dreams. */
  | { type: 'dream'; n: number }
  /** The two halves of a pair fish side by side. */
  | { type: 'half' }
  /** Two shadows are under the bobber (`twoInOne` in shared), or no longer. */
  | { type: 'two'; n: number }
  /** A perfect cast, with a rod that is the better for it. */
  | { type: 'answer' }
  /** The line is in, however the cast ended. */
  | { type: 'stowed' }
  /** `level`: the level the catch took the player to, when it raised it. */
  | { type: 'landed'; fish: CaughtFish; level?: number };

/** Where a player stood when they joined, from the database. */
export interface Progress {
  xp: number;
  /** Every species caught before, how many of each, and how many since its last Shiny one. */
  book: Iterable<{ fishId: string; catches: number; sinceShiny: number }>;
  rodId: string;
}

/** Something to save. The host keeps its own count; the room writes these to the database. */
export type Change =
  | {
      type: 'catch';
      fish: CaughtFish;
      water?: LandedIn;
      /** Whether it came out of a shoal, and on bait. */
      how?: { shoal: boolean; baited: boolean; bait?: string | undefined };
      /** Every part and relic rolled beside it, found or not. */
      drops?: readonly DropRoll[];
      /** The boss that owed the first of them its coat. */
      owedBy?: string;
      /** It is a great fish, out of this visit. */
      hunt?: Pick<GreatWater, 'id' | 'visit'>;
      /** It had got away before, and this is the end of it, by its id there. */
      told?: string;
    }
  | { type: 'rod'; rodId: string };

export interface HostOptions {
  content: Content;
  send: (message: ServerMessage) => void;
  /** Loads small fish out of the bag for the fight to come, up to so many, and says how many there are. */
  loads?: (most: number) => number;
  /** So many of them were fired. */
  fired?: (count: number) => void;
  /** Runs a task after some milliseconds, and gives a way to call it off. */
  later: (task: () => void, ms: number) => () => void;
  /** Milliseconds since any fixed moment. */
  now: () => number;
  /** A fresh whole-number seed from real randomness. */
  seed: () => number;
  /** The water at a spot, or nothing where a bobber thrown from `from` cannot be fished. */
  waterAt: (
    x: number,
    z: number,
    from: { x: number; z: number },
    /** How hard it was thrown, from 0 to 1, or how much string a kite was given. */
    power: number,
  ) => Water | undefined;
  /** Where a line lands that is not thrown but flown, from places where it is. */
  lands?: (x: number, z: number, facing: number) => { x: number; z: number } | undefined;
  /** Where a throw comes to rest that falls short of a cloud under a cliff (`WalkMap.runsOn`). */
  runsOn?: (
    from: { x: number; z: number },
    to: { x: number; z: number },
  ) => { x: number; z: number };
  /**
   * Where a bobber has got to after so many seconds that does not stay where it came down, and
   * which water it is in there. What takes it is a fish of that water.
   */
  slides?: (
    water: Water,
    from: { x: number; z: number },
    seconds: number,
  ) => { spot: { x: number; z: number }; habitat: string } | undefined;
  /**
   * Something that is waited for where a line comes down, such as a letter, in
   * place of any fish. It is seen to as the line lands, and says so in words.
   */
  posts?: (x: number, z: number) => (() => string) | undefined;
  /** Told what others may see, for the room to show them. */
  show?: (sight: Sight) => void;
  /** Where the player starts. A new player, or one nothing is saved for, starts at nothing. */
  progress?: Progress;
  /** Told of each change worth saving. */
  save?: (change: Change) => void;
  /** Whether the fish bag has no room: a cast is refused until it has. */
  bagFull?: () => boolean;
  /** How many more fish the bag has room for. Without this, as many as come. */
  bagRoom?: () => number;
  /** The bait and charms in use now, taken at each cast. Without this, none. */
  loadout?: () => Loadout;
  /** What the animal gives that goes along with them. Without this, nothing. */
  pet?: () => GearGives | undefined;
  /** What their clothes give, seen or not. */
  clothes?: () => readonly GearGives[];
  /** What the altar put on a rod, the first slot first. Without this, nothing. */
  enchants?: (rodId: string) => readonly { gives: GearGives }[];
  /** Fish landed since the last of each part and relic. Without this, none come up. */
  since?: () => ReadonlyMap<string, number>;
  /** Told of a fish that got away by the player's own doing: in the fight, or nobody struck in time. */
  lost?: (loss: { fish: Catch; water: Water; how: 'slipped' | 'missed' }) => void;
  /** Told that a bite has taken a piece of this bait. */
  baitTaken?: (baitId: string) => void;
  /** Whether the player holds a line that is not this one: on a great fish that everybody pulls at. */
  holding?: () => boolean;
  /** Why nothing can be cast just now, in words for the player, such as on a moving boat. */
  held?: () => string | undefined;
  /** A coat the next fish out of this water is owed, and by which boss if by one, whatever else it would have worn. */
  owedCoat?: (water: Water) => { coat: string; boss?: string } | undefined;
  /** Whether the player owns a rod. Without this, every rod may be taken up. */
  owns?: (rodId: string) => boolean;
  /**
   * Where the room has the player standing. A cast from farther than
   * `CAST_REACH` from there is refused, so nobody casts from where they are
   * not. Without this, a cast is taken from where it says.
   */
  standing?: () => { x: number; z: number };
  /** What a rod remembers of the player, and where to keep it. Without these, nothing. */
  kept?: (rodId: string) => RodKept;
  keep?: (rodId: string, kept: RodKept) => void;
  /** Who fishes near a rod that is one half of a pair. Without this, nobody. */
  beside?: (half: RodHalf) => Beside | undefined;
  /** The rod whose gift another borrows, by id. Without this, none does. */
  lent?: () => string | undefined;
  /** The flower on the rod that takes one, by id. */
  head?: () => string | undefined;
  /** Fish that somebody has asked the player for, by id. */
  asked?: () => readonly string[];
  /** The other ordinary waters of the same place within so many metres of a spot, the nearest first. */
  others?: (spot: Spot, water: Water, metres: number) => readonly string[];
  /** The rod leaves something in the water at a spot. Says whether it could. */
  leave?: (rodId: string, leaves: NonNullable<GearGives['leaves']>, spot: Spot) => boolean;
  /** Told how the player casts, strikes and reels. It decides nothing here. */
  watch?: WatchSight;
}

/**
 * How far from where the room has a player a cast may start, in metres: the
 * room hears of each step a moment after the browser takes it.
 */
export const CAST_REACH = 1.5;

/** What the player is told when a full bag stops a cast. */
export const BAG_FULL = 'Your bag is full. Sell fish at the merchant, or let one go.';

/** A trace while it is being written. */
type Traced = {
  -readonly [K in keyof FightTrace]: FightTrace[K] extends readonly (infer T)[]
    ? T[]
    : FightTrace[K];
};

/** Nobody has a fish to bring, and nothing is counted. */
const NOT_REMEMBERED: { helped?: string; turn: () => void } = { turn: () => undefined };

interface Spot {
  x: number;
  z: number;
}

type Stage = 'idle' | 'waiting' | 'biting' | 'fighting';

interface Hooked {
  seed: number;
  fish: Catch;
  /** The water, the hour and the weather it was cast in. */
  water: Water;
  /** What it was cast with, and all that comes to. */
  worn: Worn;
  gear: Gear;
  /** Where the bobber lies. None for a fish that never took one. */
  spot?: Spot;
  /** The ship of a hand that fishes for itself came up under it. */
  ship?: true;
  /** How often that hand snatched in the fight. */
  snatched?: number;
  /** A second fish that swam beside it is in the pocket. */
  pocketed?: true;
  /** The other of two shadows, and the tells of both, once the player has seen them. */
  other?: Catch;
  two?: { tells: [Tell, Tell]; chosen: 0 | 1; since: number };
  /** Its line was spliced once, and is not again. */
  spliced?: true;
}

interface Fighting {
  setup: ReelSetup;
  /** The path as it is sent to the browser. The replay makes its own. */
  stream: Fight['path'];
  /** Steps of the path sent so far. */
  sent: number;
  startedAt: number;
  toggles: number[];
  /** And of the second button, with a rod that has a beat. */
  beats: number[];
  /** Milliseconds from the bite to the press that began it. */
  strike: number;
}

/** A trial at the reel under way: no line is out and no fish is at its end. */
interface Trying {
  quest: string;
  /** Its numbers and its path from the start, the same each time. */
  make: () => Fight;
  ended: (as: TrialEnd) => void;
}

/** What a catch is rolled by: the water, and all that the gear does there. */
function conditionsOf({
  water,
  worn,
  gear,
}: Pick<Hooked, 'water' | 'worn' | 'gear'>): CatchConditions {
  const { depth, wait } = water;
  const { plumb, shoal, stats, lends, refrain } = gear;
  const { heavier, giants, tinies, asked, outOfHours, baitStronger, xp, luckier } = gear;
  return {
    ...water,
    ...(luckier !== 1 && { temporaryLuck: (water.temporaryLuck ?? 1) * luckier }),
    rod: stats,
    // In a shoal the shorter of the two waits.
    ...(wait !== undefined && { wait: Math.min(wait, shoal ?? wait) }),
    ...(depth && {
      wait: Math.min(wait ?? 1, (wait !== undefined && shoal) || 1) * eased(depth, plumb).wait,
    }),
    ...(worn.bait && { bait: worn.bait.id }),
    // What a water lends of its own comes before what the gear does.
    borrowed: { ...lends, ...water.borrowed },
    gear: {
      heavier,
      giants,
      tinies,
      asked,
      outOfHours,
      baitStronger,
      refrain,
      xp: xp * (water.band ?? 1),
    },
  };
}

/** Milliseconds in which one can look at two shadows, at the least. */
const LEAST_LOOK_MS = 3000;

/** Which of its dreams a rod has on a cast, if it dreams: each as often as the others. */
export function dreamOf({ gives }: Pick<Rod, 'gives'>, seed: number): number | undefined {
  const many = gives?.dreams?.length ?? 0;
  return many > 0 ? Math.min(many - 1, Math.floor(stream(seed, 'dream')() * many)) : undefined;
}

const withoutPair = (moments: readonly RodMoment[] = []): readonly RodMoment[] =>
  moments.filter(({ kind }) => kind !== 'pair');

const fightOf = (content: Content, { fish, seed, gear }: Hooked): Fight =>
  startFight(content, fish.fishId, gear.stats, seed, gear);

/**
 * One player's fishing, as the server runs it: it rolls the catch, keeps it
 * to itself, times the nibbles and the bite, sends the fish's path a little
 * ahead during the fight, and decides the result by replaying the player's
 * input. The browser is told the species only in the result.
 *
 * It knows nothing about how messages travel or how time is kept: those are
 * handed in, so the game room runs it unchanged and tests can move the
 * clock by hand.
 */
export class FishingHost {
  private readonly options: HostOptions;
  private stage: Stage = 'idle';
  private rod: Rod;
  private totalXp = 0;
  /** Catches of each species, by fish id. */
  private readonly caught = new Map<string, number>();
  /** Catches of each species since its last Shiny one, by fish id. */
  private readonly sinceShiny = new Map<string, number>();
  /** Clean catches in a row, for gear that lives by them. */
  /** What was called out last, so that it is not said twice running. */
  private call: number | undefined;
  private run = 0;
  /** The last bite was let go by, for gear that answers only a second knock. */
  private knocked = false;
  /** The tank of a rod that was let go, and until when it blows off. */
  private steam: { rodId: string; until: number } | undefined;
  private hooked: Hooked | undefined;
  private fighting: Fighting | undefined;
  private trying: Trying | undefined;
  private pending: (() => void)[] = [];
  /** When the bite was sent, and when the last line came in. */
  private bittenAt = 0;
  private stowedAt: number | undefined;
  /** Milliseconds that the next bite comes later, for a fish let go. Owed until there is one. */
  private wary = 0;
  /** From when on a fish at the hook has waited for its player as long as their page lets them strike. */
  private struckBy = Number.POSITIVE_INFINITY;
  /** What bites next, for a tool of development. */
  private next: string | undefined;

  constructor(options: HostOptions) {
    this.options = options;
    const first = options.content.rods[0];
    if (!first) throw new Error('The game data has no rods');
    this.rod = first;
    const progress = options.progress;
    if (progress) {
      this.totalXp = progress.xp;
      for (const { fishId, catches, sinceShiny } of progress.book) {
        this.caught.set(fishId, catches);
        this.sinceShiny.set(fishId, sinceShiny);
      }
      // A rod since taken out of the game leaves the first one in hand.
      this.rod = options.content.rods.find((rod) => rod.id === progress.rodId) ?? first;
    }
  }

  /** Greets a browser that has just connected. */
  start(): void {
    this.options.send({ type: 'welcome', rodId: this.rod.id, standing: this.standing() });
    this.showKept();
  }

  /** Takes whatever a browser sent. Anything not understood is dropped. */
  receive(raw: unknown): void {
    const message = readClientMessage(raw);
    if (message) this.handle(message);
  }

  /** Stops every timer. Call when the browser goes away. */
  close(): void {
    this.reset();
  }

  /**
   * The browser's connection dropped. Whatever was on the line is gone; the
   * browser, cut off, cannot be told, and works it out for itself.
   */
  drop(): void {
    this.reset();
  }

  /** A fish is at the hook or on the line: the player must not be moved under it. */
  get busy(): boolean {
    return (
      this.stage === 'biting' || this.stage === 'fighting' || this.options.holding?.() === true
    );
  }

  /** A fish is on the line, and the player is at the reel. */
  get fights(): boolean {
    return this.stage === 'fighting';
  }

  /** The line is in, and nothing is being cast. */
  get idle(): boolean {
    return this.stage === 'idle' && this.options.holding?.() !== true;
  }

  /** Brings the line in for a reason that is not the player's, and tells them. */
  pullIn(reason: string): void {
    const { stage } = this;
    if (stage === 'idle' || this.endTrial('lost')) return;
    this.reset();
    // Each in the way the page already takes the end of that stage.
    if (stage === 'fighting') this.options.send({ type: 'result', outcome: 'escaped' });
    else if (stage === 'biting') this.options.send({ type: 'missed' });
    else this.options.send({ type: 'refused', reason });
  }

  private handle(message: ClientMessage): void {
    switch (message.type) {
      case 'cast':
        this.cast(message.x, message.z, message.facing, message.power);
        break;
      case 'hook':
        if (this.stage !== 'biting') break;
        this.options.watch?.strike(this.options.now() - this.bittenAt);
        this.chose(true);
        // Only now, with the fish hooked, may the browser learn it was one they have mastered.
        if (this.quickReels()) this.land(true, true);
        else this.startFight();
        break;
      case 'choose':
        this.choose(message.which);
        break;
      case 'input':
        this.input(message.step, 'toggles');
        break;
      case 'beat':
        this.input(message.step, 'beats');
        break;
      case 'done':
        if (this.stage === 'fighting') this.decide();
        break;
      case 'cancel':
        if (this.endTrial('lost')) break;
        // Whoever drops a fish they were fighting has lost it, and what it took to hold it so far.
        if (this.stage === 'fighting') this.forget(this.fighting?.setup.hearts ? 1 : 0);
        // The page brings the line in itself once the time to strike is over, before the room does.
        if (this.stage === 'biting' && this.options.now() >= this.struckBy) this.gotAway('missed');
        this.letGo();
        this.reset();
        break;
      case 'equip':
        this.equip(message.rodId);
        break;
    }
  }

  private cast(x: number, z: number, facing: number, power: number): void {
    // A new cast ends whatever the last one was doing, and a trial.
    this.endTrial('lost');
    this.letGo();
    this.reset();
    const { content, send } = this.options;
    const held = this.options.held?.();
    if (held) {
      send({ type: 'refused', reason: held });
      return;
    }
    const standing = this.options.standing?.();
    if (standing && Math.hypot(x - standing.x, z - standing.z) > CAST_REACH) {
      send({ type: 'refused', reason: 'Cast from where you are standing.' });
      return;
    }
    const flown = this.options.lands?.(x, z, facing);
    const thrown = castLanding(x, z, facing, power, castRulesWith(content.cast, this.working));
    const spot = flown ?? this.options.runsOn?.({ x, z }, thrown) ?? thrown;
    const post = this.options.posts?.(spot.x, spot.z);
    if (post) {
      this.after(content.cast.flightSeconds * 1000, () =>
        send({ type: 'refused', reason: post() }),
      );
      return;
    }
    if (this.options.bagFull?.()) {
      send({ type: 'refused', reason: BAG_FULL });
      return;
    }
    const asCast = this.options.waterAt(spot.x, spot.z, { x, z }, power);
    if (!asCast) {
      send({ type: 'refused', reason: 'The bobber did not land in water.' });
      return;
    }
    if (asCast.shut) {
      send({ type: 'refused', reason: asCast.shut });
      return;
    }
    // Before anything is rolled or taken: the bait, the wait and the run of clean catches are kept.
    if (!asCast.held && !mayCastInto(this.rod, asCast.liquid ?? 'water')) {
      send({ type: 'refused', reason: WOULD_BURN });
      return;
    }
    const refused = refusedHere(content, this.rod.id, asCast);
    if (refused) {
      send({ type: 'refused', reason: refused });
      return;
    }
    const seed = this.options.seed();
    const water = this.withCall(asCast, seed);
    // A great fish takes any hook, and leaves the bait on it.
    const { hunt, told } = asCast;
    const dream = hunt || told ? undefined : dreamOf(this.working, seed);
    const awake = hunt || told ? this.bare() : this.worn();
    // A kite and a line let down are not thrown, and what is great comes in its own time.
    const isPerfect = !flown && !hunt && !asCast.depth && isPerfectCast(power, content.cast);
    const worn = {
      ...awake,
      ...(dream !== undefined && { dream }),
      ...(isPerfect && !told && { perfect: true as const }),
    };
    const own = this.gearIn(water, worn);
    // What lies in the water comes after all that the gear has of its own.
    const gifted = water.gift
      ? { ...own, coats: [...own.coats, { from: 'rod' as const, ...water.gift }] }
      : own;
    const likelier = (water.giants ?? 1) * (this.knocked ? gifted.knock : 1);
    const knocked =
      likelier === 1
        ? gifted
        : { ...gifted, giants: Math.min(MOST_GEAR.giants, gifted.giants * likelier) };
    // The more line is out, the less of the catch is there at the start.
    const longer = water.depth ? eased(water.depth, knocked.plumb).longer : 0;
    const gear = {
      ...knocked,
      reel: {
        ...knocked.reel,
        start: knocked.reel.start - longer,
        // Where nothing comes with anything, nothing swims beside it either.
        ...((hunt || told || water.lone) && { moments: withoutPair(knocked.reel.moments) }),
        ...this.loaded(knocked.reel.moments),
        ...(water.bites && { bites: water.bites }),
        ...(water.calms && { calms: water.calms }),
      },
    };
    const asked = this.options.asked?.() ?? [];
    const again = this.comesAgain(gear, water, seed);
    const recalled = this.recalls(gear, water, seed);
    const conditions = {
      ...conditionsOf({ water, worn, gear }),
      asked,
      ...((again || recalled) && {
        comes: [again ?? [], recalled ?? [], water.comes ?? []].flat(),
      }),
    };
    const other = this.otherWater(gear, water, spot, seed);
    const back = told && this.toldAgain(told);
    if (back === 'heavy') {
      send({ type: 'refused', reason: 'What you told is in here, and too heavy for this rod.' });
      return;
    }
    const calls = hunt || told || water.lone ? undefined : this.shipUnder();
    const usually =
      (calls && this.rarestOf(calls.looks, conditions, seed)) ??
      (other && rollCatch(content, { ...conditions, habitat: other }, seed)) ??
      rollCatch(content, conditions, seed);
    const rolled = usually && back ? { ...usually, ...back } : usually;
    if (!rolled) {
      const reason = hunt?.weak ?? 'Every fish in this water is too heavy for this rod.';
      send({ type: 'refused', reason });
      return;
    }
    const { least, most } = hunt?.bites ?? { least: 0, most: 0 };
    const soon = Math.round(least + (most - least) * stream(seed, 'wait')());
    const waits = Math.round(
      rolled.waitMs * (isPerfect ? content.cast.perfect.wait : 1) * gear.encore,
    );
    const asks = hunt || told || calls || water.lone ? undefined : this.working.gives?.asks;
    // There must be time to look at both.
    const waitMs = hunt ? soon : Math.max(waits + this.wary, asks ? LEAST_LOOK_MS : 0);
    const slid = hunt || told ? undefined : this.options.slides?.(asCast, spot, waitMs / 1000);
    // It has gone on to other water by the time that something takes it.
    const passed =
      slid && slid.habitat !== asCast.habitat
        ? rollCatch(content, { ...conditions, habitat: slid.habitat }, seed)
        : undefined;
    const usual = { ...(passed ?? rolled), waitMs };
    const fish = this.called(usual, water) ?? usual;
    const shadow =
      asks && !passed
        ? rollCatch(content, conditions, Math.floor(stream(seed, 'other shadow')() * 2 ** 31))
        : undefined;
    const { x: hookX, z: hookZ } = slid?.spot ?? spot;
    this.hooked = {
      seed,
      fish,
      water: passed && slid ? { ...water, habitat: slid.habitat } : water,
      worn,
      gear,
      spot: { x: hookX, z: hookZ },
      ...(calls && { ship: true as const }),
      ...(shadow && { other: { ...shadow, waitMs: fish.waitMs } }),
    };
    this.stage = 'waiting';
    const { stowedAt } = this;
    const pause = stowedAt === undefined ? undefined : this.options.now() - stowedAt;
    this.options.watch?.cast(power, pause);
    const { habitat, shoal, light, seen } = water;
    send({
      type: 'fishing',
      habitat,
      ...(shoal && { shoal }),
      ...(light && { light }),
      ...(seen && { seen }),
      ...(water.gift && { left: true }),
      ...(calls && { ship: true }),
      ...(dream !== undefined && { dream }),
      ...(worn.beside && { beside: worn.beside }),
      ...(isPerfect && { perfect: true }),
    });
    // The wait starts when the bobber lands.
    const flight = content.cast.flightSeconds * 1000;
    this.options.show?.({
      type: 'out',
      x: spot.x,
      z: spot.z,
      bites: flight + fish.waitMs,
      ...(flown && { flown: power }),
    });
    if (calls) this.options.show?.({ type: 'ship' });
    if (dream !== undefined) this.options.show?.({ type: 'dream', n: dream });
    if (worn.beside === 'whole') this.options.show?.({ type: 'half' });
    if (worn.perfect && this.working.gives?.perfect) this.options.show?.({ type: 'answer' });
    for (const at of rollNibbles(seed, fish.waitMs, content.rules)) {
      this.after(flight + at, () => send({ type: 'nibble' }));
    }
    if (asks && shadow) {
      this.after(flight + Math.max(0, fish.waitMs - asks * 1000), () => this.showTwo());
    }
    this.after(flight + fish.waitMs, () => this.bite());
  }

  private tellOf({ fishId, grams }: Catch): Tell {
    const { content } = this.options;
    const secret = content.secrets[fishId];
    if (!secret) throw new Error(`Fish ${fishId} has no secret half`);
    return tellOf(grams, secret.fight.behaviours, content.rules);
  }

  /** Both shadows come up, and the player may say which of them is to have the bait. */
  private showTwo(): void {
    const { hooked } = this;
    if (this.stage !== 'waiting' || !hooked?.other) return;
    const tells: [Tell, Tell] = [this.tellOf(hooked.fish), this.tellOf(hooked.other)];
    hooked.two = { tells, chosen: 0, since: this.options.now() };
    this.options.send({ type: 'two', tells });
    this.options.show?.({ type: 'two', n: twoInOne(hooked.two) });
  }

  private choose(which: 0 | 1): void {
    const two = this.hooked?.two;
    if (this.stage !== 'waiting' || !two || two.chosen === which) return;
    two.chosen = which;
    this.options.show?.({ type: 'two', n: twoInOne(two) });
  }

  /** What comes up under this cast, if enough clean catches have called it. */
  private shipUnder(): FishingHand['ship'] | undefined {
    const { id, gives } = this.working;
    const kept = this.options.kept?.(id);
    return gives && shipComes(gives, kept) ? gives.hand?.ship : undefined;
  }

  /**
   * The rarest of so many fish that might have bitten. It is as good as so many times the luck
   * for once, so that much of what is lucky for a while in this water gives way to it.
   */
  private rarestOf(
    looks: number,
    conditions: ReturnType<typeof conditionsOf>,
    seed: number,
  ): Catch | undefined {
    const { content } = this.options;
    const rank = ({ rarity }: Catch): number =>
      content.rarities.findIndex(({ id }) => id === rarity);
    const temporaryLuck = Math.max(1, (conditions.temporaryLuck ?? 1) / looks);
    let best: Catch | undefined;
    for (let i = 0; i < looks; i++) {
      const own = i === 0 ? seed : streamSeed(seed, `ship ${i}`);
      const one = rollCatch(content, { ...conditions, temporaryLuck }, own);
      if (one && (!best || rank(one) > rank(best))) best = one;
    }
    return best;
  }

  /** The fish that got away last, if this is its water and it takes the hook again. */
  private comesAgain({ returns }: Gear, water: Water, seed: number): Coming | undefined {
    const { hunt, told, lone, area, habitat } = water;
    if (!returns || hunt || told || lone || stream(seed, 'returns')() >= returns.chance) return;
    const { content } = this.options;
    const fish = content.fish.find(({ id }) => id === returns.fishId);
    const lives = content.secrets[returns.fishId]?.habitats.includes(habitat);
    if (!fish || fish.area !== area || !lives || isWonder(fish.rarity)) return;
    return { fishId: fish.id, chance: 1 };
  }

  /** One that this player has caught before and that lives here, if the rod remembers it: it may come for a Common one. */
  private recalls({ recalls }: Gear, water: Water, seed: number): Coming | undefined {
    const { hunt, told, lone, area, habitat } = water;
    if (!recalls || hunt || told || lone) return;
    const { content } = this.options;
    const known = content.fish.filter(({ id, area: page, rarity }) => {
      const secret = content.secrets[id];
      return (
        page === area &&
        this.caught.has(id) &&
        recalls.of.includes(rarity) &&
        secret?.only === undefined &&
        secret?.habitats.includes(habitat) &&
        !content.once.fish.some(({ fish }) => fish === id)
      );
    });
    const fish = known[Math.floor(stream(seed, 'recalls')() * known.length)];
    return fish && { fishId: fish.id, chance: recalls.chance };
  }

  /** The water as a bait has it that calls what is great: now and then a great shape turns to the hook. */
  private withCall(water: Water, seed: number): Water {
    const { calls } = this.options.loadout?.().bait ?? {};
    if (!calls || water.hunt || water.told || water.lone || water.seen) return water;
    return stream(seed, 'calls')() < calls.chance ? { ...water, seen: 'great' } : water;
  }

  /** A great fish of a hunt, or one that was told, is not one that a rod can call back. */
  private slipped(): string | undefined {
    const { hooked } = this;
    return hooked && !hooked.water.hunt && !hooked.water.told ? hooked.fish.fishId : undefined;
  }

  /**
   * With two lines out, one lies in the nearest other water. Only in one that its player has
   * had a fish out of, which this one does not have: it tells nobody of water they never saw.
   */
  private otherWater(gear: Gear, water: Water, spot: Spot, seed: number): string | undefined {
    const { content, others } = this.options;
    const { waters } = gear;
    if (!waters || !others || water.hunt || water.lone || water.depth || water.seen) {
      return undefined;
    }
    if (stream(seed, 'two waters')() >= waters.chance) return undefined;
    const knows = (habitat: string): boolean =>
      content.fish.some(({ id, area }) => {
        const lives = content.secrets[id]?.habitats ?? [];
        const isThere = area === water.area && lives.includes(habitat);
        return isThere && !lives.includes(water.habitat) && this.caught.has(id);
      });
    return others(spot, water, waters.metres).find(knows);
  }

  /**
   * A fish that was lost and told, as it was on the first line: its own weight, whatever was
   * said of it, and the plain XP of where it was lost. So it is never worth more for having
   * been lost (`packages/content/src/unlanded.ts`).
   */
  private toldAgain({ fishId, grams, size, area }: ToldFish): Partial<Catch> | 'heavy' {
    const { fish, rarities, areas, rules } = this.options.content;
    const species = fish.find(({ id }) => id === fishId);
    const xp = rarities.find(({ id }) => id === species?.rarity)?.xp;
    const baseXp = areas.find(({ id }) => id === area)?.baseXp;
    // A fish or an area since taken out of the game: whatever else is in there bites.
    if (!species || xp === undefined || baseXp === undefined) return {};
    if (species.weight.min > this.rod.stats.strength) return 'heavy';
    return {
      fishId,
      rarity: species.rarity,
      grams,
      size,
      value: saleValue(species.pricePerKg, grams, rules),
      xp: catchXp(baseXp, xp, false, rules),
      cleanXp: catchXp(baseXp, xp, true, rules),
    };
  }

  /** The fish on the hook got away by the player's own doing. Before the line is in. */
  private gotAway(how: 'slipped' | 'missed'): void {
    const { hooked } = this;
    if (hooked && !this.trying) {
      this.options.lost?.({ fish: hooked.fish, water: hooked.water, how });
    }
  }

  /** A tool of development: the next bite is this fish and comes at once. */
  bringNext(fishId: string): void {
    this.next = fishId;
  }

  private called(usual: Catch, water: Water): Catch | undefined {
    const { fish, rarities, areas, rules } = this.options.content;
    const species = fish.find(({ id }) => id === this.next);
    this.next = undefined;
    const xp = rarities.find(({ id }) => id === species?.rarity)?.xp;
    const baseXp = areas.find(({ id }) => id === water.area)?.baseXp;
    if (!species || xp === undefined || baseXp === undefined) return undefined;
    const { grams, size } = rollWeight(species, rules, 0.5, 0.5);
    return {
      ...usual,
      fishId: species.id,
      rarity: species.rarity,
      grams,
      size,
      value: saleValue(species.pricePerKg, grams, rules),
      xp: catchXp(baseXp, xp, false, rules),
      cleanXp: catchXp(baseXp, xp, true, rules),
      waitMs: 1200,
    };
  }

  private bite(): void {
    const { content, send } = this.options;
    const hooked = this.hooked;
    if (!hooked) return;
    this.clearTimers();
    this.stage = 'biting';
    // The other of the two swims off, and nobody hears what it was.
    if (hooked.two?.chosen === 1 && hooked.other) hooked.fish = hooked.other;
    if (hooked.two) this.options.show?.({ type: 'two', n: TWO_GONE });
    const tell = this.tellOf(hooked.fish);
    // How rare it is goes to its player alone, and which fish it is to nobody yet.
    const rarity = biteRarity(hooked.fish.rarity);
    const back = hooked.water.told && hooked.water.told.said === undefined;
    send({ type: 'bite', tell, ...(rarity && { rarity }), ...(back && { back }) });
    this.bittenAt = this.options.now();
    this.wary = 0;
    this.options.show?.({ type: 'bite', tell });
    // The bite takes the bait, whatever becomes of the fish. Pulled in before this, it is kept.
    const { bait } = hooked.worn;
    if (bait && stream(hooked.seed, 'bait kept')() >= hooked.gear.baitKept) {
      this.options.baitTaken?.(bait.id);
    }
    // The player's window on their own screen, and time for the connection both ways.
    this.knocked = false;
    const waits = content.cast.hookSeconds * hooked.gear.hook * (hooked.water.hook ?? 1);
    this.struckBy = this.bittenAt + waits * 1000;
    this.after((waits + content.rules.bite.lateSeconds) * 1000, () => {
      this.gotAway('missed');
      this.letGo();
      this.reset();
      this.knocked = true;
      send({ type: 'missed' });
    });
  }

  /** Whether the fish on the hook is one this player lands without a fight. */
  private quickReels(): boolean {
    const { content } = this.options;
    const species = content.fish.find((entry) => entry.id === this.hooked?.fish.fishId);
    if (!species) return false;
    return quickReels(species.rarity, this.caught.get(species.id) ?? 0, content.book);
  }

  private startFight(): void {
    const { content, send, now } = this.options;
    const hooked = this.hooked;
    if (!hooked) return;
    this.clearTimers();
    this.vent(hooked);
    const { setup, path } = fightOf(content, hooked);
    const fighting: Fighting = {
      setup,
      stream: path,
      sent: 0,
      startedAt: now(),
      toggles: [],
      beats: [],
      strike: now() - this.bittenAt,
    };
    this.fighting = fighting;
    this.stage = 'fighting';
    send({ type: 'fight', setup, path: this.take(fighting, this.lead(setup)) });
    this.options.show?.({ type: 'fight' });
    this.after(STREAM_MS, () => this.sendPath());
    // A browser that never reports back has lost the fish.
    this.after((setup.mostSteps / setup.stepsPerSecond + OVERDUE_SECONDS) * 1000, () => {
      this.forget(setup.hearts?.left);
      this.letGo();
      this.reset();
      send({ type: 'result', outcome: 'escaped' });
    });
  }

  /**
   * Begins a trial at the reel, if the line is in. It is fought as any fish is, and judged
   * the same way, but there was no cast, nothing is spent, and nothing comes of it here:
   * `ended` is told how it went, once.
   */
  trial(quest: string, make: Trying['make'], ended: Trying['ended']): boolean {
    if (!this.idle) return false;
    const { now, send } = this.options;
    const { setup, path } = make();
    const fighting: Fighting = {
      setup,
      stream: path,
      sent: 0,
      startedAt: now(),
      toggles: [],
      beats: [],
      strike: 0,
    };
    this.fighting = fighting;
    this.trying = { quest, make, ended };
    this.stage = 'fighting';
    send({ type: 'fight', setup, path: this.take(fighting, this.lead(setup)), trial: quest });
    this.after(STREAM_MS, () => this.sendPath());
    this.after((setup.mostSteps / setup.stepsPerSecond + OVERDUE_SECONDS) * 1000, () =>
      this.endTrial('lost'),
    );
    return true;
  }

  /** Ends the trial under way and says how. False if there is none. */
  private endTrial(as: TrialEnd): boolean {
    const { trying } = this;
    if (!trying) return false;
    this.reset();
    this.options.send({ type: 'trial', quest: trying.quest, as });
    trying.ended(as);
    return true;
  }

  /** Plays a trial again from the presses, under its rule, and says how it ended. */
  private judgeTrial({ make }: Trying, fighting: Fighting): TrialEnd {
    const { setup, toggles, beats, startedAt } = fighting;
    let result: ReelResult;
    try {
      result = replayReel(setup, make().path, toggles, setup.mostSteps, undefined, beats);
    } catch {
      return 'lost';
    }
    if (result.broke) return 'broke';
    const passed = ((this.options.now() - startedAt) / 1000 + EARLY_SECONDS) * setup.stepsPerSecond;
    if (result.outcome !== 'landed' || result.steps > passed) return 'lost';
    return this.behind(fighting, result.steps) > LATE_SECONDS ? 'late' : 'passed';
  }

  /** Sends the path far enough to stay a little ahead of the fight. */
  private sendPath(): void {
    const fighting = this.fighting;
    if (!fighting) return;
    const { setup } = fighting;
    const played = ((this.options.now() - fighting.startedAt) / 1000) * setup.stepsPerSecond;
    const wanted = Math.min(setup.mostSteps, Math.ceil(played) + this.lead(setup));
    if (wanted > fighting.sent) {
      const from = fighting.sent;
      this.options.send({ type: 'path', from, path: this.take(fighting, wanted - from) });
    }
    if (fighting.sent < setup.mostSteps) this.after(STREAM_MS, () => this.sendPath());
  }

  private lead(setup: ReelSetup): number {
    return Math.round(LEAD_SECONDS * setup.stepsPerSecond);
  }

  private take(fighting: Fighting, count: number): number[] {
    const steps: number[] = [];
    for (let i = 0; i < count; i++) steps.push(fighting.stream.next());
    fighting.sent += count;
    return steps;
  }

  private input(step: number, which: 'toggles' | 'beats'): void {
    const fighting = this.fighting;
    // A press on the beat with a rod that has none is nothing.
    if (!fighting || (which === 'beats' && !hasSecond(fighting.setup))) return;
    const steps = fighting[which];
    const last = steps[steps.length - 1] ?? -1;
    // Out of order, or on a step whose fish has not been sent yet: not a record this game makes.
    if (step <= last || step >= fighting.sent) {
      this.lose();
      return;
    }
    if (this.behind(fighting, step) > LATE_SECONDS) {
      this.lose(true);
      return;
    }
    steps.push(step);
  }

  /** Replays the fight from the player's input and says how it ended. */
  private decide(): void {
    const { content, now } = this.options;
    const hooked = this.hooked;
    const fighting = this.fighting;
    if (this.trying && fighting) this.endTrial(this.judgeTrial(this.trying, fighting));
    if (!hooked || !fighting) return;
    const { setup } = fighting;
    // A fresh path from the same seed: the one sent to the browser has moved on.
    const fresh = fightOf(content, hooked).path;
    const trace = { setup, fish: [], bar: [], speed: [], held: [] } as Traced;
    let result: ReelResult;
    try {
      const each = (state: Readonly<ReelState>, fish: number, held: boolean): void => {
        trace.fish.push(placeOf(state, fish));
        trace.bar.push(state.bar);
        trace.speed.push(state.barSpeed);
        trace.held.push(held);
      };
      const { toggles, beats } = fighting;
      result = replayReel(setup, fresh, toggles, setup.mostSteps, each, beats);
    } catch {
      this.lose();
      return;
    }
    this.options.watch?.fight(trace, {
      fishId: hooked.fish.fishId,
      seed: hooked.seed,
      rod: hooked.gear.stats,
      toggles: [...fighting.toggles],
      strike: Math.round(fighting.strike),
      landed: result.outcome === 'landed',
    });
    // Gone is gone, however the fight went.
    if (result.fired) this.options.fired?.(result.fired);
    if (result.steamed !== undefined) {
      this.letGoSteam(fighting.startedAt + (result.steamed / setup.stepsPerSecond) * 1000);
    }
    const passed = ((now() - fighting.startedAt) / 1000 + EARLY_SECONDS) * setup.stepsPerSecond;
    if (result.outcome !== 'landed' || result.steps > passed) {
      this.lose(false, result.hearts);
      return;
    }
    // Played slower than real time: the end came too long after it should have.
    if (this.behind(fighting, result.steps) > LATE_SECONDS) {
      this.lose(true);
      return;
    }
    this.cool(result.steps / setup.stepsPerSecond);
    if (this.hooked && result.snatched) this.hooked.snatched = result.snatched;
    if (this.hooked && result.pocketed) this.hooked.pocketed = true;
    this.land(result.clean, false, result.frosted === true, result.hearts);
  }

  /** A rod that fires small fish has as many shots as the bag has fish for it. */
  private loaded(moments: readonly RodMoment[] = []): { moments?: readonly RodMoment[] } {
    const shots = moments.find((one) => one.kind === 'shots');
    if (!shots || !this.options.loads) return {};
    const most = this.options.loads(shots.most);
    const others = moments.filter((one) => one !== shots);
    return { moments: most > 0 ? [...others, { ...shots, most }] : others };
  }

  /** Seconds for which the rod in hand still blows off its steam. */
  private steaming(): number {
    const { steam, working } = this;
    if (steam?.rodId !== working.id) return 0;
    return Math.max(0, (steam.until - this.options.now()) / 1000);
  }

  /** As a fight begins: the minute has gone on while the line was out. */
  private vent(hooked: Hooked): void {
    const { reel } = hooked.gear;
    if (!reel.moments?.some((one) => one.kind === 'steam' && one.left !== undefined)) return;
    const left = this.steaming();
    const moments = reel.moments.flatMap((one): RodMoment[] =>
      one.kind !== 'steam' ? [one] : left > 0 ? [{ ...one, left }] : [],
    );
    hooked.gear = { ...hooked.gear, reel: { ...reel, moments } };
  }

  /** Its player has let go of a full tank, at that time: it is empty, and blows off for a while. */
  private letGoSteam(at: number): void {
    const { working: rod } = this;
    const { kept, keep, now, send } = this.options;
    const steam = rod.gives?.moments?.find((one) => one.kind === 'steam');
    if (!steam || !kept) return;
    const until = Math.min(at, now()) + steam.lasts * 1000;
    this.steam = { rodId: rod.id, until };
    keep?.(rod.id, turned(kept(rod.id)));
    this.showKept();
    send({ type: 'steam', left: Math.max(0, Math.round((until - now()) / 1000)) });
  }

  /** What was on the hook is another fish by now, if it took this long. */
  private cool(seconds: number): void {
    const { hooked } = this;
    const { content } = this.options;
    const great = hooked?.water.hunt;
    if (!hooked || !great?.late || seconds <= great.late.seconds) return;
    const species = content.fish.find(({ id }) => id === great.late?.fishId);
    const rarity = content.rarities.find(({ id }) => id === species?.rarity);
    if (!species || !rarity) throw new Error(`There is no fish ${great.late.fishId}`);
    const { grams, size } = rollWeight(
      species,
      content.rules,
      stream(hooked.seed, 'cooled size')(),
      stream(hooked.seed, 'cooled weight')(),
    );
    const xp = (clean: boolean): number =>
      catchXp(great.baseXp, rarity.xp, clean, content.rules, hooked.gear.xp);
    this.hooked = {
      ...hooked,
      water: { ...hooked.water, hunt: { ...great, cooled: true } },
      fish: {
        ...hooked.fish,
        fishId: species.id,
        rarity: species.rarity,
        grams,
        size,
        value: saleValue(species.pricePerKg, grams, content.rules),
        xp: xp(false),
        cleanXp: xp(true),
      },
    };
  }

  /** The hooked fish is the player's: counts it, saves it, and tells everyone. */
  private land(clean: boolean, quick: boolean, frosted = false, hearts = 0): void {
    const { hooked } = this;
    if (!hooked) return;
    this.bring(hooked, clean, quick, true, frosted, hearts);
  }

  /**
   * One of the great fish that everybody pulled at together: theirs with no fight of
   * their own, so never clean. Whatever they are doing with their own line goes on.
   * They have it even if their bag has filled up in the meantime.
   */
  landGreat(water: Water): void {
    const { content, seed: newSeed } = this.options;
    const seed = newSeed();
    const worn = this.bare();
    const gear = this.gearIn(water, worn);
    const conditions = conditionsOf({ water, worn, gear });
    // They held it with a rod that could, whatever is in their hand by now.
    const strong = { ...conditions, rod: { ...conditions.rod, strength: Number.MAX_VALUE } };
    const fish = rollCatch(content, strong, seed);
    if (!fish) throw new Error(`Nothing lives in ${water.habitat}`);
    this.bring({ seed, fish, water, worn, gear }, false, false, false);
  }

  /** A fish is the player's. `own`: off their own line, which is in with it. */
  private bring(
    hooked: Hooked,
    held: boolean,
    quick: boolean,
    own: boolean,
    frosted = false,
    spent = 0,
  ): void {
    const { content, send, bagRoom, since } = this.options;
    const { fish, seed, water, worn, gear } = hooked;
    const levelBefore = this.level;
    const { working: rod } = this;
    // Asked before the rod has counted this one.
    const counted = own && isSeventh(rod.gives ?? {}, this.options.kept?.(rod.id) ?? NOTHING_KEPT);
    const clean = held || counted;
    const { helped, turn } = own ? this.remember(hooked, clean, spent) : NOT_REMEMBERED;
    // Read before the fish is counted. A second one comes only if both fit the bag.
    // One that comes once in a life comes alone.
    // So does an animal of the sea, which wears nothing, has nothing with it and is let go again.
    const isAnimal = seaAnimalOf(fish.fishId) !== undefined;
    const single = isAnimal || content.once.fish.some((one) => one.fish === fish.fishId);
    const hasRoom = !water.lone && !single && (bagRoom?.() ?? Number.POSITIVE_INFINITY) > 1;
    const second = hasRoom
      ? (rollSecond(
          content,
          { ...conditionsOf(hooked), comes: [] },
          helped || hooked.pocketed ? 1 : gear.second + (clean ? gear.follows : 0),
          seed,
        ) ??
        // Said again: the very same fish, but for what may be special about it.
        (stream(seed, 'again')() < gear.again ? fish : undefined))
      : undefined;
    if (helped && second) turn();
    // One fish is owed for a win, so a second on the line wears its own.
    const owed = water.told || isAnimal ? undefined : this.options.owedCoat?.(water);
    // Without a fight there is nothing to hold it by: frost takes it now and then by itself.
    const freezes =
      !water.told &&
      !isAnimal &&
      gear.frost !== undefined &&
      (frosted || (quick && stream(seed, 'quick frost')() < gear.frost.quick));
    const iced = freezes ? gear.frost?.coat : undefined;
    const first = letGoOf(this.count(hooked, fish, seed, clean, quick, owed?.coat, iced));
    const other =
      second && this.count(hooked, second, streamSeed(seed, 'second fish'), clean, quick);
    if (own) this.run = streakAfter(this.run, clean, worn);
    const { area, habitat, time, weather } = water;
    const at = {
      fishId: fish.fishId,
      area,
      level: levelBefore,
      partTimes: gear.parts,
      relicTimes: gear.relics,
    };
    const drops = since && !water.told && !isAnimal ? rollDrops(content, at, since(), seed) : [];
    const found = drops.flatMap((drop) => (drop.found ? drop.id : []));
    const gold =
      slagOf(content.rules, water.liquid ?? 'water', seed) ||
      swallowedBy(content.market, water.area, seed);
    const species = content.fish.find(({ id }) => id === fish.fishId);
    const { daft } = worn.bait ?? {};
    const { liquid } = water;
    const landed = { ...first, ...(other && { second: other }) };
    const call =
      species &&
      pickCall(species, landed, { time, weather, liquid, daft }, content.variants, seed, this.call);
    this.call = call ?? this.call;
    const caught: CaughtFish = {
      ...first,
      ...(call !== undefined && { call }),
      ...(daft && { daft }),
      ...(gold > 0 && { gold }),
      ...(found.length > 0 && { found }),
      ...(other && { second: other }),
      ...(other && helped && { helper: helped }),
      ...(water.told &&
        (water.told.said === undefined ? { back: true as const } : { said: water.told.said })),
    };
    if (own) this.reset();
    const { hunt } = water;
    this.options.save?.({
      type: 'catch',
      fish: caught,
      water: { area, habitat, time, weather, rod: this.rod.id },
      how: { shoal: water.shoal === true, baited: worn.bait !== undefined, bait: worn.bait?.id },
      drops,
      ...(water.told && { told: water.told.id }),
      ...(owed?.boss !== undefined && { owedBy: owed.boss }),
      ...(hunt && {
        hunt: { id: hunt.id, visit: hunt.visit, ...(hunt.cooled && { cooled: true as const }) },
      }),
    });
    const standing = this.standing();
    send(
      own
        ? { type: 'result', outcome: 'landed', fish: caught, standing }
        : { type: 'great', fish: caught, standing },
    );
    this.options.show?.(
      standing.level > levelBefore
        ? { type: 'landed', fish: caught, level: standing.level }
        : { type: 'landed', fish: caught },
    );
  }

  /**
   * The rod in hand remembers a catch. Gives who has their fish to bring now, if somebody
   * has, and what to call once they did.
   */
  private remember(
    { fish, gear, spot, water, ship, snatched = 0, seed }: Hooked,
    clean: boolean,
    spent: number,
  ): { helped?: string; turn: () => void } {
    const { time } = water;
    const { working: rod } = this;
    const { kept, keep, leave } = this.options;
    if (!kept || !remembers(rod.gives)) return NOT_REMEMBERED;
    // Its hand has one for itself now and then where it snatched.
    const caught =
      gear.hand !== undefined &&
      !water.lone &&
      snatched > 0 &&
      stream(seed, 'hand')() < gear.hand.chance;
    const landed = { clean, spent, fish: fish.fishId, caught, ship: ship === true, time };
    const after = keptAfterCatch(kept(rod.id), rod.gives ?? {}, landed);
    const put = (next: RodKept): void => {
      keep?.(rod.id, next);
      this.showKept();
    };
    if (JSON.stringify(after.kept) !== JSON.stringify(kept(rod.id))) put(after.kept);
    if (!after.due) return NOT_REMEMBERED;
    const turn = (): void => put(turned(after.kept));
    const { helper, leaves } = gear;
    if (helper) return { helped: helper.who, turn };
    if (gear.hand) return { helped: gear.hand.who, turn: () => put(handed(after.kept)) };
    if (leaves && spot && !water.lone && leave?.(rod.id, leaves, spot)) turn();
    return NOT_REMEMBERED;
  }

  /** The rod in hand remembers that one got away. */
  private forget(spent = 0): void {
    const { working: rod } = this;
    const { kept, keep } = this.options;
    if (!kept || !remembers(rod.gives)) return;
    const [before, time] = [kept(rod.id), this.hooked?.water.time];
    keep?.(rod.id, keptAfterLoss(before, rod.gives ?? {}, spent, this.slipped(), time));
    this.showKept();
  }

  /** Tells the page what the rod in hand remembers. */
  showKept(): void {
    const { working: rod } = this;
    const { kept, send } = this.options;
    if (!kept || !remembers(rod.gives)) return;
    send({ type: 'kept', rodId: rod.id, kept: keptShown(kept(rod.id), rod.gives) });
  }

  /** Counts one landed fish in the book and the XP, and says all there is to say of it. */
  private count(
    { water, gear }: Hooked,
    fish: Catch,
    seed: number,
    clean: boolean,
    quick: boolean,
    owedCoat?: string,
    iced?: string,
  ): CaughtFish {
    const { content } = this.options;
    const sinceShiny = this.sinceShiny.get(fish.fishId) ?? 0;
    // What had got away comes back as plain as it was: a coat would pay for having lost it.
    const plain = water.told !== undefined || seaAnimalOf(fish.fishId) !== undefined;
    const rolled = plain
      ? {}
      : rollVariant(
          content,
          {
            fishId: fish.fishId,
            area: water.area,
            ...(water.place && { place: water.place }),
            time: water.time,
            weather: water.weather,
            season: water.season,
            clean,
            sinceShiny,
            coatBoost: gear.coatBoost,
            own: gear.coats,
            shiny: gear.shiny,
            blessed: gear.blessed,
          },
          seed,
        );
    const variant = owedCoat
      ? { ...rolled, coat: owedCoat }
      : iced
        ? { ...rolled, coat: dearerCoat(content.variants, iced, rolled.coat) }
        : rolled;
    this.sinceShiny.set(fish.fishId, variant.shiny ? 0 : sinceShiny + 1);
    const xp = clean ? fish.cleanXp : fish.xp;
    const before = this.caught.get(fish.fishId) ?? 0;
    const counts = clean ? gear.mastery : 1;
    const catches = before + counts;
    const isNew = before === 0;
    const tier = masteryTier(catches, content.book);
    this.caught.set(fish.fishId, catches);
    this.totalXp += xp;
    const species = content.fish.find((entry) => entry.id === fish.fishId);
    const pageDone =
      isNew && species && pageFinished(content.fish, species.area, (id) => this.caught.has(id));
    return {
      fishId: fish.fishId,
      grams: fish.grams,
      size: fish.size,
      // As the merchant will pay, with what this very catch may have earned.
      value: species
        ? saleValue(species.pricePerKg, fish.grams, content.rules, [
            ...variantPrices(variant, content.variants),
            ...masterySale(catches, content.book),
          ])
        : fish.value,
      xp,
      clean,
      isNew,
      ...(pageDone && { pageDone: true }),
      ...(tier > masteryTier(before, content.book) && { tier }),
      ...(quick && { quick: true }),
      ...(counts > 1 && { counts }),
      ...variant,
    };
  }

  /**
   * Fish that came some other way than on the line, all at once: counted in the book and
   * the XP, and told as a card tells them. They are never clean, bring nothing beside
   * them, and leave the way to a certain Shiny where it is.
   */
  landOthers(hauled: readonly HauledFish[]): CaughtFish[] {
    const { content } = this.options;
    const landed = hauled.map((fish): CaughtFish => {
      const before = this.caught.get(fish.fishId) ?? 0;
      const catches = before + 1;
      this.caught.set(fish.fishId, catches);
      this.totalXp += fish.xp;
      const tier = masteryTier(catches, content.book);
      const species = content.fish.find((entry) => entry.id === fish.fishId);
      const isNew = before === 0;
      const pageDone =
        isNew && species && pageFinished(content.fish, species.area, (id) => this.caught.has(id));
      return {
        ...fish,
        value: saleValue(species?.pricePerKg ?? 1, fish.grams, content.rules, [
          ...variantPrices(fish, content.variants),
          ...masterySale(catches, content.book),
        ]),
        clean: false,
        isNew,
        ...(pageDone && { pageDone: true }),
        ...(tier > masteryTier(before, content.book) && { tier }),
      };
    });
    if (landed.length > 0) this.options.send({ type: 'standing', standing: this.standing() });
    return landed;
  }

  /** The rod in hand with what the altar put on it, the charms and the bait. */
  private worn(): Worn {
    const { loadout, enchants } = this.options;
    const pet = this.options.pet?.();
    const clothes = this.options.clothes?.() ?? [];
    const { working } = this;
    const { rings, half } = working.gives ?? {};
    const steam = this.steaming();
    const beside = half && this.options.beside?.(half);
    const caught = (id: string): boolean => this.caught.has(id);
    return {
      ...(pet && { pet }),
      ...(clothes.length > 0 && { clothes }),
      ...(rings && { rings: ringsOn(rings, this.options.content.fish, caught) }),
      rod: borrowing(headed(this.rod, this.options.head?.()), working),
      enchants: enchants?.(this.rod.id) ?? [],
      ...(loadout?.() ?? { charms: [] }),
      ...(this.options.kept && { kept: this.options.kept(working.id) }),
      ...(beside && { beside }),
      ...(steam > 0 && { steam }),
    };
  }

  /** What the gear in use comes to in a water, at an hour, under a sky. */
  gearIn(
    at: Pick<Water, 'area' | 'time' | 'weather'> & Partial<Pick<Water, 'season' | 'borrowed'>>,
    worn = this.worn(),
  ): Gear {
    const sky = weatherKind(this.options.content.weather, at.weather);
    const { area, time, season } = at;
    const cold = isCold(area, season);
    // A garden with a season of its own is that season to a rod that goes by them.
    const lies = at.borrowed?.season ?? season;
    return gearOf(worn, { area, time, sky, cold, streak: this.run, ...(lies && { season: lies }) });
  }

  /** The same with nothing on the hook, for the line on a boss. */
  gearAgainst(at: Pick<Water, 'area' | 'time' | 'weather'>): Gear {
    return this.gearIn(at, this.bare());
  }

  /** What they wear and hold, with no bait on the hook. */
  private bare(): Worn {
    const { bait: _, ...bare } = this.worn();
    return bare;
  }

  /** The rod in hand. */
  get rodInHand(): Rod {
    return this.rod;
  }

  /** The rod whose gift is at work, and that remembers: the one in hand, or the one it borrows from. */
  get working(): Rod {
    const id = this.rod.gives?.borrows && this.options.lent?.();
    const from = id && this.options.content.rods.find((rod) => rod.id === id);
    return from && isLendable(from) && this.options.owns?.(from.id) !== false
      ? from
      : headed(this.rod, this.options.head?.());
  }

  /** Seconds between when a step of the fight was due and now. */
  private behind(fighting: Fighting, step: number): number {
    const due = fighting.startedAt + (step / fighting.setup.stepsPerSecond) * 1000;
    return (this.options.now() - due) / 1000;
  }

  /** Whether the player takes the bite or leaves it, for the watch: some leave every plain one. */
  private chose(hooked: boolean): void {
    if (this.hooked && !this.hooked.water.hunt) {
      this.options.watch?.bite(biteRarity(this.hooked.fish.rarity) !== undefined, hooked);
    }
  }

  /**
   * A fish that was at the hook or on the line is not going to be landed. The next bite
   * comes later by what a fight would still have taken.
   */
  private letGo(): void {
    const two = this.stage === 'waiting' ? this.hooked?.two : undefined;
    if (two) {
      // Whoever has seen both and wants neither waits as long as for a bite that they left.
      this.wary = waryFor(this.options.now() - two.since, this.options.content.rules);
      return;
    }
    if (this.trying || (this.stage !== 'biting' && this.stage !== 'fighting')) return;
    if (this.stage === 'biting') this.chose(false);
    if (this.hooked?.water.hunt) return;
    this.wary = waryFor(this.options.now() - this.bittenAt, this.options.content.rules);
  }

  /** The fish gets away; `late` says it was the connection, not the player. */
  private lose(late = false, spent = 0): void {
    if (this.endTrial(late ? 'late' : 'lost')) return;
    this.forget(spent);
    if (!late && this.splice()) return;
    // The connection's fault is nobody's loss.
    if (!late) this.gotAway('slipped');
    this.letGo();
    this.reset();
    this.options.send(
      late
        ? { type: 'result', outcome: 'escaped', late: true }
        : { type: 'result', outcome: 'escaped' },
    );
  }

  /**
   * The line of a rod that is spliced: the fish that has just got away may be taken up again for a
   * while, once. It is the same fish in the same mood, and the reel starts fuller. Not for a great
   * one of a hunt or a shared fight, which are others' too.
   */
  private splice(): boolean {
    const { hooked } = this;
    const splice = hooked?.gear.splice;
    if (!hooked || !splice || hooked.spliced || hooked.water.hunt || hooked.water.told) {
      return false;
    }
    this.clearTimers();
    const { gear } = hooked;
    const start = (gear.reel.start ?? 0) + splice.start;
    this.hooked = { ...hooked, spliced: true, gear: { ...gear, reel: { ...gear.reel, start } } };
    this.fighting = undefined;
    this.stage = 'biting';
    this.bittenAt = this.options.now();
    this.struckBy = this.bittenAt + splice.seconds * 1000;
    this.options.send({ type: 'result', outcome: 'escaped', splice: splice.seconds });
    const lateBy = this.options.content.rules.bite.lateSeconds;
    this.after((splice.seconds + lateBy) * 1000, () => {
      this.gotAway('slipped');
      this.letGo();
      this.reset();
      this.options.send({ type: 'missed' });
    });
    return true;
  }

  private equip(rodId: string): void {
    if (this.stage !== 'idle') return;
    const rod = this.options.content.rods.find((entry) => entry.id === rodId);
    if (!rod || this.options.owns?.(rod.id) === false) return;
    this.rod = rod;
    this.options.save?.({ type: 'rod', rodId: rod.id });
    this.options.send({ type: 'equipped', rodId: rod.id });
    this.showKept();
  }

  /** XP from something other than a catch. The room saves it. */
  gainXp(xp: number): void {
    if (xp <= 0) return;
    this.totalXp += xp;
    this.options.send({ type: 'standing', standing: this.standing() });
  }

  /** All the XP they ever earned. */
  get xp(): number {
    return this.totalXp;
  }

  /** The player's level now. */
  get level(): number {
    return this.standing().level;
  }

  private standing(): Standing {
    const { level, into, needed } = levelAt(this.totalXp, this.options.content.levels);
    return { level, into, needed, species: this.caught.size };
  }

  private after(ms: number, task: () => void): void {
    this.pending.push(this.options.later(task, ms));
  }

  private clearTimers(): void {
    for (const cancel of this.pending) cancel();
    this.pending = [];
  }

  private reset(): void {
    this.clearTimers();
    // At a trial there was no line to bring in.
    if (this.stage !== 'idle' && !this.trying) {
      this.stowedAt = this.options.now();
      this.options.show?.({ type: 'stowed' });
    }
    this.stage = 'idle';
    this.hooked = undefined;
    this.fighting = undefined;
    this.trying = undefined;
  }
}
