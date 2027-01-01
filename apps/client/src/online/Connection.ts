import { Callbacks, Client, type Room } from '@colyseus/sdk';
import type { Season, Weather } from '@fishly/content';
import {
  type ActRequest,
  type AltarMessage,
  type AltarRequest,
  type AnvilRequest,
  type AskMessage,
  type AskRequest,
  type BagMessage,
  type BagRequest,
  type BellMessage,
  type BellRequest,
  type BenchMessage,
  type BenchRequest,
  type BillMessage,
  type BillRequest,
  type BirdMessage,
  type BirdRequest,
  type BoardsMessage,
  type BoardsRequest,
  type BoatMessage,
  type BoatRequest,
  type BookMessage,
  type BossMessage,
  type BossRequest,
  type CandleMessage,
  type CandleRequest,
  type CaveMessage,
  type CaveRequest,
  type CharacterLook,
  type ChartMessage,
  type ChatMessage,
  type ChatRequest,
  type ChoirMessage,
  type ChoirRequest,
  CLOSE_HELD,
  CLOSE_REPLACED,
  type ClientMessage,
  type ClockChange,
  type ComfortMessage,
  type ComfortRequest,
  type CourseMessage,
  type CrewMessage,
  type CrewRequest,
  type CupMessage,
  type CupRequest,
  type DailyMessage,
  type DailyRequest,
  type DanglesMessage,
  type DanglesRequest,
  type DaylightMessage,
  type DaylightRequest,
  type Device,
  type DoorMessage,
  type DoorRequest,
  type DraughtsMessage,
  type DraughtsRequest,
  type DreamMessage,
  type DreamRequest,
  type DrinkMessage,
  type DrinkRequest,
  type DuskquillMessage,
  type EmberMessage,
  type EmberRequest,
  type FestivalMessage,
  type FestivalRequest,
  type FindsMessage,
  type FirstsMessage,
  type FrostMessage,
  type FrostRequest,
  type GlideMessage,
  type GlideRequest,
  type GloweringMessage,
  type GloweringRequest,
  type GrabMessage,
  type GrabRequest,
  type GuideMessage,
  type GuideRequest,
  type GuildMessage,
  type GuildRequest,
  type HallMessage,
  type HallRequest,
  type HandsMessage,
  type HandsRequest,
  type HarbourMessage,
  type HarbourRequest,
  type HazardMessage,
  type HazardRequest,
  type HomeMessage,
  type HomeRequest,
  type HuntMessage,
  type HuntRequest,
  type IsleMessage,
  type IsleRequest,
  type JarMessage,
  type JarRequest,
  type JobMessage,
  type JobRequest,
  type KitMessage,
  type KitRequest,
  type LampMessage,
  type LampRequest,
  type LateMessage,
  type LateRequest,
  type LedgeMessage,
  type LedgeRequest,
  type LineMessage,
  type LineRequest,
  type LineSight,
  type LockMessage,
  type LongwhileMessage,
  type LongwhileRequest,
  type LookAnswer,
  type MarketMessage,
  type MarketRequest,
  type MidwayMessage,
  type MidwayRequest,
  type Move,
  type NetMessage,
  type NetRequest,
  type NightMessage,
  type NightRequest,
  type NoteMessage,
  type Nudged,
  type PassersMessage,
  type PeopleMessage,
  type PeopleRequest,
  type PetMessage,
  type PetRequest,
  type PintMessage,
  type PintRequest,
  type PlaceMessage,
  type PlaceRequest,
  type PlayMessage,
  type PlayRequest,
  type PlaytestMessage,
  type PlaytestRequest,
  type PodMessage,
  type PostMessage,
  type PostRequest,
  type PourMessage,
  type PourRequest,
  type PuntMessage,
  type PuntRequest,
  type QuestMessage,
  type QuestRequest,
  ROOM,
  ROOM_NAME,
  type RodMessage,
  type RodRequest,
  type RoundMessage,
  type RoundRequest,
  readHeld,
  type ScalesMessage,
  type ScalesRequest,
  type SchoolMessage,
  type SchoolRequest,
  type ServerMessage,
  type ShoreMessage,
  type ShoreRequest,
  type Shown,
  type ShrineMessage,
  type ShrineRequest,
  type StallMessage,
  type StallRequest,
  type StormMessage,
  type StormRequest,
  type StuckMessage,
  type SwallowMessage,
  type SwallowRequest,
  type SwapMessage,
  type SwapRequest,
  type TackleMessage,
  type TackleRequest,
  type TempleMessage,
  type TempleRequest,
  type ThunderhearthMessage,
  type ThunderhearthRequest,
  type TogetherMessage,
  type TogetherRequest,
  type TownMessage,
  type TownRequest,
  type ToyMessage,
  type ToyRequest,
  type TradeMessage,
  type TradeRequest,
  type TrapMessage,
  type TrapRequest,
  type UnlandedMessage,
  type UnlandedRequest,
  type WardrobeAnswer,
  type WeekMessage,
  type WeekRequest,
  type WordMessage,
  type YearMessage,
} from '@fishly/shared';
import type { BossView } from '../boss/view';
import type { FishingLink } from '../fishing/FishingLink';
import type { HuntView } from '../hunts/view';

/** Where the page finds the game server: on its own address, passed on by the dev server. */
export const GAME_PATH = '/game';
/** How long to wait before trying again after the game server could not be reached. */
const RETRY_SECONDS = [1, 2, 4, 8, 15] as const;
/** Tries at getting back into the same room after a drop, and the longest wait between two. */
const RECONNECT_TRIES = 12;
const RECONNECT_MOST_DELAY_MS = 2000;
/** Moving to a friend's sea: how long the old room may take to let go, and the new one to answer. */
const LEAVE_MS = 3000;
const ARRIVE_MS = 12_000;

