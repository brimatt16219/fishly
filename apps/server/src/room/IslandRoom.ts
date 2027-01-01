import { randomInt, randomUUID } from 'node:crypto';
import { type AuthContext, type Client, Deferred, Room, ServerError } from '@colyseus/core';
import {
  type AreaId,
  BRUSHWORK,
  COPPERWOOD,
  type Corner,
  CREW_IDS,
  EBB,
  EVENING,
  FESTIVAL_PAGE,
  FORTS,
  GREAT_PAGE,
  HEARTH,
  type HiddenPlace,
  type HuntPay,
  inRoom,
  LESSONS,
  LODESTONE,
  LONG_BENCH_SEAT,
  type MarketWare,
  MOTHS,
  NIGHT,
  type OrdinaryWeather,
  OUTLINE_IDS,
  type Place,
  placeNamed,
  QUARRY,
  QUARTERS,
  type RarityId,
  type Recipe,
  SCHOOL_NET,
  SEA_ANIMALS,
  SEA_EVENTS,
  SEASONS,
  type Season,
  SHELTER,
  STRAYS,
  SWELTER_RAIN,
  type Swap,
  sellsRod,
  TRAVEL_PAGE,
  WEATHERS,
  type WeekNeed,
  WINCHES,
  type Winch,
} from '@fishly/content';
import { CONTENT, type Content, WALL_TUNE } from '@fishly/content/secret';
import {
  type AltarMessage,
  type AltarProblem,
  type AltarRequest,
  type AskProblem,
  addToBook,
  anHour,
  animalsComing,
  asksMore,
  type BagMessage,
  type BagProblem,
  type BagRequest,
  BEGINS,
  type BellMessage,
  type BellProblem,
  type BenchMessage,
  type BenchProblem,
  BILL_RECORD,
  type BirdMessage,
  type BoatMessage,
  type BoatProblem,
  type BoatRequest,
  type BookConditions,
  type BookMessage,
  type BookRecord,
  type BossMessage,
  bandOf,
  beginsAt,
  bellHolds,
  bookEntry,
  bossDeeds,
  byTheWater,
  type CaughtFish,
  type CharacterLook,
  type ChartMessage,
  type ChatMessage,
  type ChatProblem,
  type ChatRequest,
  CLOSE_HELD,
  CLOSE_RELOAD,
  CLOSE_REPLACED,
  type ClockChange,
  CUPS_RECORD,
  castRulesWith,
  chartOf,
  chaseWins,
  chestStock,
  chestWithKey,
  coatPlace,
  comesNow,
  DAWN_HOUR,
  type Deeds,
  DREAMS_RECORD,
  DRESSES_WITHIN,
  DUSK_HOUR,
  darkShapes,
  districtAt,
  dresserNear,
  drySide,
  eveningsOf,
  FIRSTS_RECORD,
  type FightBoat,
  type FindsMessage,
  fishFor,
  floorSpot,
  GROTTO_AT,
  type GrabWon,
  type GuideEvent,
  type GuideMessage,
  glideFrom,
  glidesOf,
  grottoWalkMap,
  guestsIn,
  guideAfter,
  HALL_AT,
  type HallListing,
  type HallMessage,
  type HallProblem,
  type HallRequest,
  type HauledFish,
  HELM_REACH,
  HOMES_RECORD,
  halfDay,
  hallGuest,
  harbourClock,
  hasOil,
  hasPiece,
  hasReached,
  holdsNow,
  holdWater,
  huntDeeds,
  type IsleMessage,
  insideOf,
  isAwake,
  isCold,
  isEarned,
  isFleetingWater,
  isLodeWater,
  isNews,
  isOnPlace,
  isQuick,
  isUndertowFleeting,
  LAMPS_RECORD,
  type LandedIn,
  type LookAnswer,
  lets,
  levelAt,
  lightAt,
  liquidOf,
  lodeSlide,
  lodeWater,
  lodgersOf,
  type Maker,
  type MarketProblem,
  type MidwayMessage,
  type Move,
  madeAgain,
  mistAt,
  mistKnows,
  mistsOf,
  type NetMessage,
  type NetProblem,
  type NetRequest,
  nearestDeck,
  newQuest,
  type OwnerView,
  onceDue,
  onlyWornChanged,
  opensBellows,
  openWays,
  owedRods,
  type Pose,
  PRIVACY,
  placeAt,
  placeIsOpen,
  placeSky,
  placesFound,
  podMinutes,
  powerOf,
  type QuestEvent,
  type QuestMessage,
  type QuestProblem,
  type QuestRecord,
  type QuestRequest,
  ROOM,
  ROOM_SLACK,
  rainAt,
  readAltarRequest,
  readAnvilRequest,
  readBagRequest,
  readBellRequest,
  readBenchRequest,
  readBillRecord,
  readBoatRequest,
  readBookRequest,
  readChatRequest,
  readFindsRequest,
  readFirsts,
  readGuideRequest,
  readHallRequest,
  readIsleRequest,
  readLampRecord,
  readLook,
  readMidwayRequest,
  readNetRequest,
  readQuestRequest,
  readSchoolRequest,
  readShrineRequest,
  readSwapRequest,
  readTrapRequest,
  readWeekRequest,
  type ServerMessage,
  type ShoreMessage,
  type Shown,
  type ShrineMessage,
  type ShrineProblem,
  type SwapMessage,
  type SwapProblem,
  savedLook,
  seasonAt,
  seatsOfPiece,
  settledGuide,
  songAt,
  startTrial,
  startWeather,
  staysNow,
  guideStep as stepInGuide,
  strayOver,
  streamSeed,
  type Thing,
  TONGS_RECORD,
  type TrapMessage,
  type TrapProblem,
  type TrapRequest,
  teapotFish,
  timeOfDay,
  titleEarned,
  toBoat,
  togetherOf,
  tooLarge,
  toSea,
  turned,
  turnWeather,
  unearnedParts,
  variantOf,
  visitorsTo,
  WalkMap,
  type WardrobeProblem,
  type WeatherNow,
  type WeekEvent,
  type WeekMessage,
  type WeekPlayer,
  type WeekProblem,
  type WordMessage,
  wardrobeDistance,
  watchName,
  waterNow,
  weekAreas,
  weekAt,
  weekFish,
  whereAbouts,
  whyNoSwap,
  whyNot,
  winchAt,
  winchOf,
  withinReach,
  xpToNext,
  xpToReach,
} from '@fishly/shared';
import type { Auth, SignInMethods } from '../auth/auth.ts';
import { ChatLog } from '../chat/ChatLog.ts';
import { charactersBeside } from '../db/characters.ts';
import { openCrate } from '../db/crates.ts';
import { lastWinners, statueText } from '../db/guildMonth.ts';
import { loadJobs, type SavedJobs } from '../db/jobs.ts';
import { leaveLetter } from '../db/letters.ts';
import { LostSeat, Refused, type SeatKey } from '../db/moving.ts';
import type {
  HuntMet,
  Landed,
  Pay,
  PlayerStore,
  SavedBlock,
  SavedBossRecord,
  SavedFish,
  SavedHuntRecord,
  SavedPlayer,
} from '../db/PlayerStore.ts';
import { heldBy, standingOf } from '../db/sanctions.ts';
import { loadSocial, type SavedSocial } from '../db/social.ts';
import { jokeCalled, switchedOff } from '../db/switches.ts';
import type { Tallies } from '../db/tallies.ts';
import { limitedBeside, saveWatch, standings } from '../db/watch.ts';
import type { Whereabouts } from '../db/whereabouts.ts';
import { Allowance, Budget } from '../edge/Allowance.ts';
import { shutsCrates } from '../edge/country.ts';
import { sayFault } from '../edge/faults.ts';
import { type Change, FishingHost, type Sight, type Water } from '../fishing/FishingHost.ts';
import { coatOdds, rarenessOf } from '../fishing/rareness.ts';
import { isNewer, Social, type Turn } from '../social/Social.ts';
import { Watch } from '../watching/Watch.ts';
import { Acts, STIRS } from './Acts.ts';
import { Altar, type Drawn } from './Altar.ts';
import { Arches } from './Arches.ts';
import { Asks } from './Asks.ts';
import type { Around } from './around.ts';
import { Bag, type Price } from './Bag.ts';
import { Bell } from './Bell.ts';
import { Bellows } from './Bellows.ts';
import { Bill } from './Bill.ts';
import { Birds } from './Birds.ts';
import { Boards } from './Boards.ts';
import { BoatLift } from './BoatLift.ts';
import { BoatPlay, PLAY_TICK_MS } from './BoatPlay.ts';
import { Boss, type BossHost, type BossOutcome } from './Boss.ts';
import { Bosses } from './Bosses.ts';
import { Brushwork } from './Brushwork.ts';
import { Candle } from './Candle.ts';
import { Caps } from './Caps.ts';
import type { Carrier } from './Carrier.ts';
import { Caves } from './Caves.ts';
import { CHOIR_TICK_MS, Choir } from './Choir.ts';
import { Cloakroom } from './Cloakroom.ts';
import { Comforts } from './Comforts.ts';
import { Copies } from './Copies.ts';
import { Copper } from './Copper.ts';
import { COUNT_MS, Counts } from './Counts.ts';
import { Crews, crewDeeds } from './Crews.ts';
import { Cups } from './Cups.ts';
import { bandAt, besideAt, companyAt, watersNear } from './company.ts';
import { Daily } from './Daily.ts';
import { DANGLES_TICK_MS, Dangles } from './Dangles.ts';
import { Daylight } from './Daylight.ts';
import { Deep } from './Deep.ts';
import { Digs } from './Digs.ts';
import { Draught } from './Draught.ts';
import { Draughts } from './Draughts.ts';
import { Dreams } from './Dreams.ts';
import { Drift } from './Drift.ts';
import { Drinks } from './Drinks.ts';
import { Dullstone } from './Dullstone.ts';
import { Duskquill } from './Duskquill.ts';
import { Ebb } from './Ebb.ts';
import { Bed, Ember } from './Ember.ts';
import { Enough } from './Enough.ts';
import { Evening } from './Evening.ts';
import { Festivals } from './Festivals.ts';
import { Findings } from './Findings.ts';
import { Finds, hourNow, inParcel, type Taken } from './Finds.ts';
import { FIRSTS_MS, Firsts } from './Firsts.ts';
import { type Afloat, Fleet } from './Fleet.ts';
import { Fleeting } from './Fleeting.ts';
import { Forts } from './Forts.ts';
import { Glides } from './Glides.ts';
import { Glowering } from './Glowering.ts';
import { Grab, type GrabPaid } from './Grab.ts';
import { Gracefall } from './Gracefall.ts';
import { Grove } from './Grove.ts';
import { Guilds, type Scoring } from './Guilds.ts';
import { HalfMade } from './HalfMade.ts';
import { HalfPint } from './HalfPint.ts';
import { Hall } from './Hall.ts';
import { floorOf, Halls, hallIn, type Indoors, type Inside, onSeaMap } from './Halls.ts';
import { Harbour } from './Harbour.ts';
import { Hazards } from './Hazards.ts';
import { Hearth } from './Hearth.ts';
import { Homes } from './Homes.ts';
import { type HuntHost, Hunts } from './Hunts.ts';
import { Inns } from './Inns.ts';
import { Insides } from './Insides.ts';
import {
  BoatState,
  BuoyState,
  IslandState,
  LightState,
  PlayerState,
  ShoalState,
} from './IslandState.ts';
import { Jar } from './Jar.ts';
import { Jobs } from './Jobs.ts';
import { Jugs } from './Jugs.ts';
import { KIT_TICK_MS, Kit } from './Kit.ts';
import { LampRound } from './LampRound.ts';
import { Late } from './Late.ts';
import { Leads } from './Leads.ts';
import { Ledges } from './Ledges.ts';
import { Lending } from './Lending.ts';
import { Lights } from './Lights.ts';
import { Lines } from './Lines.ts';
import { LongCold } from './LongCold.ts';
import { Longwhile } from './Longwhile.ts';
import { LostButton } from './LostButton.ts';
import { Moths } from './Moths.ts';
import { markWater } from './marks.ts';
import { acceptDeckMove, acceptMove, type Placed, readMove, SPAWN } from './movement.ts';
import { Nets } from './Nets.ts';
import { Night } from './Night.ts';
import { Notes } from './Notes.ts';
import { pickName } from './names.ts';
import { Offerings } from './Offerings.ts';
import { OldPike } from './OldPike.ts';
import { Opening } from './Opening.ts';
import { Orchard } from './Orchard.ts';
import { type ParcelRules, Parcels } from './Parcels.ts';
import { type Eye, Passers } from './Passers.ts';
import { People, type Ticket } from './People.ts';
import { casesOf, persuade } from './Persuading.ts';
import { Pets } from './Pets.ts';
import { PLACE_TICK_MS, PlaceTests } from './PlaceTests.ts';
import { PlaceTricks } from './PlaceTricks.ts';
import { PLAYTEST_TICK_MS, Playtest, TOWED_FASTER } from './Playtest.ts';
import { Pod } from './Pod.ts';
import { Post } from './Post.ts';
import { Punts } from './Punts.ts';
import { Quarry } from './Quarry.ts';
import { Quarterholm } from './Quarterholm.ts';
import { type Moved, Quests } from './Quests.ts';
import { Reach } from './Reach.ts';
import { Returning } from './Returning.ts';
import { Rides } from './Rides.ts';
import { RidingBook } from './RidingBook.ts';
import { Ring } from './Ring.ts';
import { RodWorks } from './RodWorks.ts';
import { Round } from './Round.ts';
import { School } from './School.ts';
import { SeaEvents } from './SeaEvents.ts';
import { SEA_WRITES_MS, SeaKeeping } from './SeaKeeping.ts';
import { Shadows } from './Shadows.ts';
import { Shoals } from './Shoals.ts';
import { Shore } from './Shore.ts';
import { Shots } from './Shots.ts';
import { RUNS_ON, Shrine, type ShrineSky } from './Shrine.ts';
import { Slagwater } from './Slagwater.ts';
import { Sleeper } from './Sleeper.ts';
import { SnuffedLight } from './SnuffedLight.ts';
import { Stalls } from './Stalls.ts';
import { Stopclock } from './Stopclock.ts';
import { Storm } from './Storm.ts';
import { Swallow } from './Swallow.ts';
import { Tackle } from './Tackle.ts';
import { Temple } from './Temple.ts';
import { Thunderhearth } from './Thunderhearth.ts';
import { Together } from './Together.ts';
import { Toys } from './Toys.ts';
import { Trades } from './Trades.ts';
import { type SavedTrap, Traps } from './Traps.ts';
import { Undersold } from './Undersold.ts';
import { Undertow } from './Undertow.ts';
import { Unlanded } from './Unlanded.ts';
import { GARDEN_STEP_MS, Unmoved } from './Unmoved.ts';
import { stuckLanding, Unstuck } from './Unstuck.ts';
import { Wardrobe } from './Wardrobe.ts';
import { Week } from './Week.ts';
import { Weighhouse } from './Weighhouse.ts';
import { Words } from './Words.ts';

/** One room is one game server, as the design bible sets it. */
export const MAX_PLAYERS = 20;
/**
 * A browser that sends more than this in a second is cut off. Walking sends
 * about ten a second and a fight about as many again; this leaves room.
 */
export const MOST_MESSAGES_PER_SECOND = 60;
/** A page that disagrees about whether its player is aboard is told again after this long. */
const RETELL_MS = 1500;
/** Nearer than this, in metres, a page that was told where its player is has heard it. */
const PUT_BACK_SLACK = 4;
/** How often the room writes the hour into the shared state. */
const CLOCK_WRITE_MS = 1000;
/** How often the Dawdler and Raftmarket go on, and how often the pages are told where they have got to. */
const CARRIERS_TICK_MS = 200;
/** Those in the air are shown on their way so often, and what is done together is looked at once a second. */
const GLIDES_TICK_MS = 100;
const TOGETHER_MS = 1000;
/** How often the draughts board looks at its clocks. */
const DRAUGHTS_MS = 500;
/** All that somebody in the air may still say to the room. */
const FROM_THE_AIR: ReadonlySet<string | number> = new Set([
  ROOM.chat,
  ROOM.people,
  ROOM.word,
  ROOM.note,
  ROOM.clock,
]);
const CARRIERS_TOLD_MS = 4000;
/** How often the shadows of Skyglass Flats look about them, in milliseconds. */
const SHADOW_TICK_MS = 200;
/** And how often it is looked at which fish swim by. Between, they swim on by themselves. */
const PASSER_TICK_MS = 500;
/** Nothing else swims within so many metres of a great fish that has come by. */
const CLEARS_ROUND_GREAT = 11;
/** How far round the middle of the Rime Lake its ordinary holes skin over as Orrowen comes up, and how wide its light melts the snow. */
const HART_REACH = 15.5;
const HART_LIGHT = 2.6;
/** How often the great boss's fight is played on. */
const BOSS_TICK_MS = 50;
/** How often it is looked at who is out in the cold, in a storm or too deep. */
const HAZARD_TICK_MS = 250;
/** How often it looks what the owner has said of the players here: how long it takes at the most on another server. */
const WORDS_MS = 3000;
/** How often the room looks up what others have decided: the owner's switches, and a word on the watch. */
const LOOK_UP_MS = 30_000;
/** Marks a guild among the owners of halls, whose ids are players'. */
const OF_GUILD = 'guild:';
/** How often it looks whether a month of the guilds was closed. */
const STATUES_MS = 10 * 60_000;
/** How far a shoal drifts before the shared state says so, in metres. The page glides between. */
const SHOAL_STEP = 0.5;
/** How fast the clock runs while a developer holds the fast-forward key. */
export const FAST_CLOCK = 60;
/**
 * Seconds a dropped player's place is kept, with their name and look, for
 * their browser to come back to. Whatever was on their line is lost at once.
 */
export const RECONNECT_SECONDS = 20;

/** Seats one player may book in twenty seconds: as long as one that nobody takes is held, and more. */
const bookings = new Allowance(8, 20_000).shared('bookings');

/**
 * What one page may ask of the room besides walking, sailing and reeling: so
 * much at once, and so much more each second. Most of it is written to the
 * database, which all rooms share. Far more than any hand can press.
 */
const ASKS_AT_ONCE = 60;
const ASKS_A_SECOND = 10;
/** Said many times a second by a page that does nothing out of the way. */
const STEADY: ReadonlySet<string | number> = new Set([
  ROOM.move,
  ROOM.boss,
  ROOM.playtest,
  ROOM.placeTest,
  ROOM.halfPint,
  ROOM.punt,
]);
const isSteady = (channel: string | number, message: unknown): boolean => {
  const { type } = (message ?? {}) as { type?: unknown };
  if (channel === ROOM.fishing) return type !== 'equip' && type !== 'cast';
  if (channel === ROOM.hunt) return type === 'press';
  return STEADY.has(channel) || (channel === ROOM.boat && type === 'sail');
};

type Hears = (client: Client, ...said: never[]) => unknown;

/** Settings for every island room in this process, set once at start-up. */
export const islandSettings = {
  /** Lets browsers change the room's clock, for testing. Never on a public server. */
  devTools: false,
  content: CONTENT as Content,
  /** Where players are saved. Without one, nothing is. */
  store: undefined as PlayerStore | undefined,
  /** Sign-in. With it, only signed-in players join, besides stand-ins in development. */
  signIn: undefined as
    | { auth: Auth; methods: SignInMethods; trusts: (origin: string | undefined) => boolean }
    | undefined,
  /** Told of errors worth keeping, such as a save that failed. */
  reportError: undefined as ((error: unknown, place: string) => void) | undefined,
  /** Where players write if they think the owner was wrong. Without it they are told to ask whoever invited them. */
  appeals: undefined as string | undefined,
  /** The countries where no crate of looks may be opened (`edge/country.ts`). */
  noCratesIn: [] as readonly string[],
  /** Where what happens in the game is counted, if anywhere. */
  tallies: undefined as Tallies | undefined,
  /** Whether the great fish of the clock come by. The servers of the game say so; tests and tools call one when they want one. */
  huntClock: false,
  /** Whether fish that one can see come by themselves, on the same terms: whether a cast is beside one is chance. */
  fishSwim: false,
  /** Strangers are sent elsewhere once a room has this many. The rest of its places are for friends. */
  strangers: CONTENT.social.friends.strangers,
};

/** The plain chance of each coat, worked out once for the game data in use. */
let coats: { of: Content; odds: ReadonlyMap<string, number> } | undefined;
function coatsOf(): ReadonlyMap<string, number> {
  const { content } = islandSettings;
  if (coats?.of !== content) coats = { of: content, odds: coatOdds(content) };
  return coats.odds;
}

/** The walk map of the sea the room is on, with every island in it. */
function walkMapOf(content: Content): WalkMap {
  const map = content.maps.find((one) => one.area === 'lanternquay');
  if (!map) throw new Error('The game data has no map of Lanternquay');
  return new WalkMap(map);
}

const sleeperOf = ({ sleeper, world }: Content): Sleeper =>
  new Sleeper(sleeper, world.dayLengthSeconds / 24);

/**
 * What `onAuth` learns of a joining browser: which player is signed in, if
 * any. Not what they have saved: a seat may be booked well before it is taken
 * up, and they may play on another page in between.
 */
interface Joiner extends Partial<Ticket> {
  playerId?: string;
  /** No crates of looks for them, by the law where they are. The country itself is not kept. */
  noCrates?: boolean;
}

/**
 * A page that a saved player has open, from before their save is read there
 * until they have left it and the last of what they did is written.
 */
interface OpenPage {
  /** Closed, or told to close, by the room: its place is not held. */
  replaced: boolean;
  /** What its writes are known by, once the player is this page's alone. */
  key?: SeatKey;
  /** Tells the page to make way for a newer one. */
  stop: () => void;
  /** The player has left the room, with these writes still to come. */
  left: (saving?: Promise<void>) => void;
  /** Settles once all that is done, and the player has no page open. */
  over: Promise<void>;
}

/**
 * The page each saved player has open, by player id, in whichever room of
 * this server. One player has one, so no two ever write the same save: with
 * the first island full, a second page would otherwise play in another room.
 */
const openPages = new Map<string, OpenPage>();

/**
 * Something the database decides before anybody is told, such as making a rod: what
 * was believed here may have changed by the time its turn comes.
 */
export interface Deed<P extends Price> {
  /** What it costs, or why it cannot be done. Asked when its turn comes. */
  check: () => { ok: true; price: P } | { ok: false; why: string };
  run: (store: PlayerStore, who: SeatKey, price: P) => Promise<void>;
  /** The room's memory and the page, once the database has agreed. */
  done: (price: P) => void;
  refused: (why: string) => void;
}

/** Turns away a player who is suspended or banned, with all their page needs to say why, or who is leaving for good. */
async function refuseHeld(store: PlayerStore, playerId: string): Promise<void> {
  const standing = (await standingOf(store.db, [playerId])).get(playerId);
  if (standing?.leaving) throw new ServerError(403, 'This player is being deleted');
  const word = standing && heldBy(standing.words);
  if (!word) return;
  const { appeals } = islandSettings;
  const message: WordMessage = {
    type: 'held',
    word,
    name: standing.name ?? 'Unnamed player',
    ...(appeals && { appeals }),
  };
  throw new ServerError(CLOSE_HELD, JSON.stringify(message));
}

/** What the shared state has as the floor of somebody who is still being rowed in (`Opening.ts`). */
const ARRIVING = 'arriving';

/** How much farther than its page thinks a player may be from a trap or a helm, in metres. */
const REACH_SLACK = 0.5;
/** The most of its own deck that a trap is let down over, in metres. */
const MOST_DECK = 6;

/** So many halls must be open before a job of the week sends anybody to visit some. */
const HALLS_FOR_A_JOB = 5;
/** And so many rods owned before one asks for a fish with each of several. */
const RODS_FOR_A_JOB = 3;

/** The step of `a-can-of-oil` that lights the lamp of the Snuffed Light, by its spot. */
const LIT_LAMP = 'lit-lamp';
/** The sea hears of one player's Shiny or Blessed fish once in so long. The rarest coats are always told. */
const NEWS_REST_MS = 10 * 60_000;

export interface Seat {
  /** The player's id in the room. */
  id: string;
  host: FishingHost;
  /** Fish, coins and rods, as the room keeps them while the player is here. */
  bag: Bag;
  /** Where they are on the island, or over the sea when aboard a boat. */
  placed: Placed;
  /** The last firm ground they stood on, where they are put if theirs is taken away. */
  firm?: { x: number; z: number };
  /** They stand on a street of the past, which will go. */
  onPast?: true;
  /** The boat they are aboard, by its owner's id, and where on it. */
  aboard?: { ownerId: string; on: Placed };
  /** Development: lent a spirit lantern for this visit. */
  lantern?: boolean;
  /** The player's own aquarium hall, and the one they are in now, if any. */
  hall: Hall;
  inside?: Indoors;
  /** Put back where they were, of which their page has yet to show that it has heard. */
  putBack?: true;
  /** Their own lamp in the Low Hold is out. It is lit on the first visit. */
  lampOut?: true;
  /** Set while a list of halls or a visit is being looked up: one at a time. */
  lookingUp?: true;
  /** When the page was last told where the player is, on the room's clock. */
  toldAt: number;
  /** The saved player, when there is one, and the account whose character that is. */
  playerId?: string;
  accountId?: string;
  /** The last write for this player: each waits for the one before, so they land in order. */
  saving: Promise<void>;
  /** The last deed asked for (`deed`): one waits for the one before it. */
  deeds: Promise<void>;
  /** When the sea last heard of a fish of theirs. */
  newsAt?: number;
  /** While dropped: the place held for the browser, which can be given up early. */
  held?: Deferred<Client>;
  /** A development stand-in, whose look may change anywhere and in every part. */
  standIn: boolean;
  /** Whether they may still choose their body once more. */
  canRemake: boolean;
  /** The players this one has blocked. Neither sees the other's chat. */
  blocks: SavedBlock[];
  /** The watch limits another of their characters, which holds for this one too. */
  alsoLimited?: boolean;
  /** Where the player is in the guided first catch. */
  guideStep: number;
  /** Of the boat they are rowed in with: whether they sat in it before, and whether another character of theirs did. */
  rowed?: Pick<GuideMessage, 'again' | 'knows'>;
  /** The places in the sea they have landed on, by id, home first. */
  visited: string[];
  /** What is afloat for them, their map and their chests. */
  finds: Finds;
  /** What they have done against the bosses, and the fish owed them in a boss's coat. */
  bosses: SavedBossRecord[];
  /** What they have done in the hunts. */
  hunts: SavedHuntRecord[];
  /** Their quests, and what people have asked them for. */
  quests: Quests;
  /** What they have had XP for finding. */
  findings: Findings;
  /** When they last took a step, by this server's own clock: for a quest that asks for a quiet moment. */
  stillSince?: number;
  /** Their traps in the water, and the net of their boat. */
  traps: Traps;
  nets: Nets;
  /** What grows in their bed at Cinderbloom Beds. */
  bed: Bed;
  /** What the altar has put on their rods, and their jobs of the week. */
  altar: Altar;
  week: Week;
  /** Set while a table is being dealt, and how many halls there were to visit then. */
  dealing?: true;
  hallsOpen?: number;
  /** The water their last fish came out of and how it was caught, until its reveal. */
  water?: LandedIn & { shoal: boolean; baited: boolean; bait?: string | undefined };
  /** The player's book, by fish id. */
  book: Map<string, BookRecord>;
  /** What the server notices of how they fish (task 3.19). */
  watch: Watch;
  /** Looks and the flag they have from guilds, and the points they have earned for them over all months. */
  guildThings: Set<string>;
  /** Crates of looks are shut to this page, by where it is. */
  noCrates: boolean;
  guildPoints: number;
  /** What there is to tell of the fish just landed, once it is saved. Told after the reveal. */
  landing?: Promise<(() => void) | undefined>;
}

/**
 * The development stand-in for sign-in: a random key the browser keeps
 * (`crypto.randomUUID`). Taken only from a server started with development tools.
 */
export function readDevKey(value: unknown): string | undefined {
  return typeof value === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(value) ? value : undefined;
}

/**
 * The island and everyone on it: about 20 players who see each other walk,
 * cast and land fish, under one clock. Each player's fishing is decided here
 * by their own FishingHost, and the browser is told the fish only at the
 * reveal; other players hear of it after that.
 */
export class IslandRoom extends Room<{ state: IslandState }> {
  override maxClients = MAX_PLAYERS;
  override maxMessagesPerSecond = MOST_MESSAGES_PER_SECOND;
  override state = new IslandState();
  private readonly seats = new Map<string, Seat>();
  /** The pages here of saved players, by id in the room, also while they still join. */
  private readonly pages = new Map<string, OpenPage>();
  /** What each page has left to ask. */
  private readonly budgets = new WeakMap<Client, Budget>();
  /** Every write still on its way, also for players who have left since. */
  private readonly writing = new Set<Promise<void>>();
  /** The last few minutes of chat, in memory only, for reports. */
  private readonly chat = new ChatLog(() => Date.now());

  /** The weather and what is forecast. The shared state shows the same. */
  private sky: WeatherNow = { weather: 'clear', forecast: [] };

  /** A developer's choice of season, instead of the real one. */
  private heldSeason: Season | undefined;

  /** Where players may walk, and which water is where. */
  private walk = walkMapOf(islandSettings.content);
  /** The floor of the altar's grotto, the same for everybody. */
  private readonly grotto = grottoWalkMap(islandSettings.content.altar);
  /** The boats out on the water. */
  private bell!: Bell;
  /** Ithmere: the meter that wakes it, and the fight. */
  private boss!: Boss;
  /** Orrowen, under the Rime Lake, and all of them for whoever asks about any. */
  private hart!: Boss;
  /** The Weatherback, off the Stormcrown Isles. */
  private ray!: Boss;
  /** Clamorne, in the Nave of the Sunken Choir. */
  private crab!: Boss;
  private still!: Boss;
  private bosses!: Bosses;
  /** The great fish that come by. */
  private hunts!: Hunts;
  private night!: Night;
  private shrine!: Shrine;
  /** The clock runs on to a wished dawn or dusk. */
  private runsOn = false;
  private fleet = new Fleet(islandSettings.content, this.walk);
  private shoals = new Shoals(islandSettings.content, this.walk, newSeed);
  private lights = new Lights(islandSettings.content, newSeed);
  private readonly orchard = new Orchard(newSeed);
  private readonly caps = new Caps();
  private readonly quarry = new Quarry();
  private readonly hearth = new Hearth();
  private readonly moths = new Moths(newSeed);
  private readonly quarterholm = new Quarterholm(islandSettings.content.sea);
  private lamp = new SnuffedLight(islandSettings.content.isles, islandSettings.content.sea);
  private sleeper = sleeperOf(islandSettings.content);
  private slagwater = new Slagwater(islandSettings.content.crust);
  private bellows = new Bellows(islandSettings.content.breath, this.walk);
  private shadows = this.makeShadows();
  /** Boats under way, by whose they are, as the fish below hear them. */
  private sailing: string[] = [];
  /** Fish one can see, in every other water. Whatever hunts or calls them asks this. */
  private passers = this.makePassers();
  /** The seats that hear of the shadows of Skyglass Flats. */
  private readonly watching = new Set<string>();
  private readonly halls = new Halls();
  /** What the owner has turned off, by name (`db/switches.ts`). */
  private off: ReadonlySet<string> = new Set();
  /** The room as its people, emotes and trades see it. */
  private readonly around: Around = this.lookAround();
  private readonly people = new People(this.around);
  private readonly trades = new Trades(this.around);
  private readonly guilds = new Guilds(this.around);
  private readonly boards = new Boards(this.around, this.guilds);
  private readonly words = new Words(this.around);
  private readonly notes = new Notes(this.around);
  private readonly counts = new Counts(this.around, () => islandSettings.tallies);
  private acts = this.makeActs();
  /** The parcels in the mailboxes. */
  private readonly round = new Round(this.around);
  /** The three crews of Lashings, its seller and its parrot. */
  private readonly crews = new Crews(this.around, {
    seed: newSeed,
    now: () => Date.now(),
    band: (seat) => bandOf(this.weekPlayer(seat), islandSettings.content.week),
    earned: (seat) => this.earned(seat),
    tellEarned: (seat, things) => this.tellEarned(seat, things),
    tellQuest: (seat, message) => this.tellQuest(seat, message),
    took: (seat) => {
      this.sendQuests(seat);
      this.questsAt(seat);
      this.waitOn(seat);
    },
    sendQuests: (seat) => this.sendQuests(seat),
  });
  /** Small animals that players walk home for a quest. */
  private readonly leads = new Leads(this.around, (seat, event, quest) =>
    this.quest(seat, event, quest),
  );
  /** People whom players take along by boat for a quest. */
  private readonly rides = new Rides(this.around, {
    quest: (seat, event) => this.quest(seat, event),
    bell: () => this.bell.since(seconds()),
    show: (ownerId, rider) => {
      const boat = this.state.boats.get(ownerId);
      if (boat && boat.rider !== rider) boat.rider = rider;
    },
  });
  /** Old Bascombe's boat, in which everybody new comes in. */
  private readonly opening = new Opening();
  private readonly deep = new Deep(() => islandSettings.content.godsdeep);
  private readonly ember = new Ember({
    content: () => islandSettings.content,
    stands: (seat, spot, reach) => this.stands(seat, spot, reach),
    isTrading: (seat) => this.trades.isTrading(seat),
    send: (seat, message) => this.clients.getById(seat.id)?.send(ROOM.ember, message),
    write: (seat, run) => this.write(seat, run),
    deed: (seat, deed) => this.deed(seat, deed),
    wear: (seat, bobberId) => {
      seat.bag.useBobber(bobberId);
      this.saveGear(seat);
      const player = this.state.players.get(seat.id);
      if (player) player.bobber = seat.bag.gear.bobber;
      this.sendBag(seat);
    },
    sendBag: (seat) => this.sendBag(seat),
  });
  private readonly hazards = new Hazards({
    rules: () => islandSettings.content.hazards,
    seats: () => this.seats.values(),
    player: (seat) => this.state.players.get(seat.id),
    where: ({ aboard, placed }) =>
      (aboard && this.fleet.toIsland(aboard.ownerId, aboard.on)) ?? placed,
    stands: (seat, spot, reach) => this.stands(seat, spot, reach),
    isTrading: (seat) => this.trades.isTrading(seat),
    inFight: ({ placed }) => this.bosses.holds(placed.x, placed.z) !== undefined,
    // Its light goes up through all of him: whoever comes to it needs no coat.
    eased: ({ kind, grade }) => kind === 'cold' && grade <= 1 && this.hart.warms,
    hour: () => this.state.hour,
    send: (seat, message) => this.clients.getById(seat.id)?.send(ROOM.hazard, message),
    write: (seat, run) => this.write(seat, run),
    sendBag: (seat) => this.sendBag(seat),
    isAway: (seat) => seat.held !== undefined,
    putAshore: (seat, spot) => this.putAshore(seat, spot),
  });
  private readonly stopclock = new Stopclock(this.around);
  private readonly weighhouse = new Weighhouse(this.around);
  /** Milliseconds between the day it is and the day it is taken for, in development alone. */
  private dateShift = 0;
  private readonly festivals = new Festivals(this.around, {
    clock: () => Date.now() + this.dateShift,
    now: seconds,
    sell: (seat, ware, check, done, refused) =>
      this.sellFor(seat, 'festival', ware, 1, check, done, refused),
    tellWorn: (seat) => this.market.tellWorn(seat),
    changed: () => {
      const outside = [...this.seats.values()].filter(({ aboard, inside }) => !aboard && !inside);
      // Whoever has a fish on is moved once that is over. All are looked at, not only the first of those.
      const waiting = outside.filter(
        (seat) => this.sinking(seat, this.walkOf(seat)) && seat.host.busy,
      );
      return waiting.length === 0;
    },
  });
  private readonly daily = new Daily(this.around, {
    clock: () => Date.now() + this.dateShift,
    give: (seat, other, gift, most) => this.trades.give(seat, other, gift, most),
  });
  private readonly comforts = new Comforts(this.around, {
    hour: () => this.state.hour,
    weather: () => this.state.weather,
    now: seconds,
    seed: newSeed,
    addDecor: (seat, id) => seat.hall.addDecor(id),
    shoalsChanged: () => this.showShoals(),
  });
  /** Candlemouth, whose halls boats sail through, and the lamps that call its fish. */
  private readonly candle = new Candle(this.around, islandSettings.content.candle, {
    now: seconds,
    hour: () => this.state.hour,
    roomAt: (x, z) => this.insides.at(x, z),
    aboardOf: (ownerId) => this.aboardOf(ownerId),
    moved: (seat) => this.boatMoved(seat, islandSettings.content.candle.place),
    showLamp: (ownerId, lamp) => {
      const shown = this.state.boats.get(ownerId);
      if (shown) shown.lamp = lamp;
    },
  });
  /** The lift of the Overlock, and whose boat is in it. */
  private readonly lift = new BoatLift(this.around, islandSettings.content.lock, {
    now: seconds,
    roomAt: (x, z) => this.insides.at(x, z),
    aboardOf: (ownerId) => this.aboardOf(ownerId),
    moved: (seat, place) => this.boatMoved(seat, place),
    carried: (ownerId) => {
      this.showBoat(ownerId);
      for (const one of this.aboardOf(ownerId)) {
        this.placeAboard(one);
        this.showPlace(one);
      }
    },
  });
  /** What moves in Burnishaw: the trains, the lifts, the bridge and the machines that one wakes. */
  private readonly harbour = new Harbour(this.around, islandSettings.content.harbour, {
    clock: () => harbourClock(Date.now()),
    board: (seat, id, on) => this.boardAt(seat, id, on),
    putAshore: (seat, spot, why) => {
      this.putAshore(seat, spot, why);
      seat.firm = { x: spot.x, z: spot.z };
      delete seat.onPast;
    },
    carried: (seat) => this.placeAboard(seat),
    boats: (at, reach) => {
      const now = performance.now();
      return this.fleet.near(at, reach).map(([ownerId, { boat, at: pose, movedAt }]) => ({
        ...pose,
        boat: boat.id,
        length: boat.length,
        still: (now - movedAt) / 1000,
        crewed: this.aboardOf(ownerId).length > 0,
      }));
    },
    raise: (model, isRaised) => this.fleet.raise(model, isRaised),
    woke: () => {},
    rode: () => {},
  });
  /** Longwhile: how its seasons lie, the holes in its ice, and who stands on a platform of the Works. */
  private readonly longwhile = new Longwhile(this.around, islandSettings.content.longwhile, {
    clock: () => harbourClock(Date.now()),
    hour: () => this.state.hour,
    room: (id) => inRoom(id, 0, 0),
    board: (seat, id, on) => this.boardAt(seat, id, on),
    putAshore: (seat, spot, why) => {
      this.putAshore(seat, spot, why);
      seat.firm = { x: spot.x, z: spot.z };
      delete seat.onPast;
    },
    carried: (seat) => this.placeAboard(seat),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  /** Thunderhearth: its great rod, the tune in its trees, and who has the tongs. */
  private readonly thunderhearth = new Thunderhearth(
    this.around,
    islandSettings.content.thunderhearth,
    {
      clock: () => harbourClock(Date.now()),
      paid: (seat, price) => {
        const record = { ...newQuest(TONGS_RECORD), count: 1 };
        this.write(seat, (store, who) => store.setQuest(who, record, { counted: true, price }));
        this.sendBag(seat);
      },
      did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
    },
  );
  /** Under Glowering: which crystals shine, which doors their light opens, and what each player grows there. */
  private readonly glowering = new Glowering(this.around, islandSettings.content.glowering, {
    clock: () => harbourClock(Date.now()),
    wall: () => Date.now(),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
    grew: (seat, kind, paint, record) => {
      if (seat.hall.isFull) return false;
      const piece = seat.hall.addPiece(kind, paint);
      this.write(seat, async (store, who) => {
        await store.setQuest(who, record, { counted: true });
        await store.buyPiece(who, piece, 0);
      });
      this.tellHall(seat, { type: 'bought', kind: 'piece', id: piece.id });
      return true;
    },
  });
  /** The castle school of Duskquill: the stairs that swing. */
  private readonly duskquill = new Duskquill(this.around, islandSettings.content.duskquill, {
    clock: () => harbourClock(Date.now()),
    room: (id) => inRoom(id, 0, 0),
  });
  /** The great book that goes up and down in its Library. */
  private readonly ridingBook = new RidingBook(this.around, islandSettings.content.duskquill.book, {
    clock: () => harbourClock(Date.now()),
    room: (id) => inRoom(id, 0, 0),
    board: (seat, id, on) => this.boardAt(seat, id, on),
    putAshore: (seat, spot, why) => {
      this.putAshore(seat, spot, why);
      seat.firm = { x: spot.x, z: spot.z };
      delete seat.onPast;
    },
    carried: (seat) => this.placeAboard(seat),
  });
  /** The lessons of the castle school, its enchanting table and its telescope. */
  private readonly school = new School(this.around, {
    now: seconds,
    wall: () => Date.now() + this.dateShift,
    hour: () => this.state.hour,
    seed: newSeed,
    roomOf: (seat) => this.insides.roomOf(seat),
    wage: (seat) => this.wageOf(seat),
    pay: (seat, record, prize) => {
      this.payFor(seat, record, prize);
    },
    give: (seat, record, relicId) => {
      seat.bag.made('relic', relicId, 1);
      const pay = { coins: 0, xp: 0, stock: { [relicId]: 1 } };
      this.write(seat, (store, who) => store.setQuest(who, record, { counted: true, pay }));
      this.sendBag(seat);
    },
    passed: (seat, lesson) =>
      this.quest(seat, { type: 'acted', act: `lesson-${lesson}`, count: 1 }),
    random: Math.random,
  });
  /** The Ninepenny Line and the Long Way Down: which cars and rafts are out, and who is on them. */
  private readonly lines = new Lines(this.around, islandSettings.content.lines, {
    now: seconds,
    board: (seat, ownerId, on) => this.boardAt(seat, ownerId, on),
    putAshore: (seat, spot, why) => {
      this.putAshore(seat, spot, why);
      seat.firm = { x: spot.x, z: spot.z };
      delete seat.onPast;
    },
    moved: (seat, place) => {
      this.placeAboard(seat);
      this.showPlace(seat);
      this.sight(seat, place);
      this.glowering.entered(seat, this.insides.at(seat.placed.x, seat.placed.z));
    },
    carried: (seat) => this.placeAboard(seat),
    snatched: (seat, hook) => this.quest(seat, { type: 'snatched', hook }),
    hour: () => this.state.hour,
    weather: () => this.state.weather,
    seed: newSeed,
    raced: (seat, isFirst, line) => this.pike.raced(seat, isFirst, line),
  });
  /** How often each was first at the sea, before the old pike of the Long Way Down. */
  private readonly pike = new OldPike(this.around, {
    clock: () => Date.now() + this.dateShift,
    hour: (seat) => this.wageOf(seat),
    pay: (seat, wage, record) => this.payFor(seat, record, wage),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  private readonly dullstone = new Dullstone(this.around, {
    now: seconds,
    clock: () => Date.now() + this.dateShift,
  });
  /** The charged pool, the orchard gone wild, the sand that runs, and the slab for two. */
  private readonly tricks = new PlaceTricks(this.around, {
    now: seconds,
    hour: () => this.state.hour,
  });
  /** Which tubs of Ebb Street have given whom their fish, and who walks in the garden of the Unmoved. */
  private readonly ebb = new Ebb(this.around, () => this.state.hour);
  private readonly unmoved = new Unmoved(this.around, {
    hour: () => this.state.hour,
    roll: Math.random,
    setDown: (seat, to, words) => this.setDown(seat, to, words),
  });
  /** Which maze of the Turnabout each player walks in, and where the Listeners stand. */
  private readonly gracefall = new Gracefall(this.around, {
    now: seconds,
    day: () => this.late.today,
    roll: Math.random,
  });
  /** Where the lightning goes in Copperwood, and who said so before it did. */
  private readonly copper = new Copper(this.around, {
    hour: () => this.state.hour,
    roll: Math.random,
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  /** The bones of Brushwork Cove, and what swims there at night. */
  private readonly brushwork = new Brushwork(this.around, {
    hour: () => this.state.hour,
    now: seconds,
    roll: Math.random,
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  /** Who plays at Everybody's Evening, and who has come to listen. */
  private readonly evening = new Evening(this.around, {
    hour: () => this.state.hour,
    now: seconds,
    roll: Math.random,
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  /** The war over the kettle at Fort Pretend. */
  private readonly forts = new Forts(this.around, {
    now: seconds,
    roll: Math.random,
    after: (wait, then) => this.clock.setTimeout(then, wait * 1000),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  /** The wood that everybody grows, and what the rain, the fog and a rainbow bring. */
  private readonly grove = new Grove(this.around, islandSettings.content.fleeting.wood, {
    now: () => Date.now(),
    isIn: (x, z) =>
      isOnPlace(islandSettings.content.sea, islandSettings.content.fleeting.wood.place, x, z),
    hour: () => this.state.hour,
    gave: (seat, count) => this.quest(seat, { type: 'acted', act: 'let-go', count }),
    gotHat: (seat) => this.quest(seat, { type: 'acted', act: 'hat', count: 1 }),
  });
  private readonly fleeting = new Fleeting(this.around, islandSettings.content.fleeting, {
    now: seconds,
    hour: () => this.state.hour,
    weather: () => this.state.weather,
    day: () => this.late.today,
    moonless: () => this.late.isMoonless(),
    age: () => this.grove.age,
    roomOf: (seat) => this.insides.roomOf(seat),
    roomAt: (x, z) => this.insides.at(x, z),
    aboardOf: (ownerId) => this.aboardOf(ownerId),
    moved: (seat) => this.boatCarried(seat),
    board: (seat) => {
      const boat = this.fleet.of(seat.id)?.boat;
      if (boat) this.boardAt(seat, seat.id, { ...boat.helm, facing: 0 });
    },
    putOut: (seat, room) => this.insides.putOut(seat, room),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  /** What the whole sea shares now and then (task 5.108). */
  private readonly seaEvents = new SeaEvents(this.around, SEA_EVENTS, {
    now: seconds,
    clock: () => Date.now() + this.dateShift,
    wall: () => Date.now(),
    hour: () => this.state.hour,
    wage: (seat) => this.wageOf(seat),
    keep: (seat, record, { pay, given }) => {
      if (pay) this.payFor(seat, record, pay);
      else {
        this.write(seat, (store, who) =>
          store.setQuest(who, record, { counted: true, ...(given && { given }) }),
        );
      }
    },
    nameOf: ({ id }) => this.state.players.get(id)?.name ?? '',
  });
  /** The map in five corners, the haze it opens and the scales of the island of gold. */
  private readonly enough = new Enough(this.around, {
    now: seconds,
    wall: () => Date.now() + this.dateShift,
    seed: newSeed,
    roomAt: (x, z) => this.insides.at(x, z),
    aboardOf: (ownerId) => this.aboardOf(ownerId),
    moved: (seat) => this.boatCarried(seat),
    hour: (seat) => {
      const { week } = islandSettings.content;
      return anHour(week, bandOf(this.weekPlayer(seat), week));
    },
    asked: (seat) => seat.quests.expects({ type: 'acted', act: 'weigh', count: 1 }),
    weighed: (seat) => this.quest(seat, { type: 'acted', act: 'weigh', count: 1 }),
  });
  /** What all seas build together, and who has cut the ribbon of what is finished. */
  private readonly halfMade = new HalfMade(this.around, islandSettings.content.halfMade, {
    // All seas build it as one, by the true clock: never by a date that one of them was set to.
    now: () => Date.now(),
    hour: () => this.state.hour,
    radius:
      placeNamed(islandSettings.content.sea, islandSettings.content.halfMade.place)?.radius ?? 0,
    isOut: (seat) => !seat.inside && this.insides.roomOf(seat) === undefined,
    built: (seat, count) => this.quest(seat, { type: 'acted', act: 'build', count }),
  });
  /** The chain of the Plughole, the pipes of the Rehearsal and the ships of the Upright Fleet. */
  private readonly undertow = new Undertow(this.around, islandSettings.content.undertow, {
    now: seconds,
    roll: Math.random,
    wall: WALL_TUNE,
    roomOf: (seat) => this.insides.roomOf(seat),
    hasSuit: (seat, grade) => this.hasSuit(seat, grade),
    setDown: (seat, to, words) => this.setDown(seat, to, words),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  /** Who has which book of the Lending Rocks out, and what it does for them. */
  private readonly lending = new Lending(this.around, {
    now: seconds,
    wall: () => Date.now() + this.dateShift,
    hour: () => this.state.hour,
    roll: Math.random,
    roomOf: (seat) => this.insides.roomOf(seat),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  /** The cards without a heading, Nuisance, and the window that One Root gives. */
  private readonly asks: Asks = new Asks(this.around, {
    now: seconds,
    wall: () => Date.now() + this.dateShift,
    hour: () => this.state.hour,
    roll: Math.random,
    seed: newSeed,
    roomOf: (seat) => this.insides.roomOf(seat),
    isOut: (seat) => !seat.inside && !seat.aboard && this.insides.roomOf(seat) === undefined,
    book: (seat) => seat.book.values(),
    quest: (seat, id) => [...seat.quests.taken].find(({ quest }) => quest === id),
    places: (seat) => seat.quests.places,
    pay: (seat, record, prize) => this.payFor(seat, record, prize),
    wage: (seat) => this.wageOf(seat),
    did: (seat, act, count) => this.quest(seat, { type: 'acted', act, count }),
    sky: (weather, how) => this.pickSky(weather, how),
    nameOf: (seat) => this.state.players.get(seat.id)?.name ?? '',
  });
  private readonly lostButton = new LostButton(this.around, { now: seconds, roll: Math.random });
  private readonly digs = new Digs(this.around, {
    clock: () => Date.now() + this.dateShift,
    addDecor: (seat, id) => seat.hall.addDecor(id),
  });
  private readonly cloakroom = new Cloakroom(this.around, {
    now: seconds,
    roll: Math.random,
    addDecor: (seat, id) => seat.hall.addDecor(id),
  });
  private readonly drinks = new Drinks(this.around, undefined, undefined, (seat, lesson) =>
    this.school.hasPassed(seat, lesson),
  );
  private readonly toys = new Toys(this.around, {
    now: seconds,
    isOut: (seat) => this.outOfDoors(seat) === undefined,
  });
  private readonly draughts = new Draughts(this.around, {
    now: seconds,
    draw: Math.random,
    played: (seat) => this.firsts.did(seat, 'draughts'),
  });
  private readonly rodWorks = new RodWorks(this.around, seconds);
  private readonly parcels = new Parcels(this.around, seconds);
  private readonly copies = new Copies(this.around, this.rodWorks, seconds, (seat, fish) =>
    this.keepCopy(seat, fish),
  );
  private readonly shots = new Shots(this.around, this.rodWorks);
  private readonly offerings = new Offerings(this.around, seconds);
  private readonly tackle = new Tackle(this.around, {
    saveGear: (seat) => this.saveGear(seat),
    sendBag: (seat) => this.sendBag(seat),
    sendBook: (seat) => this.sendBook(seat),
  });
  /** The jugs of Swelter, and what they have made of its Basin. */
  private readonly jugs = new Jugs(this.around, {
    now: seconds,
    hour: () => this.state.hour,
    weather: () => this.state.weather,
    areMates: (seat, other) => {
      const guild = this.guilds.guildOf(seat);
      return guild !== undefined && guild === this.guilds.guildOf(other);
    },
    carried: (seat, water) => this.quest(seat, { type: 'poured', water }),
  });
  /** The beasts of Old Daylight, whom they carry, and the ring in the evening. */
  private readonly daylight = new Daylight(this.around, islandSettings.content.daylight, {
    hour: () => this.state.hour,
    now: seconds,
    climbOn: (seat, back) => this.climbOn(seat, back),
    putAshore: (seat, spot) => this.putAshore(seat, spot),
    still: ({ stillSince }) =>
      stillSince === undefined ? 0 : (performance.now() - stillSince) / 1000,
    stood: (seat, record) => {
      this.roundDone(seat, undefined, record);
      this.quest(seat, { type: 'breathed', evenings: record.count });
    },
    filled: () => this.hunts.deed('full-ring'),
    wantsWalk: (seat) => seat.quests.isAt('walk'),
    walkedOut: (seat) => this.quest(seat, { type: 'walkedOut' }),
  });
  /** The seventh wave of the Stormcrown Isles, and whom it finds. */
  private readonly storm = new Storm(this.around, {
    hour: () => this.state.hour,
    weather: () => this.state.weather,
    hourSeconds: () => islandSettings.content.world.dayLengthSeconds / 24,
    isStill: () => this.ray.awake,
    holds: (seat, id) => {
      const { hazards } = islandSettings.content;
      const asked = hazards.gear.find((one) => one.id === id);
      const owns = (one: string): boolean => seat.bag.ownsMade('key', one);
      return asked !== undefined && !asksMore(hazards, owns, { ...asked, kind: asked.against });
    },
    putAshore: (seat, spot) => this.putAshore(seat, spot),
    struck: () => this.tricks.struck(),
    did: (seat, what) => this.quest(seat, { type: 'storm', what }),
  });
  /** The whirlpools of the Sunken Choir, and the song that moves its water. */
  private readonly choir = new Choir(this.around, {
    hour: () => this.state.hour,
    now: seconds,
    seed: newSeed,
    hasSuit: (seat, grade) => this.hasSuit(seat, grade),
    putAshore: (seat, spot) => this.putAshore(seat, spot),
    putAway: (ownerId) => this.putAway(ownerId),
    held: () => this.crab.held(seconds()),
    heardSong: (seat, room) => this.quest(seat, { type: 'songChanged', room }),
  });
  /** What puts out the lamps of its Streets again. */
  private readonly draught = new Draught(this.around, {
    hour: () => this.state.hour,
    now: seconds,
    clock: () => Date.now() + this.dateShift,
    roll: Math.random,
    held: () => this.crab.held(seconds()),
    wage: (seat) => this.wageOf(seat),
    pay: (seat, wage, record) => this.payFor(seat, record, wage),
  });
  /** The isles that hang from the clouds, and the ride up to them. */
  private readonly dangles = new Dangles(this.around, islandSettings.content.dangles, {
    now: seconds,
    draw: () => Math.random(),
    roomOf: (seat) => this.insides.roomOf(seat),
    putAshore: (seat, spot, why, facing) => this.putAshore(seat, spot, why, facing),
    seed: newSeed,
    wants: (seat) => seat.quests.isAt('cloud'),
    letDown: (seat) => this.quest(seat, { type: 'letDown' }),
  });
  /** The copper forks round the Isles, and the great jar that lights Lee Harbour. */
  private readonly jar = new Jar(this.around, {
    hour: () => this.state.hour,
    did: (seat, what) => this.quest(seat, { type: 'storm', what }),
  });
  /** The five rooms of the temple of Swelter, and the wheel in its hall. */
  private readonly temple = new Temple(this.around, {
    roomOf: (seat) => this.insides.roomOf(seat),
    put: (seat, spot) => {
      seat.host.pullIn('The floor rang.');
      seat.placed = { ...spot, facing: (spot.facing * Math.PI) / 180, at: performance.now() };
      seat.firm = { x: spot.x, z: spot.z };
      this.showPlace(seat);
      this.tellPlace(seat);
    },
    still: ({ stillSince }) =>
      stillSince === undefined ? 0 : (performance.now() - stillSince) / 1000,
    pay: (seat, record, prize) => this.payFor(seat, record, prize),
  });
  /** The Draught and the Dormitory below the Godsdeep. */
  private readonly ledges = new Ledges(this.around, {
    roomOf: (seat) => this.insides.roomOf(seat),
    hour: () => (this.state.paused || this.state.speed !== 1 ? undefined : this.state.hour),
    put: (seat, spot) => {
      seat.host.pullIn('Somebody breathed out.');
      seat.placed = { ...spot, facing: (spot.facing * Math.PI) / 180, at: performance.now() };
      seat.firm = { x: spot.x, z: spot.z };
      this.showPlace(seat);
      this.tellPlace(seat);
    },
  });
  /** Hush, the Moon Basin, the Toll Rock and the Toe. */
  private readonly late = new Late(this.around, {
    hour: () => this.state.hour,
    now: () => Date.now(),
    still: ({ stillSince }) =>
      stillSince === undefined ? 0 : (performance.now() - stillSince) / 1000,
    put: (seat, { x, z, facing }) => {
      seat.host.pullIn('You are somewhere else now.');
      seat.placed = { x, z, facing: (facing * Math.PI) / 180, at: performance.now() };
      seat.firm = { x, z };
      this.showPlace(seat);
      this.tellPlace(seat);
    },
  });
  /** The page of Firsts, and the pennants on the water. */
  private readonly firsts = new Firsts(this.around, {
    now: () => Date.now(),
    deeds: (seat) => this.deeds(seat),
    got: (seat) => this.mayHaveEarned(seat),
    isOut: (seat) => this.outOfDoors(seat) === undefined,
    pets: (seat) => this.pets.of(seat),
    friends: (seat) => this.people.friendsOf(seat),
    sky: () => {
      const { weather, season, hour } = this.state;
      return { weather, season, hour };
    },
  });
  /** What got away from each player, and the pool in which it waits. */
  private readonly unlanded = new Unlanded(this.around, {
    now: () => Date.now(),
    begin: (seat, quest) => {
      const { level } = seat.host;
      const record = seat.quests.take(quest, { level, visited: seat.visited });
      if (!record) return;
      this.write(seat, (store, who) => store.setQuest(who, record));
      this.questsAt(seat);
    },
    did: (seat) => this.mayHaveEarned(seat),
  });
  /** The ice, the lantern and the slide of Frostspire Reach. */
  private reach = this.makeReach();
  private insides = this.makeInsides();
  private readonly cups = new Cups(this.around, seconds, (seat) =>
    this.give(seat, this.earned(seat)),
  );
  /** The caves under the old islands, and the pieces of a boat in them. */
  private readonly caves = new Caves(
    this.around,
    seconds,
    () => this.state.hour,
    (seat, record, due) => {
      const paid = seat.bag.paid({ coins: due.coins });
      const { rod } = due;
      if (rod !== undefined) seat.bag.win(rod);
      this.write(seat, (store, who) =>
        store.setQuest(who, record, { counted: true, pay: { ...paid, xp: due.xp, rod } }),
      );
      seat.host.gainXp(due.xp);
      this.sendBag(seat);
      return { coins: due.coins, xp: due.xp };
    },
    {
      dreamOf: (seat) => this.dreams.of(seat),
      putDown: (seat) => {
        const { turtle } = islandSettings.content.caves;
        const { x, z } = seat.placed;
        const walk = this.walkOf(seat);
        const spot = floorSpot(turtle, { x, z }, (atX, atZ) => walk.fits(atX, atZ));
        // Whoever has a fish on is stood right once that is over, like anybody (`sinking`).
        if ((spot.x === x && spot.z === z) || seat.host.busy) return;
        seat.placed = { ...seat.placed, ...spot, at: performance.now() };
        seat.firm = spot;
        this.showPlace(seat);
        this.tellPlace(seat);
      },
    },
  );
  /** Who has been out in the cold, and for how long, for the rod that likes it. */
  private readonly longCold = new LongCold(this.around, this.rodWorks, (seat) =>
    this.hazards.isCold(seat),
  );
  private readonly dreams = new Dreams(
    this.around,
    seconds,
    (seat) => this.insides.putOut(seat, islandSettings.content.dreams.room),
    (seat) => this.give(seat, this.earned(seat)),
  );
  /** The night market below the harbour, and the word that opens the boat over it. */
  private readonly market = new Undersold(
    this.around,
    {
      hour: () => this.state.hour,
      now: () => performance.now(),
      salt: newSeed(),
      sell: (seat, ware, count, check, done, refused) =>
        this.sellFor(seat, 'undersold', ware, count, check, done, refused),
    },
    islandSettings.content.world.dayLengthSeconds,
  );
  /** What the wardrobe sells: clothes kept with those of Undersold, and told of as they are. */
  private readonly wardrobe = new Wardrobe(this.around, {
    open: (seat, crate, opened, check, done, refused) => {
      let thing = '';
      this.deed(seat, {
        check: () => {
          const why = check();
          return why ? { ok: false, why } : { ok: true, price: { coins: crate.price } };
        },
        run: async (store, who) => {
          thing = await openCrate(store.db, who, crate, opened, randomInt(0, 2 ** 32) / 2 ** 32);
        },
        done: () => {
          done(thing);
          this.sendBag(seat);
        },
        refused: (why) => refused(why as WardrobeProblem),
      });
    },
    sell: (seat, { thing, price }, check, done, refused) =>
      this.deed(seat, {
        check: () => {
          const why = check();
          return why ? { ok: false, why } : { ok: true, price: { coins: price } };
        },
        run: (store, who) =>
          store.make(
            who,
            {
              id: `wardrobe ${thing}`,
              makes: { kind: 'look', id: thing },
              parts: [],
              coins: price,
            },
            1,
            [],
          ),
        done: () => {
          done();
          this.sendBag(seat);
        },
        refused: (why) => refused(why as WardrobeProblem),
      }),
    tellWorn: (seat) => this.market.tellWorn(seat),
  });
  /** Players' own stalls, on Raftmarket. */
  private readonly stalls = new Stalls(this.around, this.trades, {
    deed: (seat, deed) => this.deed(seat, deed),
  });
  /** The boards of jobs, the favours people ask, and the mailboxes of the large towns. */
  private readonly jobs = new Jobs(this.around, newSeed, (seat) =>
    this.enough.happened(seat, { type: 'paid' }),
  );
  private readonly post = new Post(this.around);
  private readonly homes = new Homes(
    this.around,
    seconds,
    () => {
      const bell = this.bell.at(seconds());
      return bell.state === 'rings' ? bell.left : undefined;
    },
    (seat) => this.give(seat, this.earned(seat)),
    (seat) => this.jobs.happened(seat, { type: 'town', deed: 'home' }),
  );

  /** Pearls out of clams, and a whole school in the net. */
  private readonly shore = new Shore(this.around, {
    content: () => islandSettings.content,
    passers: () => this.passers,
    now: seconds,
    clock: () => Date.now(),
    seed: newSeed,
    skyAt: (x, z) => this.skyOver(x, z),
    isLava: (x, z) => this.walk.inLava(x, z),
    isBusy: ({ id, aboard }) =>
      (this.state.players.get(id)?.line ?? 'stowed') !== 'stowed' ||
      (aboard !== undefined && this.fleet.underWay(aboard.ownerId, performance.now())),
    keep: (seat, fish, record, at) => this.keepSchool(seat, fish, record, at),
  });

  /** The diving birds, and the skimmers that only they bring up. */
  private readonly birds = new Birds(this.around, {
    passers: () => this.passers,
    now: seconds,
    waterAt: (x, z) => this.plainWaterAt(x, z),
    skyAt: (x, z) => this.skyOver(x, z),
    isLava: (x, z) => this.walk.inLava(x, z),
    isStorm: () => this.state.weather === 'storm',
    swims: () => islandSettings.fishSwim,
    seed: newSeed,
    later: (task, ms) => {
      const timer = setTimeout(task, ms);
      return () => clearTimeout(timer);
    },
    isMoving: ({ aboard }) =>
      aboard !== undefined && this.fleet.underWay(aboard.ownerId, performance.now()),
    isFighting: ({ placed }) => this.bosses.holds(placed.x, placed.z) !== undefined,
    keep: (seat, fish, record) => this.keepDived(seat, fish, record),
  });

  /** The animals won by kindness, those that wait somewhere and those that are somebody's. */
  private readonly pets = new Pets(this.around, {
    hasDone: (seat, quest) => seat.quests.done.includes(quest),
    hour: () => this.state.hour,
    isMoving: (ownerId) => this.fleet.underWay(ownerId, performance.now()),
    hasEarned: (seat, earn) =>
      isEarned(earn, islandSettings.content, seat.book.values(), this.deeds(seat)),
    takeBait: (seat, baitId) => this.takeBait(seat, { id: baitId, count: 1 }),
    sendBag: (seat) => this.sendBag(seat),
  });

  /** Whether somebody who has just come in can stand at a spot: on ground that holds, in no room and in no lair. */
  private readonly canBeAt = (seat: Seat, { x, z }: { x: number; z: number }): boolean =>
    insideOf(x, z) === undefined &&
    this.insides.at(x, z) === undefined &&
    !this.boss.isLair(x, z) &&
    this.walkOf(seat, false).fits(x, z, ROOM_SLACK);

  /** Stands somebody who has just come in somewhere, and tells their page. */
  private readonly beginAt = (
    seat: Seat,
    { x, z, facing }: { x: number; z: number; facing: number },
  ): void => {
    seat.placed = { x, z, facing, at: performance.now() };
    if (!seat.aboard) seat.firm = { x, z };
    seat.putBack = true;
    this.showPlace(seat);
    this.tellPlace(seat);
  };

  /** The inn in a whale: who is in her, and how they get out. */
  private readonly swallow = new Swallow(this.around, {
    now: () => performance.now(),
    roomOf: (seat) => this.insides.roomOf(seat),
    isTowed: (seat) => this.ray.tows(seat.id),
    stand: (seat, at, why) => {
      this.putAshore(seat, at, why, at.facing);
      seat.firm = { x: at.x, z: at.z };
      delete seat.onPast;
    },
    board: (seat, ownerId, on) => {
      seat.host.pullIn('You went out.');
      seat.aboard = { ownerId, on: { ...on, at: performance.now() } };
      this.showLantern(ownerId);
      this.showPlace(seat);
      this.tellPlace(seat);
      if (ownerId === seat.id) this.tellSail(seat);
    },
    show: (ownerId, afloat, isSeen) => {
      const seat = this.seats.get(ownerId);
      if (!isSeen) this.state.boats.delete(ownerId);
      else if (seat && !this.state.boats.has(ownerId)) this.launch(seat, afloat);
      else this.showBoat(ownerId);
    },
    landing: (seat, near) => this.returning.landingFor(seat, near) ?? SPAWN,
    sight: (seat) => this.sight(seat, this.fleet.swallow.id),
    changed: () => this.tellCarriers(),
  });

  /** The nights of the Lantern Drift: who sets a light down, and where everybody goes at dawn. */
  private readonly drift = new Drift(this.around, {
    // The fleet is made anew with the room.
    raft: () => this.fleet.drift,
    hour: () => this.state.hour,
    day: () => this.late.today,
    now: () => performance.now(),
    hasBoat: (seat) => this.fleet.of(seat.id)?.hitch?.to === this.fleet.drift,
    toBoat: (seat) => {
      const helm = this.fleet.of(seat.id)?.boat.helm;
      if (helm) this.boardAt(seat, seat.id, { ...helm, facing: 0 });
    },
    toShore: (seat, why) =>
      this.putAshore(seat, this.returning.landingFor(seat, seat.placed) ?? SPAWN, why),
    letGo: () => {
      for (const ownerId of this.fleet.hitchedTo(this.fleet.drift)) {
        const afloat = this.fleet.of(ownerId);
        delete afloat?.hitch;
        this.showBoat(ownerId);
      }
    },
    changed: () => this.tellCarriers(),
    did: (seat) => this.quest(seat, { type: 'acted', act: 'set-light', count: 1 }),
  });

  /** The whales that travel, and who keeps them company. */
  private readonly pod = new Pod(this.around, {
    now: Date.now,
    kept: (seat, record) => this.roundDone(seat, undefined, record),
    changed: () => this.tellCarriers(),
  });

  /** Who hangs from a glider, and what two or more do together on the beach. */
  private readonly glides = new Glides(this.around, islandSettings.content.glides, {
    now: () => performance.now(),
    isUp: (area) => this.bosses.isUp(area),
    landed: (seat) => {
      this.showPlace(seat);
      this.tellPlace(seat);
    },
    kept: (seat, record) => this.roundDone(seat, undefined, record),
  });

  /** Clothes that help a little, a second rod at the water, and what an animal finds. */
  private readonly kit = new Kit(this.around, {
    now: seconds,
    seed: newSeed,
    waterAt: (x, z) => {
      const water = this.walk.inLava(x, z) ? undefined : this.plainWaterAt(x, z);
      return water && { ...water, ...this.skyOver(x, z) };
    },
    has: (seat, key) => {
      const { content } = islandSettings;
      const power = powerOf(key);
      const book = seat.book.values();
      return power !== undefined && hasPiece(power, content.looks, content, book, this.deeds(seat));
    },
    hasAnimal: (seat) => this.pets.of(seat).along.length > 0,
    keep: (seat, fish, record) => {
      const [caught] = seat.host.landOthers([fish]);
      if (!caught) return undefined;
      const landed = this.keepFish(seat, caught, false);
      this.write(seat, (store, who) => store.dived(who, landed, record));
      this.afterHaul(seat);
      return caught;
    },
    keepBait: (seat, id, record) => {
      const { bait } = seat.bag.keep({ coins: 0, bait: { id, count: 1 } });
      const pay = { coins: 0, xp: 0, bait };
      this.write(seat, (store, who) => store.setQuest(who, record, { counted: true, pay }));
      this.sendBag(seat);
    },
  });
  /** What each boat alone does, sails in the colours of a fish, and races side by side. */
  private readonly boatPlay = new BoatPlay(this.around, {
    now: seconds,
    showSails: (seat) => this.showSails(seat.id),
    acted: (seat) => {
      const boat = this.state.boats.get(seat.id);
      if (boat) boat.acts = (boat.acts + 1) % 256;
    },
  });
  private readonly together = new Together(this.around, islandSettings.content.together, {
    now: seconds,
    hour: () => this.state.hour,
    draw: Math.random,
    kept: (seat, record) => this.roundDone(seat, undefined, record),
  });

  /** The Half-Pint: who sits in one, which layer she is in, and what they found there. */
  private readonly halfPint = new HalfPint(this.around, islandSettings.content.halfPint, {
    now: seconds,
    roomOf: (seat) => this.insides.roomOf(seat),
    isTowed: (seat) => this.ray.tows(seat.id),
    stand: (seat, at, why) => {
      this.putAshore(seat, at, why, at.facing);
      seat.firm = { x: at.x, z: at.z };
      delete seat.onPast;
    },
    board: (seat, ownerId, on) => this.boardAt(seat, ownerId, on),
    carried: (seat) => {
      this.placeAboard(seat);
      this.showPlace(seat);
      this.tellPlace(seat);
    },
    kept: (seat, record, xp) => this.roundDone(seat, { coins: 0, xp }, record),
    hasSuit: (seat, grade) => this.hasSuit(seat, grade),
    nextLevel: (seat) => xpToNext(seat.host.level, islandSettings.content.levels),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });

  /** The six punts on the sea of clouds under the Dangles. */
  private readonly punts = new Punts(this.around, islandSettings.content.punts, {
    now: seconds,
    board: (seat, ownerId, on) => this.boardAt(seat, ownerId, on),
    putAshore: (seat, spot, why) => {
      this.putAshore(seat, spot, why);
      seat.firm = { x: spot.x, z: spot.z };
      delete seat.onPast;
    },
    carried: (seat) => this.placeAboard(seat),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });

  /** Where players were who have just come back, and what the sea before this one had filled. */
  private readonly returning = new Returning(this.around, {
    outside: (seat) => this.outOfDoors(seat),
    swallowed: (seat) => this.swallow.swallowed(seat),
    swallow: (seat, boat) => {
      this.swallow.back(seat, boat);
      seat.putBack = true;
    },
    dived: (seat) => this.halfPint.dived(seat),
    dive: (seat, was) => {
      const isBack = this.halfPint.back(seat, was);
      if (isBack) seat.putBack = true;
      return isBack;
    },
    holds: this.canBeAt,
    wakesFrom: (seat, spot, afloat) => this.hazards.wakesFrom(seat, spot, afloat),
    isLit: (seat) => hasLight(seat) || this.boss.awake,
    isFighting: (seat) => this.inFight(seat) || this.bosses.isHeld(seat.id),
    showBoat: (seat, afloat) => this.launch(seat, afloat),
    put: this.beginAt,
  });
  /** The beds of the large towns, where a visit begins after a longer break. */
  private readonly inns = new Inns(this.around, {
    // The Captains' Cabins of the Sunken Choir are in a room, whose floor holds whatever is sung.
    holds: (seat, spot) =>
      this.canBeAt(seat, spot) ||
      (this.insides.at(spot.x, spot.z) !== undefined &&
        this.walkOf(seat, false).fits(spot.x, spot.z, ROOM_SLACK)),
    isTooCold: (seat, spot) => this.hazards.wakesFrom(seat, spot, false) !== undefined,
    isLit: (seat) => hasLight(seat),
    put: this.beginAt,
  });
  private readonly seaKeeping = new SeaKeeping(
    this.around,
    () => ({
      ...this.boss.filled,
      hart: this.hart.filled.stir,
      ray: this.ray.filled.stir,
      crab: this.crab.filled.stir,
      still: this.still.filled.stir,
      ...this.reach.filled(seconds()),
      lamps: this.lampRound.remaining,
    }),
    (left) => {
      this.boss.add(left);
      this.hart.add({ stir: left.hart, gifted: 0 });
      this.ray.add({ stir: left.ray, gifted: 0 });
      this.crab.add({ stir: left.crab, gifted: 0 });
      this.still.add({ stir: left.still, gifted: 0 });
      this.reach.add(left, seconds());
      this.lampRound.add(left.lamps);
    },
  );

  private readonly lampRound = new LampRound(this.around, seconds, () => this.state.weather, {
    carries: (seat, flame) => {
      const player = this.state.players.get(seat.id);
      if (player) player.flame = flame;
    },
    whole: (seat, wage, record) => this.lampsLit(seat, wage, record),
  });
  /** The rounds of drinks in the Unpaid Bill, over Lashings. */
  private readonly bill = new Bill(this.around, seconds, {
    seed: newSeed,
    roomOf: (seat) => this.insides.roomOf(seat),
    whole: (seat, wage, record) => this.roundDone(seat, wage, record),
  });
  /** The cranes of Lashings, the maps and the chests. */
  private readonly grab = new Grab(this.around, seconds, {
    seed: newSeed,
    wall: () => Date.now() + this.dateShift,
    hour: (seat) => {
      const { week } = islandSettings.content;
      return anHour(week, bandOf(this.weekPlayer(seat), week));
    },
    rod: ({ host: { rodInHand } }) => ({
      strength: rodInHand.stats.strength,
      hauls: rodInHand.gives?.hauls ?? 1,
    }),
    boatOf: ({ aboard }) => aboard && this.fleet.of(aboard.ownerId)?.at,
    pay: (seat, record, won, stock, seed) => this.payGrab(seat, record, won, stock, seed),
    keep: (seat, record) => this.write(seat, (store, who) => store.setQuest(who, record)),
    did: (seat, act) => this.quest(seat, { type: 'acted', act, count: 1 }),
  });
  /** The round of the crown of Stormcrown. A time from before counts for a quest taken since. */
  private readonly ring = new Ring(this.around, 'ring', (seat, mark, quest) =>
    this.quest(seat, { type: 'sailed', course: 'ring', ...(mark && { mark }) }, quest),
  );
  /** And that of the bells of the Sunken Choir. */
  private readonly bells = new Ring(this.around, 'bells', (seat, mark, quest) =>
    this.quest(seat, { type: 'sailed', course: 'bells', ...(mark && { mark }) }, quest),
  );
  /** And that of Soundings, with a rope. */
  private readonly rope = new Ring(this.around, 'rope', (seat, mark, quest) =>
    this.quest(seat, { type: 'sailed', course: 'rope', ...(mark && { mark }) }, quest),
  );
  private readonly arches = new Arches(this.around, (seat, mark) =>
    this.quest(seat, { type: 'sailed', ...(mark && { mark }) }),
  );

  /** Hears a channel, as Colyseus does, but for a page that asks without end. */
  override onMessage(channel: string | number, run: Hears): unknown;
  override onMessage(channel: string | number, shape: object, run: Hears): unknown;
  override onMessage(channel: string | number, ...rest: object[]): unknown {
    const run = rest.at(-1) as Hears;
    const hear = (client: Client, ...said: unknown[]): unknown => {
      if (!isSteady(channel, said[0])) {
        const now = performance.now();
        const budget = this.budgets.get(client) ?? new Budget(ASKS_AT_ONCE, ASKS_A_SECOND, now);
        this.budgets.set(client, budget);
        if (!budget.take(now)) return undefined;
      }
      // In the air there is nothing to do but hold on, and talk.
      if (!FROM_THE_AIR.has(channel) && this.glides.isGliding(client.sessionId)) return undefined;
      return run(client, ...(said as never[]));
    };
    return super.onMessage(channel, ...([...rest.slice(0, -1), hear] as [never, never]));
  }

  override onCreate(): void {
    // A coat that nothing gives stops the room here, and never a catch.
    coatsOf();
    this.walk = walkMapOf(islandSettings.content);
    this.fleet = new Fleet(islandSettings.content, this.walk);
    this.fleet.backs = [
      ...this.daylight.backs,
      ...this.halfPint.backs,
      ...this.lines.backs,
      ...this.harbour.backs,
      ...this.longwhile.backs,
      ...this.ridingBook.backs,
      ...this.punts.backs,
      this.opening.back,
    ];
    this.bell = new Bell(islandSettings.content.bell);
    this.shrine = new Shrine(islandSettings.content.shrine);
    this.shoals = new Shoals(islandSettings.content, this.walk, newSeed);
    this.lights = new Lights(islandSettings.content, newSeed);
    this.lamp = new SnuffedLight(islandSettings.content.isles, islandSettings.content.sea);
    this.sleeper = sleeperOf(islandSettings.content);
    this.insides = this.makeInsides();
    this.slagwater = new Slagwater(islandSettings.content.crust);
    this.bellows = new Bellows(islandSettings.content.breath, this.walk);
    this.shadows = this.makeShadows();
    this.clock.setInterval(() => this.moveShadows(), SHADOW_TICK_MS);
    this.reach = this.makeReach();
    this.clock.setInterval(() => this.reach.tick(seconds()), SHADOW_TICK_MS);
    this.clock.setInterval(() => this.evening.tick(), SHADOW_TICK_MS);
    this.clock.setInterval(() => this.asks.beast.tick(), SHADOW_TICK_MS);
    this.onMessage(ROOM.frost, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.reach.receive(seat, message, seconds());
    });
    this.passers = this.makePassers();
    this.clock.setInterval(() => this.movePassers(), PASSER_TICK_MS);
    this.acts = this.makeActs();
    this.showShoals();
    this.showLight();
    this.setWeather(startWeather(islandSettings.content, newSeed()));
    this.festivals.open();
    this.turnSeason();
    this.clock.setInterval(() => this.unmoved.step(GARDEN_STEP_MS / 1000), GARDEN_STEP_MS);
    this.clock.setInterval(() => {
      this.turnClock(CLOCK_WRITE_MS / 1000);
      this.showShoals();
      this.showLight();
      this.stirMoths();
      this.sinkCaps();
      this.state.beam = this.lamp.burns(this.state.hour);
      this.showSleeper();
      this.clearDocks();
      this.comforts.tick();
      this.dullstone.tick();
      this.gracefall.tick();
      this.candle.tick();
      this.tricks.tick();
      this.offerings.tick();
      this.shore.tick();
      this.lostButton.tick();
      this.digs.tick();
      this.festivals.tick();
      this.daily.tick();
      this.drinks.tick();
      this.cups.tick();
      this.homes.tick();
      this.birds.tick();
      this.pets.tick();
      this.dreams.tick();
      this.market.tick();
      this.state.night = this.market.night;
      this.lampRound.tick();
      this.bill.tick();
      this.grab.tick();
      this.caves.tick();
      this.state.hooks = this.caves.hung;
      this.longCold.tick(CLOCK_WRITE_MS / 1000);
      this.jugs.tick();
      this.storm.tick();
      this.jar.tick();
      this.state.lamps = this.lampRound.burning;
      this.endPast();
      this.shutCracks();
      this.breatheOut();
      this.fillQuarry();
      this.ebb.tick();
      this.copper.tick();
      this.forts.tick();
      this.brushwork.tick();
      this.grove.tick();
      this.halfMade.tick();
      this.drift.tell();
      this.fleeting.tick();
      this.seaEvents.tick();
      this.undertow.tick();
      this.lending.tick();
      this.asks.window.tick();
      this.reach.second(seconds());
      for (const seat of this.seats.values()) {
        this.passAtSea(seat, CLOCK_WRITE_MS / 1000);
        this.seeToTraps(seat);
        this.towOn(seat);
        this.dealWeek(seat);
        this.jobs.deal(seat);
        this.leads.moved(seat);
        // Night may fall round somebody standing still.
        this.questsAt(seat);
        this.temple.moved(seat);
        this.ledges.moved(seat);
        this.waitOn(seat);
        this.rides.tick(seat);
        this.crews.tick(seat);
      }
      this.people.tick(performance.now());
      this.guilds.tick(performance.now());
      this.returning.tick();
    }, CLOCK_WRITE_MS);
    const lookUp = (): void => {
      this.around.run('looking up the switches', () => this.lookUpWords());
      this.people.renew();
      this.around.run('looking for letters', () => this.post.look());
      this.trades.check();
    };
    this.clock.setInterval(lookUp, LOOK_UP_MS);
    lookUp();
    this.clock.setInterval(() => this.words.look(), WORDS_MS);
    this.clock.setInterval(() => this.counts.minute(), COUNT_MS);
    this.clock.setInterval(() => this.firsts.tick(), FIRSTS_MS);
    const statues = (): void => {
      this.around.run('reading the statues', () => this.showStatues());
    };
    this.clock.setInterval(statues, STATUES_MS);
    statues();
    this.onMessage(ROOM.fishing, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      const isCast = (message as { type?: unknown } | undefined)?.type === 'cast';
      if (seat && isCast && this.isCarriedFrom(seat)) return;
      seat?.host.receive(message);
      if (seat?.host.busy) this.acts.casts(seat);
    });
    this.onMessage(ROOM.glide, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.glides.receive(seat, message);
    });
    this.onMessage(ROOM.together, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.together.receive(seat, message);
    });
    this.onMessage(ROOM.kit, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.kit.receive(seat, message);
    });
    this.onMessage(ROOM.play, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.boatPlay.receive(seat, message);
    });
    this.clock.setInterval(() => this.kit.tick(), KIT_TICK_MS);
    this.clock.setInterval(() => this.boatPlay.tick(), PLAY_TICK_MS);
    this.clock.setInterval(() => this.glides.tick(), GLIDES_TICK_MS);
    this.clock.setInterval(() => this.together.watchBall(), GLIDES_TICK_MS);
    this.clock.setInterval(() => this.together.tick(TOGETHER_MS / 1000), TOGETHER_MS);
    this.onMessage(ROOM.move, (client, message: unknown) => this.move(client, message));
    this.onMessage(ROOM.boat, (client, message: unknown) => this.boatRequest(client, message));
    this.onMessage(ROOM.look, (client, message: unknown) => this.setLook(client, message));
    this.onMessage(ROOM.bag, (client, message: unknown) => this.bagRequest(client, message));
    this.onMessage(ROOM.chat, (client, message: unknown) => this.chatRequest(client, message));
    this.onMessage(ROOM.guide, (client, message: unknown) => this.guideRequest(client, message));
    this.onMessage(ROOM.book, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      const request = readBookRequest(message);
      if (!seat || !request) return;
      if (request.type === 'title') this.wearTitle(seat, request.title ?? '');
      this.sendBook(seat);
    });
    this.onMessage(ROOM.finds, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat && readFindsRequest(message) && !this.trades.isTrading(seat)) this.dig(seat);
    });
    this.onMessage(ROOM.hall, (client, message: unknown) => this.hallRequest(client, message));
    this.onMessage(ROOM.quest, (client, message: unknown) => this.questRequest(client, message));
    this.onMessage(ROOM.trap, (client, message: unknown) => this.trapRequest(client, message));
    this.onMessage(ROOM.net, (client, message: unknown) => this.netRequest(client, message));
    this.onMessage(ROOM.bird, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.birds.receive(seat, message);
    });
    this.onMessage(ROOM.asks, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.asks.receive(seat, message);
    });
    this.onMessage(ROOM.pets, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.pets.receive(seat, message);
    });
    this.onMessage(ROOM.bench, (client, message: unknown) => this.benchRequest(client, message));
    this.onMessage(ROOM.altar, (client, message: unknown) => this.altarRequest(client, message));
    this.onMessage(ROOM.week, (client, message: unknown) => this.weekRequest(client, message));
    this.onMessage(ROOM.jobs, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.jobs.receive(seat, message);
    });
    this.onMessage(ROOM.post, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.post.receive(seat, message);
    });
    this.onMessage(ROOM.town, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.inns.receive(seat, message);
    });
    this.onMessage(ROOM.candle, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.candle.receive(seat, message);
    });
    this.onMessage(ROOM.line, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.lines.receive(seat, message);
    });
    this.onMessage(ROOM.harbour, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.harbour.receive(seat, message);
    });
    this.onMessage(ROOM.longwhile, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.longwhile.receive(seat, message);
    });
    this.onMessage(ROOM.glowering, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.glowering.receive(seat, message);
    });
    this.onMessage(ROOM.thunderhearth, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.thunderhearth.receive(seat, message);
    });
    this.onMessage(ROOM.duskquill, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      const request = readSchoolRequest(message);
      if (!seat || !request) return;
      if (request.type === 'ride') this.ridingBook.ride(seat);
      else if (request.type === 'step off') this.ridingBook.stepOff(seat);
      else this.school.receive(seat, request);
    });
    this.onMessage(ROOM.midway, (client, message: unknown) => this.midwayRequest(client, message));
    this.onMessage(ROOM.ember, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.ember.receive(seat, message);
    });
    this.onMessage(ROOM.people, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.people.receive(seat, message);
    });
    this.onMessage(ROOM.trade, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.trades.receive(seat, message);
    });
    this.onMessage(ROOM.guild, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.guilds.receive(seat, message);
    });
    this.onMessage(ROOM.boards, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.boards.receive(seat, message);
    });
    this.onMessage(ROOM.word, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.words.receive(seat, message);
    });
    this.onMessage(ROOM.note, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.notes.receive(seat, message);
    });
    this.onMessage(ROOM.act, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.acts.receive(seat, message);
    });
    this.onMessage(ROOM.shrine, (client, message: unknown) => this.shrineRequest(client, message));
    this.onMessage(ROOM.bell, (client, message: unknown) => this.bellRequest(client, message));
    this.onMessage(ROOM.isle, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (!seat) return;
      const strike = readAnvilRequest(message);
      if (strike) this.strikeAnvil(seat, strike.anvil);
      const request = readIsleRequest(message);
      if (!request) return;
      if (request.type === 'light') this.lightLamp(seat);
      else if (request.type === 'climb') {
        if (onSeaMap(seat.inside)) this.moveBetween(seat, undefined);
      } else if (seat.inside === 'hold') this.setHoldLamp(seat, request.lit);
    });
    this.onMessage(ROOM.hands, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.stopclock.receive(seat, message);
    });
    this.onMessage(ROOM.scales, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.weighhouse.receive(seat, message);
    });
    this.onMessage(ROOM.stuck, (client) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.unstuck.receive(seat);
    });
    this.onMessage(ROOM.shore, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.shore.receive(seat, message);
    });
    this.onMessage(ROOM.comforts, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.comforts.receive(seat, message);
    });
    this.onMessage(ROOM.festival, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.festivals.receive(seat, message);
    });
    this.onMessage(ROOM.daily, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.daily.receive(seat, message);
    });
    this.onMessage(ROOM.toys, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.toys.receive(seat, message);
    });
    this.onMessage(ROOM.draughts, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.draughts.receive(seat, message);
    });
    this.clock.setInterval(() => this.draughts.tick(), DRAUGHTS_MS);
    this.onMessage(ROOM.drinks, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.drinks.receive(seat, message);
    });
    this.onMessage(ROOM.rods, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) {
        this.rodWorks.receive(seat, message, (door) => this.offerings.lay(seat, door));
      }
    });
    this.onMessage(ROOM.tackle, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.tackle.receive(seat, message);
    });
    this.onMessage(ROOM.pour, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.jugs.receive(seat, message);
    });
    this.onMessage(ROOM.jar, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.jar.receive(seat, message);
    });
    this.clock.setInterval(() => this.choir.tick(), CHOIR_TICK_MS);
    this.clock.setInterval(() => this.draught.tick(), 1000);
    this.clock.setInterval(() => this.dangles.tick(), DANGLES_TICK_MS);
    this.onMessage(ROOM.punt, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.punts.receive(seat, message);
    });
    this.onMessage(ROOM.dangles, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.dangles.receive(seat, message);
    });
    this.onMessage(ROOM.choir, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (!seat || this.draught.receive(seat, message)) return;
      this.choir.receive(seat, message, seconds());
    });
    this.onMessage(ROOM.storm, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.storm.receive(seat, message);
    });
    this.onMessage(ROOM.temple, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.temple.receive(seat, message);
    });
    this.onMessage(ROOM.ledges, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.ledges.receive(seat, message);
    });
    this.onMessage(ROOM.unlanded, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.unlanded.receive(seat, message);
    });
    this.onMessage(ROOM.late, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.late.receive(seat, message);
    });
    this.onMessage(ROOM.swallow, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.swallow.receive(seat, message);
    });
    this.onMessage(ROOM.halfPint, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.halfPint.receive(seat, message);
    });
    this.onMessage(ROOM.door, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.insides.receive(seat, message);
    });
    this.onMessage(ROOM.caves, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.caves.receive(seat, message);
      this.state.hooks = this.caves.hung;
    });
    this.onMessage(ROOM.cups, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.cups.receive(seat, message);
    });
    this.onMessage(ROOM.within, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (!seat) return;
      this.homes.receive(seat, message);
      this.dreams.receive(seat, message);
    });
    this.onMessage(ROOM.lamps, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (!seat) return;
      this.lampRound.receive(seat, message);
      this.state.lamps = this.lampRound.burning;
    });
    this.onMessage(ROOM.daylight, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.daylight.receive(seat, message);
    });
    this.onMessage(ROOM.bill, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.bill.receive(seat, message);
    });
    this.onMessage(ROOM.grab, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.grab.receive(seat, message);
    });
    this.onMessage(ROOM.crews, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.crews.receive(seat, message);
    });
    this.onMessage(ROOM.round, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.round.receive(seat, message);
    });
    this.onMessage(ROOM.wardrobe, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.wardrobe.receive(seat, message);
    });
    this.onMessage(ROOM.stalls, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.stalls.receive(seat, message);
    });
    this.onMessage(ROOM.market, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.market.receive(seat, message);
    });
    this.state.night = this.market.night;
    this.onMessage(ROOM.swap, (client, message: unknown) => this.swapRequest(client, message));
    this.tellCarriers();
    this.clock.setInterval(() => this.carryAll(), CARRIERS_TICK_MS);
    this.clock.setInterval(() => this.tellCarriers(), CARRIERS_TOLD_MS);
    this.boss = this.makeBoss();
    this.hart = this.makeHart();
    this.ray = this.makeRay();
    this.crab = this.makeCrab();
    this.still = this.makeStill();
    this.bosses = new Bosses([this.boss, this.hart, this.ray, this.crab, this.still]);
    this.hazards.start();
    this.clock.setInterval(
      () => this.hazards.tick(HAZARD_TICK_MS / 1000, seconds()),
      HAZARD_TICK_MS,
    );
    this.onMessage(ROOM.hazard, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.hazards.receive(seat, message);
    });
    this.clock.setInterval(() => {
      this.bosses.tick(seconds());
      this.trades.fought();
    }, BOSS_TICK_MS);
    this.onMessage(ROOM.boss, (client, message: unknown) =>
      this.boss.request(client.sessionId, message, seconds()),
    );
    this.onMessage(ROOM.hart, (client, message: unknown) =>
      this.hart.request(client.sessionId, message, seconds()),
    );
    this.onMessage(ROOM.ray, (client, message: unknown) =>
      this.ray.request(client.sessionId, message, seconds()),
    );
    this.onMessage(ROOM.crab, (client, message: unknown) =>
      this.crab.request(client.sessionId, message, seconds()),
    );
    this.onMessage(ROOM.still, (client, message: unknown) =>
      this.still.request(client.sessionId, message, seconds()),
    );
    this.hunts = this.makeHunts();
    this.fleet.alsoOff = (boat, at) => this.hunts.keepOff(boat, at, seconds());
    this.night = this.makeNight();
    this.clock.setInterval(() => {
      this.hunts.tick(seconds());
      this.night.tick(seconds());
    }, BOSS_TICK_MS);
    this.onMessage(ROOM.night, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.night.receive(seat, message, seconds());
    });
    this.onMessage(ROOM.hunt, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) this.hunts.request(seat, message, seconds());
    });
    this.onMessage(ROOM.clock, (client, message: unknown) => this.changeClock(client, message));
    const tend = (): void =>
      this.around.run('keeping what a sea has filled', () => this.seaKeeping.tend());
    this.clock.setInterval(tend, SEA_WRITES_MS);
    tend();
    if (islandSettings.devTools) this.playtest = this.makePlaytest();
    if (islandSettings.devTools) this.placeTests = this.makePlaceTests();
  }

  /**
   * Before joining, over the matchmaking request: whoever is signed in on
   * this browser, with a player set up. Others are turned away, except on a
   * development server, where they join as stand-ins.
   */
  static override async onAuth(
    _token: string,
    _options: unknown,
    context: AuthContext,
  ): Promise<Joiner> {
    const { signIn, store } = islandSettings;
    if (!signIn || !store) return {};
    // Another site must not take a seat with this browser's sign-in.
    const origin = context.headers.get('origin');
    if (origin !== null && !signIn.trusts(origin)) throw new ServerError(403, 'Not from here');
    const session = await signIn.auth.api.getSession({ headers: context.headers });
    if (session) {
      const standing = await store.signedIn(session.user.id, true);
      if (standing.state === 'ready') {
        if (!savedLook(standing.player.look, islandSettings.content.looks)) {
          throw new ServerError(403, 'Make your character first');
        }
        // A seat that is booked and not taken still fills a room, and a full one opens another.
        if (!bookings.take(standing.accountId)) throw new ServerError(429, 'Wait a moment');
        await refuseHeld(store, standing.player.id);
        const noCrates = shutsCrates(islandSettings.noCratesIn, context.headers);
        return { playerId: standing.player.id, noCrates };
      }
      throw new ServerError(
        403,
        standing.state === 'none'
          ? 'Choose who you play first'
          : 'Finish setting up your player first',
      );
    }
    if (islandSettings.devTools) {
      return { noCrates: shutsCrates(islandSettings.noCratesIn, context.headers) };
    }
    throw new ServerError(401, 'Sign in first');
  }

  override async onJoin(
    client: Client,
    options?: { look?: unknown; devKey?: unknown; opening?: unknown },
    joiner?: Joiner,
  ): Promise<void> {
    const saved = await this.seatPlayer(client, joiner?.playerId, options?.devKey);
    const taken = new Set<string>();
    for (const player of this.state.players.values()) taken.add(player.name);
    // A signed-in player looks as they saved. A stand-in brings its look.
    const looks = islandSettings.content.looks;
    const look: CharacterLook =
      savedLook(saved?.look, looks) ?? readLook(options?.look, looks) ?? looks.starting;
    const standIn = joiner?.standIn ?? !joiner?.playerId;
    const player = new PlayerState();
    // A signed-in player has their own name, which nobody else has. A
    // stand-in gets a made-up one.
    player.name = saved?.name ?? pickName((below) => randomInt(0, below), taken);
    player.look = JSON.stringify(look);
    player.x = SPAWN.x;
    player.z = SPAWN.z;
    player.facing = SPAWN.facing;
    this.state.players.set(client.sessionId, player);

    // Messages go to whichever connection the player has now: after a
    // reconnection it is a new one. While dropped there is none, and nothing is sent.
    const id = client.sessionId;
    const content = islandSettings.content;
    const book = new Map((saved?.book ?? []).map((record) => [record.fishId, record]));
    const catchesOf = (fishId: string): number => book.get(fishId)?.catches ?? 0;
    const quests = new Quests(content, newSeed, saved);
    quests.owner = joiner?.playerId ?? String(options?.devKey ?? id);
    const guildThings = new Set(saved?.social.guildThings);
    const guildPoints = saved?.social.guildPoints ?? 0;
    const bosses = (saved?.bosses ?? []).map((record) => ({ ...record }));
    const hunts = (saved?.hunts ?? []).map((record) => ({ ...record }));
    const titleDeeds = {
      level: levelAt(saved?.xp ?? 0, content.levels).level,
      quests: quests.done,
      places: quests.places,
      brought: quests.broughtTo,
      cup: Number(saved?.quests.find(({ quest }) => quest === CUPS_RECORD)?.found[0] ?? 0),
      homes: saved?.quests.find(({ quest }) => quest === HOMES_RECORD)?.found.length ?? 0,
      evenings: eveningsOf(saved?.quests),
      pod: podMinutes(saved?.quests),
      glides: glidesOf(content.glides, saved?.quests).length,
      chases: chaseWins(saved?.quests),
      together: togetherOf(saved?.quests).done,
      lost: quests.gotAwayCount,
      firsts: readFirsts(saved?.quests.find(({ quest }) => quest === FIRSTS_RECORD)).size,
      dreams: saved?.quests.find(({ quest }) => quest === DREAMS_RECORD)?.found.length ?? 0,
      quickLamps: isQuick(
        content.lamps,
        readLampRecord(saved?.quests.find(({ quest }) => quest === LAMPS_RECORD)).best,
      ),
      rounds: readBillRecord(saved?.quests.find(({ quest }) => quest === BILL_RECORD)).rounds,
      guild: [...guildThings],
      guildPoints,
      ...crewDeeds(content, saved?.quests),
      bosses: bossDeeds(bosses, content.bosses),
      hunts: huntDeeds(hunts),
    };
    if (saved?.title && titleEarned(saved.title, content, catchesOf, titleDeeds))
      player.title = saved.title;
    const bag = new Bag(content, saved, catchesOf);
    // Charms and bobbers earned before there were any, or before a change to what earns them.
    const finds = new Finds(content, this.walk, newSeed, saved?.sea);
    const hall = new Hall(content, saved?.hall, catchesOf);
    const traps = new Traps(content, this.walk, newSeed, saved?.trapsOut);
    const worn = saved?.net && bag.ownsMade('net', saved.net) ? saved.net : null;
    const nets = new Nets(content, newSeed, worn);
    player.net = nets.worn ?? '';
    const altar = new Altar(content, saved);
    const week = new Week(content, saved?.week, saved?.cards);
    const deeds = { chests: finds.chests, cards: week.cards, ...titleDeeds };
    const earned = [...bag.earn(book.values(), deeds), ...hall.earn(book.values(), deeds)];
    player.bobber = bag.gear.bobber;
    // What they found, own or finished before there was XP in it pays now, and quietly.
    const visited = chartOf(content.sea, saved?.visited ?? []);
    const findings = new Findings(content, saved?.quests);
    const owed = findings.take({ visited, rods: bag.rodIds, caught: book.keys() });
    // A rod saved before there was a shop, but never bought, goes back on the rack.
    const first = content.rods[0];
    const progress = saved && {
      ...saved,
      xp: saved.xp + (owed?.xp ?? 0),
      rodId: bag.owns(saved.rodId) || !first ? saved.rodId : first.id,
    };
    player.rod = progress?.rodId ?? first?.id ?? '';
    player.glow = altar.shownOn(player.rod);
    const watch = new Watch(saved?.social.watch);
    this.rodWorks.bring(id, saved?.quests);
    this.tackle.bring(id, saved?.quests);
    player.gilt = this.tackle.isGilded(id, player.rod);
    if (content.rods.find((rod) => rod.id === player.rod)?.gives?.heads) {
      player.head = this.tackle.head(id) ?? '';
    }
    const host = new FishingHost({
      content: islandSettings.content,
      send: (message: ServerMessage) => {
        if (message.type === 'missed') this.counts.missed();
        if (message.type === 'result' && message.outcome === 'escaped' && !message.splice) {
          this.gotAway(id);
        }
        this.clients.getById(id)?.send(ROOM.fishing, message);
      },
      later: (task, ms) => {
        const timer = setTimeout(task, ms);
        return () => clearTimeout(timer);
      },
      now: () => performance.now(),
      seed: newSeed,
      lands: (x, z, facing) =>
        this.seats.get(id)?.aboard
          ? this.halfPint.lands(this.seats.get(id))
          : (this.reach.lands(this.seats.get(id), x, z, facing) ??
            this.deep.lands(this.seats.get(id), x, z) ??
            this.ember.lands(x, z, facing)),
      runsOn: (from, to) => this.walk.runsOn(from, to),
      waterAt: (x, z, from, power) => {
        // Out of the Half-Pint a line goes down in the layer that she is in, and nowhere else.
        const under = this.halfPint.water(this.seats.get(id));
        if (under) {
          const { weather, season } = this.state;
          return { ...under, time: timeOfDay(this.state.hour), weather, season };
        }
        // And out of a punt it comes down in the cloud.
        const cloud = this.punts.water(this.seats.get(id), x, z);
        if (cloud === null) return undefined;
        if (cloud) {
          const { weather, season } = this.state;
          return { ...cloud, time: timeOfDay(this.state.hour), weather, season };
        }
        const { weather, season } = this.state;
        const first = this.opening.water(this.seats.get(id), { x, z }, { weather, season });
        if (first !== undefined) return first ?? undefined;
        const mapped = this.mappedWater(x, z);
        if (!mapped || !this.walk.castReaches(from.x, from.z, x, z)) return undefined;
        // The pool in the Swallow may hold a sea that she passed.
        const found = this.swallow.water(mapped);
        // Nothing bites in the Unquiet Night but what is dreamt.
        if (Night.isIn(x, z)) return undefined;
        // Behind his eyelid it is whatever its player whispered to him.
        const dream = this.walk.poolAt(x, z)?.dreamt && this.dreams.water(id);
        if (this.walk.poolAt(x, z)?.dreamt && !dream) return undefined;
        const hunted = this.hunts.water(this.seats.get(id), x, z, seconds());
        const { isles, hold } = islandSettings.content;
        const lit = this.seats.get(id)?.lampOut !== true;
        const own = this.caves.water(
          id,
          holdWater(hold, waterNow(isles, found, this.state.hour, this.state.weather), lit),
        );
        const breathed = this.bellows.water(own, { x, z }, this.state.hour);
        if (!breathed) return undefined;
        const capped = this.caps.water(breathed, from, seconds());
        const byLamp = this.candle.water(this.seats.get(id), capped);
        const lowered = this.restWater(this.cloakroom.water(id, byLamp), x, z, this.seats.get(id));
        if (!lowered) return undefined;
        const crusted = this.slagwater.water(lowered, { x, z }, this.state.hour);
        const iced = this.reach.water(
          this.seats.get(id),
          crusted,
          { x, z },
          this.flight,
          seconds(),
        );
        const sunk = this.deep.water(this.seats.get(id), iced, from, power);
        const depth = this.deep.costs(this.seats.get(id), from, power);
        const plain = this.ember.water(this.seats.get(id), sunk, from, power);
        if (!plain) return undefined;
        const water = this.choir.water(
          this.dangles.water(
            this.temple.water(id, this.storm.water(this.jugs.water(plain, x), x, z)),
            x,
            z,
          ),
          x,
          z,
        );
        // A bobber on the deck of the boat it was cast from is not in the water.
        const aboard = this.seats.get(id)?.aboard;
        if (aboard && this.fleet.covers(aboard.ownerId, x, z)) return undefined;
        const moving = this.watersOf(x, z, aboard?.ownerId);
        if (moving === null || !this.weighhouse.holds(id, water)) return undefined;
        if (!this.daylight.holds(water.habitat)) return undefined;
        // The floor of a room that the bell has emptied is no water.
        if (this.walk.poolAt(x, z)?.drains && this.bell.holds(seconds())) return undefined;
        const wake =
          this.cups.wake(id, x, z) ??
          (found.area === islandSettings.content.bell.area
            ? this.homes.light(id, x, z)
            : undefined);
        const sooner = this.soonerAt(x, z, { ...water, ...moving });
        if (wake) sooner.wait = Math.min(sooner.wait ?? 1, wake.wait);
        // Where they have lit the lamps of the Streets, fish find the bait.
        const { quarters } = islandSettings.content.choir;
        const told = this.seats.get(id)?.quests.done.includes(quarters.quest);
        if (told && water.habitat === quarters.habitat) {
          sooner.wait = Math.min(sooner.wait ?? 1, quarters.wait);
        }
        // And where one of theirs burns, fish are calmer on their line.
        const calms =
          water.habitat === quarters.habitat
            ? this.draught.calms(this.seats.get(id), x, z)
            : undefined;
        const read = this.lending.wait(this.seats.get(id), water, { x, z });
        if (read !== undefined) sooner.wait = Math.min(sooner.wait ?? 1, read);
        if (dream && dream.wait !== undefined) sooner.wait = dream.wait;
        const whole: Water = {
          ...water,
          ...moving,
          ...(wake && { area: wake.area, habitat: wake.habitat }),
          ...(dream && { area: dream.area, habitat: dream.habitat }),
          time: timeOfDay(this.state.hour),
          weather: this.state.weather,
          season: this.state.season,
          ...sooner,
          ...(calms && { calms }),
          ...this.quarterholm.over(id, { ...water, ...sooner }, seconds()),
          ...this.longwhile.shut(water, { x, z }),
          past: this.bell.rings(seconds()),
          awake: [...this.harbour.awake, ...this.longwhile.awake],
          borrowed: {
            ...placeSky(islandSettings.content.sea, x, z, this.state),
            ...strayOver(STRAYS, x, z, Date.now() / 1000)?.lends,
            ...this.stopclock.lends(id, water),
            ...(this.reach.wait(water.area, seconds()) && { weather: 'aurora' as const }),
          },
          ...this.shadowFor(id, water, x, z),
          ...this.orchard.under(x, z, seconds(), sooner.wait),
          ...markWater(x, z, sooner.wait),
          ...this.pod.water({ ...water, ...hunted }, x, z, sooner.wait),
          ...this.comforts.water(x, z, sooner.wait),
          ...(depth && { depth }),
          ...hunted,
        };
        const lying = whole.hunt ? undefined : this.rodWorks.at(x, z);
        if (lying) {
          whole.wait = Math.min(whole.wait ?? 1, lying.wait);
          if (lying.coat) whole.gift = lying.coat;
          if (lying.luck) whole.temporaryLuck = (whole.temporaryLuck ?? 1) * lying.luck;
        }
        const cold = isCold(whole.area, this.state.season);
        const merry = whole.hunt ? 1 : companyAt(this.seats.values(), id, cold);
        if (merry < 1) whole.wait = (whole.wait ?? 1) * merry;
        const band = whole.hunt ? 1 : bandAt(this.seats.values(), id);
        const beside = whole.hunt ? 1 : this.seaEvents.beside(this.seats.get(id));
        if (band * beside > 1) whole.band = band * beside;
        const { luck } = this.seaEvents;
        if (luck > 1) whole.temporaryLuck = (whole.temporaryLuck ?? 1) * luck;
        // The cove and the hearth under the great rod, while they are struck, and the tongs over the lava.
        const struck = this.thunderhearth.over(this.seats.get(id), whole);
        if (struck.luck > 1) whole.temporaryLuck = (whole.temporaryLuck ?? 1) * struck.luck;
        if (struck.held) whole.held = true;
        const kept = this.ledges.water(this.seats.get(id), whole);
        const blown = hunted ? kept : this.late.water(this.seats.get(id), kept, { x, z });
        if (!blown) return undefined;
        const all: Water = {
          ...blown,
          ...this.passerFor(id, blown, x, z),
          ...this.aboutFor(blown, x, z),
          ...coatPlace(islandSettings.content.sea, blown.habitat, x, z),
          ...this.comingTo(id, blown),
        };
        return { ...all, ...this.unlanded.water(this.seats.get(id), all) };
      },
      slides: (water, from, waits) => {
        if (!isLodeWater(LODESTONE, water)) return undefined;
        const spot = lodeSlide(LODESTONE, from, waits);
        return { spot, habitat: lodeWater(LODESTONE, water, spot).habitat };
      },
      posts: (x, z) => {
        const seat = this.seats.get(id);
        if (!seat?.quests.expects({ type: 'posted', x, z })) return undefined;
        return () => {
          this.quest(seat, { type: 'posted', x, z });
          return 'It is in the net.';
        };
      },
      show: (sight) => this.show(id, sight),
      holding: () => this.hunts.hasLine(id),
      bagFull: () => bag.full,
      bagRoom: () => bag.room,
      since: () => bag.pouch.since,
      held: () => {
        if (this.isTradingAt(id)) return 'Finish your trade first.';
        const inside = this.seats.get(id)?.inside;
        if (inside && !onSeaMap(inside)) return 'There is nothing to cast into in here.';
        const { x, z } = this.seats.get(id)?.placed ?? SPAWN;
        const kept = this.bosses.holds(x, z);
        if (kept) return kept;
        const seat = this.seats.get(id);
        const dives = seat && this.swallow.holdsLine(seat);
        if (dives) return dives;
        const under = seat && this.halfPint.holdsLine(seat);
        if (under) return under;
        const out = seat && this.hazards.noCast(seat);
        if (out) return out;
        const aboard = this.seats.get(id)?.aboard;
        if (!aboard || !this.fleet.underWay(aboard.ownerId, performance.now())) return undefined;
        return 'Wait for the boat to stop before you cast.';
      },
      standing: () => {
        const seat = this.seats.get(id);
        if (seat) this.carryOn(seat);
        return seat?.placed ?? SPAWN;
      },
      owns: (rodId) => bag.owns(rodId) && !this.isTradingAt(id),
      loadout: () => bag.loadout,
      pet: () => this.pets.gives(id),
      clothes: () => this.kit.gives(id),
      enchants: (rodId) => altar.on(rodId),
      kept: (rodId) => this.rodWorks.of(id, rodId),
      keep: (rodId, kept) => this.rodWorks.keep(id, rodId, kept),
      beside: (half) => besideAt(this.seats.values(), id, half, (a, b) => this.apart(a, b)),
      lent: () => this.tackle.lent(id),
      head: () => this.tackle.head(id),
      asked: () => this.seats.get(id)?.quests.wanted ?? [],
      others: ({ x, z }, water, metres) => watersNear(this.walk, { x, z }, water, metres),
      loads: (most) => {
        const seat = this.seats.get(id);
        return seat ? this.shots.load(seat, most) : 0;
      },
      fired: (count) => {
        const seat = this.seats.get(id);
        if (seat) this.shots.fired(seat, count);
      },
      leave: (rodId, leaves, spot) => {
        // Not in a dream, which is one player's, nor in what sails or walks away from under it.
        const pool = this.walk.poolAt(spot.x, spot.z);
        if (pool?.dreamt || this.seats.get(id)?.inside) return false;
        if (!this.walk.waterAt(spot.x, spot.z)) return false;
        this.rodWorks.leave(id, rodId, leaves, spot);
        return true;
      },
      owedCoat: (water) => {
        const owes = bosses.find(({ coated }) => coated > 0);
        const coat = content.bosses.find(({ id: one }) => one === owes?.boss)?.coat;
        if (owes && coat) return { coat, boss: owes.boss };
        const charged = this.tricks.owedCoat(id, water) ?? this.lending.owedCoat(id, water);
        return charged === undefined ? undefined : { coat: charged };
      },
      baitTaken: (baitId) => this.baitTaken(id, baitId),
      lost: (loss) => {
        const seat = this.seats.get(id);
        if (!seat) return;
        this.unlanded.lost(seat, loss);
        if (loss.how === 'missed') this.firsts.did(seat, 'missed');
      },
      save: (change: Change) => this.save(id, change),
      watch: this.counts.beside(watch),
      ...(progress && { progress }),
    });
    const wasAt = saved?.guideStep ?? 0;
    const begins = beginsAt(content.guide, wasAt, {
      isNew: this.opening.isNew(saved),
      showsBoat: options?.opening === true,
    });
    const isRowed = stepInGuide(content.guide, begins)?.aboard === true;
    const seat: Seat = {
      id,
      host,
      watch,
      bag,
      hall,
      placed: { ...SPAWN, at: performance.now() },
      toldAt: 0,
      saving: Promise.resolve(),
      deeds: Promise.resolve(),
      standIn,
      canRemake: saved?.canRemake ?? false,
      blocks: saved ? [...saved.blocks] : [],
      alsoLimited: saved?.social.alsoLimited ?? false,
      guideStep: settledGuide(content.guide, begins, (rodId) => bag.owns(rodId)),
      ...(isRowed && {
        rowed: {
          ...(begins === wasAt && { again: true as const }),
          ...(saved?.knowsWay && { knows: true as const }),
        },
      }),
      book,
      visited,
      finds,
      quests,
      findings,
      guildThings,
      noCrates: joiner?.noCrates === true,
      guildPoints,
      bosses,
      hunts,
      traps,
      nets,
      bed: new Bed(content, saved?.bed),
      altar,
      week,
      ...(saved && { playerId: saved.id, accountId: saved.accountId }),
    };
    this.seats.set(id, seat);
    // Before the quests are told: the jobs among them are the crews' to say.
    this.crews.arrived(seat, saved?.quests);
    this.round.arrived(seat, saved?.quests);
    this.settleRods(seat);
    host.start();
    if (owed) this.keepFindings(seat, owed);
    this.give(seat, earned);
    this.sendBag(seat);
    this.sendBook(seat);
    this.sendBlocked(seat);
    this.sendGuide(seat);
    this.sendChart(seat);
    this.sendFinds(seat);
    this.sendQuests(seat);
    this.sendBell(seat);
    this.sendBosses(seat);
    this.sendTraps(seat);
    this.ember.tell(seat);
    this.sendWeek(seat);
    this.tellHall(seat, { type: 'doors', open: hall.open });
    if (saved && seat.guideStep !== saved.guideStep) this.saveGuide(seat);
    this.people.arrived(seat, saved?.social.privacy ?? PRIVACY);
    this.trades.arrived(seat, saved?.social.madeAt ?? Date.now());
    this.stalls.arrived(seat);
    this.guilds.arrived(seat, saved?.social.guildId);
    this.words.arrived(seat);
    this.counts.arrived(seat);
    this.arches.arrived(seat, saved?.quests);
    this.ring.arrived(seat, saved?.quests);
    this.bells.arrived(seat, saved?.quests);
    this.rope.arrived(seat, saved?.quests);
    this.stopclock.arrived(seat, saved?.quests);
    this.weighhouse.arrived(seat, saved?.quests);
    this.comforts.arrived(seat, saved?.quests);
    this.dullstone.arrived(seat, saved?.quests);
    this.candle.arrived(seat, saved?.quests);
    this.tricks.arrived(seat, saved?.quests);
    this.offerings.arrived(seat, saved?.quests);
    this.shore.arrived(seat, saved?.quests);
    this.lostButton.arrived(seat, saved?.quests);
    this.digs.arrived(seat, saved?.quests);
    this.grove.arrived(seat, saved?.quests);
    this.halfMade.arrived(seat, saved?.quests);
    this.fleeting.arrived(seat, saved?.quests);
    this.seaEvents.arrived(seat, saved?.quests);
    this.enough.arrived(seat, saved?.quests);
    this.lending.arrived(seat, saved?.quests);
    this.school.arrived(seat, saved?.quests);
    // After what was saved of the small places is read, or a page that comes back hears of nothing kept.
    this.sendMidway(seat);
    this.cloakroom.arrived(seat, saved?.quests);
    this.festivals.arrived(seat, saved?.quests);
    this.daily.arrived(seat, saved?.quests);
    this.drinks.arrived(seat, saved?.quests);
    this.late.arrived(seat, saved?.quests);
    this.unlanded.arrived(seat, saved?.quests, saved?.lost);
    this.rodWorks.arrived(seat);
    this.tackle.arrived(seat);
    this.hunts.arrived(seat);
    this.cups.arrived(seat, saved?.quests);
    this.homes.arrived(seat, saved?.quests);
    this.birds.arrived(seat, saved?.quests);
    this.dreams.arrived(seat, saved?.quests);
    this.temple.arrived(seat, saved?.quests);
    this.market.greet(seat);
    this.dangles.greet(seat);
    this.lampRound.arrived(seat, saved?.quests);
    this.bill.arrived(seat, saved?.quests);
    this.grab.arrived(seat, saved?.quests);
    this.daylight.arrived(seat, saved?.quests);
    this.pod.arrived(seat, saved?.quests);
    this.glides.arrived(seat, saved?.quests);
    this.pike.arrived(seat, saved?.quests);
    this.draught.arrived(seat, saved?.quests);
    this.lines.greet(seat);
    this.harbour.greet(seat);
    this.longwhile.greet(seat);
    this.thunderhearth.greet(seat);
    this.glowering.arrived(seat, saved?.quests);
    this.duskquill.greet(seat);
    this.school.greet(seat);
    this.kit.arrived(seat, saved?.quests);
    this.boatPlay.arrived(seat, saved?.quests);
    this.together.arrived(seat, saved?.quests);
    this.toys.arrived(seat, saved?.quests);
    this.draughts.greet(seat);
    this.halfPint.arrived(seat, saved?.quests);
    this.caves.arrived(seat, saved?.quests);
    this.asks.arrived(seat, saved?.quests);
    this.pets.arrived(seat, saved?.pets);
    this.jobs.arrived(seat, saved?.jobs);
    this.post.arrived(seat);
    this.firsts.arrived(seat, saved?.quests);
    // Whoever is still being rowed in is nowhere else, whoever calls them.
    const isBack = isRowed || (!joiner?.near && this.returning.back(seat, saved?.whereabouts));
    if (joiner?.near && !isRowed) this.putNear(seat, joiner.near);
    this.rides.arrived(seat);
    this.inns.arrived(seat, saved?.inn, !joiner?.near && !isBack);
    if (isRowed) this.boardAt(seat, this.opening.back.id, this.opening.sits);
    this.keepForFriends();
  }

  /** Puts down a player who came to join a friend: at the landing nearest them of those they know. */
  private putNear(seat: Seat, friendId: string): void {
    const friend = [...this.seats.values()].find(({ playerId }) => playerId === friendId);
    const { sea } = islandSettings.content;
    // From indoors no distance is measured: the hall is far off on the same map.
    const at = friend && (this.outOfDoors(friend) ?? friend.placed);
    const landing =
      at &&
      this.fleet.landingNear(at.x, at.z, (dock) =>
        seat.visited.includes(placeAt(sea, dock.x, dock.z)?.id ?? ''),
      );
    if (landing) seat.placed = { ...seat.placed, x: landing.x, z: landing.z };
    this.showPlace(seat);
    this.tellPlace(seat);
    if (friend) this.people.came(seat, friend);
  }

  /** Whether they are on something that goes by itself, from which no line goes out. */
  private isCarriedFrom(seat: Seat): boolean {
    return (
      this.lines.isChased(seat) ||
      this.harbour.carries(seat) ||
      this.longwhile.carries(seat) ||
      this.ridingBook.carries(seat)
    );
  }

  /** Where on the sea somebody is who is in a room of any kind. Nothing for somebody who is out. */
  private outOfDoors(seat: Seat): { x: number; z: number } | undefined {
    return (
      this.wayOut(seat) ??
      this.swallow.outside(seat) ??
      this.halfPint.outside(seat) ??
      this.punts.outside(seat) ??
      this.lines.outside(seat) ??
      this.harbour.outside(seat) ??
      this.longwhile.outside(seat) ??
      this.ridingBook.outside(seat) ??
      this.insides.outside(seat)
    );
  }

  /** Before the way in to the hall, the grotto, the hold or the Bellows that a player is in. */
  private wayOut({ inside }: Seat): { x: number; z: number } | undefined {
    if (!inside) return undefined;
    const { aquarium, altar, hold, breath } = islandSettings.content;
    if (inside === 'hold') return hold.out;
    if (inside === 'bellows') return breath.out;
    return inside === 'grotto' ? altar.way : aquarium.doors;
  }

  /** The last places are kept for friends: past that, matchmaking sends nobody else here. */
  private keepForFriends(): void {
    const full = this.clients.length >= islandSettings.strangers;
    if (full === this.isKept) return;
    this.isKept = full;
    this.around.run('keeping places for friends', () => this.setPrivate(full));
  }
  private isKept = false;

  /** What players do with their hands: any emote, but one with a tool in it only once the tool is theirs. */
  private makeActs(): Acts {
    return new Acts(
      this.around,
      (seat, emote) => this.didEmote(seat, emote),
      (seat, earn) => isEarned(earn, islandSettings.content, seat.book.values(), this.deeds(seat)),
      (seat) => this.hazards.warm(seat),
      (spot) => !spot.startsWith(LONG_BENCH_SEAT) || this.halfMade.isFinished('long-bench'),
    );
  }

  private lookAround(): Around {
    const room = this;
    return {
      get roomId() {
        return room.roomId;
      },
      get content() {
        return islandSettings.content;
      },
      get store() {
        return islandSettings.store;
      },
      get social() {
        return room.social;
      },
      get devTools() {
        return islandSettings.devTools;
      },
      get fleet() {
        return room.fleet;
      },
      get walk() {
        return room.walk;
      },
      get appeals() {
        return islandSettings.appeals;
      },
      isOffBoards: (seat) => this.words.isOffBoards(seat),
      hold: (seat, message) => {
        this.clients.getById(seat.id)?.send(ROOM.word, message);
        this.close(seat.id, CLOSE_HELD);
      },
      isOff: (name) => this.off.has(name),
      seats: () => this.seats.values(),
      seat: (id) => this.seats.get(id),
      player: (id) => this.state.players.get(id),
      send: (seat, channel, message) => this.clients.getById(seat.id)?.send(channel, message),
      write: (seat, run) => this.write(seat, run),
      apart: (a, b) => this.apart(a, b),
      isTrading: (seat) => this.trades.isTrading(seat),
      isLimited: (seat) =>
        (seat.watch.limited || seat.alsoLimited === true) && !this.off.has('limits'),
      isAtHelm: ({ id, aboard }) => {
        const helm = aboard?.ownerId === id ? this.fleet.of(id)?.boat.helm : undefined;
        if (!aboard || !helm) return false;
        return Math.hypot(aboard.on.x - helm.x, aboard.on.z - helm.z) < STIRS;
      },
      isHeld: ({ id }) => this.bosses.isHeld(id),
      inFight: (seat) => this.inFight(seat),
      privacyOf: (seat) => this.people.privacyOf(seat),
      areFriends: (seat, other) => this.people.areFriends(seat, other),
      writeBoth: (seats, run, most) => this.writeBoth(seats, run, most),
      traded: (seat, bare) => {
        if (bare) this.saveGear(seat);
        this.sendBag(seat);
      },
      reload: (seat) => this.close(seat.id, CLOSE_RELOAD),
      lost: (seat) => this.close(seat.id, CLOSE_REPLACED),
      writing: (seat, run, mild) => this.writingFor(seat, run, mild),
      bagChanged: (seat) => this.sendBag(seat),
      stands: (seat, spot, reach) => this.stands(seat, spot, reach),
      standsBy: (seat, person) => this.standsBy(seat, person),
      isFriend: (seat, playerId) => this.people.isFriend(seat, playerId),
      hasBlocked: (seat, playerId) => this.hasBlocked(seat, playerId),
      screen: (seat, text) =>
        this.words.muted(seat) ? { problem: 'muted' } : this.chat.screen(seat, text),
      rarenessOf: (fish) => rarenessOf(fish, islandSettings.content, coatsOf()),
      showFlag: (seat) => this.showFlag(seat.id),
      atDoors: (seat) => this.atDoors(seat),
      enterHall: (seat, inside) => this.moveBetween(seat, inside, { shut: inside === undefined }),
      showHallTo: (seat) => this.sendHall(seat),
      gotGuildThing: (seat, { id, kind }) => {
        if (kind === 'bobber' || kind === 'rod') seat.bag.gotGear(kind, id);
        else seat.guildThings.add(id);
        this.sendBag(seat);
        this.showFlag(seat.id);
      },
      report: (error, what) => {
        sayFault(`Failed ${what}:`, error);
        islandSettings.reportError?.(error, what);
      },
      mayReport: ({ accountId }) => accountId !== undefined && this.chat.mayReport(accountId),
      run: (what, task) => {
        const done = task().catch((error: unknown) => {
          sayFault(`Failed ${what}:`, error);
          islandSettings.reportError?.(error, what);
        });
        void this.track(done);
      },
    };
  }

  /** Whether a player stands where the great boss fights, on foot. */
  private inFight({ aboard, inside, placed }: Seat): boolean {
    return !inside && this.bosses.fightsAt(placed.x, placed.z, aboard ? 'boat' : 'foot');
  }

  private isTradingAt(id: string): boolean {
    const seat = this.seats.get(id);
    return seat !== undefined && this.trades.isTrading(seat);
  }

  /** What rooms tell each other, made once the room is part of a server. */
  private get social(): Social {
    this.told ??= new Social(this.presence);
    return this.told;
  }
  private told: Social | undefined;

  /**
   * The saved player a joining browser stands for: the signed-in one, or in
   * development the stand-in under its key. Nothing if nothing is saved.
   *
   * One player has one page. If they have another open, in this room or the
   * next, from a second tab or a page since reloaded, that one goes first and
   * its writes finish, so two never write one player's progress. The same goes for a
   * page that plays another character of the same account.
   */
  private async seatPlayer(
    client: Client,
    signedIn: string | undefined,
    devKey: unknown,
  ): Promise<(SavedPlayer & { social: SavedSocial; jobs: SavedJobs }) | undefined> {
    const { store } = islandSettings;
    if (!store) return undefined;
    const playerId = signedIn ?? (await this.standInFor(store, devKey));
    if (!playerId) return undefined;
    // Also here: a place kept for a friend, or booked a moment ago, asks nothing before this.
    await refuseHeld(store, playerId);
    // Two new pages may wait for the same old one: whichever comes second
    // looks again, finds the first, and asks that one to go.
    for (let other = openPages.get(playerId); other; other = openPages.get(playerId)) {
      other.stop();
      await other.over;
    }
    const turn = { at: Date.now(), by: client.sessionId };
    const page = this.openPage(client.sessionId, playerId, turn);
    // Another server may still have a page of theirs, when there are several or while a new version goes up.
    const tellPages = (held: readonly string[]): void => {
      for (const id of held) this.social.tell(id, { kind: 'taken', turn });
    };
    page.key = await store.claim(playerId, {
      plays: true,
      ask: tellPages,
      gone: () => page.replaced,
      // Whoever still has them did not make way, since it sat down later than this page
      // asked. Now this one is the later.
      forced: (held) => {
        turn.at = Date.now();
        tellPages(held);
      },
    });
    // Read only now, when nothing they did elsewhere is still to be written.
    return {
      ...(await store.load(playerId)),
      social: await loadSocial(store.db, playerId),
      jobs: await loadJobs(store.db, playerId),
    };
  }

  /** In development, the id of the stand-in saved under a browser's key, made on first use. */
  private async standInFor(store: PlayerStore, devKey: unknown): Promise<string | undefined> {
    const key = readDevKey(devKey);
    if (!islandSettings.devTools || !key) return undefined;
    const first = islandSettings.content.rods[0];
    if (!first) throw new Error('The game data has no rods');
    return (await store.devPlayer(key, first.id)).id;
  }

  /** Counts a joining page as the one its player has open, until `onLeave`. */
  private openPage(id: string, playerId: string, turn: Turn): OpenPage {
    let left: OpenPage['left'] = () => {};
    const over = new Promise<void>((resolve) => {
      left = resolve;
    }).then(() => {
      deaf();
      openPages.delete(playerId);
    });
    // A newer page of theirs on another server asks this one to go, also while it still joins.
    const deaf = this.social.hear(playerId, (nudge) => {
      if (nudge.kind === 'taken' && isNewer(nudge.turn, turn)) page.stop();
    });
    const page: OpenPage = {
      replaced: false,
      // Playing in another tab, or still joining there: that page is told, and stops. A
      // reloaded page looks like a dropped one.
      stop: () => this.close(id, CLOSE_REPLACED),
      left,
      over,
    };
    openPages.set(playerId, page);
    this.pages.set(id, page);
    return page;
  }

  private save(id: string, change: Change): void {
    const seat = this.seats.get(id);
    if (!seat) return;
    if (change.type === 'rod') this.kit.equipped(seat, change.rodId);
    if (change.type === 'catch') {
      // Into the bag now; the browser hears of the bag after the reveal (see `show`).
      const { drops = [] } = change;
      const { second, gold, said: _, ...fish } = change.fish;
      if (change.water)
        seat.water = { ...change.water, shoal: false, baited: false, ...change.how };
      const year =
        change.water &&
        this.quarterholm.landed(
          id,
          change.water,
          seat.placed,
          seconds(),
          this.longwhile.shiftsThatCount,
        );
      if (year) this.clients.getById(id)?.send(ROOM.year, year);
      const { owedBy } = change;
      const owes = seat.bosses.find(({ boss }) => boss === owedBy);
      if (owes) owes.coated--;
      const visitor = this.ember.visited(seat, change.water);
      const rodId = change.water?.rod;
      const landed = this.keepFish(seat, fish);
      const other = second && this.keepFish(seat, second);
      this.pets.landed(seat);
      this.kit.landed(seat);
      seat.bag.pouch.landed(drops);
      // A second fish off the same line counts for a guild like the first.
      const all = second ? [fish, second] : [fish];
      if (change.water) {
        this.lowerQuarry(change.water, all.length);
        this.ebb.landed(seat, change.water);
        const { owedBy: boss, told } = change;
        const { water } = change;
        const due =
          boss || told
            ? undefined
            : (this.tricks.owedCoat(id, water) ?? this.lending.owedCoat(id, water));
        const worn = due !== undefined && fish.coat === due;
        this.tricks.landed(seat, water, worn);
        this.lending.landed(seat, water, worn);
      }
      if (rodId) seat.bag.landedOn(rodId, all);
      // A great fish out of a hunt is somebody's once a visit, which is written with it.
      const hunt = change.hunt && this.hunts.keep(seat, change.hunt);
      const more = this.guilds.landed(seat, all, timeOfDay(this.state.hour), hunt);
      if (gold) seat.bag.paid({ coins: gold });
      const told = change.told ? this.unlanded.landed(seat, change.told) : undefined;
      const extra = {
        ...{ drops, second: other, owedBy, visitor, hunt, rodId, told },
        ...(gold && { gold }),
      };
      if (more) {
        seat.landing = this.writingFor(seat, (store, who) =>
          store.recordCatch(who, fish, landed.itemId, { ...extra, more }),
        );
        // Whoever waits for it hears of a failure too; the page is closed for it already.
        seat.landing.catch(() => {});
      } else {
        this.write(seat, (store, who) => store.recordCatch(who, fish, landed.itemId, extra));
      }
    } else {
      const player = this.state.players.get(id);
      if (player) {
        player.rod = change.rodId;
        player.glow = seat.altar.shownOn(change.rodId);
        this.tackle.show(seat);
      }
      this.write(seat, (store, who) => store.setRod(who, change.rodId));
      // The odds the book shows are for the rod in hand.
      this.sendBook(seat);
    }
  }

  /** A copy of somebody's fish goes into the bag, and into nothing else. It was on no line of theirs. */
  private keepCopy(seat: Seat, fish: Pick<CaughtFish, 'fishId' | 'grams' | 'size'>): void {
    const itemId = randomUUID();
    const copy = { ...fish, clean: false, value: 0, xp: 0, isNew: false };
    seat.bag.add(itemId, copy, false);
    this.write(seat, (store, who) => store.keepCopy(who, copy, itemId));
    this.sendBag(seat);
  }

  /** Puts a caught fish into the bag and the book. The browser is sent both after the reveal. */
  private keepFish(seat: Seat, fish: CaughtFish, onLine = true): Landed {
    const itemId = randomUUID();
    // An animal of the sea is let go again: what it left is theirs, and it never is.
    if (fish.letGo === undefined) seat.bag.add(itemId, fish, onLine);
    else seat.bag.paid({ coins: fish.letGo });
    const known = seat.book.get(fish.fishId);
    const entry = addToBook(known, fish, onLine);
    seat.book.set(fish.fishId, known ? entry : { ...entry, firstAt: Date.now() });
    return { fish, itemId };
  }

  /**
   * One deed after another for each seat, after the writes before it. What it costs
   * leaves memory before the database is asked, so that nothing can spend it twice in
   * the meantime, and comes back if the answer is no. Everything that is not a plain no
   * is an error like that of any write, and closes the page.
   */
  private deed<P extends Price>(seat: Seat, { check, run, done, refused }: Deed<P>): void {
    seat.deeds = seat.deeds
      .then(async () => {
        // Its player left before its turn came. Nothing was taken yet, so nothing is lost.
        if (this.seats.get(seat.id) !== seat) return;
        const may = check();
        if (!may.ok) return refused(may.why);
        const { price } = may;
        seat.bag.setAside(price);
        const refusal = await this.asked(seat, (store, who) => run(store, who, price));
        if (refusal === undefined) return done(price);
        seat.bag.putBack(price);
        refused(refusal);
      })
      .catch((error: unknown) => this.failed(seat, error));
  }

  /** As `write`, in the same queue, but it says whether the database refused, and why. With nothing saved, all is agreed to. */
  private asked(
    seat: Seat,
    run: (store: PlayerStore, who: SeatKey) => Promise<void>,
  ): Promise<string | undefined> {
    const { store } = islandSettings;
    const who = this.pages.get(seat.id)?.key;
    if (!store || !who) return Promise.resolve(undefined);
    const asked = seat.saving
      .then(() => run(store, who))
      .then(
        () => undefined,
        (error: unknown) => {
          if (error instanceof Refused) return error.why;
          throw error;
        },
      );
    seat.saving = this.track(asked.then(noop, noop));
    return asked;
  }

  /**
   * Queues a write for a seat's player after the ones before it. If one fails,
   * the page holds something that is not saved, or the other way about, so it
   * is closed and starts again from the save. The writes after it still run:
   * each says for itself whether it can be made.
   */
  private write(seat: Seat, run: (store: PlayerStore, who: SeatKey) => Promise<void>): void {
    const { store } = islandSettings;
    const who = this.pages.get(seat.id)?.key;
    if (!store || !who) return;
    seat.saving = this.track(
      seat.saving.then(() => run(store, who)).catch((error: unknown) => this.failed(seat, error)),
    );
  }

  /** Queues a write and gives what came of it; see `Around.writing`. */
  private writingFor<T>(
    seat: Seat,
    run: (store: PlayerStore, who: SeatKey) => Promise<T>,
    mild: (error: unknown) => boolean = () => false,
  ): Promise<T> {
    const { store } = islandSettings;
    const who = this.pages.get(seat.id)?.key;
    if (!store || !who) return Promise.reject(new Error('Nothing is saved for this player'));
    const done = seat.saving.then(() => run(store, who));
    seat.saving = this.track(
      done.then(
        () => {},
        (error: unknown) => {
          if (!mild(error)) this.failed(seat, error);
        },
      ),
    );
    return done;
  }

  /** Queues a write that brings the player's guild something, if they are in one, and tells of it once it is saved. */
  private writeScored(
    seat: Seat,
    more: Scoring | undefined,
    run: (store: PlayerStore, who: SeatKey) => Promise<(() => void) | undefined>,
  ): void {
    if (!more) {
      this.write(seat, async (store, who) => {
        await run(store, who);
      });
      return;
    }
    this.writingFor(seat, run)
      .then((tell) => tell?.())
      // The page is closed for a failure already.
      .catch(() => {});
  }

  /** Queues one write for two players, after those of both; see `Around.writeBoth`. */
  private writeBoth(
    [a, b]: readonly [Seat, Seat],
    run: (store: PlayerStore, keys: readonly [SeatKey, SeatKey]) => Promise<void>,
    most: number,
  ): Promise<boolean> {
    const { store } = islandSettings;
    const keys = [this.pages.get(a.id)?.key, this.pages.get(b.id)?.key] as const;
    const before = Promise.all([a.saving, b.saving]);
    const done = (async (): Promise<boolean> => {
      let timer: NodeJS.Timeout | undefined;
      const late = new Promise<false>((resolve) => {
        timer = setTimeout(() => resolve(false), most);
      });
      const settled = await Promise.race([before.then(() => true), late]);
      clearTimeout(timer);
      const seated = this.seats.get(a.id) === a && this.seats.get(b.id) === b;
      const [first, second] = keys;
      if (!settled || !seated || !store || !first || !second) return false;
      await run(store, [first, second]);
      return true;
    })().catch((error: unknown) => {
      for (const seat of [a, b]) this.failed(seat, error);
      return false;
    });
    const both = this.track(Promise.all([before, done]).then(() => {}));
    a.saving = both;
    b.saving = both;
    return done;
  }

  /** Keeps count of a write until it is made. */
  private track(saving: Promise<void>): Promise<void> {
    const tracked = saving.finally(() => this.writing.delete(tracked));
    this.writing.add(tracked);
    return tracked;
  }

  private failed(seat: Seat, error: unknown): void {
    if (error instanceof LostSeat) {
      // On another server the player has a newer page: this one stops, as for one here.
      this.close(seat.id, CLOSE_REPLACED);
      return;
    }
    sayFault('Saving a player failed:', error);
    islandSettings.reportError?.(error, 'saving a player');
    this.close(seat.id, CLOSE_RELOAD);
  }

  /** Twice a minute: what the owner has turned off, and what a person has said of players here. */
  private async lookUpWords(): Promise<void> {
    const { store } = islandSettings;
    if (!store) return;
    this.off = await switchedOff(store.db);
    this.seaEvents.setJoke(await jokeCalled(store.db));
    const here = [...this.seats.values()].filter(({ playerId }) => playerId !== undefined);
    const ids = here.map(({ playerId }) => playerId ?? '');
    const said = await standings(store.db, ids);
    const beside = await limitedBeside(store.db, ids);
    for (const seat of here) {
      seat.alsoLimited = beside.has(seat.playerId ?? '');
      const now = seat.playerId && said.get(seat.playerId);
      if (now && now.since > seat.watch.standing.since) seat.watch.told(now);
      if (seat.watch.due) this.takeStock(seat);
    }
  }

  /** Writes what the watch makes of a player, once an hour and as they leave. */
  private takeStock(seat: Seat): void {
    if (!seat.playerId) return;
    const was = seat.watch.standing;
    const record = seat.watch.takeStock();
    this.write(seat, async (store, who) => {
      const decided = await saveWatch(store.db, who, was, record);
      if (decided) seat.watch.told(decided);
    });
  }

  /** Closes a page for good: its place is not held. */
  private close(id: string, code: number): void {
    const page = this.pages.get(id);
    if (page) page.replaced = true;
    // A page that dropped is not there to be told: give up the place held for it.
    this.seats.get(id)?.held?.reject(new Error('Closed by the room'));
    this.clients.getById(id)?.leave(code);
  }

  /**
   * Every write still on its way, for a server that is shutting down. Their
   * players have left by then, so it does not go by who has a seat.
   */
  async saved(): Promise<void> {
    await Promise.all(this.writing);
  }

  /**
   * The connection dropped without the player leaving. Their fish is lost,
   * as the owner chose; their place is held while the browser tries again.
   */
  override async onDrop(client: Client): Promise<void> {
    const seat = this.seats.get(client.sessionId);
    if (seat) this.glides.dropped(seat);
    if (seat) this.returning.dropped(seat);
    seat?.host.drop();
    this.bosses.dropped(client.sessionId);
    this.playtest?.dropped(client.sessionId);
    if (seat) this.hunts.dropped(seat);
    if (seat) this.trades.left(seat);
    // Closed for a page that took the player over: nothing to hold.
    if (this.pages.get(client.sessionId)?.replaced) return;
    const held = this.allowReconnection(client, RECONNECT_SECONDS);
    // Colyseus holds nothing for a browser that never got in, or in a room that is closing.
    if (seat && held instanceof Deferred) seat.held = held;
    try {
      await held;
    } catch {
      // Not back in time, or back from a new page: Colyseus calls onLeave next.
    }
  }

  /** Back after a drop: the browser is greeted again, with its rod and standing. */
  override onReconnect(client: Client): void {
    const seat = this.seats.get(client.sessionId);
    if (!seat) return;
    delete seat.held;
    this.returning.returned(seat);
    seat.host.start();
    this.sendMidway(seat);
    this.sendBag(seat);
    this.sendBook(seat);
    this.sendBlocked(seat);
    this.sendGuide(seat);
    this.sendChart(seat);
    this.sendFinds(seat);
    this.sendQuests(seat);
    this.sendBosses(seat);
    this.sendTraps(seat);
    this.sendWeek(seat);
    if (seat.inside === 'grotto') this.sendAltar(seat);
    if (seat.inside === 'hold') this.sendHold(seat);
    // It has forgotten every shadow, and is told of them afresh.
    this.watching.delete(seat.id);
    this.passers.forget(seat.id);
    this.people.returned(seat);
    this.stalls.returned(seat);
    this.guilds.returned(seat);
    this.words.returned(seat);
    this.arches.greet(seat);
    this.ring.greet(seat);
    this.bells.greet(seat);
    this.rope.greet(seat);
    this.playtest?.returned(seat.id, seconds());
    this.stopclock.greet(seat);
    this.weighhouse.greet(seat);
    this.comforts.greet(seat);
    this.dullstone.greet(seat);
    this.candle.greet(seat);
    this.lift.greet(seat);
    this.lines.greet(seat);
    this.harbour.greet(seat);
    this.longwhile.greet(seat);
    this.thunderhearth.greet(seat);
    this.glowering.greet(seat);
    this.duskquill.greet(seat);
    this.school.greet(seat);
    this.tricks.greet(seat);
    this.offerings.greet(seat);
    this.shore.greet(seat);
    this.asks.greet(seat);
    this.lostButton.greet(seat);
    this.digs.greet(seat);
    this.cloakroom.greet(seat);
    this.festivals.greet(seat);
    this.daily.greet(seat);
    this.drinks.greet(seat);
    this.late.greet(seat);
    this.unlanded.greet(seat);
    this.firsts.greet(seat);
    this.swallow.greet(seat);
    this.hunts.returned(seat);
    this.night.returned(seat, seconds());
    this.hazards.returned(seat);
    this.cups.greet(seat);
    this.homes.greet(seat);
    this.birds.greet(seat);
    this.pets.greet(seat);
    this.jobs.greet(seat);
    this.post.greet(seat);
    this.inns.greet(seat);
    this.dreams.greet(seat);
    this.temple.greet(seat);
    this.ledges.greet(seat);
    this.market.greet(seat);
    this.lampRound.greet(seat);
    this.bill.greet(seat);
    this.grab.greet(seat);
    this.daylight.greet(seat);
    this.pod.greet(seat);
    this.glides.greet(seat);
    this.pike.greet(seat);
    this.kit.greet(seat);
    this.boatPlay.greet(seat);
    this.together.greet(seat);
    this.toys.greet(seat);
    this.draughts.greet(seat);
    this.halfPint.greet(seat);
    this.punts.greet(seat);
    this.jar.greet(seat);
    this.caves.greet(seat);
    this.choir.greet(seat);
    this.draught.greet(seat);
    this.dangles.greet(seat);
    this.crews.greet(seat);
    this.round.greet(seat);
    this.jugs.greet(seat);
    if (seat.inside) {
      this.sendHall(seat);
      this.tellPlace(seat);
    }
  }

  /** Also called for a browser that never got all the way in. */
  override onLeave(client: Client): void {
    const seat = this.seats.get(client.sessionId);
    // Before anything that they were in the middle of is over, and their boat is put away.
    const whereabouts = seat && this.returning.left(seat);
    this.seats.delete(client.sessionId);
    this.hearth.leave(client.sessionId);
    seat?.host.close();
    this.bosses.left(client.sessionId);
    this.shadows.left(client.sessionId, seconds());
    this.passers.left(client.sessionId);
    this.slagwater.done(client.sessionId);
    this.reach.left(client.sessionId, seconds());
    this.watching.delete(client.sessionId);
    this.moths.left(client.sessionId);
    this.quarterholm.left(client.sessionId);
    this.hazards.left(client.sessionId);
    this.acts.hands.left(client.sessionId);
    this.state.players.delete(client.sessionId);
    this.showBuoys(client.sessionId, undefined);
    // Their boat goes with them, and whoever was aboard is put ashore.
    this.putAway(client.sessionId);
    this.playtest?.left(client.sessionId, seconds());
    this.placeTests?.leave(client.sessionId, seconds());
    this.tidyHalls();
    if (seat) {
      this.takeStock(seat);
      this.rides.left(seat);
      this.leads.left(seat);
      this.people.left(seat);
      this.trades.left(seat);
      this.stalls.left(seat);
      this.guilds.left(seat);
      this.words.left(seat);
      this.counts.left(seat);
      this.arches.left(seat);
      this.ring.left(seat);
      this.bells.left(seat);
      this.rope.left(seat);
      this.stopclock.left(seat);
      this.weighhouse.left(seat);
      this.comforts.left(seat);
      this.dullstone.left(seat);
      this.candle.left(seat);
      this.lift.left(seat);
      this.lines.left(seat);
      this.harbour.left(seat);
      this.longwhile.left(seat);
      this.ridingBook.left(seat);
      this.thunderhearth.left(seat);
      this.glowering.left(seat);
      this.punts.left(seat);
      this.tricks.left(seat);
      this.offerings.left(seat);
      this.ebb.left(seat);
      this.copper.left(seat);
      this.forts.left(seat);
      this.evening.left(seat);
      this.brushwork.left(seat);
      this.shore.left(seat);
      this.lostButton.left(seat);
      this.digs.left(seat);
      this.grove.left(seat);
      this.halfMade.left(seat);
      this.drift.left(seat);
      this.fleeting.left(seat);
      this.seaEvents.left(seat);
      this.enough.left(seat);
      this.lending.left(seat);
      this.school.left(seat);
      this.asks.left(seat);
      this.undertow.left(seat);
      this.cloakroom.left(seat);
      this.festivals.left(seat);
      this.daily.left(seat);
      this.drinks.left(seat);
      this.late.left(seat);
      this.unlanded.gone(seat);
      this.firsts.gone(seat);
      this.swallow.left(seat);
      this.rodWorks.gone(seat);
      this.parcels.gone(seat);
      this.copies.gone(seat);
      this.shots.gone(seat);
      this.tackle.gone(seat);
      this.hunts.left(seat);
      this.night.left(seat, seconds());
      this.cups.left(seat);
      this.homes.gone(seat);
      this.birds.gone(seat);
      this.pets.gone(seat);
      this.jobs.gone(seat);
      this.post.gone(seat);
      this.inns.gone(seat);
      this.dreams.gone(seat);
      this.temple.gone(seat);
      this.ledges.gone(seat);
      this.lampRound.left(seat);
      this.bill.left(seat);
      this.grab.left(seat);
      this.caves.leave(seat);
      this.choir.left(seat.id);
      this.draught.left(seat.id);
      this.dangles.left(seat.id);
      this.longCold.leave(seat);
      this.crews.left(seat);
      this.round.left(seat);
      this.jugs.left(seat);
      this.daylight.left(seat);
      this.pod.left(seat);
      this.glides.left(seat);
      this.pike.left(seat);
      this.kit.left(seat);
      this.boatPlay.left(seat);
      this.together.left(seat);
      this.toys.left(seat);
      this.draughts.left(seat);
      this.halfPint.left(seat);
    }
    const page = this.pages.get(client.sessionId);
    this.pages.delete(client.sessionId);
    page?.left(this.letGo(seat, page.key, whereabouts));
    this.keepForFriends();
  }

  /** Lets go of a player once the last of what they did is written. */
  private letGo(
    seat: Seat | undefined,
    key: SeatKey | undefined,
    whereabouts: Whereabouts | undefined,
  ): Promise<void> | undefined {
    const { store } = islandSettings;
    if (!store || !key) return undefined;
    const written = seat?.saving ?? Promise.resolve();
    return this.track(
      written
        .then(() => store.giveUp(key, whereabouts))
        .catch((error: unknown) => sayFault('Letting go of a player failed:', error)),
    );
  }

  override async onDispose(): Promise<void> {
    for (const seat of this.seats.values()) seat.host.close();
    // Whatever was landed, paid or bought is saved before the room goes.
    await this.saved();
    await this.seaKeeping
      .close()
      .catch((error: unknown) => sayFault('Keeping what a sea has filled failed:', error));
    this.seats.clear();
  }

  private move(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const player = this.state.players.get(client.sessionId);
    const move = readMove(raw);
    if (!seat || !player || !move) return;
    // Sent before the page heard that the player boarded or stepped ashore. If it
    // still says so later, as after a dropped connection, it is told again.
    if ((move.aboard ?? '') !== (seat.aboard?.ownerId ?? '')) {
      if (performance.now() - seat.toldAt > RETELL_MS) this.tellPlace(seat);
      return;
    }
    if (seat.aboard) {
      const afloat = this.fleet.of(seat.aboard.ownerId);
      if (!afloat) return;
      const { placed, corrected } = acceptDeckMove(
        afloat.boat,
        seat.aboard.on,
        move,
        performance.now(),
        islandSettings.content.world.walkSpeed,
      );
      this.acts.moved(seat, Math.hypot(placed.x - seat.aboard.on.x, placed.z - seat.aboard.on.z));
      seat.aboard.on = placed;
      this.showPlace(seat);
      if (corrected) this.tellPlace(seat);
      return;
    }
    // And for one from a page that has yet to hear that its player is back where they were.
    if (seat.putBack) {
      if (Math.hypot(move.x - seat.placed.x, move.z - seat.placed.z) > PUT_BACK_SLACK) {
        if (performance.now() - seat.toldAt > RETELL_MS) this.tellPlace(seat);
        return;
      }
      delete seat.putBack;
    }
    // The same for a move sent before the page heard that the player went indoors or came out.
    if (insideOf(move.x, move.z) !== floorOf(seat.inside)) {
      if (performance.now() - seat.toldAt > RETELL_MS) this.tellPlace(seat);
      return;
    }
    // Knocked out by a boss, they lie where they fell.
    if (this.bosses.isHeld(seat.id)) return;
    const walk =
      seat.inside === 'grotto'
        ? this.grotto
        : // The hold and the Bellows are on the sea's own map, as their water is.
          (hallIn(seat.inside)?.hall.walk ?? this.walkOf(seat));
    if (this.sinking(seat, walk)) return;
    const { placed, corrected } = acceptMove(
      seat.placed,
      move,
      performance.now(),
      islandSettings.content.world.walkSpeed,
      walk,
    );
    this.acts.moved(seat, Math.hypot(placed.x - seat.placed.x, placed.z - seat.placed.z));
    seat.placed = placed;
    // A street of the past is no firm ground: whoever is on it when it goes is back where they came from.
    if (!seat.inside && this.walkOf(seat, false).fits(placed.x, placed.z, ROOM_SLACK)) {
      seat.firm = { x: placed.x, z: placed.z };
      delete seat.onPast;
    } else if (!seat.inside) seat.onPast = true;
    this.showPlace(seat);
    if (corrected) this.tellPlace(seat);
  }

  /**
   * Puts a player who stands where nobody can stand back on the last firm
   * ground they were on. Says whether they had to be.
   */
  private sinking(seat: Seat, walk: WalkMap | undefined): boolean {
    const { x, z } = seat.placed;
    if (!walk || walk.fits(x, z, ROOM_SLACK)) return false;
    // The plank under a player with a fish on holds until it is over.
    if (seat.host.busy) return true;
    const { firm, inside } = seat;
    const why =
      inside === 'bellows'
        ? islandSettings.content.breath.blown
        : seat.onPast
          ? 'The old street goes.'
          : 'You are back on firm ground.';
    seat.host.pullIn(why);
    const holds = firm && walk.fits(firm.x, firm.z, ROOM_SLACK) ? firm : undefined;
    // In a hall a new tank may stand on the very spot: back to the mat.
    const to = inside
      ? entranceOf(inside)
      : (holds ?? this.insides.floor(seat) ?? this.fleet.nearestDock(x, z) ?? SPAWN);
    seat.placed = { ...seat.placed, x: to.x, z: to.z, at: performance.now() };
    this.showPlace(seat);
    this.tellPlace(seat);
    return true;
  }

  /** The map a player walks by now, with the ways that are open to them. `past`: with the streets, while they hold. */
  private walkOf(seat: Seat, past = true): WalkMap {
    const { ways } = this.walk.map;
    const open = openWays(ways, {
      bell: past && this.bell.holds(seconds()),
      breath: this.bellows.holds(this.state.hour),
      turtle: this.caves.turtle.ways,
      songs: this.choir.ways,
      level: this.dangles.level,
      raised: !this.harbour.courtesy.isOpen,
      drained: [
        ...this.quarry.dry(this.state.hour),
        ...this.ebb.ways(),
        ...this.unmoved.ways(),
        ...this.duskquill.ways(),
      ],
      ...(this.boss.opens(seat.id) && { awake: this.boss.boss.id }),
      reached: (quest, step) => hasReached(seat.quests.taken, quest, step),
      festival: this.festivals.id,
      quests: seat.quests.done,
      puzzles: seat.quests.solved,
    });
    return this.gracefall.on(this.walk.with(this.choir.walks(open)), seat);
  }

  // ------------------------------------------------------------ Ithmere

  private makeBoss(): Boss {
    return new Boss({
      content: islandSettings.content,
      id: 'ithmere',
      state: this.state.boss,
      seed: newSeed,
      now: seconds,
      host: {
        ...this.bossHost(ROOM.boss, 'mistmere-fen', 'The water begins to turn.'),
        wake: (id) => {
          const seat = this.seats.get(id);
          if (seat) this.wakeAtShrine(seat, 'You wake at the shrine with your flames lit.');
        },
      },
    });
  }

  private makeHart(): Boss {
    const { content } = islandSettings;
    return new Boss({
      content,
      id: 'orrowen',
      state: this.state.hart,
      seed: newSeed,
      now: seconds,
      host: {
        ...this.bossHost(
          ROOM.hart,
          'frostspire-reach',
          'A light comes up under the hole, and everything else has gone.',
        ),
        wake: (id) => {
          const seat = this.seats.get(id);
          const hart = content.bosses.find((one) => one.id === 'orrowen');
          if (seat && hart?.ground === 'ice') this.wakeAtOne(seat, hart.arena.wakes);
        },
        rises: () => this.reach.clears(this.hart.boss.arena, HART_REACH),
        shines: (from, to) => this.reach.melts(from, to, HART_LIGHT, seconds()),
      },
    });
  }

  private makeRay(): Boss {
    const { content } = islandSettings;
    const words = 'The storm holds its breath, and everything that swims has gone down.';
    return new Boss({
      content,
      id: 'weatherback',
      state: this.state.ray,
      seed: newSeed,
      now: seconds,
      host: {
        ...this.bossHost(ROOM.ray, 'stormcrown-isles', words),
        // Whoever is knocked out at sea comes to in their own boat.
        wake: (id) => {
          const seat = this.seats.get(id);
          const ray = content.bosses.find((one) => one.id === 'weatherback');
          if (seat && !seat.aboard && ray?.ground === 'sea') this.wakeAtOne(seat, ray.arena.wakes);
        },
      },
    });
  }

  private makeStill(): Boss {
    const { content } = islandSettings;
    const words = 'The great line has gone tight, and somebody large is asleep. Quietly.';
    return new Boss({
      content,
      id: 'still-on-line',
      state: this.state.still,
      seed: newSeed,
      now: seconds,
      host: {
        ...this.bossHost(ROOM.still, 'godsdeep', words),
        wake: (id) => {
          const seat = this.seats.get(id);
          const still = content.bosses.find((one) => one.id === 'still-on-line');
          if (seat && still?.ground === 'bed') this.wakeAtOne(seat, still.arena.wakes);
        },
      },
    });
  }

  private makeCrab(): Boss {
    const { content } = islandSettings;
    const words = 'Something as high as a house comes down the hall, and it rings.';
    return new Boss({
      content,
      id: 'clamorne',
      state: this.state.crab,
      seed: newSeed,
      now: seconds,
      host: {
        ...this.bossHost(ROOM.crab, 'sunken-choir', words),
        side: () => drySide(songAt(content.choir, this.state.hour).song),
        wake: (id) => {
          const seat = this.seats.get(id);
          const crab = content.bosses.find((one) => one.id === 'clamorne');
          if (seat && crab?.ground === 'nave') this.wakeAtOne(seat, crab.arena.wakes);
        },
      },
    });
  }

  /** Stands somebody who was knocked out at the nearest of some spots, one that nobody stands at if there is one. */
  private wakeAtOne(seat: Seat, wakes: readonly Corner[]): void {
    const others = [...this.seats.values()].filter((one) => one !== seat && !one.aboard);
    const crowd = ([x, z]: Corner): number =>
      others.filter(({ placed }) => Math.hypot(placed.x - x, placed.z - z) < 0.8).length;
    const { x: ownX, z: ownZ } = seat.placed;
    const away = ([x, z]: Corner): number => Math.hypot(x - ownX, z - ownZ);
    const [spot] = [...wakes].sort((a, b) => crowd(a) - crowd(b) || away(a) - away(b));
    if (spot) this.putAshore(seat, { x: spot[0], z: spot[1] });
  }

  /** The boat a player is aboard as a boss at sea knows it. */
  private fightBoat({ id, aboard }: Seat): FightBoat | undefined {
    const afloat = aboard && this.fleet.of(aboard.ownerId);
    if (!afloat) return undefined;
    const { ownerId } = aboard;
    const manned = this.seats.get(ownerId)?.aboard?.ownerId === ownerId;
    return { id: ownerId, boat: afloat.boat, at: afloat.at, helm: ownerId === id, manned };
  }

  /** What every great boss asks of the room alike. */
  private bossHost(channel: string, area: AreaId, begins: string): Omit<BossHost, 'wake'> {
    return {
      players: () =>
        [...this.seats.values()].map((seat) => ({
          id: seat.id,
          x: seat.placed.x,
          z: seat.placed.z,
          onFoot: !seat.aboard && !seat.inside,
          boat: this.fightBoat(seat),
          rod: this.reelsWith(seat, area),
        })),
      tell: (id, message) => this.clients.getById(id)?.send(channel, message),
      bringIn: (id) => this.seats.get(id)?.host.pullIn(begins),
      put: (id, spot) => {
        const seat = this.seats.get(id);
        if (seat) this.putAshore(seat, spot);
      },
      line: (id, at) => {
        const player = this.state.players.get(id);
        if (!player) return;
        player.line = at ? 'out' : 'stowed';
        if (!at) return;
        player.bobberX = at.x;
        player.bobberZ = at.z;
        player.casts = (player.casts + 1) % 65536;
      },
      pay: (id, outcome) => this.payForBoss(id, outcome, channel),
    };
  }

  /** The Control and Calm of a player's rod, with what the altar, their charms and the hour add. */
  private reelsWith(seat: Seat, area: AreaId): { control: number; calm: number } {
    const { hour, weather } = this.state;
    const at = { area, time: timeOfDay(hour), weather };
    // No bait goes on the hook for this, and only what steadies the hand counts.
    return seat.host.gearAgainst(at).stats;
  }

  /** What a fight brought a player: all of it in one write, and then told. */
  private payForBoss(id: string, outcome: BossOutcome, channel: string): void {
    const seat = this.seats.get(id);
    if (!seat) return;
    const { boss, fight, won, helped, prize, hits, seconds: lasted, fighters } = outcome;
    const record = seat.bosses.find((one) => one.boss === boss.id) ?? {
      boss: boss.id,
      wins: 0,
      coated: 0,
      fewestHits: 0,
      firstWon: 0,
    };
    const told = { type: 'over', won, helped, hits, seconds: lasted, fighters } as const;
    if (!helped) {
      this.clients.getById(id)?.send(channel, { ...told, coins: 0, xp: 0, shards: 0 });
      return;
    }
    const first = won && record.wins === 0;
    if (won) {
      record.fewestHits = first ? hits : Math.min(record.fewestHits, hits);
      record.wins++;
      record.firstWon ||= Date.now();
    }
    if (!won) this.unlanded.wentFree(seat);
    record.coated += prize.coated;
    if (!seat.bosses.includes(record)) seat.bosses.push(record);
    const { coins } = seat.bag.paid(prize);
    const { xp, coated } = prize;
    // Into the pouch, as many as it has room for.
    const { id: shard } = boss.shard;
    const stock = prize.shards > 0 ? seat.bag.pouch.add({ [shard]: prize.shards }) : {};
    const shards = stock[shard] ?? 0;
    const things = this.earned(seat);
    const spoils = { boss: boss.id, fight, won, hits, coated, pay: { coins, xp, stock } };
    const more = this.guilds.worked(seat, 'boss', won ? 1 : 0);
    this.writeScored(seat, more, (store, who) => store.bossFought(who, spoils, things, more));
    seat.host.gainXp(xp);
    const message: BossMessage = {
      ...told,
      coins,
      xp,
      shards,
      ...(coated > 0 && { coated: true }),
      ...(won && hits <= boss.prizes.unhurt && { unhurt: true }),
      ...(first && { first: true }),
    };
    this.clients.getById(id)?.send(channel, message);
    if (won && boss.fish) this.landWith(seat, boss.id);
    this.sendBosses(seat);
    this.tellEarned(seat, things);
    this.sendBag(seat);
  }

  /** Its own fish comes up with a win, off no line and whatever rod is in hand. */
  private landWith(seat: Seat, habitat: string): void {
    const { hour, weather, season } = this.state;
    const time = timeOfDay(hour);
    seat.host.landGreat({ area: GREAT_PAGE, habitat, time, weather, season, lone: true });
  }

  // ------------------------------------------------------------ the hunts

  private makeHunts(): Hunts {
    const host: HuntHost = {
      state: this.state.hunts,
      seed: newSeed,
      week: () => weekAt(Date.now()).week,
      isTaken: (area) => this.bosses.isUp(area),
      isReady: (seat) => {
        const { aboard, inside } = seat;
        if (inside || this.trades.isTrading(seat) || this.bosses.isHeld(seat.id)) return false;
        return !aboard || !this.fleet.underWay(aboard.ownerId, performance.now());
      },
      rod: (seat) => ({
        ...this.reelsWith(seat, this.boss.boss.area),
        strength: seat.host.rodInHand.stats.strength,
        heatproof: seat.host.rodInHand.heatproof === true,
      }),
      holes: (area) => (area === islandSettings.content.frost.area ? this.reach.sawn : []),
      casts: (seat) =>
        castRulesWith(islandSettings.content.cast, seat.host.rodInHand).distance.most,
      line: (seat, at) => {
        const player = this.state.players.get(seat.id);
        if (!player) return;
        player.line = at ? 'out' : 'stowed';
        if (!at) return;
        Object.assign(player, this.bobberOf(seat.id, at));
        player.casts = (player.casts + 1) % 65536;
      },
      land: (seat, water) =>
        seat.host.landGreat({
          ...water,
          time: timeOfDay(this.state.hour),
          weather: this.state.weather,
          season: this.state.season,
          lone: true,
        }),
      pay: (seat, met, due) => this.payHunt(seat, met, due),
      met: (seat, hunt, landed) => {
        if (landed) this.weekly(seat, { on: 'great' });
        else this.unlanded.wentFree(seat);
        this.weekly(seat, { on: 'helped' });
        this.bosses.caught(seat.id, hunt.area, seconds(), islandSettings.content.hunts.stirs);
      },
    };
    return new Hunts(this.around, host, islandSettings.huntClock);
  }

  private payHunt(seat: Seat, met: HuntMet, due: HuntPay): Pay {
    const pay = { ...seat.bag.paid(due), xp: due.xp };
    this.write(seat, (store, who) => store.huntHelped(who, met, pay));
    seat.host.gainXp(pay.xp);
    this.give(seat, this.earned(seat));
    this.sendBag(seat);
    return pay;
  }

  /** "I am stuck" (task 5.62): where somebody who says so is put. */
  private readonly unstuck = new Unstuck(this.around, {
    isTrading: (seat) => this.trades.isTrading(seat),
    isFighting: (seat) =>
      this.inFight(seat) ||
      this.bosses.isHeld(seat.id) ||
      this.ray.isHeld(seat.id) ||
      this.ray.tows(seat.id),
    isCarried: (seat) =>
      this.swallow.outside(seat) !== undefined ||
      this.halfPint.outside(seat) !== undefined ||
      this.punts.isIn(seat) ||
      this.lines.outside(seat) !== undefined ||
      this.harbour.carries(seat) ||
      this.longwhile.carries(seat) ||
      this.ridingBook.carries(seat) ||
      this.opening.isIn(seat) ||
      this.lift.holds(seat.aboard?.ownerId),
    toHallDoor: (seat) => {
      if (!seat.inside) return false;
      this.moveBetween(seat, seat.inside);
      return true;
    },
    roomOf: (seat) => this.insides.roomOf(seat),
    wayOut: (seat) => this.insides.openWayOut(seat),
    landing: (seat) => this.stuckAt(seat),
    put: (seat, spot) => {
      delete seat.onPast;
      seat.firm = { x: spot.x, z: spot.z };
      this.putAshore(seat, spot);
    },
  });

  /** The nearest landing that will have them. The start of the game is one that everybody knows. */
  private stuckAt(seat: Seat): { x: number; z: number } {
    const { sea } = islandSettings.content;
    const mists = mistsOf(sea);
    const placeOf = ({ x, z }: { x: number; z: number }) => placeAt(sea, x, z)?.id;
    const here = placeOf(seat.placed);
    const known = this.fleet.landings.filter((dock) => {
      const place = placeOf(dock);
      if (place !== undefined && !seat.visited.includes(place) && place !== here) return false;
      if (this.hazards.wakesFrom(seat, dock, false)) return false;
      return !mistAt(mists, dock) || place === here || hasLight(seat);
    });
    return stuckLanding(seat.placed, [SPAWN, ...known], placeOf) ?? SPAWN;
  }

  /** The great fish of the pillow at the top of Coral Steps, one after another. */
  private makeNight(): Night {
    return new Night(this.around, {
      dream: (dream, now) => this.hunts.dream(dream, now),
      put: (seat, to) => {
        seat.host.pullIn('You lie down, and dream of something else.');
        seat.placed = { ...to, at: performance.now() };
        seat.firm = { x: to.x, z: to.z };
        delete seat.onPast;
        this.showPlace(seat);
        this.tellPlace(seat);
      },
      pay: (seat, met, due) => {
        this.hunts.record(seat, met);
        return this.payHunt(seat, met, due);
      },
      level: (seat) => seat.host.level,
      week: () => weekAt(Date.now()).week,
    });
  }

  private sendBosses(seat: Seat): void {
    const records = seat.bosses.map(({ coated: _, ...record }) => record);
    const message: BossMessage = { type: 'records', records };
    this.clients.getById(seat.id)?.send(ROOM.boss, message);
  }

  // ------------------------------------------------------------ the spirit bell

  private bellRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readBellRequest(raw);
    if (!seat || !request) return;
    if (request.type === 'punt') this.callPunt(seat);
    else {
      const problem = this.pullRope(seat);
      if (problem) this.tellOfBell(seat, { type: 'refused', problem });
    }
  }

  private pullRope(seat: Seat): BellProblem | undefined {
    const { ropes } = islandSettings.content.bell;
    const near = ropes.some(
      (rope) =>
        this.stands(seat, rope, rope.reach) &&
        (rope.quest === undefined || seat.quests.done.includes(rope.quest)),
    );
    if (!near) return 'away';
    if (this.boss.awake) return 'silent';
    return this.strike(seat) ? undefined : 'rests';
  }

  /** One stroke of the bell, for everybody, unless it rings already or rests. */
  private strike(seat: Seat): boolean {
    // It is silent while the great boss is awake, whoever pulls.
    if (this.boss.awake) return false;
    const name = this.state.players.get(seat.id)?.name ?? '';
    if (!this.bell.ring(seconds(), name)) return false;
    this.homes.rung();
    for (const one of this.seats.values()) {
      this.sendBell(one);
      // The water goes out of the kitchen under the kettle, and lines with it.
      if (!one.host.busy && this.insides.drains(one)) {
        one.host.pullIn('The water goes out from under your line.');
      }
    }
    return true;
  }

  /** From a floor of the past that stays, once the street to it has gone. */
  private callPunt(seat: Seat): void {
    const { stranded } = islandSettings.content.bell;
    const floor = stranded.find((one) => this.stands(seat, one, one.reach));
    if (floor && !seat.host.busy) this.putAshore(seat, floor.to);
  }

  /** Once the streets have gone, whoever stood on them is put back where they last stood firm. */
  private endPast(): void {
    if (this.bell.holds(seconds())) return;
    for (const seat of this.seats.values()) {
      if (!seat.onPast || seat.aboard || seat.inside) continue;
      if (seat.host.busy) continue;
      delete seat.onPast;
      if (this.sinking(seat, this.walkOf(seat))) this.tellOfBell(seat, { type: 'sank' });
    }
  }

  /** Tells a page how long ago the bell was rung, if it still matters. */
  private sendBell(seat: Seat): void {
    const message = this.bell.message(seconds());
    if (message) this.tellOfBell(seat, message);
  }

  private tellOfBell(seat: Seat, message: BellMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.bell, message);
  }

  /** Doors go through to rooms that are on the sea's map like everything else (`Insides`). */
  private makeInsides(): Insides {
    return new Insides(
      this.around,
      (seat, to, { door, side }) => {
        // The way up takes a while, and everybody in the bobber goes together.
        if (door.id === islandSettings.content.dangles.ride.door) {
          this.dangles.ring(seat);
          return;
        }
        if (side === 'a') this.caves.through(seat, door.id);
        this.glowering.entered(seat, to.room);
        seat.host.pullIn(to.room === undefined ? 'You went outside.' : 'You went through.');
        seat.placed = { x: to.x, z: to.z, facing: to.facing, at: performance.now() };
        seat.firm = { x: to.x, z: to.z };
        delete seat.onPast;
        this.showPlace(seat);
        this.tellPlace(seat);
      },
      (seat) => ({
        time: timeOfDay(this.state.hour),
        rods: islandSettings.content.rods.filter(({ id }) => seat.bag.owns(id)),
        warm: islandSettings.content.hazards.gear.flatMap(({ id, against }) =>
          seat.bag.ownsMade('key', id) ? [against] : [],
        ),
        dreams: this.dreams.of(seat) !== undefined,
        rains: this.temple.back(seat),
        ranks: this.crews.ranks(seat),
        word: this.market.hasSaid(seat),
        wave: this.storm.dry(),
        songs: this.choir.ways,
        fought: seat.bosses.map(({ boss }) => boss),
        moonless: this.late.isMoonless(),
        weather: this.state.weather,
        slab: this.tricks.isUp,
        plug: this.undertow.isOut,
        thirteenth: this.longwhile.isThirteenth,
        tune: this.thunderhearth.isOpen,
        chains: this.glowering.open,
        book: this.lending.out(seat),
      }),
      (door) => this.dangles.bars(door),
    );
  }

  /** Whether they have what it takes to breathe at this depth. */
  private hasSuit(seat: Seat, grade: number): boolean {
    const { hazards } = islandSettings.content;
    const owns = (id: string): boolean => seat.bag.ownsMade('key', id);
    return !asksMore(hazards, owns, { kind: 'depth', grade });
  }

  /** Puts a player's place into the shared state, and works out where a deck has taken them. */
  private showPlace(seat: Seat): void {
    const player = this.state.players.get(seat.id);
    if (!player) return;
    // Put down anywhere, nobody is in the air.
    this.glides.stop(seat);
    const { aboard } = seat;
    // Before anything counts there: what has got wet has not come home.
    this.leads.moved(seat);
    if (aboard) {
      const there = this.fleet.toIsland(aboard.ownerId, aboard.on);
      if (there) seat.placed = { ...there, at: performance.now() };
      this.takeFinds(seat);
    } else {
      this.landed(seat);
      for (const one of this.parcels.take(seat)) this.keepFound(seat, one);
      this.questsAt(seat);
      this.temple.moved(seat);
      this.ledges.moved(seat);
    }
    const shown = aboard ? aboard.on : seat.placed;
    player.aboard = aboard?.ownerId ?? '';
    // Nobody meets whoever is still on the way in: no page shows them, not even to each other.
    player.inside = this.opening.isIn(seat)
      ? ARRIVING
      : typeof seat.inside === 'string'
        ? seat.inside
        : (seat.inside?.hall.key ?? '');
    player.dark = seat.inside === 'hold' && seat.lampOut === true;
    player.x = shown.x;
    player.z = shown.z;
    player.facing = shown.facing;
    this.trades.moved(seat);
  }

  /** Adds the place a player is standing on to their chart, the first time. */
  private landed(seat: Seat): void {
    const { sea } = islandSettings.content;
    const { x, z } = seat.placed;
    const place = placeAt(sea, x, z);
    if (!place) return;
    // The island first, and on it each of its districts as they come to it.
    if (!seat.visited.includes(place.id)) this.sight(seat, place.id);
    else this.sight(seat, districtAt(sea, x, z)?.id ?? place.id);
  }

  /** Adds a place to a player's chart, the first time they are on it. */
  private sight(seat: Seat, id: string): void {
    if (seat.visited.includes(id)) return;
    const visited = chartOf(islandSettings.content.sea, [...seat.visited, id]);
    seat.visited = visited;
    this.write(seat, (store, who) => store.setVisited(who, visited.slice(1)));
    this.sendChart(seat, id);
    this.payFindings(seat);
  }

  /** XP for a place, a rod or a page that is new to a player. Asked after whatever may have brought one. */
  private payFindings(seat: Seat): void {
    const { visited, bag, book } = seat;
    const due = seat.findings.take({ visited, rods: bag.rodIds, caught: book.keys() });
    if (!due) return;
    this.keepFindings(seat, due);
    seat.host.gainXp(due.xp);
    this.tellQuest(seat, { type: 'found', found: due.found });
  }

  /** The database pays only for more than it has paid for before, so nothing is paid twice. */
  private keepFindings(seat: Seat, { record, xp }: { record: QuestRecord; xp: number }): void {
    this.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, pay: { coins: 0, xp } }),
    );
  }

  private sendChart(seat: Seat, found?: string): void {
    const message: ChartMessage = { visited: seat.visited, ...(found && { found }) };
    this.clients.getById(seat.id)?.send(ROOM.chart, message);
  }

  /** Tells a player's page where the room has them, which it takes as it is. */
  private tellPlace(seat: Seat): void {
    seat.toldAt = performance.now();
    const { x, z, facing } = seat.aboard?.on ?? seat.placed;
    const move: Move = { x, z, facing, ...(seat.aboard && { aboard: seat.aboard.ownerId }) };
    this.clients.getById(seat.id)?.send(ROOM.move, move);
  }

  /**
   * What makes fish bite sooner at a spot: a shoal at sea, and in the Fen the
   * drifting light, and the bell while it rings, and the beam of the Snuffed
   * Light, and the sigh of the giant of Emberjaw, and a button of his anywhere, and in some waters nothing at all. They never add up: the shortest wait counts.
   */
  private soonerAt(
    x: number,
    z: number,
    { area, habitat }: { area: string; habitat: string },
  ): { wait?: number; shoal?: boolean; light?: boolean } {
    const now = seconds();
    const { shoals, lights, quickWaters, bell, isles, sleeper } = islandSettings.content;
    const shoal = this.shoals.covers(x, z, now);
    const drifting = this.lights.covers(x, z, now);
    const beam = this.lamp.covers(x, z, this.state.hour);
    const dripped = this.slagwater.wait(x, z, this.state.hour);
    const waxed = this.candle.wait(area as AreaId, habitat, x, z);
    const light = drifting || beam;
    const town = this.lampRound.wait(area);
    const quiet = this.bill.wait(area);
    const always = quickWaters[habitat];
    const lantern = this.reach.wait(area, now);
    const lamps = this.caves.wait(habitat);
    const jar = this.jar.wait(area, habitat);
    const button = this.lostButton.wait();
    const drawn = this.undertow.wait(habitat);
    const built = this.halfMade.wait({ x, z });
    const shared = this.seaEvents.wait({ x, z });
    const sung = this.choir.wait(x, z);
    const relit = this.draught.wait(x, z);
    const answered = this.deep.wait(habitat, x, z, this.state.hour);
    const acted = this.boatPlay.waitAt(x, z);
    const waits = [
      ...(always === undefined ? [] : [always]),
      ...(shoal ? [shoals.wait] : []),
      ...(drifting ? [lights.wait] : []),
      ...(beam ? [isles.beam.wait] : []),
      ...(area === bell.area && this.bell.rings(now) ? [bell.wait] : []),
      ...(area === sleeper.area && this.sleeper.sighs(now) ? [sleeper.wait] : []),
      ...(this.humsAt(x, z) ? [islandSettings.content.arches.wait] : []),
      ...(dripped === undefined ? [] : [dripped]),
      ...(waxed === undefined ? [] : [waxed]),
      ...(sung === undefined ? [] : [sung]),
      ...(relit === undefined ? [] : [relit]),
      ...(answered === undefined ? [] : [answered]),
      ...(acted < 1 ? [acted] : []),
      ...(lantern === undefined ? [] : [lantern]),
      ...(town === undefined ? [] : [town]),
      ...(quiet === undefined ? [] : [quiet]),
      ...(lamps === undefined ? [] : [lamps]),
      ...(jar === undefined ? [] : [jar]),
      ...(button === undefined ? [] : [button]),
      ...(drawn === undefined ? [] : [drawn]),
      ...(built === undefined ? [] : [built]),
      ...(shared === undefined ? [] : [shared]),
    ];
    return { ...(waits.length > 0 && { wait: Math.min(...waits) }), shoal, light };
  }

  // ------------------------------------------------------------ Frostspire Reach

  private makeReach(): Reach {
    return new Reach({
      rules: () => islandSettings.content.frost,
      odds: () => islandSettings.content.frostOdds,
      place: (id) => placeNamed(islandSettings.content.sea, id),
      seats: () => this.seats.values(),
      hour: () => this.state.hour,
      hourLasts: () => islandSettings.content.world.dayLengthSeconds / 24 / this.state.speed,
      name: (seat) => this.state.players.get(seat.id)?.name ?? '',
      send: (seat, channel, message) => this.clients.getById(seat.id)?.send(channel, message),
      show: (oil, burns) => {
        this.state.oil = Math.round(oil * 1000) / 1000;
        this.state.lantern = burns;
      },
      rubbed: ({ id }, squares, now) => this.hart.rubbed(id, squares, now),
      lit: (now) => this.hart.lit(now),
      isTaken: (x, z) => this.hart.holds(x, z) !== undefined,
      stands: (seat, spot, reach) => this.stands(seat, spot, reach),
      isTrading: (seat) => this.trades.isTrading(seat),
      keep: (seat, find, coins) => {
        const { bait, part } = find;
        const [some] = islandSettings.content.baits;
        const kept = seat.bag.keep({ coins, bait: bait ?? { id: some?.id ?? '', count: 0 } });
        const stock = part ? seat.bag.pouch.add({ [part]: 1 }) : undefined;
        const { saved: sea } = seat.finds;
        this.write(seat, (store, who) =>
          store.found(who, sea, {
            ...kept,
            reason: 'found in the snow',
            ...(stock && { stock }),
          }),
        );
        this.sendBag(seat);
        return { coins: kept.coins };
      },
      sell: (seat, bobber, price) => {
        const { bag } = seat;
        if (bag.ownsMade('bobber', bobber)) return 'owned';
        if (!bag.spend(price)) return 'coins';
        const things = bag.findBobber(bobber);
        this.write(seat, (store, who) =>
          store.buyItem(who, 'bobber', bobber, price).then(() => {}),
        );
        this.tellEarned(seat, things);
        this.sendBag(seat);
        return undefined;
      },
      pullIn: (seat, why) => seat.host.pullIn(why),
    });
  }

  // ------------------------------------------------------------ Skyglass Flats

  private makeShadows(): Shadows {
    const { shadows, shadowOdds, sea } = islandSettings.content;
    const place = placeNamed(sea, shadows.place);
    if (!place) throw new Error(`The sea has no ${shadows.place}`);
    return new Shadows(shadows, shadowOdds, place, Math.random);
  }

  /** Seconds a bobber is in the air. */
  private get flight(): number {
    return islandSettings.content.cast.flightSeconds;
  }

  /** What a cast over the flats is told of its water: the kind of shadow that turns to it, if one does. */
  private shadowFor(
    id: string,
    { area, habitat }: { area: string; habitat: string },
    x: number,
    z: number,
  ): { habitat?: string; wait?: number } {
    const { shadows, shadowOdds } = islandSettings.content;
    if (area !== shadows.area || habitat !== shadows.habitat) return {};
    const kind = this.shadows.tempt(id, x, z, seconds(), this.flight);
    return kind ? { habitat: kind.habitat, wait: shadowOdds.wait } : { wait: shadowOdds.blind };
  }

  /** Several times a second: the shadows swim on, and whoever is near hears of those that turned. */
  private moveShadows(): void {
    const now = seconds();
    const { shadows, shadowOdds, sea } = islandSettings.content;
    const place = placeNamed(sea, shadows.place);
    if (!place) return;
    const near = [...this.seats.values()].filter(
      ({ inside, placed }) =>
        !inside && Math.hypot(placed.x - place.x, placed.z - place.z) <= shadowOdds.told,
    );
    const onFoot = near.filter(({ aboard }) => !aboard);
    this.shadows.tick(
      now,
      onFoot.map(({ id, placed: { x, z } }) => ({ id, x, z })),
    );
    const news = this.shadows.news(now);
    for (const id of [...this.watching]) {
      if (!near.some((seat) => seat.id === id)) this.watching.delete(id);
    }
    for (const seat of near) {
      const isNew = !this.watching.has(seat.id);
      const message = isNew ? this.shadows.all(now) : news;
      if (!message) continue;
      const client = this.clients.getById(seat.id);
      if (!client) continue;
      this.watching.add(seat.id);
      client.send(ROOM.isle, message);
    }
  }

  // ------------------------------------------------------------ fish one can see

  private makePassers(): Passers {
    const world = {
      comes: () => islandSettings.fishSwim,
      waterAt: (x: number, z: number) => this.plainWaterAt(x, z),
      skyAt: (x: number, z: number) => this.skyOver(x, z),
      dangerFrom: (x: number, z: number) =>
        Math.min(
          ...this.sailing.map((ownerId) => this.fleet.fromHull(ownerId, x, z)),
          ...[...this.state.hunts.values()].map((great) =>
            great.mood === 'coming'
              ? Number.POSITIVE_INFINITY
              : Math.hypot(great.x - x, great.z - z) - CLEARS_ROUND_GREAT,
          ),
        ),
    };
    return new Passers(islandSettings.content, this.walk, world, Math.random);
  }

  /** The water of the map at a spot, or that of the season which the lever of Longwhile has put there. */
  private mappedWater(x: number, z: number): ReturnType<WalkMap['waterAt']> {
    const mapped = this.walk.waterAt(x, z);
    if (!mapped) return mapped;
    if (!this.state.shift) return this.thunderhearth.water(mapped);
    const lies = this.longwhile.water(QUARTERS, islandSettings.content.sea, mapped, { x, z });
    return this.thunderhearth.water(lies);
  }

  /** The sky over a spot, for everybody alike. */
  private skyOver(x: number, z: number) {
    return {
      time: timeOfDay(this.state.hour),
      weather: this.state.weather,
      season: this.state.season,
      past: this.bell.rings(seconds()),
      borrowed: placeSky(islandSettings.content.sea, x, z, this.state),
    };
  }

  /** Whose water is at a spot just now, for everybody alike: by the hour and by what lies there, and not by who asks. */
  private plainWaterAt(x: number, z: number): { area: AreaId; habitat: string } | undefined {
    const mapped = this.mappedWater(x, z);
    if (!mapped) return undefined;
    const found = this.swallow.water(mapped);
    const { isles, hold } = islandSettings.content;
    const water = holdWater(
      hold,
      waterNow(isles, found, this.state.hour, this.state.weather),
      true,
    );
    const breathed = this.bellows.water(water, { x, z }, this.state.hour);
    const moving = this.watersOf(x, z, undefined);
    if (!breathed || moving === null || !this.caves.turtle.isThere(breathed.habitat)) {
      return undefined;
    }
    const lowered = this.restWater(breathed, x, z);
    if (!lowered) return undefined;
    const plain = this.storm.water(this.jugs.water(lowered, x), x, z);
    // Behind a door of the Toll Rock is water only for whoever has paid.
    const late = this.late.water(undefined, plain, { x, z });
    if (!late || late.shut !== undefined) return undefined;
    return { area: late.area, habitat: late.habitat, ...moving };
  }

  /** What a cast is told of its water if it comes down beside a fish that swims by, which turns to it. */
  private passerFor(
    id: string,
    { hunt, lone, shut, wait = 1 }: Water,
    x: number,
    z: number,
  ): Pick<Water, 'seen' | 'wait'> {
    if (hunt || lone || shut) return {};
    const seen = this.passers.tempt(id, x, z, seconds(), this.flight);
    if (!seen) return {};
    return { seen, wait: Math.min(wait, islandSettings.content.passerOdds.wait) };
  }

  /** What else a cast is told of its water: the fish that travel and are here today, and the schools about it. */
  private aboutFor(water: Water, x: number, z: number): Pick<Water, 'visitors' | 'prey'> {
    if (water.hunt || water.lone) return {};
    const now = Date.now();
    const visitors = [
      ...visitorsTo(islandSettings.content.travels, water, now),
      ...guestsIn(islandSettings.content.guests, water, now),
      // Those of a stray weather go where it goes.
      ...(strayOver(STRAYS, x, z, now / 1000)?.fish ?? []),
      ...this.festivals.visitors(water),
      ...this.pod.visitors(water, x, z),
    ];
    const prey = this.passers.schoolsNear(x, z, seconds() + this.flight);
    return { ...(visitors.length > 0 && { visitors }), ...(prey.length > 0 && { prey }) };
  }

  /** What the fish in a player's hands did for this cast, and the one that comes to them once. */
  private comingTo(id: string, water: Water): Partial<Water> {
    const seat = this.seats.get(id);
    if (!seat || water.hunt || water.lone) return {};
    const drunk = this.drinks.water(id, water);
    const helped = { ...drunk, ...this.acts.hands.water(id, { ...water, ...drunk }) };
    const { content } = islandSettings;
    const due = onceDue(content, water.area, seat.book);
    const comes = [
      ...(due ? [{ fishId: due.fishId, chance: due.left > 0 ? content.onceChance : 1 }] : []),
      ...(helped.comes ?? []),
      ...animalsComing(SEA_ANIMALS, water, content.seaAnimalChance),
    ];
    return { ...helped, ...(comes.length > 0 && { comes }) };
  }

  /** Twice a second: fish come and go, and whoever is near hears of those. */
  private movePassers(): void {
    const now = seconds();
    this.sailing = [];
    const eyes: Eye[] = [];
    for (const { id, inside, placed, aboard } of this.seats.values()) {
      if (inside && !onSeaMap(inside)) continue;
      const ownerId = aboard?.ownerId;
      const sails = ownerId !== undefined && this.fleet.underWay(ownerId, performance.now());
      if (sails && !this.sailing.includes(ownerId)) this.sailing.push(ownerId);
      const way = sails ? this.fleet.of(ownerId)?.at.facing : undefined;
      eyes.push({ id, x: placed.x, z: placed.z, ...(way !== undefined && { sails: way }) });
    }
    this.passers.tick(now, eyes);
    for (const [id, message] of this.passers.news(now, eyes)) {
      this.clients.getById(id)?.send(ROOM.passers, message);
    }
  }

  // ------------------------------------------------------------ the Low Hold

  /** Which of a player's chests the key is in. A stand-in that is not saved has one for the visit. */
  private keyChest({ playerId, id }: Seat): number {
    return chestWithKey(islandSettings.content.hold, playerId ?? id);
  }

  /** Down through the hatch of the wreck, for whoever has dug up its key. */
  private goDownHatch(seat: Seat, place: HiddenPlace): QuestProblem | undefined {
    if (seat.finds.chests < this.keyChest(seat)) return 'locked';
    // With a fish on, or knocked out by a boss, nobody goes anywhere. Trades are asked about before.
    if (seat.host.busy || this.bosses.isHeld(seat.id)) return 'away';
    // The first time it is noted, and pays. After that there is nothing to say.
    if (!seat.quests.places.includes(place.id)) this.findPlace(seat, place);
    this.moveBetween(seat, 'hold');
    return undefined;
  }

  /** Lights a player's own lamp or puts it out. What was coming to their bobber came for how it was. */
  private setHoldLamp(seat: Seat, lit: boolean): void {
    if (seat.host.busy || lit === (seat.lampOut !== true)) return;
    seat.host.pullIn(lit ? 'You lit your lamp.' : 'You put your lamp out.');
    if (lit) delete seat.lampOut;
    else seat.lampOut = true;
    this.showPlace(seat);
    this.sendHold(seat);
  }

  private sendHold(seat: Seat): void {
    const message: IsleMessage = {
      type: 'hold',
      inside: seat.inside === 'hold',
      lit: seat.lampOut !== true,
    };
    this.clients.getById(seat.id)?.send(ROOM.isle, message);
  }

  // ------------------------------------------------------------ Slagwater Cut and the Bellows

  /** Whose bobber waits in a crack that has shut has their line in, and their bait. A fish that is on keeps it open. */
  private shutCracks(): void {
    for (const id of this.slagwater.shutOver(this.state.hour)) {
      this.slagwater.done(id);
      this.seats.get(id)?.host.pullIn(islandSettings.content.crust.shuts);
    }
  }

  /** Down through the hatch behind the forge, for whoever knows the Caldera well enough. */
  private goDownBellows(seat: Seat, place: HiddenPlace): QuestProblem | undefined {
    const { content } = islandSettings;
    const { places } = seat.quests;
    if (!opensBellows(content.breath, content, seat.book.values(), places)) return 'page';
    // With a fish on, or knocked out by a boss, nobody goes anywhere. Trades are asked about before.
    if (seat.host.busy || this.bosses.isHeld(seat.id)) return 'away';
    if (!places.includes(place.id)) this.findPlace(seat, place);
    this.moveBetween(seat, 'bellows');
    return undefined;
  }

  /** Whoever is still on a ledge once the giant has breathed out is set back at the door. */
  private breatheOut(): void {
    if (this.bellows.holds(this.state.hour)) return;
    for (const seat of this.seats.values()) {
      if (seat.inside === 'bellows' && !seat.aboard) this.sinking(seat, this.walkOf(seat));
    }
  }

  // ------------------------------------------------------------ small places with a rule of their own

  /**
   * What the quarry of the Lowering, Ebb Street, the court of the Unmoved and the pools of Dullstone
   * and the Rest of Winter are at a spot now: nothing over dry stone or ice. `seat`: who casts.
   */
  private restWater<W extends { area: AreaId; habitat: string }>(
    water: W,
    x: number,
    z: number,
    seat?: Seat,
  ): W | undefined {
    const ebbed = this.ebb.water(seat, water, { x, z });
    const found = ebbed && this.unmoved.water(ebbed);
    const named = found && lodeWater(LODESTONE, this.copper.water(seat, found, { x, z }), { x, z });
    const fought =
      named && this.brushwork.water(this.evening.water(this.forts.water(named, { x, z })), seat);
    const lowered = fought && this.quarry.water(fought, { x, z }, this.state.hour);
    const fled = lowered && this.fleeting.water(lowered, { x, z });
    const there = fled && this.lending.water(this.undertow.water(fled, { x, z }, seat), { x, z });
    const lit = there && this.tricks.water(this.dullstone.water(there), { x, z });
    return lit && this.hearth.water(lit, { z }, seconds());
  }

  /** Fish landed at the Lowering take a finger of its water with them, each of them, for everybody. */
  private lowerQuarry(water: { area: AreaId; habitat: string }, count: number): void {
    if (this.quarry.took(water, count, this.state.hour)) this.tellQuarry();
  }

  private tellQuarry(): void {
    const { landed } = this.quarry;
    for (const seat of this.seats.values()) this.tellMidway(seat, { type: 'quarry', landed });
  }

  /** A boat lies somewhere else at once, with everybody aboard: no round goes on from there. */
  private boatCarried(seat: Seat): void {
    this.arches.stop(seat);
    this.ring.stop(seat);
    this.bells.stop(seat);
    this.rope.stop(seat);
    this.showBoat(seat.id);
    this.tellSail(seat);
    for (const one of this.aboardOf(seat.id)) {
      this.placeAboard(one);
      this.showPlace(one);
    }
  }

  /** Sets somebody down elsewhere, out of the way of a water or a hedge, and says why. */
  private setDown(seat: Seat, to: { x: number; z: number }, words: string): void {
    seat.host.pullIn(words);
    seat.placed = { ...seat.placed, ...to, at: performance.now() };
    seat.firm = to;
    this.showPlace(seat);
    this.tellPlace(seat);
  }

  /**
   * Before dawn the water of the Lowering comes back, and that of Ebb Street twice a day. Each sets
   * down whoever it reaches at the head of a stair.
   */
  private fillQuarry(): void {
    if (this.quarry.tick(this.state.hour)) this.tellQuarry();
    for (const seat of this.seats.values()) {
      // Whoever has a fish on is left to land it: it is only up to their knees.
      if (seat.aboard || seat.inside || seat.host.busy) continue;
      const to = this.quarry.carries(seat.placed, this.state.hour);
      if (to) this.setDown(seat, to, QUARRY.words.carried);
      const up = this.ebb.carries(seat.placed);
      if (up) this.setDown(seat, up, EBB.words.carried);
    }
  }

  private tellHearth(by?: string): void {
    const hearth = this.hearth.now(seconds());
    for (const seat of this.seats.values()) {
      this.tellMidway(seat, { type: 'hearth', ...hearth, ...(by !== undefined && { by }) });
    }
  }

  /** Wood from the pile, or into the stove, by whoever stands there. */
  private tendHearth(seat: Seat, type: 'wood' | 'feed'): void {
    const at = type === 'wood' ? HEARTH.pile : HEARTH.stove;
    if (!this.stands(seat, at, at.reach + REACH_SLACK)) {
      this.tellMidway(seat, { type: 'refused', problem: 'away' });
      return;
    }
    if (type === 'wood') this.hearth.take(seat.id);
    else {
      const problem = this.hearth.feed(seat.id, seconds());
      if (problem) {
        this.tellMidway(seat, { type: 'refused', problem });
        return;
      }
      this.tellHearth(this.state.players.get(seat.id)?.name ?? '');
    }
    this.tellMidway(seat, { type: 'wood', carries: this.hearth.carries(seat.id) });
  }

  private midwayRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readMidwayRequest(raw);
    if (!seat || !request) return;
    if (request.type === 'set-light') {
      const problem = this.drift.setLight(seat);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (seat.aboard || seat.inside) {
      this.tellMidway(seat, { type: 'refused', problem: 'away' });
      return;
    }
    if (request.type === 'swing') {
      this.swingNet(seat, request.facing);
      return;
    }
    if (request.type === 'wheel') {
      this.tricks.wheel(seat, request.on);
      return;
    }
    if (request.type === 'tap') {
      this.dullstone.tap(seat);
      return;
    }
    if (request.type === 'ring') {
      this.cloakroom.ring(seat);
      return;
    }
    if (request.type === 'button') {
      this.lostButton.pickUp(seat);
      return;
    }
    if (request.type === 'dig' || request.type === 'lay') {
      this.digs[request.type](seat);
      return;
    }
    if (request.type === 'hat') {
      const problem = this.grove.hat(seat);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'let-go' || request.type === 'stopper' || request.type === 'plate') {
      const problem =
        request.type === 'let-go' ? this.grove.letGo(seat) : this.fleeting[request.type](seat);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'borrow' || request.type === 'bring-back') {
      const { lending } = this;
      const problem =
        request.type === 'borrow' ? lending.borrow(seat, request.book) : lending.bringBack(seat);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'step-on' || request.type === 'count') {
      const { lending } = this;
      const problem =
        request.type === 'step-on'
          ? lending.stepOn(seat, request.note)
          : lending.count(seat, request.strike, request.said);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'gold-look' || request.type === 'gold-lay' || request.type === 'weigh') {
      const { enough } = this;
      const problem =
        request.type === 'weigh'
          ? enough.weigh(seat, request.item)
          : request.type === 'gold-lay'
            ? enough.lay(seat)
            : enough.look(seat);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'bake' || request.type === 'slice' || request.type === 'mend') {
      const { seaEvents } = this;
      const problem =
        request.type === 'bake'
          ? seaEvents.bake(seat, request.item)
          : seaEvents[request.type](seat);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'build') {
      const problem = this.halfMade.build(seat, request.station, request.item);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'plug' || request.type === 'down' || request.type === 'haul') {
      const { undertow } = this;
      const problem =
        request.type === 'plug'
          ? undertow.pull(seat)
          : request.type === 'down'
            ? undertow.down(seat)
            : undertow.haul(seat);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'strike') {
      const problem = this.undertow.strike(seat, request.note);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'listen' || request.type === 'guess') {
      const problem = this.copper[request.type](seat);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'brush' || request.type === 'lay-bone') {
      const { brushwork } = this;
      const problem = request.type === 'brush' ? brushwork.brush(seat) : brushwork.lay(seat);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'fire') {
      const problem = this.forts.fire(seat, request.at);
      if (problem) this.tellMidway(seat, { type: 'refused', problem });
      return;
    }
    if (request.type === 'chip') {
      this.dullstone.chip(seat);
      return;
    }
    if (request.type !== 'shake') {
      this.tendHearth(seat, request.type);
      return;
    }
    const done = this.orchard.shake(request.tree, seat.placed, REACH_SLACK, seconds());
    if ('problem' in done) this.tellMidway(seat, { type: 'refused', problem: done.problem });
    else {
      const by = this.state.players.get(seat.id)?.name ?? '';
      for (const one of this.seats.values()) {
        this.tellMidway(one, { type: 'fell', ...done.fell, by });
      }
    }
  }

  /** Moths come and go in Mothwick Wood, and every page is told. */
  private stirMoths(): void {
    const { come, gone } = this.moths.tick(seconds(), timeOfDay(this.state.hour));
    for (const seat of this.seats.values()) {
      if (gone.length > 0) this.tellMidway(seat, { type: 'gone', ids: gone });
      if (come) this.tellMidway(seat, { type: 'fly', moths: [come] });
    }
  }

  /** The caps of Toadstools go down under whoever keeps still, and every page is told which have turned. */
  private sinkCaps(): void {
    const ashore = [...this.seats.values()].filter(({ aboard, inside }) => !aboard && !inside);
    const caps = this.caps.tick(
      seconds(),
      ashore.map(({ id, placed: { x, z } }) => ({ id, x, z })),
    );
    if (caps.length === 0) return;
    for (const seat of this.seats.values()) this.tellMidway(seat, { type: 'caps', caps });
  }

  /** The keeper's net goes round, and whatever is in it is the player's, one piece of bait a moth. */
  private swingNet(seat: Seat, facing: number): void {
    const { x, z } = seat.placed;
    if (!isOnPlace(islandSettings.content.sea, MOTHS.place, x, z)) {
      this.tellMidway(seat, { type: 'refused', problem: 'away' });
      return;
    }
    if (![...seat.quests.taken].some(({ quest }) => quest === MOTHS.quest)) {
      this.tellMidway(seat, { type: 'refused', problem: 'net' });
      return;
    }
    if (seat.host.busy) return;
    const swung = this.moths.swing(seat.id, { x, z, facing }, seconds());
    if (!swung) return;
    const { caught, startled } = swung;
    const ids = caught.map(({ id }) => id);
    const kinds = caught.map(({ kind }) => kind);
    for (const one of this.seats.values()) {
      if (one !== seat) this.tellMidway(one, { type: 'swung', by: seat.id });
      if (ids.length > 0) this.tellMidway(one, { type: 'gone', ids, by: seat.id });
      if (startled.length > 0) this.tellMidway(one, { type: 'fly', moths: startled });
    }
    if (kinds.length === 0) return;
    const kept: Record<string, number> = {};
    for (const kind of kinds) {
      const id = MOTHS.kinds.find((moth) => moth.id === kind)?.bait;
      if (!id) continue;
      const { bait } = seat.bag.keep({ coins: 0, bait: { id, count: 1 } });
      kept[id] = (kept[id] ?? 0) + bait.count;
    }
    this.write(seat, (store, who) => store.caughtBait(who, kept));
    const pieces = Object.values(kept).reduce((sum, count) => sum + count, 0);
    this.tellMidway(seat, { type: 'caught', kinds, kept: pieces });
    this.sendBag(seat);
    this.quest(seat, { type: 'netted', count: kinds.length });
  }

  /** How things stand at the small places, for a page that has just come. */
  private sendMidway(seat: Seat): void {
    for (const fall of this.orchard.falls(seconds())) {
      this.tellMidway(seat, { type: 'fell', ...fall });
    }
    this.tellMidway(seat, { type: 'moths', moths: this.moths.all(seconds()) });
    this.tellMidway(seat, { type: 'caps', caps: this.caps.all(seconds()) });
    this.tellMidway(seat, { type: 'quarry', landed: this.quarry.landed });
    this.ebb.greet(seat);
    this.copper.greet(seat);
    this.forts.greet(seat);
    this.evening.greet(seat);
    this.brushwork.greet(seat);
    this.grove.greet(seat);
    this.halfMade.greet(seat);
    this.drift.greet(seat);
    this.fleeting.greet(seat);
    this.seaEvents.greet(seat);
    this.enough.greet(seat);
    this.lending.greet(seat);
    this.undertow.greet(seat);
    this.unmoved.greet(seat);
    this.gracefall.greet(seat);
    this.tellMidway(seat, { type: 'hearth', ...this.hearth.now(seconds()) });
    this.clients.getById(seat.id)?.send(ROOM.year, this.quarterholm.tell(seat.id, seconds()));
  }

  private tellMidway(seat: Seat, message: MidwayMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.midway, message);
  }

  /** Somebody by the lamp of the Snuffed Light, who has brought it oil, lights it for everybody. */
  private lightLamp(seat: Seat): void {
    const { isles } = islandSettings.content;
    const { lamp } = isles.beam;
    if (!hasOil(isles, seat.quests.taken) || !this.stands(seat, lamp, lamp.reach)) return;
    this.state.beam = this.lamp.light(this.state.hour);
  }

  /** Somebody by one of the four anvils of Emberjaw strikes it while the giant stirs. */
  private strikeAnvil(seat: Seat, anvil: number): void {
    const place = islandSettings.content.sleeper.anvils[anvil];
    if (!place || !this.stands(seat, place, place.reach)) return;
    if (!this.sleeper.strike(anvil, this.state.hour, seconds())) return;
    this.showSleeper();
    if (this.sleeper.next(this.state.hour) !== undefined) return;
    // Played to its end: it counts for everybody who is there, whoever struck.
    const { sea, sleeper } = islandSettings.content;
    this.hunts.deed('lullaby');
    for (const one of this.seats.values()) {
      if (one.inside || placeAt(sea, one.placed.x, one.placed.z)?.id !== sleeper.place) continue;
      this.quest(one, { type: 'lulled' });
      this.weekly(one, { on: 'lulled' });
    }
  }

  /** Shows everybody how far the lullaby has got, and whether his warm breath hangs there. */
  private showSleeper(): void {
    this.state.lullaby = this.sleeper.struck(this.state.hour);
    this.state.sighs = this.sleeper.sighs(seconds());
  }

  // ------------------------------------------------------------ the shrine

  /** The sky as the shrine has to know it. */
  private get skyNow(): ShrineSky {
    const { hour, weather } = this.state;
    const hourSeconds = islandSettings.content.world.dayLengthSeconds / 24;
    return {
      hour,
      weather,
      hourSeconds,
      busy: this.bell.rings(seconds()) || this.runsOn || this.boss.awake,
    };
  }

  private shrineRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readShrineRequest(raw);
    if (!seat || !request) return;
    if (request.type === 'follow') {
      this.followLight(seat);
      return;
    }
    const { altar, elsewhere } = islandSettings.content.shrine;
    const near = [altar, ...elsewhere].some((one) => this.stands(seat, one, one.reach));
    const problem = !near
      ? 'away'
      : request.type === 'offer'
        ? this.trades.isTrading(seat)
          ? 'trading'
          : this.offer(seat, request.wish, request.fish)
        : undefined;
    if (problem) this.tellOfShrine(seat, { type: 'refused', problem });
    if (near) this.sendShrine(seat);
  }

  /** Takes an offering for a wish and grants it, or says why not. */
  private offer(seat: Seat, id: string, fish: readonly string[]): ShrineProblem | undefined {
    const { shrine } = islandSettings.content;
    if (id === 'stir') return this.offerToBoss(seat, fish);
    const wish = this.shrine.wishOf(id);
    if (!wish) return 'unknown';
    const sky = this.skyNow;
    const { problem } = this.shrine.look(wish, sky, seconds());
    if (problem) return problem;
    const given = seat.bag.offer(fish, wish.price, shrine.fishWorth);
    if (!given.ok) return given.problem;
    const { itemIds, coins } = given;
    this.write(seat, (store, who) => store.offer(who, itemIds, coins, wish.id));
    this.sendBag(seat);
    this.shrine.grant(wish, sky, seconds());
    if (wish.by === 'weather') this.setWeather({ ...this.sky, weather: wish.weather });
    else if (wish.by === 'hour') this.runOnTo(wish.part === 'dawn' ? DAWN_HOUR : DUSK_HOUR);
    const by = this.state.players.get(seat.id)?.name ?? '';
    for (const one of this.seats.values()) {
      this.tellOfShrine(one, { type: 'granted', wish: wish.id, by });
    }
    return undefined;
  }

  /**
   * The sky that the window on the lighthouse was turned to, by the shrine's own rules: no rare
   * one ends for it, nor one that somebody has paid for. It keeps no wish of the shrine from anybody.
   */
  private pickSky(weather: OrdinaryWeather, how: 'look' | 'do'): AskProblem | undefined {
    const same = islandSettings.content.shrine.wishes.find(
      (one) => one.by === 'weather' && one.weather === weather,
    );
    if (!same) return 'none';
    const wish = { ...same, id: `window-${weather}-${Math.floor(seconds())}` };
    const { problem } = this.shrine.look(wish, this.skyNow, seconds());
    if (problem) return problem === 'already' ? 'same' : 'held';
    if (how === 'look') return undefined;
    this.shrine.grant(wish, this.skyNow, seconds());
    this.setWeather({ ...this.sky, weather });
    return undefined;
  }

  /** A gift that stirs what sleeps under the pale ring. */
  private offerToBoss(seat: Seat, fish: readonly string[]): ShrineProblem | undefined {
    const { stir, fishWorth } = islandSettings.content.shrine;
    if (this.boss.awake) return 'busy';
    if (this.boss.gifts <= 0) return 'full';
    const given = seat.bag.offer(fish, stir.price, fishWorth);
    if (!given.ok) return given.problem;
    const { itemIds, coins } = given;
    this.write(seat, (store, who) => store.offer(who, itemIds, coins, 'stir'));
    this.sendBag(seat);
    this.boss.offer(stir.share);
    const by = this.state.players.get(seat.id)?.name ?? '';
    for (const one of this.seats.values()) {
      this.tellOfShrine(one, { type: 'granted', wish: 'stir', by });
    }
    return undefined;
  }

  /** Lets the clock run to an hour within a few seconds. `turnClock` stops it there. */
  private runOnTo(hour: number): void {
    const hours = (hour - this.state.hour + 24) % 24;
    const { dayLengthSeconds } = islandSettings.content.world;
    this.state.speed = Math.max(1, (hours / 24) * (dayLengthSeconds / RUNS_ON));
    this.runsOn = true;
  }

  private sendShrine(seat: Seat): void {
    const { wishes } = islandSettings.content.shrine;
    const sky = this.skyNow;
    this.tellOfShrine(seat, {
      type: 'shrine',
      wishes: wishes.map((wish) => this.shrine.look(wish, sky, seconds())),
      stir: { full: this.boss.stir.share, gifts: this.boss.gifts },
    });
  }

  private tellOfShrine(seat: Seat, message: ShrineMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.shrine, message);
  }

  /** A player by one of the ways that stop short follows the blue light over the water. */
  private followLight(seat: Seat): void {
    const { shrine } = islandSettings.content;
    const index = lightAt(shrine, this.state.hour);
    const light = index === undefined ? undefined : shrine.lights[index];
    if (!light || !this.stands(seat, light, light.reach) || seat.host.busy) return;
    seat.host.pullIn('You followed the light.');
    this.wakeAtShrine(
      seat,
      'You followed it. You wake at the shrine, a little damp, with everything you had.',
    );
  }

  /** Stands a player on a free spot by the shrine, where whoever is knocked out wakes, and tells them why. */
  private wakeAtShrine(seat: Seat, words: string): void {
    const { wakes } = islandSettings.content.shrine;
    const others = [...this.seats.values()].filter((one) => one !== seat && !one.aboard);
    const crowd = (spot: { x: number; z: number }): number =>
      others.filter(({ placed }) => Math.hypot(placed.x - spot.x, placed.z - spot.z) < 0.8).length;
    const spot = [...wakes].sort((a, b) => crowd(a) - crowd(b))[0];
    if (!spot) return;
    this.putAshore(seat, spot);
    this.tellOfShrine(seat, { type: 'woke', words });
  }

  // ------------------------------------------------------------ waters that change

  /** Whether a spot lies under the one of the Whistling Arches that hums now. */
  private humsAt(x: number, z: number): boolean {
    return this.arches.hums(x, z, this.state.weather, this.state.hour);
  }

  /** Whose water a spot is, where that is not for ever the same. */
  private watersOf(
    x: number,
    z: number,
    aboard: string | undefined,
  ): { area?: AreaId; habitat?: string } | null {
    for (const carrier of this.fleet.carriers) {
      const round = carrier.waterAt(x, z, aboard === carrier.id);
      if (round !== undefined) return round;
    }
    return this.humsAt(x, z) ? { habitat: islandSettings.content.arches.humming } : {};
  }

  // ------------------------------------------------------------ the Dawdler and Raftmarket

  /** They go on: whoever they carry goes with them, and boats in their way are moved aside. */
  private carryAll(): void {
    this.swallow.tick();
    this.drift.tick();
    // The rafts have cast off: the pages hear of it at once, as everybody on them does.
    if (this.state.raft !== this.fleet.raftmarket.stay.number) this.tellCarriers();
    this.daylight.tick();
    this.halfPint.tick();
    this.lift.tick();
    this.lines.tick();
    this.harbour.tick();
    this.longwhile.tick();
    this.ridingBook.tick();
    this.duskquill.tick();
    if (this.state.shift !== this.longwhile.shift) this.state.shift = this.longwhile.shift;
    this.punts.tick();
    for (const seat of this.seats.values()) this.carryOn(seat);
    for (const ownerId of this.fleet.makeWay()) {
      this.showBoat(ownerId);
      // A line that is out stays where it is: the boat is only pushed along a little.
      for (const seat of this.aboardOf(ownerId)) this.placeAboard(seat);
    }
  }

  private tellCarriers(): void {
    this.state.dawdler = this.fleet.dawdler.seconds;
    this.state.swallow = this.fleet.swallow.seconds;
    this.state.mouthful = this.swallow.sea;
    this.state.drift = this.fleet.drift.seconds;
    this.state.strays = Math.floor(Date.now() / 1000);
    this.state.pod = this.pod.seconds;
    this.pod.tick();
    const { number, left } = this.fleet.raftmarket.stay;
    this.state.raft = number;
    this.state.raftLeft = Math.ceil(left);
  }

  /** Works out anew where the Dawdler or the rafts have taken a player, if they carry them. */
  private carryOn(seat: Seat): void {
    if (seat.aboard && this.fleet.isCarried(seat.aboard.ownerId)) this.placeAboard(seat);
  }

  private placeAboard(seat: Seat): void {
    const there = seat.aboard && this.fleet.toIsland(seat.aboard.ownerId, seat.aboard.on);
    if (there) seat.placed = { ...there, at: performance.now() };
  }

  /** A boat lies somewhere else at once, with everybody aboard: through a gate, or out of the lift. */
  private boatMoved(seat: Seat, place: string): void {
    this.boatCarried(seat);
    for (const one of this.aboardOf(seat.id)) this.sight(one, place);
  }

  /** Writes where a boat lies into the shared state. One tied up to a carrier is where that is. */
  private showBoat(ownerId: string): void {
    const afloat = this.fleet.of(ownerId);
    const shown = this.state.boats.get(ownerId);
    if (!afloat || !shown) return;
    const { at, letIn } = afloat;
    shown.letIn = letIn;
    shown.x = at.x;
    shown.z = at.z;
    shown.facing = at.facing;
    shown.hitch = this.fleet.hitchCode(afloat);
  }

  /** Stands a player on a carrier, over the ledge nearest to where they climb from. */
  private climbOn(seat: Seat, carrier: Carrier): void {
    const { x, z, facing } = seat.placed;
    const { at } = carrier;
    const left = seat.aboard?.ownerId;
    this.arches.stop(seat);
    this.boatPlay.stop(seat);
    this.ring.stop(seat);
    this.bells.stop(seat);
    this.rope.stop(seat);
    // The boat of whoever leaves its helm for this is tied up, and comes along.
    if (left === seat.id) {
      this.fleet.hitch(left, carrier);
      this.showBoat(left);
      for (const guest of this.aboardOf(left)) if (guest !== seat) this.showPlace(guest);
    }
    if (carrier === this.fleet.swallow) this.swallow.climbed(seat, left);
    const on = nearestDeck(carrier.rules.body, toBoat(at, x, z));
    const now = performance.now();
    seat.aboard = { ownerId: carrier.id, on: { ...on, facing: facing - at.facing, at: now } };
    if (left) this.showLantern(left);
    this.sight(seat, carrier.id);
    this.showPlace(seat);
    this.tellPlace(seat);
  }

  // ------------------------------------------------------------ shoals and finds

  /** Writes where the shoals are into the shared state, when they have come, gone or moved enough. */
  private showShoals(): void {
    const { radius } = islandSettings.content.shoals;
    const natural = this.shoals.at(seconds()).map((shoal) => ({ ...shoal, radius }));
    const now = [...natural, ...this.comforts.shoals];
    const { shoals } = this.state;
    for (const id of [...shoals.keys()]) {
      if (!now.some((shoal) => shoal.id === id)) shoals.delete(id);
    }
    for (const { id, x, z, radius } of now) {
      const shown = shoals.get(id) ?? new ShoalState();
      const isNew = !shoals.has(id);
      if (!isNew && Math.hypot(shown.x - x, shown.z - z) < SHOAL_STEP) continue;
      shown.x = x;
      shown.z = z;
      shown.radius = radius;
      if (isNew) shoals.set(id, shown);
    }
  }

  /** Writes where the drifting light lies into the shared state, when it has settled or gone out. */
  private showLight(): void {
    const now = this.lights.at(seconds());
    const { lights } = this.state;
    for (const id of [...lights.keys()]) if (id !== now?.id) lights.delete(id);
    if (!now || lights.has(now.id)) return;
    const shown = new LightState();
    shown.x = now.x;
    shown.z = now.z;
    shown.words = now.words;
    lights.set(now.id, shown);
  }

  /** Time passes for what one player finds: nearer the next while their boat is under way. */
  private passAtSea(seat: Seat, passed: number): void {
    const ownerId = seat.aboard?.ownerId;
    const moving = ownerId !== undefined && this.fleet.underWay(ownerId, performance.now());
    const boat = moving ? this.fleet.of(ownerId)?.at : undefined;
    let parcel: ReturnType<Harbour['dropsBy']>;
    const dropped = () => {
      parcel = boat && this.harbour.dropsBy(boat);
      return parcel;
    };
    if (!seat.finds.pass(passed, boat, hourNow(), dropped)) return;
    this.sendFinds(seat);
    if (parcel && this.walk.waterAt(parcel.x, parcel.z)) this.harbour.dropped(seat, parcel);
  }

  /** Takes in whatever of a player's own floats by the boat they are aboard. */
  private takeFinds(seat: Seat): void {
    const ownerId = seat.aboard?.ownerId;
    if (ownerId === undefined || this.trades.isTrading(seat)) return;
    const away = (x: number, z: number): number => this.fleet.fromHull(ownerId, x, z);
    const taken = seat.finds.take(away, seat.host.level, hourNow());
    for (const one of taken) this.keepFound(seat, one);
  }

  /** The rod in hand finds things, and has caught enough for the next. */
  private haul(seat: Seat, at: { x: number; z: number }): void {
    const { id: rodId, gives } = seat.host.working;
    const kept = this.rodWorks.of(seat.id, rodId);
    if (gives?.parcels && kept.turns >= gives.parcels.every) this.sendParcel(seat, gives.parcels);
    if (!gives?.finds || kept.turns < gives.finds.every) return;
    const taken = seat.finds.haul(gives.finds, at, seat.host.level, hourNow());
    if (!taken) return;
    this.rodWorks.keep(seat.id, rodId, turned(kept));
    seat.host.showKept();
    this.keepFound(seat, taken);
    this.rodWorks.showMoment(
      seat.id,
      'find',
      ['crate', 'bottle', 'chest'].indexOf(taken.from),
      true,
    );
  }

  /** The post has come: it lands on the shore, and whoever fishes has to walk over for it. */
  private sendParcel(seat: Seat, parcels: ParcelRules): void {
    const { id: rodId } = seat.host.working;
    const spot = this.parcels.spotFor(seat, newSeed());
    const taken = spot && seat.finds.haul(inParcel(parcels), spot, seat.host.level, hourNow());
    if (!taken) return;
    this.rodWorks.keep(seat.id, rodId, turned(this.rodWorks.of(seat.id, rodId)));
    seat.host.showKept();
    this.parcels.drop(seat, { ...taken, post: true }, parcels.stays);
    this.rodWorks.showMoment(seat.id, 'parcel', 0, true);
  }

  private dig(seat: Seat): void {
    if (seat.aboard) return;
    const taken = seat.finds.dig(seat.placed.x, seat.placed.z, seat.host.level);
    // A page a moment behind is shown again where to dig.
    if (taken) this.keepFound(seat, taken);
    else this.sendFinds(seat);
  }

  /** Puts what a player found in their bag, saves it and tells their page. */
  private keepFound(seat: Seat, { from, x, z, held, prize, post }: Taken): void {
    const kept = held && seat.bag.keep(held);
    const sea = seat.finds.saved;
    const stock =
      from === 'chest'
        ? seat.bag.pouch.add(chestStock(islandSettings.content, seat.finds.chests, newSeed()))
        : undefined;
    const reason = `found a ${from}`;
    this.write(seat, (store, who) =>
      store.found(who, sea, kept && { ...kept, reason, ...(stock && { stock }) }),
    );
    const message: FindsMessage = {
      type: 'found',
      from,
      x,
      z,
      ...(kept && { held: kept }),
      ...(post && { post }),
      ...(stock && { stock }),
    };
    if (from === 'chest' && seat.finds.chests === this.keyChest(seat)) message.key = true;
    this.clients.getById(seat.id)?.send(ROOM.finds, message);
    this.sendFinds(seat);
    if (from !== 'bottle') this.weekly(seat, { on: from });
    if (from !== 'chest') {
      if (kept) this.sendBag(seat);
      return;
    }
    const { bobber } = islandSettings.content.flotsam.prize;
    const won = prize ? seat.bag.findBobber(bobber) : [];
    this.give(seat, [...won, ...this.earned(seat)]);
    this.sendBag(seat);
  }

  private sendFinds(seat: Seat): void {
    this.clients.getById(seat.id)?.send(ROOM.finds, seat.finds.view());
  }

  /** Development tools: fish that one can see, at a spot or as near ahead of a player as there is room. */
  private callFish({ placed }: Seat, fish: unknown): void {
    const asked = (typeof fish === 'object' && fish !== null ? fish : { kind: fish }) as {
      [key: string]: unknown;
    };
    const kind = OUTLINE_IDS.find((id) => id === asked.kind);
    const more = {
      ...(kind && { kind }),
      ...(typeof asked.count === 'number' && { count: Math.max(1, Math.min(15, asked.count)) }),
      lasts: 600,
    };
    if (typeof asked.x === 'number' && typeof asked.z === 'number') {
      this.passers.call(asked.x, asked.z, seconds(), more);
      return;
    }
    for (let i = 0; i < 60; i++) {
      const turn = placed.facing + (i % 2 === 0 ? 1 : -1) * Math.floor((i % 12) / 2) * 0.5;
      const far = 5 + Math.floor(i / 12) * 2;
      const at = { x: placed.x + Math.sin(turn) * far, z: placed.z + Math.cos(turn) * far };
      if (this.passers.call(at.x, at.z, seconds(), more) !== undefined) return;
    }
  }

  /** Development tools: a shoal, or a find, just ahead of a player. */
  private bringToSea(seat: Seat | undefined, shoal: boolean, find: unknown): void {
    if (!seat) return;
    const at = (seat.aboard && this.fleet.of(seat.aboard.ownerId)?.at) ?? seat.placed;
    if (shoal) {
      const ahead = 22;
      this.shoals.bring(
        at.x + Math.sin(at.facing) * ahead,
        at.z + Math.cos(at.facing) * ahead,
        seconds(),
      );
      this.showShoals();
    }
    if (find !== 'crate' && find !== 'bottle') return;
    if (seat.finds.float(at, find)) this.sendFinds(seat);
  }

  // ------------------------------------------------------------ boats

  private boatRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readBoatRequest(raw);
    if (!seat || !request) return;
    const problem = this.handleBoat(seat, request);
    if (problem) this.tellBoat(seat, { type: 'refused', problem });
  }

  private tellBoat(seat: Seat, message: BoatMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.boat, message);
  }

  /** Everyone aboard a boat, its owner too. */
  private aboardOf(ownerId: string): Seat[] {
    return [...this.seats.values()].filter((seat) => seat.aboard?.ownerId === ownerId);
  }

  /**
   * Calling a boat, boarding, stepping ashore and sailing. The page of the
   * owner sails; the room says whether a boat could have got there.
   */
  private handleBoat(seat: Seat, request: BoatRequest): BoatProblem | undefined {
    const now = performance.now();
    // A boat in the lift is the lift's: nobody sails it, gets on or gets off.
    const inLift =
      this.lift.holds(seat.aboard?.ownerId) ||
      (request.type === 'board' && this.lift.holds(request.ownerId)) ||
      (request.type === 'call' && this.lift.holds(seat.id));
    if (inLift) return request.type === 'sail' ? undefined : 'away';
    switch (request.type) {
      case 'call': {
        const on = this.fleet.carrier(seat.aboard?.ownerId);
        if (seat.aboard && !on) return 'aboard';
        const boat = seat.bag.boat(request.boatId);
        if (!boat) return 'unknown';
        const dock = on ? undefined : this.fleet.dockAt(seat.placed.x, seat.placed.z);
        if (!dock && !this.atItsBell(seat)) return 'away';
        const guests = this.aboardOf(seat.id);
        if (guests.some((guest) => guest.host.busy)) return 'fishing';
        if (dock?.most && tooLarge({ fits: dock.most }, boat)) return 'large';
        // Called again, a boat brings those aboard along. Changed for another, it leaves them at the dock.
        const same = this.fleet.of(seat.id)?.boat === boat;
        const afloat = dock
          ? this.fleet.call(seat.id, boat, dock, now)
          : on && this.fleet.callBeside(seat.id, boat, now, on);
        if (!afloat) return 'unknown';
        this.launch(seat, afloat);
        for (const guest of guests) {
          guest.host.pullIn('The boat was called to the dock.');
          if (same) this.showPlace(guest);
          else if (dock) this.putAshore(guest, dock);
          else if (on) this.climbOn(guest, on);
        }
        this.tellBoat(seat, { type: 'called', boatId: boat.id, x: afloat.at.x, z: afloat.at.z });
        return undefined;
      }
      case 'board': {
        this.carryOn(seat);
        const carrier = this.fleet.carrier(request.ownerId);
        if (carrier) {
          // Only over the side of a boat: nobody is ever near it on foot.
          const from = seat.aboard && this.fleet.of(seat.aboard.ownerId);
          if (seat.aboard?.ownerId === carrier.id) return 'aboard';
          if (!from || !carrier.canClimb(from)) return 'away';
          if (seat.host.busy) return 'fishing';
          if (seat.aboard?.ownerId === seat.id) {
            const guests = this.aboardOf(seat.id).filter((one) => one !== seat);
            if (guests.some((one) => one.host.busy)) return 'fishing';
          }
          seat.host.pullIn('You climbed aboard.');
          this.climbOn(seat, carrier);
          return undefined;
        }
        const under = this.fleet.carrier(seat.aboard?.ownerId);
        if (seat.aboard && !under) return 'aboard';
        const afloat = this.fleet.of(request.ownerId);
        const owner = this.seats.get(request.ownerId);
        if (!afloat || !owner) return 'gone';
        if (owner !== seat && this.apart(owner, seat)) return 'apart';
        if (owner !== seat) {
          const { boat } = this.people.privacyOf(owner);
          if (!lets(boat, { here: true, friend: this.people.areFriends(owner, seat) }))
            return boat === 'friends' ? 'friends' : 'alone';
        }
        const { x, z } = seat.placed;
        // A boat tied up is boarded from either ledge, wherever along its side it lies.
        const tied = under !== undefined && afloat.hitch?.to === under;
        const far =
          tied && seat.aboard && byTheWater(under.rules, seat.aboard.on)
            ? undefined
            : this.fleet.canReach(request.ownerId, x, z);
        if (far) return far;
        // The owner always has a place kept.
        const guests = this.aboardOf(request.ownerId).filter((other) => other !== owner).length;
        if (owner !== seat && guests >= afloat.boat.places - 1) return 'full';
        seat.host.pullIn('You stepped aboard.');
        const on: Placed =
          owner === seat
            ? { ...afloat.boat.helm, facing: 0, at: now }
            : {
                ...nearestDeck(afloat.boat, toBoat(afloat.at, x, z)),
                facing: seat.placed.facing - afloat.at.facing,
                at: now,
              };
        seat.aboard = { ownerId: request.ownerId, on };
        this.showLantern(request.ownerId);
        this.showPlace(seat);
        this.tellPlace(seat);
        return undefined;
      }
      case 'ashore': {
        if (!seat.aboard) return undefined;
        const spot = this.fleet.ashore(seat.aboard.ownerId, seat.aboard.on);
        if (!spot) return 'away';
        this.putAshore(seat, spot);
        return undefined;
      }
      case 'home': {
        const on = this.fleet.carrier(seat.aboard?.ownerId);
        if (seat.aboard && !on) return 'aboard';
        // Only from a landing out at sea, and only for a player who cannot sail back.
        const { home } = this.fleet;
        const { x, z } = seat.placed;
        const rings = on ? this.atItsBell(seat) : this.fleet.dockAt(x, z)?.ferry;
        if (!home || !rings) return 'away';
        if (seat.bag.ownsBoat) return 'unknown';
        if (seat.host.busy) return 'fishing';
        this.putAshore(seat, home);
        return undefined;
      }
      case 'helm': {
        const helm = this.fleet.of(seat.id)?.boat.helm;
        if (!helm || seat.aboard?.ownerId !== seat.id) return 'gone';
        const { on } = seat.aboard;
        if (Math.hypot(on.x - helm.x, on.z - helm.z) > HELM_REACH) return 'away';
        seat.aboard.on = { ...helm, facing: 0, at: now };
        this.showPlace(seat);
        this.tellPlace(seat);
        return undefined;
      }
      case 'sail': {
        // Only the owner sails, and only from aboard.
        if (seat.aboard?.ownerId !== seat.id) return undefined;
        // Knocked out by a boss at sea, nobody sails.
        if (this.ray.isHeld(seat.id)) return undefined;
        const isTowed = this.ray.tows(seat.id);
        const gust = this.boatPlay.gustOf(seat.id);
        const drawn = isTowed
          ? { x: 0, z: 0, more: TOWED_FASTER }
          : (this.playtest?.drawn(seat.id, seconds()) ??
            this.choir.drawn(seat.id, seconds()) ??
            (gust > 0 ? { x: 0, z: 0, more: gust } : undefined));
        // A time that something else pulled the boat to, or a whirlpool drew it to, is nobody's.
        // Nor is one with somebody else in the race, and a gust in the sails.
        const isRacing = this.boatPlay.isRacing(seat.id);
        const isCarried = isTowed || drawn !== undefined || isRacing;
        if (isCarried) {
          this.arches.stop(seat);
          this.ring.stop(seat);
          this.bells.stop(seat);
          this.rope.stop(seat);
        }
        if (drawn === false) return undefined;
        const aboard = this.aboardOf(seat.id);
        if (this.fleet.moves(seat.id, request) && aboard.some((one) => one.host.busy)) {
          this.tellSail(seat);
          return 'fishing';
        }
        // It has gone through to another hall since its page wrote this.
        if (this.candle.isOld(seat.id, request)) return undefined;
        if (this.lift.isOld(seat.id, request)) return undefined;
        if (this.fleeting.isOld(seat.id, request)) return undefined;
        if (this.enough.isOld(seat.id, request)) return undefined;
        const before = this.fleet.of(seat.id);
        const was = before && { at: before.at, heardAt: before.heardAt };
        const { corrected } = this.fleet.sail(
          seat.id,
          request,
          now,
          this.boss.awake || aboard.some(hasLight),
          drawn,
        );
        const afloat = this.fleet.of(seat.id);
        const shown = this.state.boats.get(seat.id);
        if (!afloat || !shown) return undefined;
        const { at } = afloat;
        this.showBoat(seat.id);
        this.playtest?.sailed(seat.id, at, seconds());
        this.choir.sailed(seat.id, at, seconds());
        if (was && isRacing) {
          const { boat } = afloat;
          this.boatPlay.moved(seat, boat, was.at, at, was.heardAt / 1000, now / 1000);
        }
        if (was && !isCarried) {
          this.arches.moved(seat, afloat.boat, was.at, at, was.heardAt / 1000, now / 1000);
          this.ring.moved(seat, afloat.boat, was.at, at, was.heardAt / 1000, now / 1000);
          this.bells.moved(seat, afloat.boat, was.at, at, was.heardAt / 1000, now / 1000);
          this.rope.moved(seat, afloat.boat, was.at, at, was.heardAt / 1000, now / 1000);
        }
        if (!isCarried && (this.candle.sailed(seat) || this.lift.sailed(seat))) return undefined;
        if (!isCarried && this.fleeting.sailed(seat)) return undefined;
        if (!isCarried && this.enough.sailed(seat)) return undefined;
        const moving = this.fleet.underWay(seat.id, now);
        this.towOn(seat);
        for (const one of aboard) {
          if (moving) one.host.pullIn('The boat is under way.');
          this.showPlace(one);
        }
        if (corrected) this.tellSail(seat);
        return undefined;
      }
    }
  }

  /** A player's boat is on the water, for everybody to see. */
  private launch(seat: Seat, afloat: Afloat): void {
    const shown = new BoatState();
    shown.kind = afloat.boat.id;
    shown.x = afloat.at.x;
    shown.z = afloat.at.z;
    shown.facing = afloat.at.facing;
    shown.letIn = afloat.letIn;
    shown.hitch = this.fleet.hitchCode(afloat);
    shown.lamp = this.candle.hung(seat.id);
    this.state.boats.set(seat.id, shown);
    this.showFlag(seat.id);
    this.showSails(seat.id);
  }

  private showSails(ownerId: string): void {
    const boat = this.state.boats.get(ownerId);
    if (boat) boat.sail = this.boatPlay.sailOf(ownerId);
  }

  /** Whether a player on a carrier stands at the bell that calls boats to it. */
  private atItsBell({ aboard }: Seat): boolean {
    return aboard !== undefined && this.fleet.carrier(aboard.ownerId)?.atBell(aboard.on) === true;
  }

  /**
   * The Crest Flag flies on every boat of whoever has one, with the crest of the guild they
   * are in; and in its place that of a crew of Lashings, once they choose to fly it.
   */
  private showFlag(ownerId: string): void {
    const boat = this.state.boats.get(ownerId);
    if (!boat) return;
    const flies = this.seats.get(ownerId)?.guildThings.has('crest-flag') === true;
    const crest = flies ? this.state.players.get(ownerId)?.crest || 'plain' : '';
    const seat = this.seats.get(ownerId);
    const crew = seat && this.crews.flag(seat);
    const flag = crew ? `crew:${crew}` : crest;
    if (boat.flag !== flag) boat.flag = flag;
    const { bench } = islandSettings.content.caves.turtle;
    const hasLamp = seat?.quests.places.includes(bench) === true;
    if (boat.homeLamp !== hasLamp) boat.homeLamp = hasLamp;
  }

  /** Reads who stands on the statues: as the room opens, and now and then for a month that was closed. */
  private async showStatues(): Promise<void> {
    const { store, content } = islandSettings;
    const last = store && (await lastWinners(store.db));
    content.guilds.boards.forEach(({ id }, at) => {
      const text = last ? statueText(last, id) : '';
      if (this.state.statues[at] !== text) this.state.statues[at] = text;
    });
  }

  /** A spirit lantern hangs at the bow of whatever boat somebody who has one is aboard. */
  private showLantern(ownerId: string): void {
    const shown = this.state.boats.get(ownerId);
    if (shown) shown.lantern = this.aboardOf(ownerId).some(hasLight);
  }

  /** Puts away boats that have lain empty too long at a dock with few berths. */
  private clearDocks(): void {
    const crewed = (ownerId: string): boolean => this.aboardOf(ownerId).length > 0;
    for (const ownerId of this.fleet.overstayed(performance.now(), crewed)) {
      this.putAway(ownerId);
      const owner = this.seats.get(ownerId);
      if (owner) this.tellBoat(owner, { type: 'cleared' });
    }
  }

  private tellSail(seat: Seat): void {
    const at = this.fleet.of(seat.id)?.at;
    if (at) this.tellBoat(seat, { type: 'sail', ...at });
  }

  /** Sits a player down on a boat or in something else that carries them, wherever they were. */
  private boardAt(seat: Seat, ownerId: string, on: Pose): void {
    const left = seat.aboard?.ownerId;
    seat.host.pullIn('You climbed aboard.');
    this.arches.stop(seat);
    this.boatPlay.stop(seat);
    this.ring.stop(seat);
    this.bells.stop(seat);
    this.rope.stop(seat);
    seat.aboard = { ownerId, on: { ...on, at: performance.now() } };
    this.placeAboard(seat);
    for (const id of new Set([left, ownerId])) if (id !== undefined) this.showLantern(id);
    this.showPlace(seat);
    this.tellPlace(seat);
    if (ownerId === seat.id) this.tellSail(seat);
  }

  /** Takes a player off a boat and stands them at a spot on the island. */
  private putAshore(
    seat: Seat,
    spot: { x: number; z: number },
    why = 'You stepped ashore.',
    facing = seat.placed.facing,
  ): void {
    seat.stillSince = performance.now();
    seat.host.pullIn(why);
    const left = seat.aboard?.ownerId;
    this.arches.stop(seat);
    this.boatPlay.stop(seat);
    this.ring.stop(seat);
    this.bells.stop(seat);
    this.rope.stop(seat);
    delete seat.aboard;
    if (left) this.showLantern(left);
    seat.placed = { x: spot.x, z: spot.z, facing, at: performance.now() };
    this.showPlace(seat);
    this.tellPlace(seat);
  }

  /** Takes a player's boat off the water, and leaves whoever is aboard at the nearest dock. */
  private putAway(ownerId: string): void {
    const tiedTo = this.fleet.carrier(ownerId) ? undefined : this.fleet.carrierOf(ownerId);
    for (const guest of this.aboardOf(ownerId)) {
      // Beside a carrier there is somewhere to go that is nearer than any dock.
      if (tiedTo && guest.id !== ownerId) {
        guest.host.pullIn('The boat has gone.');
        this.climbOn(guest, tiedTo);
        continue;
      }
      const { x, z } = guest.placed;
      this.putAshore(guest, this.lift.shore(guest) ?? this.fleet.nearestDock(x, z) ?? SPAWN);
    }
    this.fleet.remove(ownerId);
    this.state.boats.delete(ownerId);
  }

  // ------------------------------------------------------------ aquarium halls

  private hallRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readHallRequest(raw);
    if (!seat || !request) return;
    const waits = this.trades.isTrading(seat) && !HALL_WHILE_TRADING.has(request.type);
    const problem = waits ? 'trading' : this.handleHall(seat, request);
    if (problem) this.tellHall(seat, { type: 'refused', problem });
  }

  private tellHall(seat: Seat, message: HallMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.hall, message);
  }

  /** Shows a player the hall they are in, as it is now. */
  private sendHall(seat: Seat, welcome = false): void {
    const inside = hallIn(seat.inside);
    if (!inside) return;
    const guildId = this.guilds.halls.guildOf(seat);
    if (guildId) {
      const hall = this.guilds.halls.view(seat, guildId);
      const rest = { about: inside.about, guests: [], maySign: false };
      if (hall) this.tellHall(seat, { type: 'hall', hall: { ...hall, ...rest } });
      return;
    }
    const mine = inside.hall === seat.hall;
    if (mine) inside.hall.settle(Date.now());
    const { playerId } = seat;
    const blocked = (id: string): boolean => this.hasBlocked(seat, id);
    const view = inside.hall.view(inside.owner, mine, (fish) => seat.bag.valueOf(fish));
    const { content } = islandSettings;
    const whose = inside.playerId ?? inside.hall.key;
    const guest = hallGuest(content.hallGuests, content.fish, view.tanks, whose, today());
    this.tellHall(seat, {
      type: 'hall',
      hall: {
        ...view,
        ...(guest && { guest }),
        ...(mine && {
          choices: inside.hall.choices((quest) => seat.quests.done.includes(quest)),
        }),
        about: mine ? this.aboutOf(seat) : inside.about,
        guests: inside.hall.guests(blocked).map(({ name, sticker, day }) => ({
          name: name ?? 'Unnamed player',
          sticker,
          day,
        })),
        maySign: !mine && playerId !== undefined && inside.hall.maySign(playerId, today()),
      },
      ...(welcome && { welcome: true }),
    });
  }

  /** What a player's hall says of them. */
  private aboutOf(seat: Seat): OwnerView {
    const title = this.state.players.get(seat.id)?.title || null;
    return { title, ...bookSummary(islandSettings.content, seat.book.keys()) };
  }

  /** The hall of a player in the room, for them and for visitors. */
  private hallOf(seat: Seat): Inside {
    return {
      hall: seat.hall,
      owner: this.state.players.get(seat.id)?.name ?? '',
      about: this.aboutOf(seat),
      ...(seat.playerId && { playerId: seat.playerId }),
    };
  }

  private tidyHalls(): void {
    this.halls.tidy(
      new Set([...this.seats.values()].flatMap((one) => hallIn(one.inside)?.hall ?? [])),
    );
    this.guilds.halls.tidy();
  }

  /** Puts everyone but its owner out of a hall. */
  private emptyHall(owner: Seat): void {
    for (const guest of this.seats.values()) {
      if (guest === owner || hallIn(guest.inside)?.hall !== owner.hall) continue;
      this.moveBetween(guest, undefined, { shut: true });
    }
  }

  /** The halls a player may visit: those of players here now, then others, most lately played first. */
  private async listHalls(seat: Seat, name?: string): Promise<void> {
    const { store } = islandSettings;
    const { playerId } = seat;
    if (!store || !playerId) return this.tellHall(seat, { type: 'halls', halls: [] });
    const saved = await store.openHalls(playerId, name);
    const ofGuild = (id: string): string => this.halls.refOf(`${OF_GUILD}${id}`);
    const halls: HallListing[] = await this.guilds.halls.list(seat, store, ofGuild, name);
    const listed = new Set<string>([playerId]);
    for (const other of this.seats.values()) {
      const id = other.playerId;
      if (!id || listed.has(id)) continue;
      // Left out here, it is not to be taken from the saved list either.
      listed.add(id);
      const owner = this.state.players.get(other.id)?.name ?? '';
      if (name !== undefined && !owner.toLowerCase().startsWith(name.toLowerCase())) continue;
      if (!other.hall.open || other.hall.fishCount === 0 || this.apart(seat, other)) continue;
      halls.push({ ref: this.halls.refOf(id), owner, fish: other.hall.fishCount, here: true });
    }
    for (const { playerId: id, name: owner, fish } of saved) {
      if (!listed.has(id)) halls.push({ ref: this.halls.refOf(id), owner, fish, here: false });
    }
    this.tellHall(seat, { type: 'halls', halls, ...(name !== undefined && { name }) });
  }

  /** Lets a player into somebody else's hall, whether or not its owner is in the room. */
  private async visit(seat: Seat, ref: string): Promise<void> {
    const { store, content } = islandSettings;
    const ownerId = this.halls.ownerOf(ref);
    const refuse = (problem: HallProblem): void =>
      this.tellHall(seat, { type: 'refused', problem });
    if (!store || !seat.playerId || !ownerId || ownerId === seat.playerId) return refuse('shut');
    if (ownerId.startsWith(OF_GUILD)) {
      const problem = await this.guilds.halls.visit(seat, ownerId.slice(OF_GUILD.length));
      if (problem) refuse(problem);
      return;
    }
    const ownerHere = (): Seat | undefined =>
      [...this.seats.values()].find((other) => other.playerId === ownerId);
    // Loaded even if somebody is in it already, to see who has been blocked since.
    const saved = ownerHere() ? undefined : await store.load(ownerId);
    // Much can have changed while it was being read.
    if (this.seats.get(seat.id) !== seat) return;
    const problem = this.atDoors(seat);
    if (problem) return refuse(problem);
    const owner = ownerHere();
    if (owner) {
      const barred = !owner.hall.open || owner.hall.isNew || this.apart(seat, owner);
      if (barred) return refuse('shut');
      this.moveBetween(seat, this.hallOf(owner));
      this.visited(seat, ownerId);
      return;
    }
    if (!saved) return refuse('shut');
    const blocked =
      saved.blocks.some((block) => block.accountId === seat.accountId) ||
      seat.blocks.some((block) => block.accountId === saved.accountId);
    if (!saved.hall.open || saved.hall.tanks.length === 0 || blocked) return refuse('shut');
    const caught = new Map(saved.book.map((record) => [record.fishId, record.catches]));
    const inside = this.halls.of(ownerId) ?? {
      hall: new Hall(content, saved.hall, (fishId) => caught.get(fishId) ?? 0),
      playerId: ownerId,
      owner: saved.name ?? 'Unnamed player',
      about: { title: saved.title, ...bookSummary(content, caught.keys()) },
    };
    this.halls.keep(ownerId, inside);
    this.moveBetween(seat, inside);
    this.visited(seat, ownerId);
  }

  /** Somebody else's hall counts once a week. The table keeps a number made from whose it is, and not whose. */
  private visited(seat: Seat, ownerId: string): void {
    this.weekly(seat, { on: 'visited', hall: String(streamSeed(seat.week.current, ownerId)) });
  }

  /** Why a player cannot go in by the doors now, if they cannot. */
  private atDoors(seat: Seat): HallProblem | undefined {
    const { doors } = islandSettings.content.aquarium;
    if (seat.inside) return 'away';
    if (seat.aboard) return 'aboard';
    if (seat.host.busy) return 'fishing';
    return withinReach([doors], 'lanternquay', seat.placed.x, seat.placed.z) ? undefined : 'away';
  }

  /** Looks something up for a player, one thing at a time. */
  private lookUp(seat: Seat, run: () => Promise<void>): void {
    if (seat.lookingUp) return;
    seat.lookingUp = true;
    run()
      .catch((error: unknown) => {
        sayFault('Looking up a hall failed:', error);
        islandSettings.reportError?.(error, 'looking up a hall');
      })
      .finally(() => {
        delete seat.lookingUp;
      });
  }

  /**
   * Puts a player down in a hall or the grotto, or with neither back outside the way they
   * went in by. `shut` says they were put out.
   */
  private moveBetween(
    seat: Seat,
    inside: Indoors | undefined,
    { welcome = false, shut = false } = {},
  ): void {
    const { aquarium, altar, hold, breath } = islandSettings.content;
    const was = seat.inside ?? inside;
    const below = was === 'grotto';
    const deep = was === 'hold' ? hold.out : was === 'bellows' ? breath.out : undefined;
    const out = below ? altar.way : (deep ?? aquarium.doors);
    seat.host.pullIn(inside ? 'You went inside.' : 'You went outside.');
    if (inside) seat.inside = inside;
    else delete seat.inside;
    seat.placed = {
      ...(inside ? entranceOf(inside) : { x: out.x, z: out.z, facing: 0 }),
      at: performance.now(),
    };
    this.showPlace(seat);
    if (was === 'hold') this.sendHold(seat);
    else if (was === 'bellows') {
      // Where they are says all there is to say.
    } else if (inside === 'grotto') this.sendAltar(seat);
    else if (inside) this.sendHall(seat, welcome);
    else if (below) this.tellAltar(seat, { type: 'left' });
    else this.tellHall(seat, { type: 'left', ...(shut && { shut: true }) });
    this.tellPlace(seat);
    this.tidyHalls();
  }

  /**
   * Going into the player's own hall and out, buying what goes in it, moving
   * fish between the bag and the tanks and setting things out. All but going
   * in happens inside the hall. The hall decides, the bag pays, and each
   * change is written in order with the player's other writes.
   */
  private handleHall(seat: Seat, request: HallRequest): HallProblem | undefined {
    const { hall, bag } = seat;
    const { aquarium } = islandSettings.content;
    if (request.type === 'enter') {
      if (seat.inside) return undefined;
      const problem = this.atDoors(seat);
      if (problem) return problem;
      if (seat.host.level < aquarium.level) return 'level';
      const first = hall.isNew ? aquarium.tanks[0] : undefined;
      if (first) {
        hall.addTank(first.id);
        const tank = hall.saved(first.id);
        if (tank) this.write(seat, (store, who) => store.buyTank(who, tank, 0));
      }
      this.moveBetween(seat, this.hallOf(seat), { welcome: first !== undefined });
      return undefined;
    }
    if (request.type === 'leave') {
      if (hallIn(seat.inside)) this.moveBetween(seat, undefined);
      return undefined;
    }
    if (request.type === 'halls') {
      this.lookUp(seat, () => this.listHalls(seat, request.name));
      return undefined;
    }
    if (request.type === 'visit') {
      this.lookUp(seat, () => this.visit(seat, request.ref));
      return undefined;
    }
    if (request.type === 'open') {
      if (hall.open !== request.open) {
        hall.open = request.open;
        this.write(seat, (store, who) => store.setHallOpen(who, request.open));
        if (!hall.open) this.emptyHall(seat);
      }
      this.tellHall(seat, { type: 'doors', open: hall.open });
      return undefined;
    }
    if (request.type === 'sign') return this.sign(seat, request.sticker);
    // Everything else is done to the player's own hall, from inside it.
    if (hallIn(seat.inside)?.hall !== hall) return 'away';
    // What it earned until now was earned with things as they were.
    const now = Date.now();
    hall.settle(now);
    switch (request.type) {
      case 'look':
        this.sendHall(seat);
        return undefined;
      case 'collect': {
        const collected = hall.collect(now);
        if (!collected.ok) return collected.problem;
        const { waiting } = hall;
        const kept = bag.collect(collected.taken);
        this.write(seat, (store, who) => store.collect(who, kept, waiting));
        seat.host.gainXp(kept.xp);
        this.tellHall(seat, {
          type: 'collected',
          coins: kept.coins,
          xp: kept.xp,
          bait: Object.entries(kept.bait).flatMap(([id, count]) =>
            count > 0 ? { id, count } : [],
          ),
        });
        break;
      }
      case 'feed': {
        const offer = hall.offerFood(request.foodId, now);
        if (!offer.ok) return offer.problem;
        if (!bag.spend(offer.price)) return 'coins';
        hall.feed(offer.id, now);
        const { waiting } = hall;
        this.write(seat, (store, who) => store.buyFood(who, offer.id, offer.price, waiting));
        this.tellHall(seat, { type: 'bought', kind: 'food', id: offer.id });
        break;
      }
      case 'buyTank': {
        const offer = hall.offerTank(request.tankId, seat.host.level);
        if (!offer.ok) return offer.problem;
        if (!bag.spend(offer.price)) return 'coins';
        hall.addTank(offer.id);
        const tank = hall.saved(offer.id);
        if (tank) this.write(seat, (store, who) => store.buyTank(who, tank, offer.price));
        this.tellHall(seat, { type: 'bought', kind: 'tank', id: offer.id });
        break;
      }
      case 'buyHabitat':
      case 'buyDecor': {
        const kind = request.type === 'buyHabitat' ? 'habitat' : 'decor';
        const offer =
          request.type === 'buyHabitat'
            ? hall.offerHabitat(request.habitatId)
            : hall.offerDecor(request.decorId, (quest) => seat.quests.done.includes(quest));
        if (!offer.ok) return offer.problem;
        if (!bag.spend(offer.price)) return 'coins';
        if (kind === 'habitat') hall.addHabitat(offer.id);
        else hall.addDecor(offer.id);
        this.write(seat, (store, who) =>
          store.buyItem(who, kind, offer.id, offer.price).then(() => {}),
        );
        this.tellHall(seat, { type: 'bought', kind, id: offer.id });
        break;
      }
      case 'buyPiece': {
        const { content } = islandSettings;
        const offer = hall.offerPiece(request.kind, (earn) =>
          isEarned(earn, content, seat.book.values(), this.deeds(seat)),
        );
        if (!offer.ok) return offer.problem;
        if (!bag.spend(offer.price)) return 'coins';
        const piece = hall.addPiece(offer.id);
        this.write(seat, (store, who) => store.buyPiece(who, piece, offer.price));
        this.tellHall(seat, { type: 'bought', kind: 'piece', id: piece.id });
        break;
      }
      case 'mount': {
        const { id, fishId } = request;
        const record = fishId === null ? undefined : seat.book.get(fishId);
        if (fishId !== null && !record?.catches) return 'unknown';
        const fish = record && { id: record.fishId, grams: record.heaviestGrams };
        const done = hall.mount(id, fish);
        if (!done.ok) return done.problem;
        this.write(seat, (store, who) => store.mountFish(who, id, fish));
        break;
      }
      case 'setPiece':
      case 'stowPiece': {
        const problem = this.arrange(seat, hall, request);
        if (problem) return problem;
        break;
      }
      case 'put': {
        const { tankId, itemId } = request;
        const fish = bag.fishOf(itemId);
        const done = hall.accepts(tankId, fish);
        if (!done.ok) return done.problem;
        if (!fish) return 'unknown';
        bag.moveOut(itemId);
        hall.put(tankId, fish);
        this.write(seat, (store, who) => store.moveFish(who, itemId, tankId));
        break;
      }
      case 'take': {
        const { itemId } = request;
        if (!hall.holds(itemId)) return 'unknown';
        if (bag.full) return 'bag';
        const fish = hall.take(itemId);
        if (fish) bag.moveIn(fish);
        this.write(seat, (store, who) => store.moveFish(who, itemId, null));
        break;
      }
      case 'best': {
        const plan = hall.best(bag.list, bag.room);
        // Those that come out first, so that there is always a place for those that go in.
        const moving = plan.moves.flatMap(({ id, to }) => {
          const fish = hall.take(id) ?? bag.fishOf(id);
          if (fish) bag.moveOut(id);
          return fish ? [{ fish, to }] : [];
        });
        for (const { fish, to } of moving) {
          if (to === null) bag.moveIn(fish);
          else hall.put(to, fish);
          this.write(seat, (store, who) => store.moveFish(who, fish.id, to));
        }
        const { put, taken, favourites } = plan;
        const [before, after] = [Math.round(plan.before), Math.round(plan.after)];
        this.tellHall(seat, { type: 'best', put, taken, before, after, favourites });
        break;
      }
      case 'habitat':
      case 'place': {
        const done =
          request.type === 'habitat'
            ? hall.useHabitat(request.tankId, request.habitatId)
            : hall.place(request.tankId, request.kind, request.place, request.decorId);
        if (!done.ok) return done.problem;
        const tank = hall.saved(request.tankId);
        if (tank) this.write(seat, (store, who) => store.setTank(who, tank));
        break;
      }
    }
    if (CHANGES_INCOME.has(request.type)) {
      const { waiting } = hall;
      this.write(seat, (store, who) => store.setHallStore(who, waiting));
    }
    this.sendBag(seat);
    this.showHall(hall);
    return undefined;
  }

  /** Moves, paints or puts away a piece of furniture, unless somebody else sits on it or it would be in the way. */
  private arrange(
    seat: Seat,
    hall: Hall,
    request: Extract<HallRequest, { type: 'setPiece' | 'stowPiece' }>,
  ): HallProblem | undefined {
    const { id } = request;
    const inIt = [...this.seats.values()].filter((one) => hallIn(one.inside)?.hall === hall);
    const sits = (one: Seat): boolean =>
      this.state.players.get(one.id)?.pose.startsWith(`sit:${seatsOfPiece(id)}`) === true;
    if (inIt.some((one) => one !== seat && sits(one))) return 'sat';
    const people = inIt.map(({ placed: { x, z } }) => ({ x: x - HALL_AT.x, z: z - HALL_AT.z }));
    const done =
      request.type === 'stowPiece'
        ? hall.stowPiece(id)
        : hall.setPiece(id, request.at, request.paint, people);
    if (!done.ok) return done.problem;
    // Its owner gets up from it.
    const self = this.state.players.get(seat.id);
    if (self && sits(seat)) self.pose = '';
    const piece = hall.piece(id);
    if (piece) this.write(seat, (store, who) => store.setPiece(who, piece));
    return undefined;
  }

  /** Shows a hall afresh to everyone in it. */
  private showHall(hall: Hall): void {
    for (const other of this.seats.values()) {
      if (hallIn(other.inside)?.hall === hall) this.sendHall(other);
    }
  }

  /** A visitor leaves a sticker in the guest book they stand at: one a day in each hall. */
  private sign(seat: Seat, sticker: string): HallProblem | undefined {
    const { playerId } = seat;
    const inside = hallIn(seat.inside);
    const { guestBook } = islandSettings.content.aquarium;
    const { x, z } = seat.placed;
    if (!inside?.playerId || !playerId || inside.hall === seat.hall) return 'away';
    const away = Math.hypot(HALL_AT.x + guestBook.x - x, HALL_AT.z + guestBook.z - z);
    if (away > guestBook.reach + 0.5) return 'away';
    if (!guestBook.stickers.some(({ id }) => id === sticker)) return 'unknown';
    const day = today();
    if (!inside.hall.maySign(playerId, day)) return 'signed';
    const name = this.state.players.get(seat.id)?.name ?? null;
    inside.hall.sign({ visitorId: playerId, name, sticker, day });
    const ownerId = inside.playerId;
    this.write(seat, async (store) => {
      await store.sign(ownerId, playerId, sticker, day);
    });
    this.tellHall(seat, { type: 'signed' });
    this.showHall(inside.hall);
    return undefined;
  }

  /**
   * A change of clothes. A signed-in player may change only what is worn,
   * and only standing at a wardrobe, that of the town or one at home; the body was chosen at sign-up, though
   * some may choose it once more. A development stand-in may change anything
   * anywhere. Nobody may wear a showpiece they have not earned.
   */
  private setLook(client: Client, raw: unknown): void {
    const player = this.state.players.get(client.sessionId);
    const seat = this.seats.get(client.sessionId);
    if (!player || !seat) return;
    const answer = (reply: LookAnswer): void => client.send(ROOM.look, reply);
    const looks = islandSettings.content.looks;
    const look = readLook(raw, looks);
    if (!look) {
      answer({ ok: false, problem: 'not-a-look' });
      return;
    }
    let remade = false;
    // A signed-in player's body stays as made; clothes change at a wardrobe.
    // Development stand-ins may change anything, anywhere.
    if (!seat.standIn) {
      const current = readLook(JSON.parse(player.look), looks) ?? looks.starting;
      remade = !onlyWornChanged(current, look, looks);
      if (remade && !seat.canRemake) {
        answer({ ok: false, problem: 'body' });
        return;
      }
      const { x, z } = seat.placed;
      // Another glider is taken where one sets off.
      const isGlider =
        JSON.stringify({ ...current, glider: look.glider }) === JSON.stringify(look) &&
        !seat.inside &&
        glideFrom(islandSettings.content.glides, x, z, 1) !== undefined;
      if (
        !isGlider &&
        wardrobeDistance(looks, 'lanternquay', x, z) > looks.wardrobeReach &&
        !this.isAtOwnWardrobe(seat)
      ) {
        answer({ ok: false, problem: 'away' });
        return;
      }
    }
    const { content } = islandSettings;
    if (unearnedParts(look, looks, content, seat.book.values(), this.deeds(seat)).length > 0) {
      answer({ ok: false, problem: 'unearned' });
      return;
    }
    if (remade) seat.canRemake = false;
    const worn = readLook(JSON.parse(player.look), looks);
    if (worn) this.kit.changed(seat, worn, look);
    player.look = JSON.stringify(look);
    this.write(seat, (store, who) => store.setLook(who, look, remade));
    answer({ ok: true });
  }

  /** Whether they stand at a wardrobe of their own, in their own hall: there they change into what they have. */
  private isAtOwnWardrobe(seat: Seat): boolean {
    if (hallIn(seat.inside)?.hall !== seat.hall) return false;
    const at = { x: seat.placed.x - HALL_AT.x, z: seat.placed.z - HALL_AT.z };
    const { aquarium } = islandSettings.content;
    return dresserNear(aquarium, seat.hall.placed, at, DRESSES_WITHIN + 0.6) !== undefined;
  }

  /** A bite took a piece of bait. */
  private baitTaken(id: string, baitId: string): void {
    const seat = this.seats.get(id);
    if (!seat) return;
    const { spent, bare } = seat.bag.spendBait(baitId);
    if (!spent) return;
    this.firsts.baited(seat, baitId);
    this.write(seat, (store, who) => store.useBait(who, baitId));
    if (bare) this.saveGear(seat);
    this.sendBag(seat);
  }

  /** What a player has done besides catching fish, for things earned by it. */
  private deeds(seat: Seat): Deeds {
    return {
      level: seat.host.level,
      chests: seat.finds.chests,
      quests: seat.quests.done,
      places: seat.quests.places,
      lost: seat.quests.gotAwayCount,
      cup: this.cups.best(seat),
      brought: seat.quests.broughtTo,
      homes: this.homes.count(seat),
      dreams: this.dreams.count(seat),
      evenings: this.daylight.count(seat),
      pod: this.pod.minutes(seat),
      glides: this.glides.count(seat),
      chases: this.pike.wins(seat),
      together: this.together.done(seat),
      unlanded: this.unlanded.deeds(seat),
      firsts: this.firsts.count(seat),
      quickLamps: this.lampRound.isQuick(seat),
      rounds: this.bill.rounds(seat),
      crews: this.crews.ranks(seat),
      bargains: this.crews.bargains(seat),
      guild: [...seat.guildThings],
      guildPoints: seat.guildPoints,
      cards: seat.week.cards,
      bosses: bossDeeds(seat.bosses, islandSettings.content.bosses),
      hunts: huntDeeds(seat.hunts),
    };
  }

  /** Everything a player has just come to have earned. */
  private earned(seat: Seat): Thing[] {
    const deeds = this.deeds(seat);
    return [
      ...seat.bag.earn(seat.book.values(), deeds),
      ...seat.hall.earn(seat.book.values(), deeds),
    ];
  }

  /** Saves charms, bobbers and boats just earned, and tells the player of them. */
  /** Gives what they have come to have earned, if it is anything, and shows their bag with it in. */
  private mayHaveEarned(seat: Seat): void {
    const things = this.earned(seat);
    this.give(seat, things);
    if (things.length > 0) this.sendBag(seat);
  }

  private give(seat: Seat, things: readonly Thing[]): void {
    if (things.length === 0) return;
    this.write(seat, (store, who) => store.give(who, things));
    this.tellEarned(seat, things);
  }

  private tellEarned(seat: Seat, things: readonly Thing[]): void {
    if (things.length > 0) this.tell(seat, { type: 'earned', things: [...things] });
  }

  private saveGear(seat: Seat): void {
    const gear = { ...seat.bag.gear, worn: [...seat.bag.gear.worn] };
    this.write(seat, (store, who) => store.setGear(who, gear));
  }

  /** Tells a player what they carry. */
  private sendBag(seat: Seat): void {
    const { nets, altar } = seat;
    const more = { net: nets.worn, enchants: altar.view(), candle: this.candleFor(seat) };
    const fresh = seat.quests.freshIn((id) => seat.bag.toGive(id));
    this.tell(seat, { type: 'bag', bag: { ...seat.bag.view(fresh), ...more } });
    // Whatever brings a rod or a last fish ends here: a purchase, a prize, a bench, a guild's gift, a landing.
    this.payFindings(seat);
  }

  /**
   * The player's book, with what each species' mastery has earned. The odds
   * are for now: the room's time of day, weather and season, and the rod, bait
   * and charms in use.
   */
  private sendBook(seat: Seat): void {
    const title = this.state.players.get(seat.id)?.title;
    const content = islandSettings.content;
    const { bait } = seat.bag.loadout;
    const { weather, season } = this.state;
    const at = { time: timeOfDay(this.state.hour), weather };
    // Some gear works only in the waters of one area.
    const byArea = new Map<AreaId, BookConditions>();
    const nowIn = (area: AreaId): BookConditions => {
      const known = byArea.get(area);
      if (known) return known;
      const { stats, outOfHours, baitStronger } = seat.host.gearIn({ ...at, area });
      const gear = { outOfHours, baitStronger };
      const now = { ...at, season, rod: stats, gear, ...(bait && { bait: bait.id }) };
      byArea.set(area, now);
      return now;
    };
    const areaOf = new Map(content.fish.map(({ id, area }) => [id, area]));
    const deeds = this.deeds(seat);
    const message: BookMessage = {
      numbers: {
        lost: deeds.lost ?? 0,
        cleanRun: this.comforts.cleanRun(seat),
        places: placesFound(content.sea, seat.visited) + 1,
        quests: deeds.quests?.length ?? 0,
        chests: deeds.chests ?? 0,
        bossWins: seat.bosses.reduce((sum, { wins }) => sum + wins, 0),
        firsts: deeds.firsts ?? 0,
      },
      entries: [...seat.book.values()].map((record) =>
        bookEntry(content, record, nowIn(areaOf.get(record.fishId) ?? 'lanternquay')),
      ),
      ...(title && { title }),
      dark: darkShapes(content, (fishId) => seat.book.has(fishId)),
    };
    this.clients.getById(seat.id)?.send(ROOM.book, message);
  }

  /** Puts on a title the player has earned, or with none takes it off. */
  private wearTitle(seat: Seat, title: string): void {
    const player = this.state.players.get(seat.id);
    if (!player || player.title === title) return;
    const catchesOf = (fishId: string): number => seat.book.get(fishId)?.catches ?? 0;
    if (title && !titleEarned(title, islandSettings.content, catchesOf, this.deeds(seat))) return;
    player.title = title;
    this.write(seat, (store, who) => store.setTitle(who, title || null));
  }

  private chatRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readChatRequest(raw);
    if (!seat || !request) return;
    const problem = this.handleChat(seat, request);
    if (problem) this.tellChat(seat, { type: 'refused', problem });
  }

  /**
   * Chat, decided here: what is said goes through the filter and out to
   * everyone not blocked either way; reports and blocks are saved.
   */
  private handleChat(seat: Seat, request: ChatRequest): ChatProblem | undefined {
    switch (request.type) {
      case 'say': {
        if (this.words.muted(seat)) return 'muted';
        const name = this.state.players.get(seat.id)?.name ?? '';
        const speaker = { id: seat.id, name, ...(seat.playerId && { playerId: seat.playerId }) };
        const said = this.chat.say(speaker, request.text);
        if ('problem' in said) return said.problem;
        for (const other of this.seats.values()) {
          if (!this.apart(seat, other)) this.tellChat(other, { type: 'line', line: said.line });
        }
        return undefined;
      }
      case 'report': {
        if (!seat.playerId || !islandSettings.store) return 'unsaved';
        const by = seat.accountId ?? seat.playerId;
        const found = this.chat.report(seat.playerId, request.lineId, () =>
          this.chat.mayReport(by),
        );
        if ('problem' in found) return found.problem;
        const { line, around } = found;
        const reportedId = line.playerId;
        if (!reportedId) return 'gone';
        this.write(seat, (store, who) =>
          store.report({
            reporterId: who.playerId,
            reportedId,
            reason: request.reason,
            said: line.said,
            shown: line.shown,
            context: around.map((kept) => ({
              name: kept.name,
              playerId: kept.playerId ?? null,
              text: kept.shown,
              at: new Date(kept.at).toISOString(),
            })),
          }),
        );
        this.tellChat(seat, { type: 'reported' });
        return undefined;
      }
      case 'block': {
        if (!seat.playerId || !islandSettings.store) return 'unsaved';
        const other = this.seats.get(request.playerId);
        if (!other) return 'gone';
        const { playerId: blockedId, accountId } = other;
        if (accountId === seat.accountId) return 'self';
        if (!blockedId || !accountId) return 'unsaved';
        if (!seat.blocks.some((block) => block.accountId === accountId)) {
          const blockId = randomUUID();
          const name = this.state.players.get(other.id)?.name ?? null;
          const block: SavedBlock = { id: blockId, accountId, playerIds: [blockedId], name };
          seat.blocks.push(block);
          this.write(seat, async (store, who) => {
            await store.block(who.playerId, blockedId, blockId);
            // With all their other characters, who may be in a guild with this one or have a hall.
            block.playerIds = await charactersBeside(store.db, blockedId);
            await this.people.blocked(store, who.playerId, blockedId);
            await this.guilds.blocked(store, who.playerId, blockedId);
          });
          this.trades.parted(seat, other);
          // Nobody shares a boat with someone they have blocked.
          for (const [guest, owner] of [
            [other, seat],
            [seat, other],
          ] as const) {
            if (guest.aboard?.ownerId !== owner.id) continue;
            const { x, z } = guest.placed;
            this.putAshore(guest, this.lift.shore(guest) ?? this.fleet.nearestDock(x, z) ?? SPAWN);
          }
          // Nor visits their aquarium.
          for (const [guest, owner] of [
            [other, seat],
            [seat, other],
          ] as const) {
            if (hallIn(guest.inside)?.hall === owner.hall) {
              this.moveBetween(guest, undefined, { shut: true });
            }
          }
        }
        this.sendBlocked(seat);
        return undefined;
      }
      case 'unblock': {
        const at = seat.blocks.findIndex((block) => block.id === request.blockId);
        if (at >= 0) {
          seat.blocks.splice(at, 1);
          this.write(seat, (store, who) => store.unblock(who.playerId, request.blockId));
        }
        this.sendBlocked(seat);
        return undefined;
      }
    }
  }

  /** Whether one of two players has blocked the other. */
  private apart(a: Seat, b: Seat): boolean {
    const blocked = (by: Seat, who: Seat): boolean =>
      who.accountId !== undefined && by.blocks.some(({ accountId }) => accountId === who.accountId);
    return blocked(a, b) || blocked(b, a);
  }

  /** Whether a player has blocked whoever has this character, who need not be here. */
  private hasBlocked(seat: Seat, playerId: string): boolean {
    return seat.blocks.some(({ playerIds }) => playerIds.includes(playerId));
  }

  private sendBlocked(seat: Seat): void {
    this.tellChat(seat, {
      type: 'blocked',
      list: seat.blocks.map((block) => ({ id: block.id, name: block.name ?? 'Unnamed player' })),
    });
  }

  private tellChat(seat: Seat, message: ChatMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.chat, message);
  }

  private tell(seat: Seat, message: BagMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.bag, message);
  }

  /**
   * Selling, letting go, marking a favourite, buying gear and choosing what
   * to use. The bag decides; fish are sold only at a merchant and gear bought
   * only at a shop that sells it, by where the room last put the player. Each change is written to
   * the database in order with the player's other writes.
   */
  private bagRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readBagRequest(raw);
    if (!seat || !request) return;
    const problem = this.trades.isTrading(seat) ? 'trading' : this.handleBag(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
    this.sendBag(seat);
  }

  /** Does what a bag request asks, or gives the reason it cannot. */
  private handleBag(seat: Seat, request: BagRequest): BagProblem | undefined {
    const { shops, boatDocks } = islandSettings.content;
    const { bag } = seat;
    const at = (places: readonly Place[]): boolean =>
      withinReach(places, 'lanternquay', seat.placed.x, seat.placed.z);
    switch (request.type) {
      case 'sell':
      case 'sellAll': {
        if (!at(shops.merchants)) return 'away';
        const sale = request.type === 'sell' ? bag.sell(request.itemId) : bag.sellAll(request.upTo);
        if (!sale.ok) return sale.problem;
        this.write(seat, (store, who) =>
          store.sellFish(who, sale.itemIds, sale.coins).then(() => {}),
        );
        this.tell(seat, { type: 'sold', count: sale.itemIds.length, coins: sale.coins });
        this.guide(seat, { type: 'sold' });
        if (sale.onLine > 0) this.weekly(seat, { on: 'sold', coins: sale.onLine });
        break;
      }
      case 'release': {
        const fish = bag.fishOf(request.itemId);
        const done = bag.release(request.itemId);
        if (!done.ok) return done.problem;
        this.write(seat, (store, who) => store.releaseFish(who, request.itemId));
        this.grove.released(seat, fish);
        break;
      }
      case 'favourite': {
        const done = bag.favourite(request.itemId, request.on);
        if (!done.ok) return done.problem;
        this.write(seat, (store, who) => store.setFavourite(who, request.itemId, request.on));
        break;
      }
      case 'buy':
      case 'buyBobber':
      case 'buyBag':
      case 'buyBoat': {
        const yard = boatDocks.filter((dock) => dock.sells);
        const here = shops.rodShops.filter(
          (shop) => at([shop]) && (!shop.behind || this.offerings.isOpen(shop.behind)),
        );
        // Each tackle shop has its own rods and bobbers, and only some have bags.
        const wares = (list: readonly { id: string; soldIn: AreaId | null }[], id: string) => {
          const soldIn = list.find((entry) => entry.id === id)?.soldIn;
          return here.some((shop) => !soldIn || shop.wares === soldIn);
        };
        const sold =
          request.type === 'buyBoat'
            ? at(yard)
            : request.type === 'buyBag'
              ? here.some((shop) => shop.bags)
              : request.type === 'buy'
                ? islandSettings.content.rods.some(
                    (rod) => rod.id === request.rodId && here.some((shop) => sellsRod(shop, rod)),
                  )
                : wares(islandSettings.content.bobbers, request.bobberId);
        if (!sold) return 'away';
        const { level } = seat.host;
        const [kind, bought] =
          request.type === 'buy'
            ? ([
                'rod',
                bag.buy(request.rodId, level, seat.book.values(), seat.quests.done),
              ] as const)
            : request.type === 'buyBag'
              ? (['bag', bag.buyBag(request.bagId, level)] as const)
              : request.type === 'buyBoat'
                ? (['boat', bag.buyBoat(request.boatId, level)] as const)
                : (['bobber', bag.buyBobber(request.bobberId)] as const);
        if (!bought.ok) return bought.problem;
        this.write(seat, (store, who) =>
          store.buyItem(who, kind, bought.id, bought.price).then(() => {}),
        );
        this.tell(seat, { type: 'bought', kind, id: bought.id, count: 1 });
        if (kind === 'rod') this.guide(seat, { type: 'bought', rodId: bought.id });
        break;
      }
      case 'buyBait': {
        if (!at([...shops.rodShops, ...shops.baitShops])) return 'away';
        const bought = bag.buyBait(request.baitId, request.count, seat.host.level);
        if (!bought.ok) return bought.problem;
        const { id, count, price } = bought;
        this.write(seat, (store, who) => store.buyBait(who, id, count, price).then(() => {}));
        this.tell(seat, { type: 'bought', kind: 'bait', id, count });
        break;
      }
      case 'bait':
      case 'bobber':
      case 'charm': {
        const done =
          request.type === 'bait'
            ? bag.useBait(request.baitId)
            : request.type === 'bobber'
              ? bag.useBobber(request.bobberId)
              : bag.wearCharm(request.charmId, request.on, seat.host.level);
        if (!done.ok) return done.problem;
        this.saveGear(seat);
        const player = this.state.players.get(seat.id);
        if (player) player.bobber = bag.gear.bobber;
        // The odds the book shows are for the gear in use.
        if (request.type !== 'bobber') this.sendBook(seat);
        break;
      }
    }
    return undefined;
  }

  // ------------------------------------------------------------ traps

  private trapRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readTrapRequest(raw);
    if (!seat || !request) return;
    const problem = this.trades.isTrading(seat) ? 'trading' : this.handleTrap(seat, request);
    if (problem) this.tellTrap(seat, { type: 'refused', problem });
    this.sendTraps(seat);
  }

  private tellTrap(seat: Seat, message: TrapMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.trap, message);
  }

  /** Tells a player how their traps stand, and shows everybody the buoys. */
  private sendTraps(seat: Seat): void {
    this.tellTrap(seat, { type: 'traps', traps: seat.traps.view(Date.now()) });
    this.showBuoys(seat.id, seat);
  }

  /** The buoys of a player's traps in the shared state, or with nobody there none. */
  private showBuoys(id: string, seat: Seat | undefined): void {
    const { buoys } = this.state;
    const now = Date.now();
    const lying = new Map((seat?.traps.all ?? []).map((trap) => [`${id} ${trap.place}`, trap]));
    for (const key of [...buoys.keys()]) {
      if (key.startsWith(`${id} `) && !lying.has(key)) buoys.delete(key);
    }
    for (const [key, trap] of lying) {
      const shown = buoys.get(key) ?? new BuoyState();
      shown.kind = trap.kindId;
      shown.x = trap.x;
      shown.z = trap.z;
      shown.has = seat !== undefined && seat.traps.count(trap, now) > 0;
      if (!buoys.has(key)) buoys.set(key, shown);
    }
  }

  /** A fish has got into a trap since a second ago: its player is told, and its flag goes up. */
  private seeToTraps(seat: Seat): void {
    const now = Date.now();
    const got = seat.traps.all.some(
      (trap) => seat.traps.count(trap, now) !== seat.traps.count(trap, now - CLOCK_WRITE_MS - 100),
    );
    if (got) this.sendTraps(seat);
  }

  /** How far a player is from a spot, by their feet or by the side of the boat they are aboard. */
  private awayFrom(seat: Seat, spot: { x: number; z: number }): number {
    const { aboard, placed } = seat;
    if (aboard) return this.fleet.fromHull(aboard.ownerId, spot.x, spot.z);
    return Math.hypot(spot.x - placed.x, spot.z - placed.z);
  }

  /** The traps a player can see to from where they are. */
  private trapsInReach(seat: Seat): SavedTrap[] {
    if (seat.inside) return [];
    const { reach } = islandSettings.content.traps;
    // A page a moment behind may be a step farther than it knows.
    const winch = this.winchBy(seat);
    return seat.traps.all.filter(
      (trap) =>
        this.awayFrom(seat, trap) <= reach + REACH_SLACK ||
        (winch !== undefined && winchOf(WINCHES, trap) === winch),
    );
  }

  /** The winch of Long Legs a player stands at, if any. */
  private winchBy({ aboard, inside, placed }: Seat): Winch | undefined {
    return aboard || inside ? undefined : winchAt(WINCHES, placed.x, placed.z, REACH_SLACK);
  }

  /** Why nobody can see to a trap from where they are, whatever they want of it. */
  private onTheMove(seat: Seat): TrapProblem | undefined {
    const ownerId = seat.aboard?.ownerId;
    return ownerId !== undefined && this.fleet.underWay(ownerId, performance.now())
      ? 'moving'
      : undefined;
  }

  /** Where a trap let down by a player lands: just ahead, or clear of the hull they stand on. */
  private trapSpot(seat: Seat): { x: number; z: number } | undefined {
    const { x, z, facing } = seat.placed;
    const { ahead } = islandSettings.content.traps;
    const at = (far: number) => ({ x: x + Math.sin(facing) * far, z: z + Math.cos(facing) * far });
    const ownerId = seat.aboard?.ownerId;
    if (ownerId === undefined) {
      const spot = at(ahead);
      // A trap would only fall through a cloud.
      const isCloud =
        this.walk.waterAt(spot.x, spot.z)?.habitat === islandSettings.content.kite.habitat;
      return !isCloud && this.walk.castReaches(x, z, spot.x, spot.z) ? spot : undefined;
    }
    for (let far = ahead; far <= ahead + MOST_DECK; far += 0.5) {
      const spot = at(far);
      if (!this.fleet.covers(ownerId, spot.x, spot.z)) return spot;
    }
    return undefined;
  }

  /** Lets traps down, empties them, baits them and takes them up again. */
  private handleTrap(seat: Seat, request: TrapRequest): TrapProblem | undefined {
    const { bag, traps } = seat;
    const { mostBait } = islandSettings.content.traps;
    const now = Date.now();
    if (seat.inside) return 'away';
    switch (request.type) {
      case 'set': {
        if (!bag.ownsMade('trap', request.kindId)) return 'unknown';
        const problem = this.onTheMove(seat);
        if (problem) return problem;
        if (seat.host.busy) return 'fishing';
        const winch = request.hook === undefined ? undefined : this.winchBy(seat);
        if (request.hook !== undefined && !winch) return 'away';
        const spot = winch ? { ...winch.rope } : this.trapSpot(seat);
        if (!spot) return 'water';
        const { baitId } = request;
        const held = baitId === undefined ? 0 : bag.baitCount(baitId);
        if (baitId !== undefined && held === 0) return 'bait';
        const bait =
          baitId === undefined ? undefined : { id: baitId, count: Math.min(held, mostBait) };
        const hung = winch && WINCHES.hooks[request.hook ?? 0];
        const set = traps.set(request.kindId, spot, bait, seat.host.level, now, hung);
        if (!set.ok) return set.problem;
        const { trap } = set;
        if (bait) this.takeBait(seat, bait);
        this.write(seat, (store, who) => store.setTrap(who, trap));
        if (bait) this.sendBag(seat);
        return undefined;
      }
      case 'empty': {
        const problem = this.onTheMove(seat);
        if (problem) return problem;
        const near = this.trapsInReach(seat);
        if (near.length === 0) return 'away';
        return this.emptyTraps(seat, near, now);
      }
      case 'bait': {
        const trap = traps.at(request.place);
        const problem = this.onTheMove(seat);
        if (problem) return problem;
        if (!trap || !this.trapsInReach(seat).includes(trap)) return 'away';
        // Bait goes only into an empty one: nobody counts the fish first and chooses after.
        if (traps.count(trap, now) > 0) return 'fish';
        const held = bag.baitCount(request.baitId);
        const same = trap.baitId === request.baitId ? trap.baitLeft : 0;
        if (held + same === 0) return 'bait';
        const back = trap.baitId ? { id: trap.baitId, count: trap.baitLeft } : undefined;
        const returned = back && bag.keep({ coins: 0, bait: back }).bait;
        const bait = {
          id: request.baitId,
          count: Math.min(bag.baitCount(request.baitId), mostBait),
        };
        this.takeBait(seat, bait);
        const after = traps.bait(trap, bait);
        this.write(seat, (store, who) => store.baitTrap(who, after, returned));
        this.sendBag(seat);
        return undefined;
      }
      case 'lift': {
        const trap = traps.at(request.place);
        if (!trap) return 'unknown';
        if (traps.isLost(trap)) {
          // From anywhere, fish and all, as far as they fit.
          if (traps.count(trap, now) > 0) {
            const problem = this.emptyTraps(seat, [trap], now);
            if (problem) return problem;
          }
        } else if (!this.trapsInReach(seat).includes(trap)) return 'away';
        const left = traps.at(request.place) ?? trap;
        if (traps.count(left, now) > 0) return traps.isLost(left) ? 'bag' : 'fish';
        const back = left.baitId ? { id: left.baitId, count: left.baitLeft } : undefined;
        const returned = back && bag.keep({ coins: 0, bait: back }).bait;
        traps.lift(left.place);
        this.write(seat, (store, who) => store.liftTrap(who, left.place, returned));
        if (returned) this.sendBag(seat);
        return undefined;
      }
    }
  }

  /** Takes bait out of the box. With the last piece gone the hook is bare as well. */
  private takeBait(seat: Seat, { id, count }: { id: string; count: number }): void {
    const { bait } = seat.bag.gear;
    seat.bag.takeBait(id, count);
    if (seat.bag.gear.bait !== bait) this.saveGear(seat);
  }

  /** Empties traps into the bag, the fullest first, as far as there is room. */
  private emptyTraps(seat: Seat, from: readonly SavedTrap[], now: number): TrapProblem | undefined {
    const { bag, traps, host } = seat;
    const full = from
      .map((trap) => ({ trap, count: traps.count(trap, now) }))
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count);
    if (full.length === 0) return 'empty';
    let { room } = bag;
    if (room === 0) return 'bag';
    let left = 0;
    const emptied = full.flatMap(({ trap, count }) => {
      const out = Math.min(count, room);
      room -= out;
      left += count - out;
      return traps.take(trap, out, now) ?? [];
    });
    const hauled = emptied.flatMap(({ before, fish }) =>
      fish.map((one) => ({ place: before.place, one })),
    );
    const caught = host.landOthers(hauled.map(({ one }) => one));
    const landed = caught.map((fish) => this.keepFish(seat, fish, false));
    this.write(seat, (store, who) => store.emptyTraps(who, emptied, landed));
    const fish = caught.flatMap((one, index) => {
      const place = hauled[index]?.place;
      return place === undefined ? [] : [{ place, fish: one }];
    });
    this.tellTrap(seat, { type: 'emptied', fish, left });
    this.afterHaul(seat);
    this.weekly(seat, { on: 'trapped', count: caught.length });
    return undefined;
  }

  /** What fish that did not come on the line may have earned, and the bag and book with them in. */
  private afterHaul(seat: Seat): void {
    this.give(seat, this.earned(seat));
    this.sendBag(seat);
    this.sendBook(seat);
  }

  /** What a diving bird brought up: into the bag and the book, and saved with the bird's own record. */
  private keepDived(seat: Seat, fish: HauledFish, record: QuestRecord): void {
    const [caught] = seat.host.landOthers([fish]);
    if (!caught) return;
    const landed = this.keepFish(seat, caught, false);
    this.write(seat, (store, who) => store.dived(who, landed, record));
    this.around.send(seat, ROOM.bird, { type: 'brought', fish: caught } satisfies BirdMessage);
    this.afterHaul(seat);
    this.quest(seat, { type: 'dived' });
    this.weekly(seat, { on: 'dived', count: 1 });
  }

  // ------------------------------------------------------------ nets

  private netRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readNetRequest(raw);
    if (!seat || !request) return;
    const problem = this.trades.isTrading(seat) ? 'trading' : this.handleNet(seat, request);
    if (problem) this.tellNet(seat, { type: 'refused', problem });
  }

  private tellNet(seat: Seat, message: NetMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.net, message);
  }

  private showNet(seat: Seat): void {
    const player = this.state.players.get(seat.id);
    if (!player) return;
    player.net = seat.nets.worn ?? '';
    player.towing = seat.nets.towing;
  }

  private handleNet(seat: Seat, request: NetRequest): NetProblem | undefined {
    const { nets, bag } = seat;
    switch (request.type) {
      case 'wear': {
        const { netId } = request;
        if (netId !== null && !bag.ownsMade('net', netId)) return 'unknown';
        const problem = nets.wear(netId);
        if (problem) return problem;
        this.write(seat, (store, who) => store.setNet(who, netId));
        this.showNet(seat);
        this.sendBag(seat);
        return undefined;
      }
      case 'drop': {
        const at = this.atHelm(seat);
        if (!at) return 'helm';
        if (!this.fleet.underWay(seat.id, performance.now())) return 'still';
        const shoalId = this.shoals.idAt(at.x, at.z, seconds());
        const water = this.walk.waterAt(at.x, at.z);
        if (!water) return 'shoal';
        const { hour, weather, season } = this.state;
        const now = { ...water, time: timeOfDay(hour), weather, season };
        const dropped = nets.drop(shoalId, { x: at.x, z: at.z }, now, bag.room);
        if (!dropped.ok) return dropped.problem;
        this.tellNet(seat, { type: 'down', holds: dropped.holds });
        this.showNet(seat);
        return undefined;
      }
      case 'pull':
        if (!nets.towing) return 'net';
        this.bringNetIn(seat);
        return undefined;
    }
  }

  /** Where a player's own boat is, if they stand at its helm. */
  private atHelm(seat: Seat): { x: number; z: number } | undefined {
    const afloat = this.fleet.of(seat.id);
    if (!afloat || seat.aboard?.ownerId !== seat.id) return undefined;
    const { helm } = afloat.boat;
    const { on } = seat.aboard;
    if (Math.hypot(on.x - helm.x, on.z - helm.z) > HELM_REACH + REACH_SLACK) return undefined;
    return afloat.at;
  }

  /** The boat has moved, or a second has gone by: more fish are in the net, or it comes in. */
  private towOn(seat: Seat): void {
    const { nets } = seat;
    if (!nets.towing) return;
    const at = this.atHelm(seat);
    const before = nets.holding;
    const now = seconds();
    const over =
      !at ||
      !this.fleet.underWay(seat.id, performance.now()) ||
      nets.sailed({ x: at.x, z: at.z }, this.shoals.idAt(at.x, at.z, now));
    if (over) this.bringNetIn(seat);
    else if (nets.holding !== before) {
      this.tellNet(seat, { type: 'holding', fish: nets.holding });
    }
  }

  private bringNetIn(seat: Seat): void {
    const caught = seat.host.landOthers(seat.nets.bringIn());
    const landed = caught.map((fish) => this.keepFish(seat, fish, false));
    this.write(seat, (store, who) => store.haul(who, landed));
    this.tellNet(seat, { type: 'haul', fish: caught });
    this.showNet(seat);
    if (caught.length === 0) return;
    this.afterHaul(seat);
    this.weekly(seat, { on: 'hauled' });
  }

  /** A whole school out of the net that was thrown over it: into the bag and the book, and held up for all to see. */
  private keepSchool(
    seat: Seat,
    fish: readonly HauledFish[],
    record: QuestRecord,
    { x, z }: { x: number; z: number },
  ): void {
    const caught = seat.host.landOthers(fish);
    const landed = caught.map((one) => this.keepFish(seat, one, false));
    this.write(seat, (store, who) => store.haul(who, landed, record));
    this.around.send(seat, ROOM.shore, {
      type: 'netted',
      x,
      z,
      fish: caught,
    } satisfies ShoreMessage);
    const [one] = caught;
    if (one) {
      const { fishId, grams, size } = one;
      const net = { playerId: seat.id, fishId, grams, size, seconds: SCHOOL_NET.held };
      const shown: Shown = { ...net, net: caught.length };
      for (const other of this.seats.values()) {
        if (other !== seat) this.around.send(other, ROOM.shown, shown);
      }
    }
    this.afterHaul(seat);
    this.weekly(seat, { on: 'hauled' });
  }

  // ------------------------------------------------------------ the altar

  private altarRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readAltarRequest(raw);
    if (!seat || !request) return;
    if (request.type === 'enter') this.goBelow(seat);
    else if (request.type === 'draw') this.drawAtAltar(seat, request);
    else if (request.type === 'buy') this.buyRelics(seat, request.relicId, request.count);
    else if (request.type === 'lantern') this.buyLantern(seat);
    else if (request.type === 'look') {
      if (this.school.atTable(seat)) {
        this.tellAltar(seat, { type: 'drawn', drawn: seat.altar.drawn });
      }
    } else if (seat.inside === 'grotto') this.moveBetween(seat, undefined);
  }

  private tellAltar(seat: Seat, message: AltarMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.altar, message);
  }

  private refusedAtAltar(seat: Seat, why: string): void {
    this.tellAltar(seat, { type: 'refused', problem: why as AltarProblem });
    this.sendBag(seat);
  }

  /** Shows a player down in the grotto what the altar still has for them. */
  private sendAltar(seat: Seat, gift?: string): void {
    this.tellAltar(seat, { type: 'altar', drawn: seat.altar.drawn, ...(gift && { gift }) });
  }

  /** Whether a player in the grotto stands within reach of something there. */
  private standsBelow(seat: Seat, spot: { x: number; z: number; reach: number }): boolean {
    if (seat.inside !== 'grotto') return false;
    const { x, z } = seat.placed;
    return (
      Math.hypot(GROTTO_AT.x + spot.x - x, GROTTO_AT.z + spot.z - z) <= spot.reach + REACH_SLACK
    );
  }

  /** A candle a trip, but for the first and for whoever has the lantern. */
  private candleFor({ altar, bag }: Seat): number {
    const { candle, lantern } = islandSettings.content.altar;
    return !altar.beenBelow || bag.ownsMade('key', lantern.id) ? 0 : candle;
  }

  /** Down through the arch. */
  private goBelow(seat: Seat): void {
    const { altar } = islandSettings.content;
    const { bag } = seat;
    const whyNot = (): AltarProblem | undefined => {
      if (this.trades.isTrading(seat)) return 'trading';
      if (seat.inside) return 'away';
      if (seat.aboard) return 'aboard';
      if (seat.host.busy) return 'fishing';
      const { x, z } = seat.placed;
      if (!withinReach([altar.way], 'lanternquay', x, z)) return 'away';
      return seat.host.level < altar.level ? 'level' : undefined;
    };
    let gift: string | undefined;
    this.deed(seat, {
      check: () => {
        const why = whyNot() ?? (bag.coins < this.candleFor(seat) ? 'coins' : undefined);
        if (why) return { ok: false, why };
        gift = seat.altar.beenBelow ? undefined : altar.gift;
        return { ok: true, price: { coins: this.candleFor(seat) } };
      },
      run: async (store, who, { coins }) => {
        if (coins > 0 || gift) await store.goBelow(who, coins, gift);
      },
      done: () => {
        seat.altar.beenBelow = true;
        if (gift) bag.pouch.add({ [gift]: 1 });
        // They may have hopped aboard a boat in the meantime, and have paid.
        if (seat.aboard) this.putAshore(seat, altar.way);
        this.sendBag(seat);
        this.moveBetween(seat, 'grotto');
        if (gift) this.sendAltar(seat, gift);
      },
      refused: (why) => this.refusedAtAltar(seat, why),
    });
  }

  /** Why the altar takes no relic of a player's now, as far as the room can see. */
  private whyNoDraw(seat: Seat, relicId: string, rodId: string): AltarProblem | undefined {
    if (this.trades.isTrading(seat)) return 'trading';
    const { altar, relics } = islandSettings.content;
    const relic = relics.find(({ id }) => id === relicId);
    if (!relic) return 'unknown';
    if (this.school.atTable(seat)) {
      if (!this.school.mayEnchant(seat, relic)) return 'lesson';
    } else {
      if (!this.standsBelow(seat, altar.grotto.stone)) return 'away';
      if (relic.onlyAtTable) return 'table';
      if (!isAwake(this.state.hour, altar)) return 'asleep';
    }
    if (seat.host.level < relic.level) return 'level';
    if (this.state.players.get(seat.id)?.rod !== rodId) return 'changed';
    return seat.bag.pouch.count(relicId) < 1 ? 'relic' : undefined;
  }

  /** Gives the altar a relic for the rod in hand. The database has the last word, so nothing is said before it. */
  private drawAtAltar(seat: Seat, request: Extract<AltarRequest, { type: 'draw' }>): void {
    const { relicId, rodId, instead, also } = request;
    let drawn: Drawn | undefined;
    this.deed(seat, {
      check: () => {
        const why = this.whyNoDraw(seat, relicId, rodId);
        if (why) return { ok: false, why };
        const result = seat.altar.draw(
          relicId,
          rodId,
          { instead, ...(also && { also }) },
          newSeed(),
        );
        if (!result.ok) return { ok: false, why: result.problem };
        drawn = result.drawn;
        return { ok: true, price: { stock: { [relicId]: 1 } } };
      },
      run: async (store, who) => {
        if (drawn) await store.draw(who, drawn.draw);
      },
      done: () => {
        if (!drawn) return;
        seat.altar.wear(drawn);
        this.cloakroom.hang(seat, [instead, also ?? null]);
        const { enchantId } = drawn.draw;
        const player = this.state.players.get(seat.id);
        if (player) player.glow = seat.altar.shownOn(player.rod);
        this.sendBag(seat);
        this.tellAltar(seat, {
          type: 'drew',
          rodId,
          enchantId,
          instead,
          ...(also && { also }),
          drawn: seat.altar.drawn,
        });
        // The odds the book shows are for the rod in hand and what it wears.
        this.sendBook(seat);
        this.weekly(seat, { on: 'drawn' });
      },
      refused: (why) => this.refusedAtAltar(seat, why),
    });
  }

  private buyRelics(seat: Seat, relicId: string, count: number): void {
    const { relics, stock } = islandSettings.content;
    const { bag } = seat;
    const sold = relics.find(({ id }) => id === relicId)?.sold;
    const cost = (sold?.price ?? 0) * count;
    const whyNot = (): AltarProblem | undefined => {
      if (!sold) return 'unknown';
      if (seat.host.level < sold.level) return 'level';
      return bag.pouch.count(relicId) + count > stock.most ? 'full' : undefined;
    };
    this.buyBelow(seat, { id: relicId, count, cost, whyNot }, async (store, who) => {
      await store.buyRelics(who, relicId, count, cost);
    });
  }

  private buyLantern(seat: Seat): void {
    const { id, price } = islandSettings.content.altar.lantern;
    const whyNot = (): AltarProblem | undefined =>
      seat.bag.ownsMade('key', id) ? 'owned' : undefined;
    this.buyBelow(seat, { id, count: 1, cost: price, whyNot }, async (store, who) => {
      await store.buyItem(who, 'key', id, price);
    });
  }

  /** Buys something from the altar's keeper, standing by her. */
  private buyBelow(
    seat: Seat,
    ware: { id: string; count: number; cost: number; whyNot: () => AltarProblem | undefined },
    run: (store: PlayerStore, who: SeatKey) => Promise<void>,
  ): void {
    const { keeper } = islandSettings.content.altar.grotto;
    const { bag } = seat;
    const { id, count, cost } = ware;
    this.deed(seat, {
      check: () => {
        const whyNot = (): AltarProblem | undefined => {
          if (this.trades.isTrading(seat)) return 'trading';
          if (!this.standsBelow(seat, keeper)) return 'away';
          return ware.whyNot() ?? (bag.coins < cost ? 'coins' : undefined);
        };
        const why = whyNot();
        return why ? { ok: false, why } : { ok: true, price: { coins: cost } };
      },
      run,
      done: () => {
        const isKey = islandSettings.content.keyThings.some((one) => one.id === id);
        bag.made(isKey ? 'key' : 'relic', id, count);
        this.tellAltar(seat, { type: 'bought', id, count });
        this.sendBag(seat);
      },
      refused: (why) => this.refusedAtAltar(seat, why),
    });
  }

  // ------------------------------------------------------------ the Tide Table

  private weekRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readWeekRequest(raw);
    if (!seat || !request) return;
    if (request.type === 'swap') {
      const { slot, kindId } = request;
      const swapped = seat.week.swap(slot, kindId, this.weekPlayer(seat), newSeed());
      if (swapped.ok) {
        const { week, task } = swapped;
        this.write(seat, (store, who) => store.swapTask(who, week, slot, task));
      } else this.tellWeek(seat, { type: 'refused', problem: swapped.problem });
    } else if (seat.host.level < islandSettings.content.week.level) {
      this.tellWeek(seat, { type: 'refused', problem: 'level' satisfies WeekProblem });
    }
    this.sendWeek(seat);
  }

  private tellWeek(seat: Seat, message: WeekMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.week, message);
  }

  private sendWeek(seat: Seat): void {
    const view = seat.week.view(Date.now());
    if (view) this.tellWeek(seat, { type: 'week', view });
  }

  /** Development tools: a letter to one player, with a present of every kind. */
  private leaveTestLetter({ playerId }: Seat): void {
    const { store } = islandSettings;
    if (!store || !playerId) return;
    this.around.run('leaving a letter', async () => {
      await leaveLetter(store.db, {
        to: { playerId },
        title: 'Sorry about the storm',
        lines: [
          'It got in through the window of the server and sat down on the keyboard.',
          'We have dried everything that could be dried. Here is something for the fright.',
        ],
        presents: [
          { give: 'coins', coins: 250 },
          { give: 'bait', id: 'lugworm', count: 10 },
          { give: 'look', id: 'postcap' },
          { give: 'fish', id: 'dock-sprat', grams: 90, size: 'normal', shiny: true },
        ],
      });
      await this.post.look();
    });
  }

  /** What the week's dealer looks at: where a player fishes, and what they have. */
  private weekPlayer(seat: Seat): WeekPlayer {
    const { content } = islandSettings;
    const { areas, fish, rods, secrets, traps, nets, bird, altar, weighhouse } = content;
    const { bag, book, host } = seat;
    const caught = new Set(
      [...book.values()].flatMap((one) => (one.catches > 0 ? one.fishId : [])),
    );
    const fished = new Set(fish.filter(({ id }) => caught.has(id)).map(({ area }) => area));
    // What comes up in traps alone, or with a bird, is no place to send anybody with a line.
    fished.delete(traps.only.area);
    fished.delete(bird.only.area);
    fished.delete(TRAVEL_PAGE);
    fished.delete(FESTIVAL_PAGE);
    const boat = bag.ownsBoat;
    const open = weekAreas(areas, { fished, level: host.level, boat });
    const heatproof = bag.hasHeatproof;
    const { area: his } = islandSettings.content.sleeper;
    /** The basin of the Weighhouse is there only for fish. */
    const costs = (habitat: string): boolean =>
      habitat === weighhouse.water ||
      this.late.isFleeting(habitat) ||
      isFleetingWater(islandSettings.content.fleeting, habitat) ||
      isUndertowFleeting(islandSettings.content.undertow, habitat) ||
      habitat === COPPERWOOD.woken ||
      habitat === COPPERWOOD.called ||
      habitat === FORTS.dazed ||
      habitat === FORTS.truce ||
      habitat === BRUSHWORK.right ||
      habitat === BRUSHWORK.wrong ||
      EVENING.crowds.slice(1).some((crowd) => crowd.habitat === habitat) ||
      this.daylight.isFleeting(habitat);
    const has: [WeekNeed, boolean][] = [
      ['boat', boat],
      ['trap', traps.kinds.some(({ id }) => bag.ownsMade('trap', id))],
      ['net', boat && nets.kinds.some(({ id }) => bag.ownsMade('net', id))],
      ['bird', bag.ownsMade('key', bird.id)],
      ['altar', boat && host.level >= altar.level],
      ['halls', (seat.hallsOpen ?? 0) >= HALLS_FOR_A_JOB],
      ['lullaby', open.has(his)],
      ['heatproof', heatproof && open.has(his)],
      ['rods', rods.filter(({ id }) => bag.owns(id)).length >= RODS_FOR_A_JOB],
    ];
    return {
      areas: open,
      has: new Set(has.flatMap(([need, held]) => (held ? need : []))),
      waters: areas.flatMap(({ id, habitats }) =>
        open.has(id)
          ? // Nor is anybody sent to fish in lava who has no rod for it, or where fish are the price.
            habitats
              .filter(({ id: habitat, liquid }) => (!liquid || heatproof) && !costs(habitat))
              .map((habitat) => ({ area: id, habitat: habitat.id }))
          : [],
      ),
      // Nobody is sent for a fish that bites only now and then, or that others must be given for.
      fish: weekFish(fish, open, caught, (id) => {
        const secret = secrets[id];
        return !secret?.only && !secret?.under && !secret?.habitats.every(costs);
      }),
    };
  }

  /** Deals this week's table to a player who has none, once they are far enough for one. */
  private dealWeek(seat: Seat): void {
    const due = (): boolean => seat.week.isDue(Date.now(), seat.host.level);
    if (!due() || seat.dealing) return;
    seat.dealing = true;
    const { store } = islandSettings;
    const { playerId } = seat;
    // Nobody is sent to visit other halls in a week when hardly any is open.
    const looked = store && playerId ? store.openHalls(playerId) : Promise.resolve([]);
    looked
      .then((halls) => {
        if (this.seats.get(seat.id) !== seat || !due()) return;
        seat.hallsOpen = halls.length;
        const { week, tasks } = seat.week.deal(Date.now(), this.weekPlayer(seat), newSeed());
        this.write(seat, (to, who) => to.dealWeek(who, week, tasks));
        this.sendWeek(seat);
      })
      .catch((error: unknown) => {
        sayFault('Dealing a week failed:', error);
        islandSettings.reportError?.(error, 'dealing a week');
      })
      .finally(() => {
        delete seat.dealing;
      });
  }

  /** Something a player did, which may move their jobs of the week on. One that is done is paid at once. */
  private weekly(seat: Seat, event: WeekEvent): void {
    this.jobs.happened(seat, event);
    this.enough.happened(seat, event);
    const { bag, week, host } = seat;
    const prizeFor = () => ({
      level: host.level,
      who: this.weekPlayer(seat),
      held: bag.pouch.held,
    });
    const step = week.happened(event, prizeFor, newSeed());
    if (!step) return;
    const { done, coins, xp, tasks, prizes, card } = step;
    const pieces = done.flatMap(({ prize }) => Object.entries(prize?.bait ?? {}))[0];
    const bait = pieces && { id: pieces[0], count: pieces[1] };
    const stock: Record<string, number> = {};
    for (const { prize } of done) {
      for (const [id, count] of Object.entries(bag.pouch.add(prize?.stock ?? {}))) {
        stock[id] = (stock[id] ?? 0) + count;
      }
    }
    const pay = { ...bag.paid({ coins, bait }), xp, stock };
    // One write, so that what a card brings comes with it or not at all.
    const things = card ? this.earned(seat) : [];
    const moved = {
      week: step.week,
      tasks,
      pay,
      card,
      things,
      ...(prizes !== undefined && { prizes }),
    };
    const more = this.guilds.worked(seat, 'task', done.length);
    this.writeScored(seat, more, (store, who) => store.moveWeek(who, moved, more));
    host.gainXp(xp);
    for (const one of done) {
      this.tellWeek(seat, { type: 'done', ...one, coins: one.task.coins, xp: one.task.xp });
    }
    this.sendWeek(seat);
    this.tellEarned(seat, things);
    if (done.length > 0) this.sendBag(seat);
  }

  // ------------------------------------------------------------ the workbench

  private benchRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readBenchRequest(raw);
    if (!seat || !request) return;
    const recipe = islandSettings.content.recipes.find(({ id }) => id === request.recipeId);
    if (request.type === 'follow') {
      this.follow(seat, recipe?.id ?? null);
      this.sendBag(seat);
      return;
    }
    if (recipe) this.make(seat, recipe, request.times);
    else this.tellBench(seat, { type: 'refused', problem: 'unknown' });
  }

  private tellBench(seat: Seat, message: BenchMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.bench, message);
  }

  private follow(seat: Seat, recipeId: string | null): void {
    if (seat.bag.following === recipeId || !seat.bag.follow(recipeId)) return;
    this.write(seat, (store, who) => store.setRecipe(who, recipeId));
  }

  /** Makes something at a bench. The database has the last word, so nothing is said before it. */
  private make(seat: Seat, recipe: Recipe, times: number): void {
    const { content } = islandSettings;
    const { bag, hall } = seat;
    const { makes } = recipe;
    /** The fish that go, chosen when the turn comes. */
    let given: readonly SavedFish[] = [];
    this.deed(seat, {
      check: () => {
        // A trade may have begun since it was asked for.
        if (this.trades.isTrading(seat)) return { ok: false, why: 'trading' };
        const problem = this.atBench(seat)
          ? whyNot(recipe, times, this.maker(seat), content.bench)
          : 'away';
        if (problem) return { ok: false, why: problem };
        given = fishFor(recipe, bag.asMaker.fish).slice(0, (recipe.fish?.count ?? 0) * times);
        const stock = Object.fromEntries(recipe.parts.map(({ id, count }) => [id, count * times]));
        return { ok: true, price: { coins: recipe.coins * times, stock, fish: given } };
      },
      run: (store, who) =>
        store.make(
          who,
          recipe,
          times,
          given.map(({ id }) => id),
        ),
      done: () => {
        const xp = recipe.xp ?? 0;
        bag.made(makes.kind, makes.id, (makes.count ?? 1) * times);
        if (makes.kind === 'decor') for (let i = 0; i < times; i++) hall.addDecor(makes.id);
        // What is made once is no longer something to gather for.
        if (bag.following === recipe.id && !madeAgain(recipe, content.bench))
          this.follow(seat, null);
        seat.host.gainXp(xp);
        this.tellBench(seat, { type: 'made', recipeId: recipe.id, times, xp });
        this.weekly(seat, { on: 'made' });
        this.sendBag(seat);
      },
      refused: (why) => {
        this.tellBench(seat, { type: 'refused', problem: why as BenchProblem });
        this.sendBag(seat);
      },
    });
  }

  // ------------------------------------------------------------ the stalls of Raftmarket

  private swapRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readSwapRequest(raw);
    if (!seat || !request) return;
    const swap = this.fleet.raftmarket.swapOf(request.swap);
    if (swap) this.swap(seat, swap, request.stay);
    else this.tellSwap(seat, { type: 'refused', problem: 'unknown' });
  }

  private tellSwap(seat: Seat, message: SwapMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.swap, message);
  }

  /** Gives somebody a thing off a stall for their fish. The database has the last word, as at the bench. */
  private swap(seat: Seat, swap: Swap, stay: number): void {
    const { bag, hall } = seat;
    const { raftmarket } = this.fleet;
    const { kind, id, count = 1 } = swap.gives;
    let given: readonly SavedFish[] = [];
    this.deed(seat, {
      check: () => {
        if (this.trades.isTrading(seat)) return { ok: false, why: 'trading' };
        if (!this.standsBy(seat, swap.person)) return { ok: false, why: 'away' };
        // What the player was shown may be what the stall wanted at the last berth.
        if (stay !== raftmarket.stay.number) return { ok: false, why: 'changed' };
        const want = raftmarket.wants(swap);
        const problem = whyNoSwap(swap, stay, {
          carries: (fish) => bag.toGive(fish).length,
          owns: (bobber) => bag.ownsMade('bobber', bobber),
          roomFor: (bait) => bag.asMaker.roomFor('bait', bait),
        });
        if (problem) return { ok: false, why: problem };
        given = bag.toGive(want.fish).slice(0, want.count);
        return { ok: true, price: { fish: given } };
      },
      run: (store, who) =>
        store.make(
          who,
          { id: `raftmarket ${swap.id}`, makes: { kind, id, count }, parts: [], coins: 0 },
          1,
          given.map((fish) => fish.id),
        ),
      done: () => {
        bag.made(kind, id, count);
        if (kind === 'decor') hall.addDecor(id);
        this.tellSwap(seat, { type: 'swapped', swap: swap.id });
        this.sendBag(seat);
      },
      refused: (why) => {
        this.tellSwap(seat, { type: 'refused', problem: why as SwapProblem });
        this.sendBag(seat);
      },
    });
  }

  /** The level that opens the bench puts its first recipe on the goal line, for somebody who follows none. */
  private showBench(seat: Seat, level: number): void {
    const { bench, recipes } = islandSettings.content;
    const first = recipes[0];
    if (level !== bench.level || !first || seat.bag.following !== null) return;
    if (!seat.bag.ownsMade(first.makes.kind, first.makes.id)) this.follow(seat, first.id);
  }

  private atBench(seat: Seat): boolean {
    const { x, z } = seat.placed;
    const { benches } = islandSettings.content.bench;
    return !seat.aboard && !seat.inside && withinReach(benches, 'lanternquay', x, z);
  }

  private maker(seat: Seat): Maker<SavedFish> {
    return {
      ...seat.bag.asMaker,
      level: seat.host.level,
      hasDone: (needs) =>
        isEarned(needs, islandSettings.content, seat.book.values(), this.deeds(seat)),
    };
  }

  /**
   * The guided first catch. Talking to the guide counts only beside them, by
   * where the room last put the player; skipping ends it for good.
   */
  private guideRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readGuideRequest(raw);
    if (!seat || !request) return;
    if (request.type === 'talk') {
      const { guide, townsfolk } = islandSettings.content;
      const guideAt = townsfolk.people.filter((person) => person.id === guide.guide);
      if (!withinReach(guideAt, this.walk.map.area, seat.placed.x, seat.placed.z)) return;
    }
    this.guide(seat, request);
  }

  /** Moves a player on in the guide when they have done its step, and says so. */
  private guide(seat: Seat, event: GuideEvent): void {
    const step = guideAfter(islandSettings.content.guide, seat.guideStep, event, (rodId) =>
      seat.bag.owns(rodId),
    );
    if (step === seat.guideStep) return;
    seat.guideStep = step;
    const { id = 'done' } = islandSettings.content.guide.steps[step] ?? {};
    this.counts.guide(event.type === 'skip' ? 'skipped' : id);
    this.saveGuide(seat);
    this.sendGuide(seat);
    if (this.opening.isIn(seat) && !islandSettings.content.guide.steps[step]?.aboard) {
      const { x, z, facing } = this.opening.ashore;
      this.putAshore(seat, { x, z }, 'You stepped ashore.', facing);
    }
  }

  private saveGuide(seat: Seat): void {
    const step = seat.guideStep;
    this.write(seat, (store, who) => store.setGuideStep(who, step));
  }

  private isRowed({ guideStep }: Seat): boolean {
    return stepInGuide(islandSettings.content.guide, guideStep)?.aboard === true;
  }

  private sendGuide(seat: Seat): void {
    const message: GuideMessage = {
      step: seat.guideStep,
      ...(this.isRowed(seat) && seat.rowed),
    };
    this.clients.getById(seat.id)?.send(ROOM.guide, message);
  }

  // ------------------------------------------------------------ quests

  private questRequest(client: Client, raw: unknown): void {
    const seat = this.seats.get(client.sessionId);
    const request = readQuestRequest(raw);
    if (!seat || !request) return;
    const problem = this.trades.isTrading(seat) ? 'trading' : this.handleQuest(seat, request);
    if (problem) this.tellQuest(seat, { type: 'refused', problem });
    // Turning a stone owl changes nothing else, and is done many times over.
    if (request.type !== 'touch' || problem) this.sendQuests(seat);
  }

  /** How long ago the spirit bell was rung, while it rings, for a step that asks for it. */
  private get struck(): { bell?: number } {
    const bell = this.bell.since(seconds());
    return bell === undefined ? {} : { bell };
  }

  /** Whether a player is on their feet within reach of something. */
  private stands(seat: Seat, spot: { x: number; z: number }, reach: number): boolean {
    // In the Bellows there are people and things to stand by, as out of doors.
    if (seat.aboard || (seat.inside && seat.inside !== 'bellows')) return false;
    if (this.glides.isGliding(seat.id)) return false;
    return Math.hypot(spot.x - seat.placed.x, spot.z - seat.placed.z) <= reach;
  }

  private standsBy(seat: Seat, person: string): boolean {
    const { content } = islandSettings;
    const { townsfolk, pastFolk } = content;
    // Those on the Dawdler and the rafts are talked to there, and nowhere else.
    for (const { id, rules } of this.fleet.carriers) {
      const aboard = rules.people.find((one) => one.id === person);
      if (!aboard) continue;
      const on = seat.aboard?.ownerId === id ? seat.aboard.on : undefined;
      return on !== undefined && Math.hypot(on.x - aboard.x, on.z - aboard.z) <= aboard.reach;
    }
    const past = this.bell.rings(seconds()) ? pastFolk : [];
    const there = [...townsfolk.people, ...past].find(({ id }) => id === person);
    if (!there) return false;
    const { hour, weather } = this.state;
    if (!comesNow(there, { time: timeOfDay(hour), weather })) return false;
    if (there.stays && !staysNow(there.stays, Date.now() + this.dateShift)) return false;
    const now = whereAbouts(there, content.quests, [...seat.quests.taken]);
    return now !== undefined && this.stands(seat, now, there.reach);
  }

  /** Does what a quest request asks, or gives the reason it cannot. */
  private handleQuest(seat: Seat, request: QuestRequest): QuestProblem | undefined {
    const { quests, bag } = seat;
    const { content } = islandSettings;
    switch (request.type) {
      case 'take': {
        const giver = content.quests.find(({ id }) => id === request.quest)?.giver;
        if (!giver) return 'unknown';
        if (!this.standsBy(seat, giver)) return 'away';
        const { level } = seat.host;
        const record = quests.take(request.quest, {
          level,
          visited: seat.visited,
          rods: bag.rodIds,
        });
        if (!record) return 'unknown';
        this.write(seat, (store, who) => store.setQuest(who, record));
        this.questsAt(seat);
        this.ring.taken(seat, request.quest);
        this.bells.taken(seat, request.quest);
        this.rope.taken(seat, request.quest);
        // A time already on the slate is as good as a new one.
        if (this.arches.hasSailed(seat)) {
          const mark = this.arches.best(seat);
          this.quest(seat, { type: 'sailed', ...(mark && { mark }) }, request.quest);
        }
        return undefined;
      }
      case 'ride':
        return this.rides.ask(seat, request.quest);
      case 'lead':
        return this.leads.ask(seat, request.quest);
      // From wherever they are: it is a matter of the quest book, and nobody need be asked.
      case 'giveUp': {
        const { quest } = request;
        if (!quests.stepOf(quest)) return 'unknown';
        if (!quests.giveUp(quest)) return 'kept';
        this.write(seat, (store, who) => store.dropQuest(who, quest));
        this.crews.gaveUp(seat, quest);
        this.tellQuest(seat, { type: 'gaveUp', quest });
        return undefined;
      }
      case 'greet': {
        if (!this.standsBy(seat, request.person)) return 'away';
        this.jobs.happened(seat, { type: 'greeted', person: request.person });
        const record = quests.greet(request.person, Date.now());
        if (record) this.write(seat, (store, who) => store.setQuest(who, record));
        return undefined;
      }
      case 'gift': {
        const person = content.onceGifts.find(({ id }) => id === request.gift)?.person;
        if (!person) return 'unknown';
        if (!this.standsBy(seat, person)) return 'away';
        const { level } = seat.host;
        const given = quests.give(request.gift, { level, visited: seat.visited });
        if (!given) return 'unknown';
        const { gift, record } = given;
        const paid = bag.paid(gift.gives);
        this.write(seat, (store, who) =>
          store.setQuest(who, record, { counted: true, pay: { ...paid, xp: 0 } }),
        );
        this.tellQuest(seat, { type: 'gift', gift: gift.id, ...paid });
        this.sendBag(seat);
        return undefined;
      }
      case 'show': {
        const task = quests.between(request.quest, request.part);
        if (task?.by !== 'show') return 'unknown';
        if (!this.standsBy(seat, task.person)) return 'away';
        const fish = bag.fishOf(request.item);
        // One that somebody else caught is no news of this player's.
        if (!fish || fish.catcher !== undefined) return 'fish';
        const { person } = task;
        const [moved] = quests.happened({ type: 'shown', person, fish }, request.quest);
        if (!moved) return 'other';
        this.keepQuest(seat, moved);
        return undefined;
      }
      case 'persuade': {
        const task = quests.between(request.quest);
        if (task?.by !== 'persuade') return 'unknown';
        const { person } = task;
        if (!this.standsBy(seat, person)) return 'away';
        const came = persuade(quests, content, request, {
          time: timeOfDay(this.state.hour),
          ranks: this.crews.ranks(seat),
        });
        if ('problem' in came) return came.problem;
        const { told, kept } = came;
        this.tellQuest(seat, told);
        if (kept) this.write(seat, (store, who) => store.setQuest(who, kept));
        if (told.as === 'won') this.quest(seat, { type: 'persuaded', person }, request.quest);
        return undefined;
      }
      case 'try': {
        const { quest } = request;
        const trial = quests.trialOf(quest);
        if (!trial) return 'unknown';
        const { task, hangs } = trial;
        const { person, rod } = task;
        if (!this.standsBy(seat, person)) return 'away';
        if (rod !== undefined && seat.host.rodInHand.id !== rod) return 'rod';
        const begun = seat.host.trial(
          quest,
          () => startTrial(content, task),
          (as) => {
            // Only the step in hand can end, so a trial passed twice pays once.
            if (hangs && as === 'passed') this.quest(seat, { type: 'passed', person }, quest);
          },
        );
        return begun ? undefined : 'busy';
      }
      case 'tell': {
        const task = quests.between(request.quest, request.part);
        if (task?.by !== 'talk' && task?.by !== 'bring') return 'unknown';
        if (!this.standsBy(seat, task.person)) return 'away';
        // Before anything is paid or handed over for a step that would not move.
        if (!bellHolds(task, this.struck.bell)) return 'bell';
        const given = task.by === 'bring' ? bag.toGive(task.fish).slice(0, task.count) : [];
        if (task.by === 'bring' && given.length < task.count) return 'fish';
        const price = task.by === 'talk' ? (task.coins ?? 0) : 0;
        if (price > 0 && !bag.spend(price)) return 'coins';
        const ids = given.map(({ id }) => id);
        bag.handOver(ids);
        const [moved] = quests.happened(
          { type: 'told', person: task.person, ...this.struck },
          request.quest,
        );
        if (price > 0) {
          this.write(seat, async (store, who) => {
            await store.changeCoins(who, -price, `quest ${request.quest}`);
          });
        }
        if (moved) this.keepQuest(seat, moved, ids);
        if (ids.length > 0 || price > 0) this.sendBag(seat);
        return undefined;
      }
      case 'use': {
        if (request.spot === BEGINS) {
          const begins = content.quests.find(({ id }) => id === request.quest)?.starts;
          if (!begins?.use) return 'unknown';
          if (!this.stands(seat, begins, begins.reach)) return 'away';
          const { x, z } = begins;
          const at = { x, z, time: timeOfDay(this.state.hour), weather: this.state.weather };
          if (!holdsNow(begins, at)) return 'now';
          const standing = { level: seat.host.level, visited: seat.visited };
          const begun = quests.beginBy(request.quest, at, standing);
          if (!begun) return 'unknown';
          this.write(seat, (store, who) => store.setQuest(who, begun));
          return undefined;
        }
        const task = quests.stepOf(request.quest)?.step.task;
        const spot =
          task?.by === 'find' ? task.spots.find(({ id }) => id === request.spot) : undefined;
        if (task?.by !== 'find' || !spot) return 'unknown';
        if (!this.stands(seat, spot, task.reach)) return 'away';
        if (!bellHolds(task, this.struck.bell)) return 'bell';
        const now = { time: timeOfDay(this.state.hour), weather: this.state.weather };
        if (!holdsNow(task, now)) return 'now';
        if (task.sliding && !this.reach.slides()) return 'snow';
        if (task.bare && !this.gracefall.isBare(spot.id)) return 'now';
        this.quest(seat, { type: 'used', spot: spot.id, ...now, ...this.struck }, request.quest);
        // The first time it is part of a tale, and burns for everybody all the same.
        if (spot.id === LIT_LAMP) this.state.beam = this.lamp.light(this.state.hour);
        return undefined;
      }
      case 'touch': {
        const puzzle = quests.puzzleOf(request.puzzle);
        const piece = puzzle?.pieces[request.piece];
        if (!puzzle || !piece || !quests.isAsked(puzzle.id)) return 'unknown';
        if (!this.stands(seat, piece, puzzle.reach)) return 'away';
        const { turned, kept } = quests.touch(puzzle, request.piece);
        if (kept) this.write(seat, (store, who) => store.setQuest(who, kept));
        this.tellQuest(seat, { type: 'puzzle', touched: request.piece, ...turned });
        if (turned.solved) this.quest(seat, { type: 'solved', puzzle: puzzle.id });
        return undefined;
      }
      case 'listen': {
        const puzzle = quests.puzzleOf(request.puzzle);
        if (!puzzle?.sings || !quests.isAsked(puzzle.id)) return 'unknown';
        if (!this.stands(seat, puzzle.sings, puzzle.sings.reach)) return 'away';
        this.tellQuest(seat, { type: 'tune', puzzle: puzzle.id, order: quests.tuneOf(puzzle) });
        return undefined;
      }
      case 'passage': {
        const passage = content.passages.find(({ id }) => id === request.passage);
        if (!passage || !quests.done.includes(passage.quest)) return 'unknown';
        if (!this.stands(seat, passage, passage.reach)) return 'away';
        this.putAshore(seat, passage.to);
        return undefined;
      }
      case 'place': {
        const under = this.fleet.carrier(seat.aboard?.ownerId);
        if (seat.aboard && !under) return 'away';
        if (seat.inside && seat.inside !== 'bellows') return 'away';
        const place = quests.placeAt(seat.aboard?.on ?? seat.placed, request.place, under?.id);
        if (!place?.label) return 'away';
        if (place.light && !hasLight(seat)) return 'light';
        if (place.id === content.hold.hidden) return this.goDownHatch(seat, place);
        if (place.id === content.breath.hidden) return this.goDownBellows(seat, place);
        if (!placeIsOpen(place, this.state.hour)) return 'now';
        if (place.righted) {
          // It is in the boat, and only while there is one; and some of it only for whoever has set her right.
          if (!this.caves.turtle.at.isUp) return 'now';
          if (place.righted.else !== undefined && !this.caves.of(seat).mended) return 'now';
        }
        if (place.low && this.caps.steps(place.low.cap, seconds()) < place.low.steps) return 'now';
        this.findPlace(seat, place);
        if (place.leads) this.putAshore(seat, place.leads);
        return undefined;
      }
      case 'request':
        return this.handleRequest(seat, request.person);
      case 'deliver':
        return this.handleRequest(seat, request.person, request.fish);
    }
  }

  /** Fish that people would like: which, and one of them brought. */
  private handleRequest(seat: Seat, person: string, fish?: string): QuestProblem | undefined {
    const { quests, bag } = seat;
    const requester = quests.requesterOf(person);
    if (!requester) return 'unknown';
    if (!this.standsBy(seat, person)) return 'away';
    if (fish === undefined) {
      const { strongest, hasHeatproof: heatproof } = bag;
      const asked = quests.ask(requester, { now: Date.now(), strongest, heatproof });
      if (!asked) return 'rest';
      const { request, isNew } = asked;
      if (isNew) this.write(seat, (store, who) => store.setRequest(who, request));
      return undefined;
    }
    const given = quests.freshFor(person, fish, (id) => bag.toGive(id));
    if (!given) return 'fish';
    const delivered = quests.deliver(person, fish);
    if (!delivered) return 'unknown';
    bag.handOver([given.id]);
    const { request, pay } = delivered;
    const { xp } = pay;
    const paid = bag.paid(pay);
    this.write(seat, (store, who) =>
      store.setRequest(who, request, { given: [given.id], pay: { ...paid, xp } }),
    );
    seat.host.gainXp(xp);
    this.tellQuest(seat, { type: 'paid', person, fish, xp, ...paid });
    this.weekly(seat, { on: 'brought' });
    this.give(seat, this.earned(seat));
    this.sendBag(seat);
    return undefined;
  }

  /** Where a player stands may be where a quest sent them. */
  private questsAt(seat: Seat): void {
    seat.stillSince ??= performance.now();
    // What a visit pays waits until a trade is over: it is asked again a second later.
    if (seat.inside || this.trades.isTrading(seat) || this.glides.isGliding(seat.id)) return;
    const { x, z } = seat.placed;
    const { hour, weather } = this.state;
    // From a boat only what is out on the water counts.
    if (seat.aboard) {
      const from = { x, z, time: timeOfDay(hour), weather, afloat: true };
      this.quest(seat, { type: 'at', ...from });
      // Under water nobody gets out, nor on the cloud: what is hidden there is found from within.
      const isOut = this.halfPint.lands(seat) !== undefined || this.punts.isIn(seat);
      const under = isOut ? seat.quests.placeAt(seat.placed) : undefined;
      if (under && placeIsOpen(under, hour)) this.findPlace(seat, under);
      return;
    }
    const hidden = seat.quests.placeAt(seat.placed);
    if (hidden && placeIsOpen(hidden, hour)) this.findPlace(seat, hidden);
    const at = { x, z, time: timeOfDay(hour), weather };
    const begun = seat.quests.begin(at, { level: seat.host.level, visited: seat.visited });
    if (begun) {
      this.write(seat, (store, who) => store.setQuest(who, begun));
      this.sendQuests(seat);
    }
    const still = (performance.now() - seat.stillSince) / 1000;
    const wet = rainAt(SWELTER_RAIN, hour, weather).state === 'falls';
    const rains = this.temple.back(seat).length;
    const evenings = this.daylight.count(seat);
    const lodgers = lodgersOf(SHELTER, seat.hunts).length;
    this.quest(seat, {
      type: 'at',
      ...at,
      ...this.struck,
      still,
      wet,
      rains,
      evenings,
      lodgers,
    });
  }

  /** The hours go by for whoever waits for them, and have gone by while they were away. */
  private waitOn(seat: Seat): void {
    if (!seat.quests.isWaiting || this.trades.isTrading(seat)) return;
    const day = islandSettings.content.world.dayLengthSeconds * 1000;
    this.quest(seat, { type: 'clock', now: Date.now(), day });
  }

  /** Somebody waves, bows or sits down where a quest may have asked for it. */
  private didEmote(seat: Seat, emote: string): void {
    if (seat.aboard || seat.inside || this.trades.isTrading(seat)) return;
    const { x, z } = seat.placed;
    const now = { time: timeOfDay(this.state.hour), weather: this.state.weather };
    this.quest(seat, { type: 'did', emote, x, z, ...now });
    this.asks.beast.emoted(seat, emote);
    if (emote === 'wave') this.together.waved(seat);
  }

  /** A fish got off the line. People have heard about it by the time one asks them. */
  private gotAway(id: string): void {
    const seat = this.seats.get(id);
    if (!seat) return;
    this.tackle.lost(seat);
    const record = seat.quests.gotAway();
    this.write(seat, (store, who) => store.setQuest(who, record));
    // Somebody has been watching, and means well.
    this.mayHaveEarned(seat);
  }

  /** A player comes to a hidden place: the first time it is noted, and pays what lies in it. */
  private findPlace(seat: Seat, place: HiddenPlace): void {
    // What is in another dream than theirs is not there.
    if (place.dream !== undefined && place.dream !== this.dreams.of(seat)) return;
    const record = seat.quests.find(place);
    const nothing = { coins: 0, xp: 0 };
    if (!record) {
      // Whoever pressed its button is told what is there again; whoever only walks by is not.
      if (place.label === undefined) return;
      this.tellQuest(seat, { type: 'place', place: place.id, found: false, ...nothing });
      return;
    }
    const { xp } = place.prize ?? nothing;
    const paid = place.prize ? seat.bag.paid(place.prize) : { coins: 0 };
    const things = this.earned(seat);
    this.write(seat, (store, who) =>
      store.setQuest(who, record, { ...(place.prize && { pay: { ...paid, xp } }), things }),
    );
    if (xp > 0) seat.host.gainXp(xp);
    this.tellQuest(seat, { type: 'place', place: place.id, found: true, xp, ...paid });
    this.tellEarned(seat, things);
    this.showFlag(seat.id);
    if (place.prize) this.sendBag(seat);
    this.sendQuests(seat);
    this.asks.window.found(seat, place.id);
  }

  /** A whole round of the old lamps, and whatever waited for it. */
  private lampsLit(
    seat: Seat,
    wage: { coins: number; xp: number } | undefined,
    record: QuestRecord,
  ): void {
    this.roundDone(seat, wage, record);
    this.quest(seat, { type: 'lampsLit' });
  }

  /** Something done again and again: its record, its wage if one is due, and what that earns. */
  private roundDone(
    seat: Seat,
    wage: { coins: number; xp: number } | undefined,
    record: QuestRecord,
  ): void {
    const paid = wage && seat.bag.paid({ coins: wage.coins });
    const things = this.earned(seat);
    this.write(seat, (store, who) =>
      store.setQuest(who, record, {
        counted: true,
        things,
        ...(wage && paid && { pay: { ...paid, xp: wage.xp } }),
      }),
    );
    if (wage) {
      seat.host.gainXp(wage.xp);
      this.sendBag(seat);
    }
    this.tellEarned(seat, things);
  }

  /** Something that pays each time its record grows, saved with what it pays. Gives the coins. */
  private payFor(
    seat: Seat,
    record: QuestRecord,
    { coins, xp }: { coins: number; xp: number },
  ): number {
    const paid = seat.bag.paid({ coins });
    const things = this.earned(seat);
    this.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, pay: { ...paid, xp }, things }),
    );
    seat.host.gainXp(xp);
    this.tellEarned(seat, things);
    this.sendBag(seat);
    return paid.coins;
  }

  /** What a player of their level earns in an hour. */
  private wageOf(seat: Seat): { coins: number; xp: number } {
    const { week } = islandSettings.content;
    return anHour(week, bandOf(this.weekPlayer(seat), week));
  }

  /** What came up at the cranes of Lashings: the coins and things with the record, and then each fish. */
  private payGrab(
    seat: Seat,
    record: QuestRecord,
    won: GrabWon,
    parts: Readonly<Record<string, number>>,
    seed: number,
  ): GrabPaid {
    const { content } = islandSettings;
    const { xp } = won;
    const coins = seat.bag.paid({ coins: won.coins }).coins;
    const bait = Object.entries(won.bait).flatMap(([id, count]) => {
      const { bait: kept } = seat.bag.keep({ coins: 0, bait: { id, count } });
      return kept.count > 0 ? [kept] : [];
    });
    const stock = seat.bag.pouch.add(parts);
    const [first, ...others] = bait;
    this.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, pay: { coins, xp, bait: first, stock } }),
    );
    // Whatever kinds of bait there are beside the first are paid one by one.
    for (const one of others) {
      this.write(seat, (store, who) => store.pay(who, { coins: 0, xp: 0, bait: one }, 'grab'));
    }
    seat.host.gainXp(xp);
    const { hour, weather, season } = this.state;
    const sky = { time: timeOfDay(hour), weather, season };
    const fish = Array.from({ length: Math.min(won.fish, seat.bag.room) }, (_, i) =>
      teapotFish(content, sky, streamSeed(seed, `teapot ${i}`)),
    ).flatMap((one) => one ?? []);
    for (const caught of seat.host.landOthers(fish)) {
      const landed = this.keepFish(seat, caught, false);
      this.write(seat, (store, who) => store.dived(who, landed, record));
    }
    this.afterHaul(seat);
    return {
      coins,
      bait: Object.fromEntries(bait.map(({ id, count }) => [id, count])),
      stock,
      fish: fish.map(({ fishId }) => fishId),
    };
  }

  /** Something a player did, which may move their quests on. */
  private quest(seat: Seat, event: QuestEvent, only?: string): void {
    if (only === undefined) {
      this.jobs.happened(seat, event);
      this.enough.happened(seat, event);
    }
    const moved = seat.quests.happened(event, only);
    if (moved.length === 0) return;
    for (const one of moved) this.keepQuest(seat, one);
    this.sendQuests(seat);
  }

  /** Gives the rods of quests finished before those had any to give. */
  private settleRods(seat: Seat): void {
    const { quests, bag } = seat;
    const { content } = islandSettings;
    for (const rod of owedRods(content.quests, quests.done, (id) => bag.owns(id))) {
      bag.win(rod);
      this.write(seat, (store, who) => store.pay(who, { coins: 0, xp: 0, rod }, 'quest'));
    }
  }

  /** Saves a quest that moved on, with the fish given for it, and pays its prize if that ends it. */
  private keepQuest(
    seat: Seat,
    { quest, record, stepped, part }: Moved,
    given: string[] = [],
  ): void {
    if (record.done && quest.kind === 'job') {
      this.crews.finished(seat, quest, given);
      this.enough.happened(seat, { type: 'paid' });
      return;
    }
    if (!record.done) {
      this.write(seat, (store, who) => store.setQuest(who, record, { given }));
      if (stepped || part) {
        this.tellQuest(seat, { type: 'step', quest: quest.id, ...(part && { part }) });
      }
      // A wait begins as soon as it is come to.
      if (stepped) this.waitOn(seat);
      return;
    }
    const { xp, trap, gear } = quest.prize;
    const paid = seat.bag.paid(quest.prize);
    // A rod they have from before, when another quest gave it, is not given twice.
    const rod = owedRods([quest], [quest.id], (id) => seat.bag.owns(id))[0];
    if (rod) seat.bag.win(rod);
    const things = this.earned(seat);
    if (trap && !seat.bag.ownsMade('trap', trap)) {
      seat.bag.made('trap', trap, 1);
      things.push({ kind: 'trap', id: trap });
    }
    if (gear && !seat.bag.ownsMade('key', gear)) {
      seat.bag.made('key', gear, 1);
      things.push({ kind: 'key', id: gear });
    }
    // One write: a prize that is refused, as paid already, brings no second thing either.
    this.write(seat, (store, who) =>
      store.setQuest(who, record, { given, pay: { ...paid, xp, rod }, things }),
    );
    seat.host.gainXp(xp);
    this.tellQuest(seat, { type: 'done', quest: quest.id, xp, ...paid });
    this.tellEarned(seat, things);
    this.sendBag(seat);
    this.pets.told(seat, true);
  }

  private tellQuest(seat: Seat, message: QuestMessage): void {
    this.clients.getById(seat.id)?.send(ROOM.quest, message);
  }

  private sendQuests(seat: Seat): void {
    this.tellQuest(seat, seat.quests.view(Date.now()));
    for (const view of seat.quests.puzzles()) this.tellQuest(seat, { type: 'puzzle', ...view });
    const cases = casesOf(seat.quests, islandSettings.content);
    if (cases.length > 0) this.tellQuest(seat, { type: 'cases', cases });
  }

  /** Where others have a player's bobber: in the sea, or on the ground of what carries them both along. */
  private bobberOf(id: string, { x, z }: { x: number; z: number }) {
    const ownerId = this.seats.get(id)?.aboard?.ownerId;
    const lies = this.fleet.carrierOf(ownerId)?.toDeck(x, z) ?? { x, z };
    return { bobberX: lies.x, bobberZ: lies.z };
  }

  /** Where that bobber lies in the sea. */
  private bobberAt({ aboard }: Seat, shown: { bobberX: number; bobberZ: number }) {
    const { bobberX: x, bobberZ: z } = shown;
    const under = this.fleet.carrierOf(aboard?.ownerId);
    return under ? toSea(under.at, x, z) : { x, z };
  }

  /** What others see of one player's fishing. */
  private show(id: string, sight: Sight): void {
    const player = this.state.players.get(id);
    if (!player) return;
    switch (sight.type) {
      case 'out':
        player.line = 'out';
        Object.assign(player, this.bobberOf(id, sight));
        // A line let down through the ice hangs from no kite.
        player.kite = this.ember.kiteShown(
          this.seats.get(id),
          this.reach.isHole(sight.x, sight.z) || this.deep.isUnder(sight.x, sight.z)
            ? undefined
            : sight.flown,
        );
        player.casts = (player.casts + 1) % 65536;
        this.acts.hands.cast(id);
        this.slagwater.thrown(id, sight.x, sight.z);
        this.shadows.thrown(id, sight.x, sight.z, seconds(), this.flight, sight.bites / 1000);
        this.reach.thrown(id, sight.x, sight.z, seconds(), this.flight, sight.bites / 1000);
        this.passers.thrown(id, sight.x, sight.z, seconds(), this.flight);
        this.hunts.cameDown(id);
        this.caves.thrown(id, this.walk.waterAt(sight.x, sight.z));
        this.choir.thrown(id, sight.x, sight.z);
        this.undertow.thrown(id, sight.x, sight.z);
        this.dangles.thrown(id, sight.x, sight.z);
        break;
      case 'bite':
        this.shadows.bitten(id);
        this.reach.bitten(id);
        this.passers.bitten(id);
        this.hunts.bitten(id, seconds());
        this.slagwater.done(id);
        this.caves.done(id);
        this.choir.done(id);
        player.line = 'bite';
        player.splash = sight.tell.splash;
        player.motion = sight.tell.motion;
        break;
      case 'ship':
        this.rodWorks.showMoment(id, 'ship');
        break;
      case 'dream':
        this.rodWorks.showMoment(id, 'dream', sight.n);
        break;
      case 'two':
        this.rodWorks.showMoment(id, 'two', sight.n);
        break;
      case 'answer':
        this.rodWorks.showMoment(id, 'answer');
        break;
      case 'half':
        this.rodWorks.showMoment(id, 'half');
        break;
      case 'fight':
        player.line = 'fight';
        break;
      case 'stowed': {
        const seat = this.seats.get(id);
        if (seat && player.line === 'fight') this.comforts.lost(seat);
        this.shadows.left(id, seconds());
        this.reach.stowed(id, seconds());
        this.passers.left(id);
        this.hunts.stowed(id);
        this.slagwater.done(id);
        this.caves.done(id);
        this.choir.done(id);
        this.dangles.done(id);
        this.undertow.done(id);
        player.line = 'stowed';
        break;
      }
      case 'landed': {
        // The fisher has already been sent the reveal; everyone else hears now.
        const shown: Shown = {
          playerId: id,
          fishId: sight.fish.fishId,
          grams: sight.fish.grams,
          size: sight.fish.size,
          ...(sight.level !== undefined && { level: sight.level }),
          ...variantOf(sight.fish),
        };
        const seat = this.seats.get(id);
        const news =
          isNews(sight.fish, islandSettings.content.variants, rarityOf(sight.fish.fishId)) &&
          this.mayTell(seat, sight.fish);
        for (const other of this.seats.values()) {
          if (other.id === id) continue;
          // Chat's word of a rare catch keeps to chat's blocks; the fish itself is seen by all.
          const isApart = seat !== undefined && this.apart(seat, other);
          const { call, daft } = sight.fish;
          this.clients.getById(other.id)?.send(ROOM.shown, {
            ...shown,
            ...(news && !isApart && { news: true }),
            ...(call !== undefined && !isApart && { call }),
            ...(daft && { daft }),
          });
        }
        this.acts.hands.holds(id, sight.fish.fishId);
        // The fish is in the bag. Only now, after the reveal, may the bag show it.
        if (seat) {
          // The other bell of the Fen has been landed, and the one in the tower answers.
          if (sight.fish.fishId === islandSettings.content.bell.answers) this.strike(seat);
          // What the giant of Emberjaw once held has been found, and he sighs in his sleep.
          if (sight.fish.fishId === islandSettings.content.sleeper.answers) {
            this.sleeper.sigh(seconds());
            this.showSleeper();
          }
          if (sight.fish.letGo === undefined) this.comforts.landed(seat, sight.fish);
          this.festivals.landed(seat, seat.water?.area);
          this.seaEvents.landed(seat, sight.fish, this.bobberAt(seat, player));
          this.give(seat, this.earned(seat));
          if (sight.level !== undefined) this.showBench(seat, sight.level);
          this.sendBag(seat);
          this.sendBook(seat);
          this.guide(seat, { type: 'landed' });
          const { water } = seat;
          delete seat.water;
          this.cloakroom.landed(seat, water);
          this.ember.tell(seat);
          const { fish } = sight;
          const isLava =
            water !== undefined && liquidOf(islandSettings.content.areas, water) === 'lava';
          this.firsts.landed(seat, fish, water, isLava);
          if (fish.said !== undefined || fish.back) this.firsts.did(seat, 'back');
          for (const one of water ? [fish, ...(fish.second ? [fish.second] : [])] : []) {
            if (!water) continue;
            this.quest(seat, { type: 'landed', fish: one, water });
            const { shoal, baited } = water;
            const lava = liquidOf(islandSettings.content.areas, water) === 'lava';
            this.weekly(seat, { on: 'landed', fish: one, water, shoal, baited, lava });
          }
          if (water) {
            const lava = liquidOf(islandSettings.content.areas, water) === 'lava';
            const both = [fish, ...(fish.second ? [fish.second] : [])];
            this.tackle.landed(seat, water.rod, both, { ...water, lava });
          }
          const { cups } = islandSettings.content;
          if (water) this.caves.landed(seat, water);
          if (water?.area === islandSettings.content.undertow.area) {
            this.undertow.landed(water.habitat);
            const { x: atX, z: atZ } = this.bobberAt(seat, player);
            this.drift.landed(atX, atZ);
          }
          if (water?.area === cups.area && water.habitat === cups.habitat) {
            this.cups.landed(seat);
            this.jobs.happened(seat, { type: 'town', deed: 'cup' });
          }
          if (water?.area === islandSettings.content.dreams.area) {
            this.dreams.landed(seat, water.habitat);
          }
          const { parts } = islandSettings.content;
          const found = (fish.found ?? []).filter((one) => parts.some((part) => part.id === one));
          if (found.length > 0) this.weekly(seat, { on: 'part', count: found.length });
          if (water) {
            this.bosses.caught(id, water.area, seconds());
            const keeps = seat.host.working.gives?.keepsHole === true;
            this.reach.landed(seat, water.area, seconds(), keeps);
            const { baits } = islandSettings.content;
            const { calls } = baits.find((bait) => bait.id === water.bait) ?? {};
            this.hunts.caught(seat, water.area, calls?.counts);
          }
          if (water) this.copies.landed(seat, fish, water);
          this.haul(seat, seat.placed);
          const drank = this.drinks.landed(seat, seat.host.working.gives);
          if (drank !== undefined) this.rodWorks.showMoment(id, 'drink', drank);
          this.hunts.revealed(seat);
          const { landing } = seat;
          delete seat.landing;
          void landing?.then((tell) => tell?.()).catch(() => {});
        }
        break;
      }
    }
  }

  /** Whether the sea hears of a rare fish: at most so often of one player's Shiny and Blessed ones. */
  private mayTell(seat: Seat | undefined, { coat, fishId }: CaughtFish): boolean {
    const { variants } = islandSettings.content;
    if (!seat || isNews(variantOf({ coat }), variants, rarityOf(fishId))) return true;
    const now = performance.now();
    if (seat.newsAt !== undefined && now - seat.newsAt < NEWS_REST_MS) return false;
    seat.newsAt = now;
    return true;
  }

  private turnClock(seconds: number): void {
    this.turnSeason();
    if (this.state.paused) return;
    const hours = (seconds * this.state.speed * 24) / islandSettings.content.world.dayLengthSeconds;
    const from = this.state.hour;
    const before = halfDay(from);
    this.state.hour = wrapHour(from + hours);
    this.late.turned(from, this.state.hour);
    this.firsts.turned(from, this.state.hour);
    // The weather changes at dawn and at dusk. A cast keeps the weather it was made in.
    const half = halfDay(this.state.hour);
    if (half === before) return;
    if (this.runsOn) {
      this.runsOn = false;
      this.state.speed = 1;
      this.state.hour = half === 'day' ? DAWN_HOUR : DUSK_HOUR;
    }
    const due = turnWeather(islandSettings.content, this.sky, half, newSeed());
    this.setWeather(this.comforts.turned(half, due, this.shrine.turned(half, this.sky, due)));
  }

  private setWeather(sky: WeatherNow): void {
    this.sky = sky;
    this.state.weather = sky.weather;
    // The first weather is set before there are any hunts.
    this.hunts?.sky(sky.weather);
    this.state.forecast.splice(0, this.state.forecast.length, ...sky.forecast);
  }

  /** The season follows real time, so every island agrees without asking another. */
  private turnSeason(): void {
    const { season, secondsLeft } = seasonAt(Date.now(), islandSettings.content.weather);
    this.state.season = this.heldSeason ?? season;
    this.state.seasonMinutes = Math.ceil(secondsLeft / 60);
  }

  /** Development tools: the rough tests of the tow and of a whirlpool. A public server has none. */
  private playtest: Playtest | undefined;

  /** Development: a boat under a player out at sea, or a place aboard somebody else's. */
  private lendBoat(seat: Seat, afloat: NonNullable<ClockChange['afloat']>): void {
    let ownerId = seat.id;
    if ('with' in afloat) {
      const owner = [...this.seats.keys()].find(
        (id) => this.state.players.get(id)?.name === afloat.with,
      );
      if (!owner || !this.fleet.of(owner)) return;
      ownerId = owner;
    } else {
      const { boats } = islandSettings.content;
      const boat = boats.find(({ id }) => id === (afloat.boat ?? 'fishing-boat'));
      const { x, z, facing = 0 } = afloat;
      if (!boat || ![x, z, facing].every((one) => Number.isFinite(one))) return;
      this.fleet.float(seat.id, boat, { x, z, facing }, performance.now());
      const own = this.fleet.of(seat.id);
      if (own) this.launch(seat, own);
      this.rides.arrived(seat);
    }
    const helm = this.fleet.of(ownerId)?.boat.helm;
    if (!helm) return;
    seat.host.pullIn('You are lent a boat.');
    const on = ownerId === seat.id ? helm : { x: helm.x, z: helm.z + 0.9 };
    seat.aboard = { ownerId, on: { x: on.x, z: on.z, facing: 0, at: performance.now() } };
    this.showPlace(seat);
    this.tellPlace(seat);
    // Whoever was aboard already is told where she lies now.
    if (ownerId === seat.id) this.tellSail(seat);
  }

  private makePlaytest(): Playtest {
    const playtest = new Playtest({
      content: islandSettings.content,
      fleet: this.fleet,
      seat: (id) => this.seats.get(id),
      tell: (id, message) => this.clients.getById(id)?.send(ROOM.playtest, message),
      float: (ownerId, boat, at) => {
        this.fleet.float(ownerId, boat, at, performance.now());
        const shown = new BoatState();
        shown.kind = boat.id;
        Object.assign(shown, { x: at.x, z: at.z, facing: at.facing });
        this.state.boats.set(ownerId, shown);
      },
      sink: (ownerId) => this.putAway(ownerId),
      show: (ownerId) => {
        this.showBoat(ownerId);
        for (const one of this.aboardOf(ownerId)) this.placeAboard(one);
      },
      put: (ownerId) => {
        const owner = this.seats.get(ownerId);
        if (owner) this.tellSail(owner);
      },
      board: (seat, ownerId, on) => {
        seat.host.pullIn('You are lent a boat.');
        this.arches.stop(seat);
        this.boatPlay.stop(seat);
        this.ring.stop(seat);
        this.bells.stop(seat);
        this.rope.stop(seat);
        seat.aboard = { ownerId, on: { ...on, at: performance.now() } };
        this.showPlace(seat);
        this.tellPlace(seat);
      },
      ashore: (seat, spot) => this.putAshore(seat, spot),
      seed: newSeed,
    });
    this.onMessage(ROOM.playtest, (client, message: unknown) => {
      const seat = this.seats.get(client.sessionId);
      if (seat) playtest.receive(seat, message, seconds());
    });
    this.clock.setInterval(() => playtest.tick(seconds()), PLAYTEST_TICK_MS);
    return playtest;
  }

  /** Development tools: four plain tests of places to come. A public server has none. */
  private placeTests: PlaceTests | undefined;

  private makePlaceTests(): PlaceTests {
    const tests = new PlaceTests({
      tell: (id, message) => this.clients.getById(id)?.send(ROOM.placeTest, message),
      hinders: (id) => {
        const seat = this.seats.get(id);
        if (!seat) return 'You are not here.';
        if (this.playtest?.has(id)) return 'End the other test first.';
        if (seat.aboard) return 'Step ashore first.';
        if (seat.inside) return 'Go outside first.';
        return seat.host.busy ? 'Land your fish first.' : undefined;
      },
      seed: newSeed,
    });
    this.onMessage(ROOM.placeTest, (client, message: unknown) =>
      tests.receive(client.sessionId, message, seconds()),
    );
    this.clock.setInterval(() => tests.tick(seconds()), PLACE_TICK_MS);
    return tests;
  }

  /** Development tools: what it takes to look at something without playing up to it. */
  private giveForLooking(
    seat: Seat,
    give: {
      level?: unknown;
      coins?: unknown;
      parts?: unknown;
      rod?: unknown;
      fish?: unknown;
      coat?: unknown;
      shiny?: unknown;
      greats?: unknown;
      lost?: unknown;
      chests?: unknown;
    },
  ) {
    const { levels, parts, relics, stock, rods, fish, variants } = islandSettings.content;
    const species = fish.find(({ id }) => id === give.fish);
    if (species) {
      const coat = variants.coats.find(({ id }) => id === give.coat)?.id;
      const grams = Math.round(species.weight.min * 1000);
      this.save(seat.id, {
        type: 'catch',
        fish: {
          ...{ fishId: species.id, grams, size: 'normal', value: 1, xp: 0 },
          ...{ clean: false, isNew: false },
          ...variantOf({ coat, shiny: give.shiny === true }),
        },
      });
    }
    const visit = watchName(weekAt(Date.now()).week);
    const { hunts } = islandSettings.content.hunts;
    for (const id of [...hunts.map((hunt) => hunt.id), ...NIGHT.watches]) {
      if (!Array.isArray(give.greats) || !give.greats.includes(id)) continue;
      const met = { hunt: id, visit, landed: true, company: 1 };
      this.hunts.record(seat, met);
      this.payHunt(seat, met, { coins: 0, xp: 0 });
    }
    const rod = rods.find(({ id }) => id === give.rod);
    if (rod) seat.bag.gotGear('rod', rod.id);
    const whole = (value: unknown, most: number): number =>
      Number.isInteger(value) ? Math.max(0, Math.min(value as number, most)) : 0;
    if (give.lost !== undefined) seat.quests.putLost(whole(give.lost, 1e6));
    if (give.chests !== undefined) seat.finds.putChests(whole(give.chests, 1e6));
    const xp = Math.max(0, xpToReach(whole(give.level, levels.cap), levels) - seat.host.xp);
    const coins = whole(give.coins, 1_000_000_000);
    const count = whole(give.parts, stock.most);
    const kept = seat.bag.pouch.add(
      Object.fromEntries([...parts, ...relics].map(({ id }) => [id, count])),
    );
    seat.bag.paid({ coins });
    this.write(seat, (store, who) =>
      store.pay(who, { coins, xp, stock: kept }, 'development tools'),
    );
    seat.host.gainXp(xp);
    this.sendBag(seat);
  }

  /** Sells what a stall of Undersold or of a festival has, in turn with the player's other deeds. */
  private sellFor(
    seat: Seat,
    from: 'undersold' | 'festival',
    { kind, id, price }: MarketWare,
    count: number,
    check: () => MarketProblem | undefined,
    done: () => void,
    refused: (why: MarketProblem) => void,
  ): void {
    const cost = price * count;
    this.deed(seat, {
      check: () => {
        const why = check();
        return why ? { ok: false, why } : { ok: true, price: { coins: cost } };
      },
      run: (store, who) =>
        store.make(
          who,
          { id: `${from} ${id}`, makes: { kind, id, count }, parts: [], coins: cost },
          1,
          [],
        ),
      done: () => {
        if (kind !== 'look') seat.bag.made(kind, id, count);
        if (kind === 'decor') seat.hall.addDecor(id);
        done();
        this.sendBag(seat);
      },
      refused: (why) => {
        refused(why as MarketProblem);
        this.sendBag(seat);
      },
    });
  }

  /** Makes it another day for festivals and daily gifts, "2027-06-15", at the hour it is; or "today" again. */
  private setDate(date: string): void {
    const aDay = 24 * 60 * 60_000;
    const today = Math.floor(Date.now() / aDay) * aDay;
    const day = date === 'today' ? today : Date.parse(`${date}T00:00Z`);
    if (Number.isNaN(day)) return;
    this.dateShift = day - today;
    this.daily.tick();
    this.festivals.moved();
  }

  private changeClock(client: Client, raw: unknown): void {
    if (!islandSettings.devTools) return;
    if (typeof raw !== 'object' || raw === null) return;
    const {
      hour,
      paused,
      fast,
      weather,
      season,
      shoal,
      fish,
      find,
      hall,
      lantern,
      bell,
      at,
      light,
      quest,
      step,
      trust,
      barrow,
      boss,
      hart,
      ray,
      crab,
      still,
      afloat,
      give,
      hold,
      bellows,
      dawdler,
      basin,
      comforts,
      date,
      castle,
      quarry,
      grove,
      bowls,
      undertow,
      half,
      seaEvents,
      doubtful,
      gold,
      lending,
      asks,
      garden,
      listeners,
      turned,
      charged,
      glow,
      stairs,
      lessons,
      copper,
      forts,
      bones16,
      hearth,
      geode,
      candle,
      line,
      charge,
      seams,
      shore,
      button,
      offering,
      cleans,
      bones,
      cloaks,
      daily,
      oldFriends,
      late,
      firsts,
      unlanded,
      swallow,
      pod,
      glides,
      aside,
      together,
      toys,
      draughts,
      halfPint,
      pour,
      daylight,
      dangles,
      punt,
      rains,
      sweetNod,
      rodJobs,
      grab,
      raft,
      drift: lights,
      oddDay,
      hunt,
      boatAt,
      oil,
      jobs,
      letter,
      bird,
      pet,
      market,
      next,
      turtle,
      caves,
      coat,
    } = raw as Record<string, unknown>;
    // Turnturtle goes over ('up'), goes back in a few seconds ('back'), or lies as she always did ('lies').
    if (turtle !== undefined) this.caves.turtle.force(turtle);
    // The lantern of Frostspire Reach: full at 1, and lit above that.
    if (typeof oil === 'number') this.reach.fill(oil, seconds());
    const seat = this.seats.get(client.sessionId);
    if (jobs === true && seat) this.jobs.finish(seat);
    // What a player has done in the caves, as their record has it: `['opened:larder-door', 'warm:wax']`.
    if (Array.isArray(caves) && seat) this.caves.put(seat, caves.map(String));
    if (letter === true && seat) this.leaveTestLetter(seat);
    if (typeof hall === 'number' && hall > 0 && hall < 1000 && seat) {
      seat.hall.wait(hall);
      this.showHall(seat.hall);
      const set = seat.traps.wait(hall);
      this.write(seat, (store, who) => store.keepTraps(who, set));
      this.sendTraps(seat);
      this.ember.wait(seat, hall);
    }
    if (typeof give === 'object' && give !== null && seat) this.giveForLooking(seat, give);
    if (typeof lantern === 'boolean' && seat) {
      seat.lantern = lantern;
      if (seat.aboard) this.showLantern(seat.aboard.ownerId);
    }
    if (bell === true) this.bell.ready();
    if (market === 'next') this.market.goOn();
    else if (market === 'word' && seat) this.market.tellOf(seat);
    if (typeof next === 'string') seat?.host.bringNext(next);
    // The diving bird, for that visit, and rested.
    if (bird === true && seat) {
      seat.bag.made('key', islandSettings.content.bird.id, 1);
      this.sendBag(seat);
      this.birds.rest(seat);
    }
    // An animal, `pet: 'cat'` or `pet: { cat: 10 }` for one that has grown, and `'hungry'` for all of them.
    if (pet === 'hungry' && seat) this.pets.hunger(seat);
    else if (typeof pet === 'string' && seat) this.pets.lend(seat, pet);
    else if (typeof pet === 'object' && pet !== null && seat) {
      for (const [kind, level] of Object.entries(pet)) this.pets.lend(seat, kind, Number(level));
    }
    if (typeof turned === 'number') this.longwhile.force(turned % 4);
    if (typeof charged === 'boolean') this.thunderhearth.force(charged);
    if (typeof glow === 'object' && glow !== null) this.glowering.force(glow);
    if (stairs === 0 || stairs === 1) this.duskquill.force(stairs);
    if (seat && Array.isArray(lessons)) {
      this.school.force(
        seat,
        LESSONS.filter((id) => lessons.includes(id)),
      );
    }
    if (oddDay === true && seat) client.send(ROOM.year, this.quarterholm.open(seat.id, seconds()));
    // Down the hatch of the wreck with no key.
    if (hold === true && seat && !seat.aboard && !seat.inside) this.moveBetween(seat, 'hold');
    // Down the hatch behind the forge with an empty page.
    if (bellows === true && seat && !seat.aboard && !seat.inside) this.moveBetween(seat, 'bellows');
    if (dawdler === true && seat) {
      this.fleet.dawdler.bring(seat.placed);
      this.tellCarriers();
    }
    if (dawdler === 'on' && seat && seat.aboard?.ownerId !== this.fleet.dawdler.id) {
      this.climbOn(seat, this.fleet.dawdler);
    }
    if (raft === 'leaves' || (Number.isInteger(raft) && Math.abs(raft as number) < 100)) {
      this.fleet.raftmarket.goOn(raft as number | 'leaves');
      this.tellCarriers();
    }
    if (raft === 'stalls' && seat) {
      if (seat.aboard?.ownerId !== this.fleet.raftmarket.id) {
        this.climbOn(seat, this.fleet.raftmarket);
      }
      const [table] = islandSettings.content.stalls.tables;
      if (seat.aboard && table) {
        Object.assign(seat.aboard.on, { x: table.x, z: table.z + 1.6 });
        this.showPlace(seat);
        this.tellPlace(seat);
      }
    }
    if (lights === 'on' && seat && this.fleet.drift.isOut) {
      this.climbOn(seat, this.fleet.drift);
    }
    if (raft === 'on' && seat && seat.aboard?.ownerId !== this.fleet.raftmarket.id) {
      this.climbOn(seat, this.fleet.raftmarket);
    }
    if (comforts && seat) this.comforts.force(seat, { ...comforts });
    if (typeof date === 'string') this.setDate(date);
    if (typeof castle === 'number' && seat) this.festivals.force(seat, castle);
    if (typeof quarry === 'number') {
      this.quarry.force(quarry);
      this.tellQuarry();
    }
    if (typeof garden === 'object' && garden !== null) this.unmoved.choose(garden);
    if (Array.isArray(listeners)) this.gracefall.force(listeners);
    if (typeof hearth === 'number') {
      this.hearth.force(hearth, seconds());
      this.tellHearth();
    }
    if (typeof geode === 'string') this.dullstone.force(geode);
    if (typeof line === 'string' && seat) this.lines.put(seat, line);
    if (typeof grove === 'number') this.grove.force(grove);
    else if (Array.isArray(grove)) this.grove.force(Number(grove[0]), Number(grove[1]));
    if (typeof half === 'number') this.halfMade.force(half);
    else if (Array.isArray(half)) this.halfMade.force(Number(half[0]), Number(half[1]));
    if (seat && typeof lending === 'object' && lending !== null) this.lending.force(seat, lending);
    if (seat && typeof asks === 'object' && asks !== null) {
      const { beast, cards, window } = asks as Record<string, unknown>;
      if (typeof beast === 'number') this.asks.beast.force(Math.max(0, Math.floor(beast)));
      if (cards === true) this.asks.cards.force(seat);
      if (window === true) this.asks.window.force(seat);
    }
    if (seat && (gold === 'laid' || Array.isArray(gold))) this.enough.force(seat, gold);
    if (typeof bowls === 'number') this.fleeting.fill(bowls);
    if (typeof undertow === 'object' && undertow !== null) this.undertow.force(undertow, seat);
    if (doubtful === 'answer' && seat) this.fleeting.answer(seat);
    if (doubtful === 'sail' && seat?.aboard?.ownerId === seat?.id && seat) {
      const { spot } = this.fleeting;
      if (spot) {
        this.fleet.carry(
          seat.id,
          { x: spot.x, z: spot.z + 40, facing: Math.PI },
          performance.now(),
        );
        this.boatCarried(seat);
      }
    }
    if (candle === 'lit') this.candle.lightAll();
    else if (typeof candle === 'string' && seat) this.candle.give(seat, candle);
    if (typeof charge === 'number' && seat) this.tricks.force(seat, charge);
    if (seams === true && seat) this.dullstone.refill(seat);
    if (typeof shore === 'string' && seat) this.shore.force(seat, shore);
    if (offering === true) this.offerings.force();
    else if (typeof offering === 'string') this.offerings.force(offering);
    if (typeof cleans === 'number' && seat) this.rodWorks.force(seat, cleans);
    if (typeof button === 'string') this.lostButton.force(button);
    if (typeof bones === 'number' && seat) this.digs.force(seat, bones);
    if (typeof cloaks === 'number' && seat) this.cloakroom.force(seat, cloaks);
    if (seat) this.daily.force(seat, { daily: daily === true, oldFriends: oldFriends === true });
    if (typeof basin === 'number' && basin >= 0 && basin <= 600 && seat) {
      this.weighhouse.fill(seat, basin);
    }
    if (typeof late === 'object' && late !== null) this.late.choose(seat, late);
    if (typeof unlanded === 'object' && unlanded !== null) this.unlanded.choose(seat, unlanded);
    this.firsts.choose(seat, firsts);
    if (typeof swallow === 'object' && swallow !== null) this.swallow.choose(seat, swallow);
    if (seat && aside === true) this.kit.hurry(seat);
    if (seat && typeof glides === 'number') this.glides.choose(seat, glides);
    if (seat && Array.isArray(together)) this.together.choose(seat, together);
    if (seat && typeof toys === 'number' && toys > 0) this.toys.choose(seat, Math.floor(toys));
    if (seat && typeof draughts === 'string') this.draughts.choose(seat, draughts);
    if (typeof pod === 'object' && pod !== null) {
      this.pod.choose(seat, pod);
      // Their aunt goes by the same time.
      if ('into' in pod) {
        const { swallow: aunt } = this.fleet;
        aunt.goTo(this.pod.seconds % aunt.road.seconds);
      }
    }
    if (seat && typeof halfPint === 'object' && halfPint !== null) {
      const spot = this.halfPint.choose(seat, halfPint);
      if (spot) this.putAshore(seat, spot);
    }
    if (seat && Number.isInteger(pour) && (pour as number) >= 0 && (pour as number) <= 30) {
      this.jugs.force(seat, pour as number);
    }
    if (seat && Number.isInteger(rains) && (rains as number) >= 0) {
      this.temple.force(seat, rains as number);
    }
    if (rodJobs === true && seat) this.tackle.finish(seat);
    if (grab && seat) this.grab.putIn(seat, grab);
    if (sweetNod === true && seat) this.hazards.give(seat, 'sweet-nod');
    // Any gear by its id for that visit, or the warmest suit there is.
    const lent =
      coat === true
        ? 'down-suit'
        : islandSettings.content.hazards.gear.find(({ id }) => id === coat)?.id;
    if (lent !== undefined && seat) {
      seat.bag.made('key', lent, 1);
      this.sendBag(seat);
    }
    if (boss !== undefined) this.boss.force(boss, seconds());
    if (hart !== undefined) this.hart.force(hart, seconds());
    if (ray !== undefined) this.ray.force(ray, seconds());
    if (crab !== undefined) this.crab.force(crab, seconds());
    if (still !== undefined) this.still.force(still, seconds());
    if (seat && afloat) this.lendBoat(seat, afloat as NonNullable<ClockChange['afloat']>);
    if (seat) this.playtest?.choose(seat, raw, seconds());
    if (seat) this.placeTests?.choose(seat.id, raw, seconds());
    if (hunt !== undefined) this.hunts.force(hunt, seconds());
    const lies = boatAt as { x?: unknown; z?: unknown } | undefined;
    const own = seat?.aboard?.ownerId === seat?.id ? this.fleet.of(seat?.id ?? '') : undefined;
    if (seat && own && typeof lies?.x === 'number' && typeof lies.z === 'number') {
      own.at = { ...own.at, x: lies.x, z: lies.z };
      delete own.hitch;
      this.tellSail(seat);
      this.showBoat(seat.id);
      for (const one of this.aboardOf(seat.id)) this.placeAboard(one);
    }
    // Not saved: it is gone at the next visit.
    if (typeof quest === 'string' && seat) {
      seat.quests.putAt(quest, typeof step === 'number' ? step : undefined);
      this.sendQuests(seat);
    }
    const crewTrust = trust as { crew?: unknown; trust?: unknown } | undefined;
    const crew = CREW_IDS.find((id) => id === crewTrust?.crew);
    if (seat && crew && typeof crewTrust?.trust === 'number') {
      this.crews.trust(seat, crew, Math.max(0, Math.floor(crewTrust.trust)));
      this.give(seat, this.earned(seat));
      this.sendBag(seat);
    }
    if (seat && barrow === true) this.crews.nextBarrow(seat);
    const spot = at as { x?: unknown; z?: unknown } | undefined;
    if (seat && typeof spot?.x === 'number' && typeof spot.z === 'number') {
      this.putAshore(seat, { x: spot.x, z: spot.z });
    }
    if (light === true || typeof light === 'string') {
      this.lights.move(seconds(), light === true ? undefined : light);
      this.showLight();
    }
    this.bringToSea(this.seats.get(client.sessionId), shoal === true, find);
    if (seat && fish !== undefined) this.callFish(seat, fish);
    if (typeof hour === 'number' && Number.isFinite(hour)) this.state.hour = wrapHour(hour);
    if (typeof seaEvents === 'object' && seaEvents !== null) this.seaEvents.force(seaEvents);
    if (typeof copper === 'number') this.copper.force(copper);
    if (typeof forts === 'number') this.forts.force(forts);
    if (bones16 === true) this.brushwork.force();
    // Old Daylight: the ring was full, so many evenings, or by the head of a beast by its name.
    if (daylight !== undefined) {
      const one = this.seats.get(client.sessionId);
      const spot = this.daylight.force(one, daylight);
      if (one && spot) this.putAshore(one, spot);
    }
    if (Array.isArray(punt)) {
      const one = this.seats.get(client.sessionId);
      if (one) this.punts.put(one, [Number(punt[0]), Number(punt[1])]);
    }
    if (dangles) {
      const spot = this.dangles.force(dangles);
      const one = this.seats.get(client.sessionId);
      if (one && spot) this.putAshore(one, spot);
    }
    if (typeof paused === 'boolean') this.state.paused = paused;
    if (typeof fast === 'boolean') this.state.speed = fast ? FAST_CLOCK : 1;
    const sky = WEATHERS.find((id) => id === weather);
    if (sky) this.setWeather({ ...this.sky, weather: sky });
    if (season === undefined) return;
    this.heldSeason = SEASONS.find((id) => id === season);
    this.turnSeason();
  }
}

/** Where a player stands on coming in: at the mat of a hall, or at the foot of the grotto's steps. */
function entranceOf(inside: Indoors): { x: number; z: number; facing: number } {
  const { aquarium, altar } = islandSettings.content;
  if (inside === 'hold') return islandSettings.content.hold.entrance;
  if (inside === 'bellows') return islandSettings.content.breath.entrance;
  const [at, { x, z, facing }] =
    inside === 'grotto' ? [GROTTO_AT, altar.grotto.entrance] : [HALL_AT, aquarium.entrance];
  return { x: at.x + x, z: at.z + z, facing };
}

const noop = (): void => {};

/** What changes how much a hall earns, or how long it can. */
const CHANGES_INCOME: ReadonlySet<HallRequest['type']> = new Set([
  'buyTank',
  'put',
  'take',
  'best',
  'habitat',
]);

/** What may be asked of a hall while a trade is open: looking at it, and walking out, which ends it. */
const HALL_WHILE_TRADING: ReadonlySet<HallRequest['type']> = new Set(['look', 'leave', 'halls']);

/** Whether a player has a light that every mist in the sea knows: from the step of a quest that gives it. */
const hasLight = (seat: Seat): boolean =>
  seat.lantern === true ||
  islandSettings.content.sea.mists.every((mist) => mistKnows(mist, seat.quests.taken));

const rarityOf = (fishId: string): RarityId | undefined =>
  islandSettings.content.fish.find(({ id }) => id === fishId)?.rarity;

/** The day it is, the same everywhere in the world: "2026-12-22". */
const today = (): string => new Date().toISOString().slice(0, 10);

/** How many species are in a book, and the rarest of them, the dearest first. */
function bookSummary(
  { fish, rarities }: Content,
  caught: Iterable<string>,
): Pick<OwnerView, 'species' | 'best'> {
  const ids = new Set(caught);
  const known = fish.filter((one) => ids.has(one.id));
  const rank = (one: (typeof known)[number]): number =>
    rarities.findIndex(({ id }) => id === one.rarity);
  const [best] = known.sort((a, b) => rank(b) - rank(a) || b.pricePerKg - a.pricePerKg);
  return { species: known.length, best: best?.id ?? null };
}

/** Seconds on a clock that only goes forward, for the shoals. */
function seconds(): number {
  return performance.now() / 1000;
}

/** A fresh whole-number seed from real randomness. */
function newSeed(): number {
  return randomInt(0, 2 ** 32);
}

function wrapHour(hour: number): number {
  return ((hour % 24) + 24) % 24;
}
