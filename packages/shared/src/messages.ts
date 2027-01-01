import type { DaftId, OutlineId, RarityId, RodKept, Season, Weather } from '@fishly/content';
import type { Tell } from './bite.ts';
import type { Beside } from './gear.ts';
import type { PlaceChoice } from './placetest/messages.ts';
import type { TowChoice } from './playtest/messages.ts';
import type { ReelSetup } from './reel.ts';
import type { TrialEnd } from './trialRule.ts';
import type { Voice } from './undertow.ts';
import type { FishVariant } from './variants.ts';
import type { FishSize } from './weight.ts';

/**
 * What the browser and the server say to each other about fishing. The
 * server decides everything; the browser sends what the player did and
 * draws what it is told. Nothing here names the fish before `result`.
 */

/** From the browser. */
export type ClientMessage =
  /** The bobber has been thrown. `facing` is in radians, `power` the charge from 0 to 1. */
  | { type: 'cast'; x: number; z: number; facing: number; power: number }
  /** Pressed while the bobber was under. */
  | { type: 'hook' }
  /** The reel input changed on this step of the fight. It starts released. */
  | { type: 'input'; step: number }
  /** The second button went down on this step, with a rod that has a beat. */
  | { type: 'beat'; step: number }
  /** Of two shadows under the bobber, this one is to have the bait. */
  | { type: 'choose'; which: 0 | 1 }
  /** The browser's fight has ended. The server replays the input and decides. */
  | { type: 'done' }
  /** The line was pulled in, or the player walked away. */
  | { type: 'cancel' }
  | { type: 'equip'; rodId: string };

/** A landed fish, as the reveal shows it. */
export interface CaughtFish extends FishVariant {
  fishId: string;
  grams: number;
  size: FishSize;
  /** Coins a merchant would pay. */
  value: number;
  /** XP given, with the clean bonus if it was earned. */
  xp: number;
  clean: boolean;
  /** The first of its species for this player. */
  isNew: boolean;
  /** This catch finished its area's page of the book. */
  pageDone?: true;
  /** The mastery tier of its species, when this catch raised it. */
  tier?: number;
  /** How many catches it counts as towards mastery, if more than one. */
  counts?: number;
  /** Landed at once, with no fight, by a player who has mastered the species. */
  quick?: true;
  /** Coins of gold that were stuck to it, out of lava, or that it had swallowed, out of the pool of Undersold. They are the player's at once, apart from its price. */
  gold?: number;
  /** Parts and relics that came up beside it, by id. */
  found?: string[];
  /** An animal of the sea, let go again (`seaAnimals.ts`): the coins that it left beside the float. It is in no bag. */
  letGo?: number;
  /** A second fish that the gear brought up with it. */
  second?: CaughtFish;
  /** Who brought the second one, if it was the rod's helper. */
  helper?: string;
  /** Out of the pool of the Unlanded: the grams its player had said that it weighed. */
  said?: number;
  /** It had got away from this player before, and came back by itself (`returning.ts`). */
  back?: true;
  /** What its catcher calls out, by its number in `CALLS`, and the daft bait it came for, if one. */
  call?: number;
  daft?: DaftId;
}

/** Where the player stands after a catch. */
export interface Standing {
  level: number;
  /** XP into this level, and what the level needs. */
  into: number;
  needed: number;
  /** How many species the player has caught at least once. */
  species: number;
}