/** One player, as the room's shared state gives it. */
export interface PlayerView {
  name: string;
  /** The id of the title they wear, or empty. */
  title: string;
  /** The id of the rod in their hand. */
  rod: string;
  /** Whether that rod is worn gilded. */
  gilt: boolean;
  /** The flower on it, by id, if it takes one. */
  head: string;
  /** The enchant on it whose sparks show, by its id, or empty. */
  glow: string;
  /** The id of the bobber on their line. */
  bobber: string;
  /** The gear against cold, storm or depth they have on, by its id, or empty; and what has hold of them (`readAiling`). */
  suit: string;
  ails: number;
  /** Their guild's tag and crest, or empty. */
  tag: string;
  crest: string;
  /** JSON of a CharacterLook. */
  look: string;
  x: number;
  z: number;
  facing: number;
  line: LineSight;
  casts: number;
  /** For a bait on a kite: how much string is out and whose kite it is, as the room writes it, or 0. */
  kite: number;
  bobberX: number;
  bobberZ: number;
  splash: number;
  motion: string;
  /**
   * The id of the player whose boat they are aboard, or empty. Aboard, `x`,
   * `z` and `facing` are places on that boat.
   */
  aboard: string;
  /** In the Low Hold: whether their lamp is out. */
  dark: boolean;
  /** The key of the aquarium hall they are in, `grotto` down at the altar, or empty. */
  inside: string;
  /** The net over their stern, by its id, or empty, and whether it is in the water. */
  net: string;
  towing: boolean;
  /** The plumage of the diving bird that is with them, by its id, or empty. */
  bird: string;
  /** The animal that goes along with them, and those aboard their boat, as `petText` writes them. */
  pet: string;
  pets: string;
  /** The colour that a coral of the Borrowed Light has lent their bobber, or empty. */
  lent: string;
  /** Who sits on their other shoulder: the Purser of Lashings, by his id, or empty. */
  rider: string;
  /** The second rod they have propped up at the water (`readProp`), or empty. */
  propped?: string;
  /** On the lamplighter's round, with a flame on a pole in place of the rod. */
  flame: boolean;
  /** What they are doing: empty, an emote's id, 'sit', or 'sit:' and a seat's id. */
  pose: string;
  /** Goes up with each emote, so that the same one twice is seen twice. */
  poses: number;
}

/** One boat on the water, under its owner's id. */
export interface BoatView {
  /** Which boat it is, as an id in the game data. */
  kind: string;
  x: number;
  z: number;
  facing: number;
  /** Its owner's Crest Flag: empty for none, 'plain', or a crest. */
  flag: string;
  /** A spirit lantern hangs at its bow. */
  lantern: boolean;
  /** The mist lets it through. */
  letIn: boolean;
  /** Its owner's lamp from Turnturtle hangs over the stern. */
  homeLamp?: boolean;
  /** The coat of a fish that its sails wear, or empty; and a count that grows with each act of its own. */
  sail?: string;
  acts?: number;
  /** The lamp of Candlemouth that hangs from it in there, by its id. */
  lamp?: string;
  /** Whom its owner takes along for a quest, by a townsperson's id, or nobody. */
  rider?: string;
  /** Tied up beside the Dawdler or Raftmarket (`hitchCode`), or 0. */
  hitch: number;
}

/** A buoy as the room shows it to everybody. */
export interface BuoyView {
  kind: string;
  x: number;
  z: number;
  /** There is a fish in the trap under it. */
  has: boolean;
}

/** A shoal in the open sea. A new one has a new id. */
export interface ShoalView {
  x: number;
  z: number;
  radius: number;
}

/** The drifting light of Mistmere Fen. A new one has a new id. */
export interface LightView {
  x: number;
  z: number;
  /** Where that is, in words. */
  words: string;
}

/** The room's shared state. */
export interface IslandView {
  players: Map<string, PlayerView> & {
    forEach(callback: (player: PlayerView, id: string) => void): void;
  };
  boats: Map<string, BoatView>;
  shoals: Map<string, ShoalView>;
  buoys: Map<string, BuoyView>;
  lights: Map<string, LightView>;
  hour: number;
  paused: boolean;
  speed: number;
  /** Whether the lamp of the Snuffed Light burns. */
  beam: boolean;
  /** Which corners of the Cuttings have a lamp left on them, as bits. */
  hooks: number;
  /** Which of the old lamps of Lanternquay burn, as bits, in the order of `lamps.ts`. */
  lamps: number;
  /** Which night it is, or comes next, for Undersold. */
  night: number;
  /** Strokes of the lullaby struck since the giant of Emberjaw began to stir, and whether his warm breath hangs there. */
  lullaby: number;
  sighs: boolean;
  /** How full of oil the lantern of Frostspire Reach is, from 0 to 1, and seconds it still burns. */
  oil: number;
  lantern: number;
  weather: Weather;
  /** The weathers to come, soonest first. A rare one is never among them. */
  forecast: Iterable<string>;
  season: Season;
  /** Whole minutes of real time until the season turns. */
  seasonMinutes: number;
  /** Seconds the Dawdler is into its round. Written every few seconds. */
  dawdler: number;
  /** The real time in whole seconds, by which the stray weathers wander. */
  strays: number;
  /** Seconds the travelling whales are into their clock. Written every few seconds. */
  pod: number;
  /** Which stay at a berth Raftmarket is on, and the seconds left of it. Written every few seconds. */
  raft: number;
  raftLeft: number;
  /** Seconds the Swallow is into her round. Written every few seconds. */
  swallow: number;
  /** Seconds the Lantern Drift is along its way, or -1 by day. Written every few seconds. */
  drift: number;
  /** Who stands on each guild statue, for `readStatue`. */
  statues: Iterable<string>;
  /** The great boss of Mistmere Fen. */
  boss: BossView;
  /** And Orrowen, under the lake of Frostspire Reach. */
  hart: BossView;
  ray: BossView;
  crab: BossView;
  still: BossView;
  /** The great fish about now, or on their way. A new one has a new id. */
  hunts: Map<string, HuntView>;
}

/** What the game hears from the room, besides fishing. */
export interface RoomEvents {
  /** Joined, with the player's own id and name. Called again after each rejoin. */
  joined(id: string, name: string, state: IslandView): void;
  /** The connection is gone. The game will try to join again by itself. */
  left(): void;
  /**
   * The connection dropped, and the page is trying to get back into the same
   * room, where the player's place is held for a while. Fishing stops.
   */
  dropped(): void;
  /** Back in the same room after a drop, as the same player. */
  reconnected(): void;
  /** The same player joined from another page, so this one stopped. It does not join again. */
  replaced(): void;
  /** The room refused this browser: it is no longer signed in. It does not join again. */
  refused(): void;
  arrived(id: string, player: PlayerView): void;
  /** Called with the changed player, for any change to where they are or what they do. */
  changed(id: string, player: PlayerView): void;
  departed(id: string): void;
  /** A player's boat came onto the water, moved, or was put away. */
  boatSeen(ownerId: string, boat: BoatView): void;
  boatGone(ownerId: string): void;
  /** A shoal came or drifted, or broke up. */
  shoalSeen(id: string, shoal: ShoalView): void;
  shoalGone(id: string): void;
  /** The buoy of somebody's trap, under their id in the room, a space and its place. */
  buoySeen(id: string, buoy: BuoyView): void;
  buoyGone(id: string): void;
  /** Something of the player's own that others see has changed. */
  changedOwn(view: PlayerView): void;
  trap(message: TrapMessage): void;
  net(message: NetMessage): void;
  /** The diving birds, the player's own and everybody's. */
  bird(message: BirdMessage): void;
  /** The animals won by kindness. */
  pets(message: PetMessage): void;
  /** The drifting light settled somewhere, or went out. */
  lightSeen(id: string, light: LightView): void;
  lightGone(id: string): void;
  /** What the player finds afloat, their map, and what they took. */
  finds(message: FindsMessage): void;
  /** The player's run through the Whistling Arches. */
  course(message: CourseMessage): void;
  /** A stall of Raftmarket gave something, or did not. */
  swap(message: SwapMessage): void;
  stalls(message: StallMessage): void;
  /** A door of an inside stays shut to this player. */
  door(message: DoorMessage): void;
  /** Cups on the stream of Coral Steps, everybody's, and how the player's own fares. */
  cups(message: CupMessage): void;
  /** Those who are lost in Mistmere Fen while the bell rings. */
  within(message: HomeMessage | DreamMessage): void;
  /** The lamplighter's round, for the player alone. */
  lamps(message: LampMessage): void;
  bill(message: BillMessage): void;
  /** The cranes of Lashings, the maps and the chests. */
  grab(message: GrabMessage): void;
  caves(message: CaveMessage): void;
  /** The crews of Lashings, Jethro's barrow and the Purser. */
  crews(message: CrewMessage): void;
  market(message: MarketMessage): void;
  /** Of the cards without a heading, Nuisance, or the window of the root. */
  asks(message: AskMessage): void;
  /** Where the hands of Stopclock stand for this player. */
  hands(message: HandsMessage): void;
  /** How long the player's basin at the Weighhouse holds water. */
  scales(message: ScalesMessage): void;
  comforts(message: ComfortMessage): void;
  glide(message: GlideMessage): void;
  together(message: TogetherMessage): void;
  kit(message: KitMessage): void;
  play(message: PlayMessage): void;
  stuck(message: StuckMessage): void;
  festival(message: FestivalMessage): void;
  daily(message: DailyMessage): void;
  drinks(message: DrinkMessage): void;
  /** Fireworks and toys: what is in the box, and those that go off. The draughts board. */
  toys(message: ToyMessage): void;
  draughts(message: DraughtsMessage): void;
  /** The room's answers about boats. */
  boat(message: BoatMessage): void;
  /** The room put this player somewhere other than where they walked. */
  corrected(move: Move): void;
  shown(shown: Shown): void;
  /** The fish in somebody's hands, or in the player's own, did something. */
  nudged(nudged: Nudged): void;
  /** This player's own look, as the room has it: on joining, and whenever it changes. JSON. */
  ownLook(look: string): void;
  /** The room's answer to a change of clothes. */
  lookAnswered(answer: LookAnswer): void;
  /** Its answer to buying something at the wardrobe. */
  wardrobe(answer: WardrobeAnswer): void;
  /** What the player carries, and the answers to selling and buying. */
  bag(message: BagMessage): void;
  book(message: BookMessage): void;
  /** Chat lines, refusals, and the list of blocked players. */
  chat(message: ChatMessage): void;
  /** Where the player is in the guided first catch. */
  guide(message: GuideMessage): void;
  /** The player's quests and puzzles, what people ask them for, and the answers about them. */
  quest(message: QuestMessage): void;
  /** A great boss: what it does on the player's bar and to the ground, and what a fight brought. */
  boss(message: BossMessage): void;
  /** The same of Orrowen. */
  hart(message: BossMessage): void;
  ray(message: BossMessage): void;
  crab(message: BossMessage): void;
  still(message: BossMessage): void;
  /** The hunts: what a great fish does on the player's bar, which one is near, and what a visit brought. */
  hunt(message: HuntMessage): void;
  bench(message: BenchMessage): void;
  altar(message: AltarMessage): void;
  week(message: WeekMessage): void;
  jobs(message: JobMessage): void;
  post(message: PostMessage): void;
  round(message: RoundMessage): void;
  town(message: TownMessage): void;
  night(message: NightMessage): void;
  /** The spirit bell was rung, or what the room made of the player's asking. */
  bell(message: BellMessage): void;
  /** Something on one of the small places: the shadows of the flats, or the way in and out of the hold. */
  isle(message: IsleMessage): void;
  /** The fish that swim by near the player: which came, went, or turned to a bobber. */
  passers(message: PassersMessage): void;
  /** What goes on at the small places with a rule of their own. */
  midway(message: MidwayMessage): void;
  /** The lamps, the stubs, the seals and the gates of Candlemouth. */
  candle(message: CandleMessage): void;
  /** Of the trains, the bridge and the machines of Burnishaw. */
  harbour(message: HarbourMessage): void;
  longwhile(message: LongwhileMessage): void;
  /** The chains of light under Glowering, and a crystal of one's own. */
  glowering(message: GloweringMessage): void;
  /** The castle school of Duskquill. */
  duskquill(message: DuskquillMessage | SchoolMessage): void;
  /** The great rod, the trees that ring and the tongs of Thunderhearth. */
  thunderhearth(message: ThunderhearthMessage): void;
  /** The cars and rafts that carry players, and the lift of the Overlock. */
  line(message: LineMessage): void;
  lock(message: LockMessage): void;
  shore(message: ShoreMessage): void;
  ember(message: EmberMessage): void;
  /** What rods do besides catching fish. */
  rods(message: RodMessage): void;
  tackle(message: TackleMessage): void;
  frost(message: FrostMessage): void;
  /** The jugs of Swelter and its Basin, for whoever is there. */
  pour(message: PourMessage): void;
  daylight(message: DaylightMessage): void;
  /** The bell, the wave and the glass of the Stormcrown Isles, for whoever they concern. */
  storm(message: StormMessage): void;
  /** The whirlpools by the Spire of the Sunken Choir, and what its water does with the player. */
  choir(message: ChoirMessage): void;
  /** How the isles of the Dangles hang, and the ride up to them. */
  dangles(message: DanglesMessage): void;
  /** The round of the crown of Stormcrown, as the room times it. */
  ring(message: CourseMessage): void;
  /** And that of the bells of the Sunken Choir. */
  bells(message: CourseMessage): void;
  /** And that of Soundings, with a rope. */
  rope(message: CourseMessage): void;
  /** The Draught and the Dormitory below the Godsdeep. */
  ledges(message: LedgeMessage): void;
  late(message: LateMessage): void;
  /** The card, and what got away from this player: nobody else hears of it. */
  unlanded(message: UnlandedMessage): void;
  /** The page of Firsts, and the pennants on the water. */
  firsts(message: FirstsMessage): void;
  pod(message: PodMessage): void;
  swallow(message: SwallowMessage): void;
  halfPint(message: PintMessage): void;
  /** The punts on the sea of clouds. */
  punt(message: PuntMessage): void;
  /** The copper forks and the great jar of Lee Harbour. */
  jar(message: JarMessage): void;
  temple(message: TempleMessage): void;
  /** Cold, storm or depth: a line crossed, a knock-out, or gear bought. */
  hazard(message: HazardMessage): void;
  /** How far round the seasons of Quarterholm the player is. */
  year(message: YearMessage): void;
  /** The shrine: how it stands, what somebody was granted, or that the player woke there. */
  shrine(message: ShrineMessage): void;
  /** The aquarium hall the player is in, and the answers to what they do there. */
  hall(message: HallMessage): void;
  /** The places on the player's sea chart. */
  chart(message: ChartMessage): void;
  /** Friends, asks, and the answers about them. */
  people(message: PeopleMessage): void;
  /** A trade as it stands, and the answers about it. */
  trade(message: TradeMessage): void;
  guild(message: GuildMessage): void;
  boards(message: BoardsMessage): void;
  /** What the owner of the game has said of this player; `held` when they cannot play. */
  word(message: WordMessage): void;
  note(message: NoteMessage): void;
  /** Of a rough test, on a development server only. */
  playtest(message: PlaytestMessage): void;
  placeTest(message: PlaceMessage): void;
  /** What the player's own character does, once the room has allowed it. */
  ownPose(pose: string, poses: number): void;
  /** The crest of the player's own guild, or empty. */
  ownCrest(crest: string): void;
}