/** From the server. */
export type ServerMessage =
  | { type: 'welcome'; rodId: string; standing: Standing }
  /** The cast cannot be fished: `reason` says why in words for the player. */
  | { type: 'refused'; reason: string }
  /**
   * The cast is good. `habitat` is the id of the water the bobber is in;
   * `shoal`, that it is in one, and `light`, that it lies in the drifting light;
   * `seen`, that it came down beside a fish that swims by, of that outline.
   */
  | {
      type: 'fishing';
      /** It was let go at just the right moment, and the bite comes a little sooner for it. */
      perfect?: true;
      habitat: string;
      shoal?: true;
      light?: true;
      seen?: OutlineId;
      /** What clean catches in a row call up is under it (`FishingHand`). */
      ship?: true;
      /** What the rod dreams of on this cast, by its place among its dreams. */
      dream?: number;
      /** Who fishes beside a rod that is one half of a pair. */
      beside?: Beside;
      /** It lies in what somebody's rod left in the water. */
      left?: true;
    }
  /** Two shadows are under the bobber: how big each is and how it moves, as a bite would say it, and no more. */
  | { type: 'two'; tells: [Tell, Tell] }
  /** A twitch with no fish. */
  | { type: 'nibble' }
  /**
   * A fish has taken the bait. The player must hook it before `missed` comes. `rarity` is
   * there from Rare up (`biteRarity`). Which fish it is they learn when it is landed.
   */
  | { type: 'bite'; tell: Tell; rarity?: RarityId; back?: true }
  | { type: 'missed' }
  /** The fight begins. `path` is the fish marker's first steps. `trial`: it is that of this quest, with no line out. */
  | { type: 'fight'; setup: ReelSetup; path: number[]; trial?: string }
  /** More of the fish marker's path, starting at step `from`. */
  | { type: 'path'; from: number; path: number[] }
  | { type: 'result'; outcome: 'landed'; fish: CaughtFish; standing: Standing }
  /** One of the great fish that everybody pulled at together is the player's. */
  | { type: 'great'; fish: CaughtFish; standing: Standing }
  /** The player's XP changed by something other than a catch. */
  | { type: 'standing'; standing: Standing }
  /** `late`: the player's reel presses arrived too long after they were due. */
  /** `splice`: seconds in which the same fish may be taken up again, on a rod whose line is spliced. */
  | { type: 'result'; outcome: 'escaped'; late?: true; splice?: number }
  /** How the trial of a quest ended. What passing it brings comes with the quests. */
  | { type: 'trial'; quest: string; as: TrialEnd }
  | { type: 'equipped'; rodId: string }
  /** What a rod remembers now: as it is taken up, and whenever that changes. */
  | { type: 'kept'; rodId: string; kept: RodKept }
  /** The tank of their rod was let go: milliseconds that it still blows off. */
  | { type: 'steam'; left: number };

/*
 * The game room. Besides fishing, which travels as the messages above, the
 * room carries where players are, how they look and what of their fishing
 * others can see. What every player sees alike is kept in the room's shared
 * state; the messages below are only what one player says or is told.
 */

/** The kind of room every player joins. */
export const ROOM_NAME = 'island';

/**
 * The room closes a connection with this when the same player joins from
 * another page: the old page stops, and does not join again by itself.
 */
export const CLOSE_REPLACED = 4100;

/**
 * And with this when something a player did could not be saved: what the page
 * shows may no longer be true, so it joins again and starts from the save.
 */
export const CLOSE_RELOAD = 4101;

/** And with this when the player is suspended or banned. The room has said why just before (`word.ts`). */
export const CLOSE_HELD = 4102;

/**
 * The room's answer to a change of look. `body`: only worn things may change
 * after sign-up. `away`: clothes are changed at a wardrobe. `unearned`: it
 * has something on that the player has not earned.
 */
export type LookAnswer =
  { ok: true } | { ok: false; problem: 'not-a-look' | 'body' | 'away' | 'unearned' };

export type WardrobeRequest =
  /** Buys something the wardrobe sells, by its id. */
  | { type: 'buy'; thing: string }
  /** Asks after the crates of looks. */
  | { type: 'crates' }
  /** Opens one. `opened`: how many of its kind the page believes were opened before, by which it showed the odds. */
  | { type: 'open'; crate: string; opened: number };
/** `shut`: crates are not sold now, or not where the player is. `empty`: they have all that was in it. `changed`: the odds are others by now. */
export type WardrobeProblem =
  'away' | 'coins' | 'owned' | 'unknown' | 'trading' | 'shut' | 'empty' | 'changed';
/** It is theirs, or why not. */
export type WardrobeAnswer =
  | { type: 'bought'; thing: string }
  /** Whether there are crates for this player, and how many of each they opened. */
  | { type: 'crates'; sold: boolean; opened: Record<string, number> }
  | { type: 'opened'; crate: string; thing: string; opened: number }
  | { type: 'refused'; problem: WardrobeProblem };

/** A request from a browser, or nothing if it is not one. */
export function readWardrobeRequest(value: unknown): WardrobeRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, thing, crate, opened } = value as Record<string, unknown>;
  if (type === 'crates') return { type };
  if (type === 'open') {
    if (typeof crate !== 'string' || crate.length > 40) return undefined;
    return Number.isSafeInteger(opened) ? { type, crate, opened: opened as number } : undefined;
  }
  if (type !== 'buy' || typeof thing !== 'string' || thing.length > 40) return undefined;
  return { type, thing };
}