/**
 * The page's link to the game room. It joins as soon as it is made and joins
 * again whenever the connection drops, so the game can start before the room
 * answers and carry on through a restarted server.
 *
 * Fishing travels through it unchanged: it is the FishingLink the fishing
 * loop talks to.
 */
export class Connection implements FishingLink {
  onMessage: ((message: ServerMessage) => void) | undefined;
  private room: Room | undefined;
  /** Cut off, and trying to get back into the same room. */
  private dropped = false;
  private closed = false;
  private attempts = 0;
  private look: CharacterLook;
  private readonly events: RoomEvents;
  private readonly client: Client;
  /** In development, the key the server saves a stand-in under. */
  private devKey: string | undefined;
  /** Whether a new character may begin in Old Bascombe's boat. Without, they begin on the pier. */
  showsOpening = false;
  private started = false;
  private travelling = false;

  /** `endpoint` is where the game server is: for the page, behind its own address (`GAME_PATH`). */
  constructor(look: CharacterLook, events: RoomEvents, endpoint: string) {
    this.look = look;
    this.events = events;
    this.client = new Client(endpoint);
  }

  /**
   * Joins the room, once there is a player to join as: whoever is signed in
   * on this browser, or in development a stand-in saved under `devKey`. It
   * joins again by itself whenever the connection drops.
   */
  start(devKey?: string): void {
    if (this.started) return;
    this.started = true;
    this.devKey = devKey;
    void this.join();
  }

  /** Told to join, after sign-in. */
  get joining(): boolean {
    return this.started;
  }

  /** Joined and connected. Nothing is sent otherwise: Colyseus would keep it for later. */
  get available(): boolean {
    return this.room !== undefined && !this.dropped;
  }

  /** On the way to a friend's sea. The room there says where the player lands. */
  get moving(): boolean {
    return this.travelling;
  }

  /** The player's own id in the room, once joined. */
  get id(): string | undefined {
    return this.room?.sessionId;
  }

  send(message: ClientMessage): void {
    if (this.available) this.room?.send(ROOM.fishing, message);
  }

  move(move: Move): void {
    if (this.available) this.room?.send(ROOM.move, move);
  }

  setLook(look: CharacterLook): void {
    this.look = look;
    if (this.available) this.room?.send(ROOM.look, look);
  }

  /** Buys something the wardrobe sells. */
  buyClothes(thing: string): void {
    if (this.available) this.room?.send(ROOM.wardrobe, { type: 'buy', thing });
  }

  /** Asks after the crates of looks. */
  askCrates(): void {
    if (this.available) this.room?.send(ROOM.wardrobe, { type: 'crates' });
  }

  /** Opens one. `opened`: how many the page showed the odds by. */
  openCrate(crate: string, opened: number): void {
    if (this.available) this.room?.send(ROOM.wardrobe, { type: 'open', crate, opened });
  }

  /** Asks the room to sell, let go, mark or buy. It answers with a new bag. */
  askBag(request: BagRequest): void {
    if (this.available) this.room?.send(ROOM.bag, request);
  }

  /** Calls, boards, leaves or sails a boat. */
  askBoat(request: BoatRequest): void {
    if (this.available) this.room?.send(ROOM.boat, request);
  }

  /** Goes into the player's own aquarium hall or out, or changes something in it. */
  askHall(request: HallRequest): void {
    if (this.available) this.room?.send(ROOM.hall, request);
  }

  /** Says something, reports a line, or blocks or unblocks a player. */
  askChat(request: ChatRequest): void {
    if (this.available) this.room?.send(ROOM.chat, request);
  }

  /** Asks to wear a title, or none. The room answers with the book. */
  wearTitle(title: string | null): void {
    if (this.available) this.room?.send(ROOM.book, { type: 'title', title });
  }

  /** Asks the room for the book again, as when it is opened. */
  askBook(): void {
    if (this.available) this.room?.send(ROOM.book, { type: 'open' });
  }

  /** Throws a line at a great fish, works on it, or asks what is still to come. */
  askHunt(request: HuntRequest): void {
    if (this.available) this.room?.send(ROOM.hunt, request);
  }

  /** Throws a line at a great boss, or says when the reel input changed. */
  askBoss(request: BossRequest, which: 'boss' | 'hart' | 'ray' | 'crab' | 'still' = 'boss'): void {
    if (this.available) this.room?.send(ROOM[which], request);
  }

  /** Gets on or off a car or raft, or does something on it. */
  askLine(request: LineRequest): void {
    if (this.available) this.room?.send(ROOM.line, request);
  }

  /** Touches a crystal under Glowering, or sees to one's own there. */
  askGlowering(request: GloweringRequest): void {
    if (this.available) this.room?.send(ROOM.glowering, request);
  }

  /** Raises the great rod of Thunderhearth, rings the tree one stands by, or borrows the tongs. */
  askThunderhearth(request: ThunderhearthRequest): void {
    if (this.available) this.room?.send(ROOM.thunderhearth, request);
  }

  /** Takes a lesson at the castle school of Duskquill, or looks through its telescope. */
  askSchool(request: SchoolRequest): void {
    if (this.available) this.room?.send(ROOM.duskquill, request);
  }

  /** Pulls the lever of Longwhile, saws its ice, or steps on or off a platform of the Works. */
  askLongwhile(request: LongwhileRequest): void {
    if (this.available) this.room?.send(ROOM.longwhile, request);
  }

  /** Gets on or off a train or a lift of Burnishaw, or wakes a machine. */
  askHarbour(request: HarbourRequest): void {
    if (this.available) this.room?.send(ROOM.harbour, request);
  }

  /** Hangs or buys a lamp in Candlemouth, lights a stub, or leaves a seal. */
  askCandle(request: CandleRequest): void {
    if (this.available) this.room?.send(ROOM.candle, request);
  }

  /** Reaches into a clam, or throws the net over a school. */
  askShore(request: ShoreRequest): void {
    if (this.available) this.room?.send(ROOM.shore, request);
  }

  /** Asks for what only one of the small places has, such as shaking a tree. */
  askMidway(request: MidwayRequest): void {
    if (this.available) this.room?.send(ROOM.midway, request);
  }

  /** Blows glass at the kiln, or sees to the player's own bed. */
  askHazard(request: HazardRequest): void {
    if (this.available) this.room?.send(ROOM.hazard, request);
  }

  askFrost(request: FrostRequest): void {
    if (this.available) this.room?.send(ROOM.frost, request);
  }

  /** Drawers, marks on the chart, the gilding of a rod, and which rod another borrows from. */
  askTackle(request: TackleRequest): void {
    if (this.available) this.room?.send(ROOM.tackle, request);
  }

  /** Gives the rod in hand a fish to eat. */
  askRod(request: RodRequest): void {
    if (this.available) this.room?.send(ROOM.rods, request);
  }

  /** Rings the bell of the seventh wave, or takes a splinter of glass. */
  askJar(request: JarRequest): void {
    if (this.available) this.room?.send(ROOM.jar, request);
  }

  askStorm(request: StormRequest): void {
    if (this.available) this.room?.send(ROOM.storm, request);
  }

  /** Says that somebody is at the helm by a whirlpool, and how long they have touched nothing. */
  askChoir(request: ChoirRequest): void {
    if (this.available) this.room?.send(ROOM.choir, request);
  }

  /** Tugs at a line of the Dangles. */
  askDangles(request: DanglesRequest): void {
    if (this.available) this.room?.send(ROOM.dangles, request);
  }

  /** Tips a jug of Swelter. */
  askDaylight(request: DaylightRequest): void {
    if (this.available) this.room?.send(ROOM.daylight, request);
  }

  askPour(request: PourRequest): void {
    if (this.available) this.room?.send(ROOM.pour, request);
  }

  /** Puts a hand on something in the temple of Swelter. */
  askTemple(request: TempleRequest): void {
    if (this.available) this.room?.send(ROOM.temple, request);
  }

  /** Lifts the loose corner in the Draught, or lays it down. */
  askSwallow(request: SwallowRequest): void {
    if (this.available) this.room?.send(ROOM.swallow, request);
  }

  askPunt(request: PuntRequest): void {
    if (this.available) this.room?.send(ROOM.punt, request);
  }

  askHalfPint(request: PintRequest): void {
    if (this.available) this.room?.send(ROOM.halfPint, request);
  }

  askLate(request: LateRequest): void {
    if (this.available) this.room?.send(ROOM.late, request);
  }

  /** Picks up the card, or tells of a fish in the chair. */
  askUnlanded(request: UnlandedRequest): void {
    if (this.available) this.room?.send(ROOM.unlanded, request);
  }

  askLedges(request: LedgeRequest): void {
    if (this.available) this.room?.send(ROOM.ledges, request);
  }

  askEmber(request: EmberRequest): void {
    if (this.available) this.room?.send(ROOM.ember, request);
  }

  /** Pulls the bell rope the player stands at, or calls the punt. */
  askBell(request: BellRequest): void {
    if (this.available) this.room?.send(ROOM.bell, request);
  }

  /** Lights the lamp of the Snuffed Light, or strikes an anvil of Emberjaw, which the player stands by. */
  askIsle(request: IsleRequest | AnvilRequest): void {
    if (this.available) this.room?.send(ROOM.isle, request);
  }

  /** Goes through a door of an inside. */
  askDoor(request: DoorRequest): void {
    if (this.available) this.room?.send(ROOM.door, request);
  }

  askCave(request: CaveRequest): void {
    if (this.available) this.room?.send(ROOM.caves, request);
  }

  /** Asks a crew of Lashings for work, haggles, or has the Purser come along. */
  askCrew(request: CrewRequest): void {
    if (this.available) this.room?.send(ROOM.crews, request);
  }

  askBill(request: BillRequest): void {
    if (this.available) this.room?.send(ROOM.bill, request);
  }

  askGrab(request: GrabRequest): void {
    if (this.available) this.room?.send(ROOM.grab, request);
  }

  askLamp(request: LampRequest): void {
    if (this.available) this.room?.send(ROOM.lamps, request);
  }

  askCup(request: CupRequest): void {
    if (this.available) this.room?.send(ROOM.cups, request);
  }

  /** Takes the hand of somebody who is lost, or knocks at a house with them; or whispers to a giant. */
  askWithin(request: HomeRequest | DreamRequest): void {
    if (this.available) this.room?.send(ROOM.within, request);
  }

  /** Sets the hands of Stopclock, or lets them go with the sun. */
  askHands(request: HandsRequest): void {
    if (this.available) this.room?.send(ROOM.hands, request);
  }

  /** Lays fish in the bowl of the Weighhouse. */
  askScales(request: ScalesRequest): void {
    if (this.available) this.room?.send(ROOM.scales, request);
  }

  /** Gives a stall of Raftmarket its fish for something. */
  /** Undersold: reads the chalk, says the word, or buys something off a stall. */
  askMarket(request: MarketRequest): void {
    if (this.available) this.room?.send(ROOM.market, request);
  }

  askAsks(request: AskRequest): void {
    if (this.available) this.room?.send(ROOM.asks, request);
  }

  askStall(request: StallRequest): void {
    if (this.available) this.room?.send(ROOM.stalls, request);
  }

  askSwap(request: SwapRequest): void {
    if (this.available) this.room?.send(ROOM.swap, request);
  }

  /** Asks the shrine how things stand, lays something in its bowl, or follows the blue light. */
  askShrine(request: ShrineRequest): void {
    if (this.available) this.room?.send(ROOM.shrine, request);
  }

  /** Tells the room the player talked to the guide, or skips the guide. */
  askGuide(request: GuideRequest): void {
    if (this.available) this.room?.send(ROOM.guide, request);
  }

  /**
   * Takes a quest or ends a step of one, sees to a thing or a puzzle in the
   * world, or brings somebody the fish they asked for.
   */
  /** Lets a trap down, empties those in reach, baits one or takes it up. */
  askTrap(request: TrapRequest): void {
    if (this.available) this.room?.send(ROOM.trap, request);
  }

  /** Hangs a net over the stern, lets it down or pulls it in. */
  askNet(request: NetRequest): void {
    if (this.available) this.room?.send(ROOM.net, request);
  }

  /** Lets the player's diving bird go over a spot, calls it up, or sees to its name and plumage. */
  askBird(request: BirdRequest): void {
    if (this.available) this.room?.send(ROOM.bird, request);
  }

  /** Feeds, names, dresses or strokes an animal, or takes one along. */
  askPet(request: PetRequest): void {
    if (this.available) this.room?.send(ROOM.pets, request);
  }