/** Room message names. */
export const ROOM = {
  /** Browser to room: a ClientMessage. Room to browser: a ServerMessage. */
  fishing: 'fishing',
  /** Browser to room: a Move. Room to browser: a Move, when the room put the player somewhere else. */
  move: 'move',
  /** Browser to room: a CharacterLook. Room to browser: a LookAnswer. */
  look: 'look',
  /** Browser to room: a WardrobeRequest. Room to browser: a WardrobeAnswer. */
  wardrobe: 'wardrobe',
  /** Browser to room, in development only: a ClockChange. */
  clock: 'clock',
  /** Room to browser: a Shown, after another player's reveal. */
  shown: 'shown',
  /** Room to browser: a Nudged, for a fish that did something in somebody's hands. */
  nudged: 'nudged',
  /** Browser to room: a BossRequest. Room to browser: a BossMessage. */
  boss: 'boss',
  /** The same for Orrowen, so that a player who has been in two fights hears each by itself. */
  hart: 'hart',
  /** And for the Weatherback. */
  ray: 'ray',
  /** And for Clamorne. */
  crab: 'crab',
  still: 'still',
  /** Browser to room: a HuntRequest. Room to browser: a HuntMessage. */
  hunt: 'hunt',
  /** Browser to room: an AskRequest. Room to browser: an AskMessage. */
  asks: 'asks',
  /** Browser to room: a BagRequest. Room to browser: a BagMessage. */
  bag: 'bag',
  /** Browser to room: a ChatRequest. Room to browser: a ChatMessage. */
  chat: 'chat',
  /** Browser to room: a GuideRequest. Room to browser: a GuideMessage. */
  guide: 'guide',
  /** Browser to room: a BookRequest. Room to browser: a BookMessage. */
  book: 'book',
  /** Room to browser: a ChartMessage, at the start and when the player lands somewhere new. */
  chart: 'chart',
  /** Browser to room: a BoatRequest. Room to browser: a BoatMessage. */
  boat: 'boat',
  /** Room to browser: a CourseMessage, for whoever sails under the Whistling Arches. */
  course: 'course',
  /** Browser to room: a FindsRequest. Room to browser: a FindsMessage. */
  finds: 'finds',
  /** Browser to room: a HallRequest. Room to browser: a HallMessage. */
  hall: 'hall',
  /** Browser to room: a QuestRequest. Room to browser: a QuestMessage. */
  quest: 'quest',
  /** Browser to room: a JobRequest. Room to browser: a JobMessage. For the boards of jobs, and favours. */
  jobs: 'jobs',
  /** Browser to room: a PostRequest. Room to browser: a PostMessage. For the mailboxes. */
  post: 'post',
  /** Browser to room: a TownRequest. Room to browser: a TownMessage. For the inns of the large towns. */
  town: 'town',
  /** Browser to room: a NightRequest. Room to browser: a NightMessage. For the Unquiet Night. */
  night: 'night',
  /** Browser to room: a BenchRequest. Room to browser: a BenchMessage. */
  bench: 'bench',
  /** Browser to room: a TrapRequest. Room to browser: a TrapMessage. */
  trap: 'trap',
  /** Browser to room: a NetRequest. Room to browser: a NetMessage. */
  net: 'net',
  /** Browser to room: a RodRequest. Room to browser: a RodMessage. */
  rods: 'rods',
  /** Browser to room: a TackleRequest. Room to browser: a TackleMessage. */
  tackle: 'tackle',
  /** Browser to room: a BirdRequest, for the diving bird. Room to browser: a BirdMessage. */
  bird: 'bird',
  /** Browser to room: a KitRequest, about clothes that help and what comes in by itself. Room to browser: a KitMessage. */
  kit: 'kit',
  /** Browser to room: a PlayRequest, about a boat's act, its sail and races. Room to browser: a PlayMessage. */
  play: 'play',
  /** Browser to room: a PetRequest, for the animals won by kindness. Room to browser: a PetMessage. */
  pets: 'pets',
  /** Browser to room: an EmberRequest. Room to browser: an EmberMessage. For the kiln and the beds of the Ember Isles. */
  ember: 'ember',
  /** Browser to room: a PeopleRequest. Room to browser: a PeopleMessage. */
  people: 'people',
  /** Browser to room: an ActRequest, for emotes, sitting and holding up a catch. */
  act: 'act',
  /** Browser to room: a TradeRequest. Room to browser: a TradeMessage. */
  trade: 'trade',
  /** Browser to room: a GuildRequest. Room to browser: a GuildMessage. */
  guild: 'guild',
  /** Browser to room: a BoardsRequest. Room to browser: a BoardsMessage. */
  boards: 'boards',
  /** Browser to room: a DoorRequest, at a door of an inside. Room to browser: a DoorMessage, if it stays shut. */
  door: 'door',
  /** Browser to room: a CaveRequest, in the caves under the old islands. Room to browser: a CaveMessage. */
  caves: 'caves',
  /** Browser to room: a CupRequest. Room to browser: a CupMessage. */
  cups: 'cups',
  /**
   * Browser to room: a HomeRequest or a DreamRequest. Room to browser: a HomeMessage or a DreamMessage. For
   * those of Mistmere Fen who are lost, and for what the giant of Emberjaw dreams.
   */
  within: 'within',
  /** Browser to room: a LampRequest, on the lamplighter's round. Room to browser: a LampMessage. */
  lamps: 'lamps',
  /** Browser to room: a BillRequest, in the Unpaid Bill. Room to browser: a BillMessage. */
  bill: 'bill',
  /** Browser to room: a GrabRequest, at the cranes of Lashings. Room to browser: a GrabMessage. */
  grab: 'grab',
  /** Browser to room: a BellRequest. Room to browser: a BellMessage. */
  bell: 'bell',
  /** Browser to room: a ShrineRequest. Room to browser: a ShrineMessage. */
  shrine: 'shrine',
  /** Browser to room: a CrewRequest. Room to browser: a CrewMessage. */
  crews: 'crews',
  /** Browser to room: a ComfortRequest. Room to browser: a ComfortMessage (`comforts.ts`). */
  comforts: 'comforts',
  /** Browser to room: nothing but the ask. Room to browser: a StuckMessage (`unstuck.ts`). */
  stuck: 'stuck',
  /** A FestivalRequest and a FestivalMessage (`festivals.ts`), and a DailyRequest and a DailyMessage (`daily.ts`). */
  festival: 'festival',
  daily: 'daily',
  /** Browser to room: a DrinkRequest. Room to browser: a DrinkMessage (`drinks.ts`). */
  drinks: 'drinks',
  /** Browser to room: a RoundRequest, about the parcel round. Room to browser: a RoundMessage. */
  round: 'round',
  /** Browser to room: an AltarRequest. Room to browser: an AltarMessage. */
  altar: 'altar',
  /** Browser to room: a HazardRequest. Room to browser: a HazardMessage. For cold, storm, depth and the Huff. */
  hazard: 'hazard',
  /** Browser to room: a WeekRequest. Room to browser: a WeekMessage. */
  week: 'week',
  /** Browser to room: a CandleRequest, in Candlemouth. Room to browser: a CandleMessage (`candle.ts`). */
  candle: 'candle',
  /** Browser to room: a LineRequest, on the Ninepenny Line or the Long Way Down. Room to browser: a LineMessage (`line.ts`). */
  line: 'line',
  /** Browser to room: a HarbourRequest, in Burnishaw. Room to browser: a HarbourMessage (`harbour.ts`). */
  harbour: 'harbour',
  /** Browser to room: a LongwhileRequest, on the island of hours. Room to browser: a LongwhileMessage (`longwhile.ts`). */
  longwhile: 'longwhile',
  /** Browser to room: a ThunderhearthRequest, on the island of fire and lightning. Room to browser: a ThunderhearthMessage (`thunderhearth.ts`). */
  thunderhearth: 'thunderhearth',
  /** Browser to room: a GloweringRequest, under the high cliffs. Room to browser: a GloweringMessage (`glowering.ts`). */
  glowering: 'glowering',
  /**
   * Both ways: a SchoolRequest from the browser, and a DuskquillMessage or a SchoolMessage from
   * the room, about the castle school (`duskquill.ts`, `school.ts`).
   */
  duskquill: 'duskquill',
  /** Room to browser only: a LockMessage, of the lift of the Overlock (`lock.ts`). */
  lock: 'lock',
  /** Browser to room: a MidwayRequest. Room to browser: a MidwayMessage. */
  midway: 'midway',
  /** Browser to room: an IsleRequest, for something on one of the small places, or an AnvilRequest on Emberjaw. Room to browser: an IsleMessage. */
  isle: 'isle',
  /** Browser to room: a FrostRequest, for the ice, the lantern and the slide of Frostspire Reach. Room to browser: a FrostMessage. */
  frost: 'frost',
  /** Browser to room: a PourRequest, at a jug of Swelter. Room to browser: a PourMessage. */
  pour: 'pour',
  /** Browser to room: a DaylightRequest, to a beast of Old Daylight. Room to browser: a DaylightMessage (`daylight.ts`). */
  daylight: 'daylight',
  /** Browser to room: a DanglesRequest, a tug at a line of the Dangles. Room to browser: a DanglesMessage (`dangles.ts`). */
  dangles: 'dangles',
  /** Browser to room: a PuntRequest, on the sea of clouds under the Dangles. Room to browser: a PuntMessage (`punts.ts`). */
  punt: 'punt',
  /** Browser to room: a StormRequest, on the Stormcrown Isles. Room to browser: a StormMessage. */
  storm: 'storm',
  /** Browser to room: a ChoirRequest. Room to browser: a ChoirMessage, of the whirlpools and the song. */
  choir: 'choir',
  /** The round of the crown of Stormcrown, by boat. */
  ring: 'ring',
  bells: 'bells',
  /** The same of the round of Soundings. */
  rope: 'rope',
  /** Browser to room: a LedgeRequest, below the Godsdeep. Room to browser: a LedgeMessage (`ledges.ts`). */
  ledges: 'ledges',
  /** Browser to room: a ShoreRequest, to a clam or a school of fish. Room to browser: a ShoreMessage (`shore.ts`). */
  shore: 'shore',
  /** Browser to room: a LateRequest, on the four late small places. Room to browser: a LateMessage (`late.ts`). */
  late: 'late',
  /** Browser to room: an UnlandedRequest, the card or a telling. Room to browser: an UnlandedMessage (`unlanded.ts`). */
  unlanded: 'unlanded',
  /** Room to browser only: a FirstsMessage, the page of Firsts and the pennants (`firsts.ts`). */
  firsts: 'firsts',
  /** Room to browser only: a PodMessage, how long the player has kept the travelling whales company (`pod.ts`). */
  pod: 'pod',
  /** Browser to room: a GlideRequest, at a board. Room to browser: a GlideMessage (`glide.ts`). */
  glide: 'glide',
  /** Browser to room: a TogetherRequest, on the south beach. Room to browser: a TogetherMessage (`together.ts`). */
  together: 'together',
  /** Browser to room: a ToyRequest. Room to browser: a ToyMessage, fireworks and toys (`toys.ts`). */
  toys: 'toys',
  /** Browser to room: a DraughtsRequest, at the board. Room to browser: a DraughtsMessage (`draughts.ts`). */
  draughts: 'draughts',
  /** Browser to room: a SwallowRequest, in or beside the Swallow. Room to browser: a SwallowMessage (`swallow.ts`). */
  swallow: 'swallow',
  /** Browser to room: a PintRequest, in or beside the Half-Pint. Room to browser: a PintMessage (`halfPint.ts`). */
  halfPint: 'half-pint',
  /** The copper forks round the Stormcrown Isles, and the great jar. */
  jar: 'jar',
  /** Browser to room: a TempleRequest, in one of the rooms of the temple of Swelter. Room to browser: a TempleMessage. */
  temple: 'temple',
  /** Room to browser: a PassersMessage, of the fish that swim by near the player. */
  passers: 'passers',
  /** Browser to room: a HandsRequest, for the clock of Stopclock. Room to browser: a HandsMessage. */
  hands: 'hands',
  /** Browser to room: a ScalesRequest, for those of the Weighhouse. Room to browser: a ScalesMessage. */
  scales: 'scales',
  /** Browser to room: a SwapRequest, at a stall of Raftmarket. Room to browser: a SwapMessage. */
  swap: 'swap',
  /** Browser to room: a StallRequest, for the players' own stalls. Room to browser: a StallMessage. */
  stalls: 'stalls',
  /** Browser to room: a MarketRequest, for Undersold and its word. Room to browser: a MarketMessage. */
  market: 'market',
  /** Room to browser: a YearMessage, for a player going round the seasons of Quarterholm. */
  year: 'year',
  /** Browser to room: a WordRequest. Room to browser: a WordMessage, from the owner. */
  word: 'word',
  /** Browser to room: a NoteRequest. Room to browser: a NoteMessage. */
  note: 'note',
  /** In development only. Browser to room: a PlaytestRequest. Room to browser: a PlaytestMessage. */
  playtest: 'playtest',
  /** In development only. Browser to room: a PlaceRequest. Room to browser: a PlaceMessage. */
  placeTest: 'placeTest',
} as const;