  /** Goes down to the altar and up again, gives it a relic, or buys from its keeper. */
  askAltar(request: AltarRequest): void {
    if (this.available) this.room?.send(ROOM.altar, request);
  }

  /** Asks for the Tide Table, or changes one of its jobs. */
  /** About a board of jobs, or one in hand. */
  askJobs(request: JobRequest): void {
    if (this.available) this.room?.send(ROOM.jobs, request);
  }

  /** About the parcels in a mailbox. */
  askRound(request: RoundRequest): void {
    if (this.available) this.room?.send(ROOM.round, request);
  }

  /** About the letters in a mailbox. */
  askPost(request: PostRequest): void {
    if (this.available) this.room?.send(ROOM.post, request);
  }

  /** Asks for a star's piece, a find on the shore, a shoal, or how the goal of every sea stands. */
  askDrink(request: DrinkRequest): void {
    if (this.available) this.room?.send(ROOM.drinks, request);
  }

  askToy(request: ToyRequest): void {
    if (this.available) this.room?.send(ROOM.toys, request);
  }

  askDraughts(request: DraughtsRequest): void {
    if (this.available) this.room?.send(ROOM.draughts, request);
  }

  askGlide(request: GlideRequest): void {
    if (this.available) this.room?.send(ROOM.glide, request);
  }

  askKit(request: KitRequest): void {
    if (this.available) this.room?.send(ROOM.kit, request);
  }

  askPlay(request: PlayRequest): void {
    if (this.available) this.room?.send(ROOM.play, request);
  }

  askTogether(request: TogetherRequest): void {
    if (this.available) this.room?.send(ROOM.together, request);
  }

  /** "I am stuck": the room says where to, or why not. */
  askStuck(): void {
    if (this.available) this.room?.send(ROOM.stuck);
  }

  askComforts(request: ComfortRequest): void {
    if (this.available) this.room?.send(ROOM.comforts, request);
  }

  /** Builds with what one carries, or buys at the stall of the festival. */
  askFestival(request: FestivalRequest): void {
    if (this.available) this.room?.send(ROOM.festival, request);
  }

  /** The gift of the day, something for two, or something for a friend. */
  askDaily(request: DailyRequest): void {
    if (this.available) this.room?.send(ROOM.daily, request);
  }

  /** About a bed in one of the inns. */
  askTown(request: TownRequest): void {
    if (this.available) this.room?.send(ROOM.town, request);
  }

  /** Lies down on the pillow at the top of Coral Steps. */
  askNight(request: NightRequest): void {
    if (this.available) this.room?.send(ROOM.night, request);
  }

  askWeek(request: WeekRequest): void {
    if (this.available) this.room?.send(ROOM.week, request);
  }

  /** Makes something at the workbench, or follows a recipe. */
  askBench(request: BenchRequest): void {
    if (this.available) this.room?.send(ROOM.bench, request);
  }

  askQuest(request: QuestRequest): void {
    if (this.available) this.room?.send(ROOM.quest, request);
  }

  /** Asks about friends, or answers one who asked. */
  askPeople(request: PeopleRequest): void {
    if (this.available) this.room?.send(ROOM.people, request);
  }

  /** Asks somebody to trade, or does something in the trade that is open. */
  askBoard(request: BoardsRequest): void {
    if (this.available) this.room?.send(ROOM.boards, request);
  }

  askGuild(request: GuildRequest): void {
    if (this.available) this.room?.send(ROOM.guild, request);
  }

  askTrade(request: TradeRequest): void {
    if (this.available) this.room?.send(ROOM.trade, request);
  }

  /** Plays an emote, sits down, stops, or holds up a fish. */
  act(request: ActRequest): void {
    if (this.available) this.room?.send(ROOM.act, request);
  }

  /**
   * Goes to a friend's sea with the ticket the room gave. The old room is let
   * go of first: the new one makes it close this page, which would otherwise
   * look like the game opened in another window. If the ticket is no good any
   * more, the page joins a sea in the usual way, with everything the player has.
   */
  async moveTo(ticket: unknown): Promise<void> {
    const old = this.room;
    if (!old || this.closed || this.travelling) return;
    this.travelling = true;
    this.room = undefined;
    this.dropped = false;
    this.events.left();
    const within = <T>(work: Promise<T>, ms: number): Promise<T> =>
      Promise.race([
        work,
        new Promise<T>((_done, late) => setTimeout(() => late(new Error('Too late')), ms)),
      ]);
    await within(old.leave(), LEAVE_MS).catch(() => undefined);
    try {
      const coming = this.client.consumeSeatReservation(ticket as never);
      // Too late, it must not stay open beside the room joined instead.
      let late = false;
      coming.then(
        (room) => {
          if (late) void room.leave();
        },
        () => undefined,
      );
      const room = await within(coming, ARRIVE_MS).catch((error: unknown) => {
        late = true;
        throw error;
      });
      this.enter(room);
    } catch {
      this.travelling = false;
      await this.join();
    }
  }

  /** Digs where the player stands. The room checks that their map says so. */
  dig(): void {
    if (this.available) this.room?.send(ROOM.finds, { type: 'dig' });
  }

  /** The player has read what the owner said. */
  readWord(id: string): void {
    if (this.available) this.room?.send(ROOM.word, { type: 'read', id });
  }

  /** Sends a note to the owner. Says whether there was a room to send it to. */
  sendNote(text: string, device: Device): boolean {
    if (!this.available) return false;
    this.room?.send(ROOM.note, { type: 'note', text, device });
    return true;
  }

  /** Development only: a hand on a line, or the like, in a rough test. */
  askPlaytest(request: PlaytestRequest): void {
    if (this.available) this.room?.send(ROOM.playtest, request);
  }

  /** Development only: the same, in one of the plain tests of places to come. */
  askPlace(request: PlaceRequest): void {
    if (this.available) this.room?.send(ROOM.placeTest, request);
  }

  /** Development only: the room refuses this on a public server. */
  changeClock(change: ClockChange): void {
    if (this.available) this.room?.send(ROOM.clock, change);
  }

  close(): void {
    this.closed = true;
    void this.room?.leave();
  }

  private async join(): Promise<void> {
    if (this.closed) return;
    let room: Room;
    try {
      room = await this.client.joinOrCreate(ROOM_NAME, {
        look: this.look,
        ...(this.devKey && { devKey: this.devKey }),
        ...(this.showsOpening && { opening: true }),
      });
    } catch (error) {
      // Not signed in, or not set up: joining again will not help.
      const code = (error as { code?: unknown }).code;
      // Suspended or banned, with why.
      const held = code === CLOSE_HELD && readHeld((error as Error).message);
      if (held) {
        this.closed = true;
        this.events.word(held);
        return;
      }
      if (code === 401 || code === 403) {
        this.closed = true;
        this.events.refused();
        return;
      }
      // The same player opened a newer page before this one was all the way in.
      if (code === CLOSE_REPLACED) {
        this.closed = true;
        this.events.replaced();
        return;
      }
      this.retry();
      return;
    }
    this.enter(room);
  }

  /** Takes a room the page has got into as its own, and listens to it. */
  private enter(room: Room): void {
    this.attempts = 0;
    this.room = room;
    this.dropped = false;
    // Colyseus tries to get back into the room after a drop. The room holds the
    // place for RECONNECT_SECONDS (20); these tries cover about that long, and
    // then the page joins afresh.
    room.reconnection.maxDelay = RECONNECT_MOST_DELAY_MS;
    room.reconnection.maxRetries = RECONNECT_TRIES;
    const state = room.state as unknown as IslandView;
    const $ = Callbacks.get(room) as unknown as RoomCallbacks;
    // The last words of a room this page has left are not about the one it is in.
    const here =
      <A extends unknown[]>(run: (...about: A) => void) =>
      (...about: A): void => {
        if (this.room === room) run(...about);
      };
    const on = <T>(channel: string, heard: (message: T) => void): void => {
      room.onMessage(channel, here(heard));
    };

    on(ROOM.fishing, (message: ServerMessage) => this.onMessage?.(message));
    on(ROOM.move, (move: Move) => {
      this.travelling = false;
      this.events.corrected(move);
    });
    on(ROOM.shown, (shown: Shown) => this.events.shown(shown));
    on(ROOM.nudged, (nudged: Nudged) => this.events.nudged(nudged));
    on(ROOM.look, (answer: LookAnswer) => this.events.lookAnswered(answer));
    on(ROOM.wardrobe, (answer: WardrobeAnswer) => this.events.wardrobe(answer));
    on(ROOM.bag, (message: BagMessage) => this.events.bag(message));
    on(ROOM.book, (message: BookMessage) => this.events.book(message));
    on(ROOM.chat, (message: ChatMessage) => this.events.chat(message));
    on(ROOM.guide, (message: GuideMessage) => this.events.guide(message));
    on(ROOM.shrine, (message: ShrineMessage) => this.events.shrine(message));
    on(ROOM.boss, (message: BossMessage) => this.events.boss(message));
    on(ROOM.hart, (message: BossMessage) => this.events.hart(message));
    on(ROOM.ray, (message: BossMessage) => this.events.ray(message));
    on(ROOM.crab, (message: BossMessage) => this.events.crab(message));
    on(ROOM.still, (message: BossMessage) => this.events.still(message));
    on(ROOM.hunt, (message: HuntMessage) => this.events.hunt(message));
    on(ROOM.bell, (message: BellMessage) => this.events.bell(message));
    on(ROOM.isle, (message: IsleMessage) => this.events.isle(message));
    on(ROOM.passers, (message: PassersMessage) => this.events.passers(message));
    on(ROOM.candle, (message: CandleMessage) => this.events.candle(message));
    on(ROOM.harbour, (message: HarbourMessage) => this.events.harbour(message));
    on(ROOM.longwhile, (message: LongwhileMessage) => this.events.longwhile(message));
    on(ROOM.glowering, (message: GloweringMessage) => this.events.glowering(message));
    on(ROOM.thunderhearth, (message: ThunderhearthMessage) => this.events.thunderhearth(message));
    on(ROOM.duskquill, (message: DuskquillMessage | SchoolMessage) =>
      this.events.duskquill(message),
    );
    on(ROOM.line, (message: LineMessage) => this.events.line(message));
    on(ROOM.lock, (message: LockMessage) => this.events.lock(message));
    on(ROOM.midway, (message: MidwayMessage) => this.events.midway(message));
    on(ROOM.shore, (message: ShoreMessage) => this.events.shore(message));
    on(ROOM.hazard, (message: HazardMessage) => this.events.hazard(message));
    on(ROOM.ember, (message: EmberMessage) => this.events.ember(message));
    on(ROOM.rods, (message: RodMessage) => this.events.rods(message));
    on(ROOM.tackle, (message: TackleMessage) => this.events.tackle(message));
    on(ROOM.frost, (message: FrostMessage) => this.events.frost(message));
    on(ROOM.storm, (message: StormMessage) => this.events.storm(message));
    on(ROOM.choir, (message: ChoirMessage) => this.events.choir(message));
    on(ROOM.dangles, (message: DanglesMessage) => this.events.dangles(message));
    on(ROOM.ring, (message: CourseMessage) => this.events.ring(message));
    on(ROOM.bells, (message: CourseMessage) => this.events.bells(message));
    on(ROOM.rope, (message: CourseMessage) => this.events.rope(message));
    on(ROOM.ledges, (message: LedgeMessage) => this.events.ledges(message));
    on(ROOM.late, (message: LateMessage) => this.events.late(message));
    on(ROOM.unlanded, (message: UnlandedMessage) => this.events.unlanded(message));
    on(ROOM.firsts, (message: FirstsMessage) => this.events.firsts(message));
    on(ROOM.pod, (message: PodMessage) => this.events.pod(message));
    on(ROOM.swallow, (message: SwallowMessage) => this.events.swallow(message));
    on(ROOM.halfPint, (message: PintMessage) => this.events.halfPint(message));
    on(ROOM.punt, (message: PuntMessage) => this.events.punt(message));
    on(ROOM.jar, (message: JarMessage) => this.events.jar(message));
    on(ROOM.daylight, (message: DaylightMessage) => this.events.daylight(message));
    on(ROOM.pour, (message: PourMessage) => this.events.pour(message));
    on(ROOM.temple, (message: TempleMessage) => this.events.temple(message));
    on(ROOM.year, (message: YearMessage) => this.events.year(message));
    on(ROOM.trap, (message: TrapMessage) => this.events.trap(message));
    on(ROOM.net, (message: NetMessage) => this.events.net(message));
    on(ROOM.bird, (message: BirdMessage) => this.events.bird(message));
    on(ROOM.pets, (message: PetMessage) => this.events.pets(message));
    on(ROOM.bench, (message: BenchMessage) => this.events.bench(message));
    on(ROOM.altar, (message: AltarMessage) => this.events.altar(message));
    on(ROOM.week, (message: WeekMessage) => this.events.week(message));
    on(ROOM.jobs, (message: JobMessage) => this.events.jobs(message));
    on(ROOM.post, (message: PostMessage) => this.events.post(message));
    on(ROOM.round, (message: RoundMessage) => this.events.round(message));
    on(ROOM.town, (message: TownMessage) => this.events.town(message));
    on(ROOM.night, (message: NightMessage) => this.events.night(message));
    on(ROOM.quest, (message: QuestMessage) => this.events.quest(message));
    on(ROOM.chart, (message: ChartMessage) => this.events.chart(message));
    on(ROOM.boat, (message: BoatMessage) => this.events.boat(message));
    on(ROOM.finds, (message: FindsMessage) => this.events.finds(message));
    on(ROOM.course, (message: CourseMessage) => this.events.course(message));
    on(ROOM.swap, (message: SwapMessage) => this.events.swap(message));
    on(ROOM.stalls, (message: StallMessage) => this.events.stalls(message));
    on(ROOM.market, (message: MarketMessage) => this.events.market(message));
    on(ROOM.asks, (message: AskMessage) => this.events.asks(message));
    on(ROOM.door, (message: DoorMessage) => this.events.door(message));
    on(ROOM.cups, (message: CupMessage) => this.events.cups(message));
    on(ROOM.within, (message: HomeMessage | DreamMessage) => this.events.within(message));
    on(ROOM.lamps, (message: LampMessage) => this.events.lamps(message));
    on(ROOM.bill, (message: BillMessage) => this.events.bill(message));
    on(ROOM.grab, (message: GrabMessage) => this.events.grab(message));
    on(ROOM.caves, (message: CaveMessage) => this.events.caves(message));
    on(ROOM.crews, (message: CrewMessage) => this.events.crews(message));
    on(ROOM.hands, (message: HandsMessage) => this.events.hands(message));
    on(ROOM.drinks, (message: DrinkMessage) => this.events.drinks(message));
    on(ROOM.toys, (message: ToyMessage) => this.events.toys(message));
    on(ROOM.draughts, (message: DraughtsMessage) => this.events.draughts(message));
    on(ROOM.comforts, (message: ComfortMessage) => this.events.comforts(message));
    on(ROOM.glide, (message: GlideMessage) => this.events.glide(message));
    on(ROOM.kit, (message: KitMessage) => this.events.kit(message));
    on(ROOM.play, (message: PlayMessage) => this.events.play(message));
    on(ROOM.together, (message: TogetherMessage) => this.events.together(message));
    on(ROOM.stuck, (message: StuckMessage) => this.events.stuck(message));
    on(ROOM.festival, (message: FestivalMessage) => this.events.festival(message));
    on(ROOM.daily, (message: DailyMessage) => this.events.daily(message));
    on(ROOM.scales, (message: ScalesMessage) => this.events.scales(message));
    on(ROOM.hall, (message: HallMessage) => this.events.hall(message));
    on(ROOM.people, (message: PeopleMessage) => this.events.people(message));
    on(ROOM.trade, (message: TradeMessage) => this.events.trade(message));
    on(ROOM.boards, (message: BoardsMessage) => this.events.boards(message));
    on(ROOM.guild, (message: GuildMessage) => this.events.guild(message));
    on(ROOM.word, (message: WordMessage) => this.events.word(message));
    on(ROOM.note, (message: NoteMessage) => this.events.note(message));
    on(ROOM.playtest, (message: PlaytestMessage) => this.events.playtest(message));
    on(ROOM.placeTest, (message: PlaceMessage) => this.events.placeTest(message));
    $.onAdd(
      'shoals',
      here((shoal, id) => {
        this.events.shoalSeen(id, shoal);
        $.onChange(
          shoal,
          here(() => this.events.shoalSeen(id, shoal)),
        );
      }),
    );
    $.onRemove(
      'shoals',
      here((_shoal, id) => this.events.shoalGone(id)),
    );
    $.onAdd(
      'lights',
      here((light, id) => this.events.lightSeen(id, light)),
    );
    $.onRemove(
      'lights',
      here((_light, id) => this.events.lightGone(id)),
    );
    $.onAdd(
      'buoys',
      here((buoy, id) => {
        this.events.buoySeen(id, buoy);
        $.onChange(
          buoy,
          here(() => this.events.buoySeen(id, buoy)),
        );
      }),
    );
    $.onRemove(
      'buoys',
      here((_buoy, id) => this.events.buoyGone(id)),
    );
    // Boats before players, so that those aboard have a deck to stand on.
    $.onAdd(
      'boats',
      here((boat, ownerId) => {
        this.events.boatSeen(ownerId, boat);
        $.onChange(
          boat,
          here(() => this.events.boatSeen(ownerId, boat)),
        );
      }),
    );
    $.onRemove(
      'boats',
      here((_boat, ownerId) => this.events.boatGone(ownerId)),
    );
    $.onAdd(
      'players',
      here((player, id) => {
        if (id === room.sessionId) {
          this.events.joined(id, player.name, state);
          let shownLook = player.look;
          this.events.ownLook(shownLook);
          this.events.ownPose(player.pose, player.poses);
          let { pose, poses, crest } = player;
          this.events.ownCrest(crest);
          $.onChange(
            player,
            here(() => {
              if (player.pose !== pose || player.poses !== poses) {
                ({ pose, poses } = player);
                this.events.ownPose(pose, poses);
              }
              if (player.crest !== crest) {
                ({ crest } = player);
                this.events.ownCrest(crest);
              }
              if (player.look === shownLook) return;
              shownLook = player.look;
              this.events.ownLook(shownLook);
            }),
          );
          return;
        }
        this.events.arrived(id, player);
        $.onChange(
          player,
          here(() => this.events.changed(id, player)),
        );
      }),
    );
    $.onRemove(
      'players',
      here((_player, id) => {
        if (id !== room.sessionId) this.events.departed(id);
      }),
    );
    room.onDrop(() => {
      if (this.room !== room) return;
      this.dropped = true;
      this.events.dropped();
    });
    room.onReconnect(() => {
      if (this.room !== room) return;
      this.dropped = false;
      this.events.reconnected();
    });
    room.onLeave((code) => {
      if (this.room !== room) return;
      this.room = undefined;
      this.dropped = false;
      if (code === CLOSE_REPLACED) {
        this.closed = true;
        this.events.replaced();
        return;
      }
      this.events.left();
      // Also after CLOSE_HELD: the room said why just before, and if that was lost, being
      // refused says it again.
      this.retry();
    });
  }

  private retry(): void {
    if (this.closed) return;
    const wait = RETRY_SECONDS[Math.min(this.attempts, RETRY_SECONDS.length - 1)] ?? 15;
    this.attempts++;
    setTimeout(() => void this.join(), wait * 1000);
  }
}

/** The lists in the room's state that come and go. */
interface Kept {
  players: PlayerView;
  boats: BoatView;
  shoals: ShoalView;
  buoys: BuoyView;
  lights: LightView;
}

/** The parts of Colyseus's state callbacks used here. */
interface RoomCallbacks {
  onAdd<K extends keyof Kept>(
    property: K,
    handler: (item: Kept[K], id: string) => void,
    immediate?: boolean,
  ): () => void;
  onRemove<K extends keyof Kept>(
    property: K,
    handler: (item: Kept[K], id: string) => void,
  ): () => void;
  onChange(instance: Kept[keyof Kept], handler: () => void): () => void;
}