/**
 * Where the player is. `facing` is in radians. Aboard a boat, all three are
 * the boat's own, and `aboard` names it by its owner's id in the room.
 */
export interface Move {
  x: number;
  z: number;
  facing: number;
  aboard?: string;
}

/**
 * A development tool: set the room's hour, pause it, run it fast, or set the
 * weather or season. A season of nothing goes back to the real one.
 */
export interface ClockChange extends TowChoice, PlaceChoice {
  /**
   * The great boss: fills its meter to a share, calls it up, has it rise at
   * once, breaks the mask in front, or sends it back to sleep.
   */
  boss?: number | 'call' | 'rise' | 'break' | 'sleep';
  /** The same for Orrowen under the Rime Lake. */
  hart?: number | 'call' | 'rise' | 'break' | 'sleep';
  /** And for the Weatherback off the Stormcrown Isles. */
  ray?: number | 'call' | 'rise' | 'break' | 'sleep';
  /** And for Clamorne in the Nave of the Sunken Choir. */
  crab?: number | 'call' | 'rise' | 'break' | 'sleep';
  /** And the same for the One Still on the Line. */
  still?: number | 'call' | 'rise' | 'break' | 'sleep';
  /** Lends this player a boat out at sea, at its helm, or puts them aboard somebody else's by their name. */
  afloat?: { boat?: string; x: number; z: number; facing?: number } | { with: string };
  /** Stands this player at a spot, on their feet. */
  at?: { x: number; z: number };
  /** Walks the Dawdler on to where its round comes nearest this player, or puts them on it. */
  dawdler?: true | 'on';
  /**
   * The travelling whales, for the whole room: the crossing that begins at the place `crossing` of
   * the Swallow is `into` seconds old. For this player: `minutes` beside them, the last of them at once.
   */
  pod?: { crossing?: number; into?: number; minutes?: number };
  /** Has this player have been down so many of the ways by glider, or done these things with somebody (`together.ts`). */
  glides?: number;
  together?: string[];
  /** So many of every firework, and each toy. A board of draughts in the player's own game, theirs to move. */
  toys?: number;
  draughts?: string;
  /**
   * The Swallow, for the whole room: she has just opened at the place `breath`, or shuts in
   * `left` seconds. For this player: `go` puts them into one of her rooms, and `sneeze` out
   * of her. `rested`: the rope may be pulled again.
   */
  swallow?: {
    breath?: number;
    left?: number;
    go?: 'porch' | 'parlour' | 'hatch';
    rested?: true;
    sneeze?: true;
  };
  /**
   * The Half-Pint, for this player: has them have `found` just these, and `go` lends her and stands
   * them at an entry (`yard`, `south-buoy`) or puts them into a layer (`green`, `snow`), `at` a spot
   * round its middle. `whales`: they come in so many seconds.
   */
  halfPint?: {
    found?: string[];
    go?: string;
    at?: [number, number];
    whales?: number;
    miles?: number;
  };
  /** Has the water of so many jugs come down by every road into the Basin of Swelter, or with 0 fills the jugs again. */
  pour?: number;
  /** The Dangles: hangs one of its isles that rise at a height, 0 to 2, at once, or takes this player there. */
  dangles?: { isle?: string; height?: number; go?: 'bobber' | 'above' };
  /** Puts this player into a punt on the sea of clouds, at a spot round the middle of the isles. */
  punt?: [number, number];
  /** Old Daylight: has the ring have been full this evening, gives this player so many evenings in it, or stands them where a beast bows, by its name (`chimney`). */
  daylight?: { full?: boolean; evenings?: number; beast?: string };
  /** Lets so many rains back in at the temple of Swelter, from the left, or with 0 shuts them all up again. */
  rains?: number;
  /** Puts a sprig of sweet-nod behind the player's ear, at any hour. It wilts at the next dawn. */
  sweetNod?: true;
  /** Does all three small jobs of the rod in this player's hand. */
  rodJobs?: true;
  /** Which corners of a map out of the Dregs the player has, and the mark that the map in hand leads to. */
  grab?: { corners?: number[]; map?: string };
  /** Finishes the jobs in this player's hand, and leaves them a letter with something of everything. */
  jobs?: true;
  letter?: true;
  /**
   * The comforts: `star`, `shore` and `bucket` may be had again at once, of the goal of every sea
   * `everySea` are still missing, and `good` begins a good day of an hour.
   */
  comforts?: { star?: true; shore?: true; bucket?: true; everySea?: number; good?: true };
  /**
   * The day it is for festivals and daily gifts, in this whole sea, such as "2027-06-15", or
   * "today" for the real one again. The hour of that day is the real one.
   */
  date?: string;
  /** The seven gifts, the treat for two and a friend's gift may be had again today. */
  daily?: true;
  /** For this visit every friend here counts as one of old, whatever the day it began. */
  oldFriends?: true;
  /** So many loads are still missing to what is built together at the festival. */
  castle?: number;
  /** So many fish landed at the Lowering since dawn. */
  quarry?: number;
  /** The night of the Unmoved by this plan (0 to 6), at once, with the lantern so many metres on her way. Set the hour to a night, too. */
  garden?: { plan: number; lantern?: number };
  /** The Listeners of Gracefall stand on these plinths, by their numbers from 0. */
  listeners?: number[];
  /** The seasons of Longwhile have gone on by so many quarters, 1 to 3, or with 0 lie as they belong. */
  turned?: number;
  /** The great rod of Thunderhearth has just been struck, or with false lies down again. */
  charged?: boolean;
  /** Under Glowering: so many days go by in the bed of crystals, or its doors of light open or shut. */
  glow?: { days?: number; open?: boolean };
  /** Both flights of the Stairwell of Duskquill lie the first way (0) or the second (1), since just now. */
  stairs?: 0 | 1;
  /** These lessons of Duskquill are passed for this player, until they leave. */
  lessons?: string[];
  /** The great tree of Copperwood that is struck next, by its number (0 to 5). */
  copper?: number;
  /** The kettle of Fort Pretend is so many hits warm (0 to 7; it boils at 8). */
  forts?: number;
  /** Every bone of Brushwork Cove is found, until morning. */
  bones16?: true;
  /** How far the pool in the Rest of Winter has thawed, from 0 to 1, with a full stove if any. */
  hearth?: number;
  /** Lays a light of this colour on the pool of Dullstone. */
  geode?: 'violet' | 'amber' | 'green';
  /** The Overnight Wood is in this age, counted from 0, and so much of the way to the next (0 to 1). It stays in this server from then on. */
  grove?: number | [number, number];
  /** Stands the player on the raft of the Lantern Drift, if it is night. */
  drift?: 'on';
  /** So many works of the Half-Made Island are finished, and with a second number so much of the next. */
  half?: number | [number, number];
  /**
   * Begins one of the things a sea shares (`seaEvents.ts`): the night with so many steps done (from
   * hour 20 on), the cake with so many kinds in it, a tiny festival or a joke by its id ('' ends it).
   */
  seaEvents?: { night?: number; cake?: number; tiny?: string; joke?: string };
  /** A book of the Lending Rocks: what is out in the player's name, how full their pool of strikes is, and for how many days it has been out. */
  lending?: { out?: string; charge?: number; days?: number };
  /** Nuisance turns up at this of its spots, by its number; more cards can be drawn today; every drop of the root's window is where it belongs. */
  asks?: { beast?: number; cards?: true; window?: true };
  /** These corners of the gold map are the player's (`fish`, `chest`, `trap`, `job`, `chair`), or all of it is laid. */
  gold?: string[] | 'laid';
  /** Every rain bowl is this full, from 0 to 1. */
  bowls?: number;
  /**
   * So many links of the Plughole's chain are up; its plug is out for so many seconds; this voice
   * of the Rehearsal is loud for the player; or these decks of the Upright Fleet are at the water.
   */
  undertow?: { links?: number; out?: number; voice?: Voice; decks?: number[] };
  /** Lays the player's boat, which has to be out, a little before Doubtful Isle ('sail'), or has their plate there answered ('answer'). */
  doubtful?: 'sail' | 'answer';
  /** Every lamp of Candlemouth is the player's, and this one hangs; or all the stubs are lit. */
  candle?: string;
  /** Puts the player on a car or raft just before a leg, by the id of that leg, or so many metres along: 'river-broad:20'. */
  line?: string;
  /** So many points of 40 are in the player's pool on the Kiln Isle. */
  charge?: number;
  /** So many whispers hang in the Cloakroom for the player, though no rod of theirs wore them. Nothing is saved until one is met. */
  cloaks?: number;
  /** `full`: every clam has a pearl for the player again. `sure`: the next is the best. `dry`: so is their net. `school`: one swims up. */
  shore?: 'full' | 'sure' | 'dry' | 'school';
  /** Every seam of gems has one for the player again. */
  seams?: true;
  /** The giant's button lies at this spot now, by its id (`lostButton.ts`), and helps nobody yet. */
  button?: string;
  /** A door of `offerings.ts` stands open for a minute, by its id. `true` is the locker of the Compromise. */
  offering?: true | string;
  /** The rod in the player's hand has had so many clean catches in a row, and a hand that fishes for itself is full. */
  cleans?: number;
  /** The pits of Old Daylight are full again for the player, and so many of every bone are in their pouch. */
  bones?: number;
  /** Fills the player's basin at the Weighhouse for so many seconds. */
  basin?: number;
  /**
   * The late small places: `day` sets which it is, counted on from 0 for a night without a
   * moon, `door` lets one of the Toll Rock down, and `stir` tickles the Toe, rested or not.
   */
  late?: { day?: number; door?: string; stir?: true };
  /** The Unlanded: this player loses this fish as if off the line, by its id, or has the card lie before them. */
  unlanded?: { lose?: string; card?: true; due?: true };
  /** These Firsts at once, by id. */
  firsts?: string[];
  /**
   * Raftmarket goes on by so many berths, or is about to cast off, for the whole room;
   * or this player is put on it, or before the first of the players' stalls there.
   */
  raft?: number | 'leaves' | 'on' | 'stalls';
  /** Undersold: goes on to the next night, or has this player know the word of this one. */
  market?: 'next' | 'word';
  /** Lets the bell ring again at once. */
  bell?: true;
  /** Opens the basin of Quarterholm to this player. */
  oddDay?: true;
  /** The next bite is this fish and comes at once, whatever water the line is in. */
  next?: string;
  /** Puts the player down in the Low Hold, with no key. */
  hold?: true;
  /** And in the Bellows, with an empty page. */
  bellows?: true;
  /** Lends this player a spirit lantern, or takes it back. */
  lantern?: boolean;
  hour?: number;
  paused?: boolean;
  fast?: boolean;
  weather?: Weather;
  season?: Season | null;
  /** Moves a shoal to just ahead of the player, or sends them a find at once. */
  shoal?: true;
  find?: 'crate' | 'bottle';
  /** Calls fish that one can see to a spot, or to just ahead of the player, of an outline or of any. */
  fish?: OutlineId | true | { kind: OutlineId; x: number; z: number; count?: number };
  /** Settles the drifting light of Mistmere Fen on another water, or at the place named. */
  light?: true | string;
  /** Lets this many hours go by in the player's own aquarium hall. */
  hall?: number;
  /** Takes the player up to a level, gives coins and so many of every part and relic, and lends a rod for this visit. */
  give?: {
    level?: number;
    coins?: number;
    parts?: number;
    rod?: string;
    /** A fish in the bag, by its species, and in a coat or Shiny. */
    fish?: string;
    coat?: string;
    shiny?: boolean;
    /** Great fish they have landed once, by their hunts, without what those pay, or watches of the Unquiet Night this week. */
    greats?: string[];
    /** So many fish got away from them before, and so many chests were dug up. */
    lost?: number;
    chests?: number;
  };
}

/**
 * What others see of a player's line. `out` is a bobber on the water, `bite`
 * a fish taking it, `fight` a fish on.
 */
export type LineSight = 'stowed' | 'out' | 'bite' | 'fight';

/** Another player landed a fish: shown over their head, after their own reveal. */
export interface Shown extends FishVariant {
  playerId: string;
  fishId: string;
  grams: number;
  size: FishSize;
  /** The level this catch took them to, when it took them up one. */
  level?: number;
  /** So rare that chat says who caught it. */
  news?: true;
  /** Held up out of the bag, for this many seconds, rather than just landed. */
  seconds?: number;
  /** The way they hold it up then (`SOCIAL.fishPoses`), if not as fish are held. */
  pose?: string;
  /** It is a whole school in the net, of so many. */
  net?: number;
  /** Who caught it, if it was somebody else. */
  catcher?: string;
  /** What they call out over it, and the daft bait it came for. Never to somebody who has blocked them. */
  call?: number;
  daft?: DaftId;
}
