import {
  type AquariumRules,
  type Behaviour,
  DECOR_KINDS,
  type DecorKind,
  type FishSpecies,
  type FloorRect,
  type HallRoom,
  type IslandMap,
  type Placement,
  type Tank,
} from '@fishly/content';
import type { BagFish } from './bag.ts';
import {
  kindOfPiece,
  type PieceSpot,
  type PieceView,
  type PlacedPiece,
  pieceTurn,
  type SpotProblem,
} from './furniture.ts';
import type { HallGuestView } from './hallGuests.ts';
import { WalkMap } from './walk.ts';

/**
 * Players' own aquarium halls: what the page and the room say about them, and
 * the rules both go by. A hall is part of the island room, as a boat's deck
 * is, but stands far out beyond the sea, where no boat goes. Every hall is in
 * the same place there; a player sees only the one they are in.
 */

/** Where the middle of a hall's first room is, in the sea's own metres. */
export const HALL_AT = { x: 0, z: -2000 } as const;
/** The same for the altar's grotto (`altar.ts`): as far out, and well clear of the widest hall. */
export const GROTTO_AT = { x: 400, z: -2000 } as const;
/** Anything farther out than this in that direction, well past the edge of the sea, is indoors: in a hall or in the grotto. */
const INDOORS_FROM = -1700;

export const isIndoors = (z: number): boolean => z < INDOORS_FROM;

/** The Low Hold lies the other way, beyond the sea on its +z side (`hold.ts`): its middle, and how far its dark reaches. */
export const HOLD_AT = { x: 0, z: 1700, radius: 40 } as const;

/** Farther out that way still lies the Bellows (`bellows.ts`). */
export const BELLOWS_AT = { x: 0, z: 2000, radius: 50 } as const;

/** The floors that are apart from the sea. */
export type Floor = 'hall' | 'grotto' | 'hold' | 'bellows';

/** Which floor a spot is on. Nothing means out of doors. */
export function insideOf(x: number, z: number): Floor | undefined {
  if (Math.hypot(x - BELLOWS_AT.x, z - BELLOWS_AT.z) <= BELLOWS_AT.radius) return 'bellows';
  if (Math.hypot(x - HOLD_AT.x, z - HOLD_AT.z) <= HOLD_AT.radius) return 'hold';
  if (!isIndoors(z)) return undefined;
  return x > (HALL_AT.x + GROTTO_AT.x) / 2 ? 'grotto' : 'hall';
}

/** How far a tank's frame stands out past its water, in metres. */
export const TANK_RIM = 0.25;
/** The side of a player who stands still to talk, for walking round. */
const KEEPER_HALF = 0.35;

/** A fish in a tank. `moves` is how it fights, which is also how it swims. */
export interface TankFish extends BagFish {
  moves: Behaviour;
  /** In a guild's hall: whose it is. */
  lent?: LentFish;
}

/** Whose a fish in a guild's hall is, by the name they have today, and whether it is the player's own. */
export interface LentFish {
  owner: string;
  own?: true;
}

/** What the hall of a guild adds. */
export interface GuildHallView {
  guild: { name: string; tag: string; crest: string; open: boolean };
  /** What this player may do here: only look, keep fish of their own, or arrange everything. */
  may: 'look' | 'lend' | 'arrange';
  /** How many fish of theirs are here, and how many each member may keep. */
  kept: number;
  each: number;
}

/** What the sign of a trophy says: which, the month such as '2027-01', the place, and the guild as it was called then. */
export interface TrophyView {
  id: string;
  month: string;
  place: number;
  guild: string;
}

/** What stands in a tank's places, by the ids of decorations. An empty place is null. */
export type TankPlaces = Record<DecorKind, (string | null)[]>;

export interface TankView {
  id: string;
  habitat: string;
  places: TankPlaces;
  fish: TankFish[];
}

/** What waits in a hall for its owner, and what it earns, in whole numbers. */
export interface IncomeView {
  coins: number;
  xp: number;
  bait: { id: string; count: number }[];
  /** The hours of earnings waiting, and the most that can. */
  hours: number;
  most: number;
  /** What an hour brings as things stand, food included. */
  hourly: { coins: number; xp: number; bait: number };
  /** The food in effect and the hours it has left. */
  food: { id: string; hours: number } | null;
  /** The coins each earning fish brings an hour, by its item id. */
  each: Record<string, number>;
}

/** A sticker in a guest book: whose, which, and the day it was left, such as "2026-12-22". */
export interface GuestSticker {
  name: string;
  sticker: string;
  day: string;
}

/** What a hall says of its owner, by the guest book. */
export interface OwnerView {
  /** The id of the title they wear, if any. */
  title: string | null;
  /** How many species they have caught, and the rarest of them. */
  species: number;
  best: string | null;
}

/** A hall in the list at the doors. `ref` names it to the room. */
export interface HallListing {
  ref: string;
  owner: string;
  fish: number;
  /** Its owner is on this island now. */
  here: boolean;
  /** It is a guild's, and `owner` is the guild's name. */
  guild?: { tag: string; crest: string };
}

/** One hall, as those inside it see it. */
export interface HallView {
  /** Names the hall in the room, and says nothing about whose it is anywhere else. */
  key: string;
  owner: string;
  mine: boolean;
  tanks: TankView[];
  /** The furniture that stands in it; and for the owner, what they have put away. */
  pieces: PlacedPiece[];
  stored?: PieceView[];
  /** For the owner: the habitats they have, and how many of each decoration, set out or not. */
  habitats: string[];
  decor: Record<string, number>;
  /** For the owner. */
  income?: IncomeView;
  /** The trophies its owner has, whether set out or not. */
  trophies?: TrophyView[];
  /** It is a guild's hall, where `mine` is never so: `may` says what a member can do. */
  guild?: GuildHallView;
  about: OwnerView;
  /** Who of the townsfolk has come to look today, and at which fish (`hallGuests.ts`). */
  guest?: HallGuestView;
  /** For the owner: the quests after which one of two prizes is still to be chosen. */
  choices?: string[];
  /** The guest book, newest first. */
  guests: GuestSticker[];
  /** A visitor may leave one sticker a day. */
  maySign: boolean;
}

/** From the browser. */
export type HallRequest =
  /** At the doors: go into the player's own hall. */
  | { type: 'enter' }
  | { type: 'leave' }
  /** At the doors: the halls open to visitors, or those of players whose name begins so; and into one. */
  | { type: 'halls'; name?: string }
  | { type: 'visit'; ref: string }
  /** In somebody else's hall: leave a sticker in the guest book. */
  | { type: 'sign'; sticker: string }
  /** Open the player's own hall to visitors, or shut it. */
  | { type: 'open'; open: boolean }
  /** In the player's own hall: see it afresh, take what has been earned, feed the fish. */
  | { type: 'look' }
  | { type: 'collect' }
  /** Put the fish that earn the most into the tanks, all at once (`bestEarners.ts`). */
  | { type: 'best' }
  | { type: 'feed'; foodId: string }
  | { type: 'buyTank'; tankId: string }
  | { type: 'buyHabitat'; habitatId: string }
  | { type: 'buyDecor'; decorId: string }
  /** Buys a piece of furniture, which begins put away. */
  | { type: 'buyPiece'; kind: string }
  /** Stands a piece somewhere, painted so, or puts it away. */
  | { type: 'setPiece'; id: string; paint: number; at: PieceSpot }
  | { type: 'stowPiece'; id: string }
  /** Hangs a cast of a fish from the player's book on a piece that holds one, or takes it off. */
  | { type: 'mount'; id: string; fishId: string | null }
  /** Put a fish from the bag into a tank, or take one back out. */
  | { type: 'put'; tankId: string; itemId: string }
  | { type: 'take'; itemId: string }
  | { type: 'habitat'; tankId: string; habitatId: string }
  /** Set a decoration in one of a tank's places, or with null clear it. */
  | { type: 'place'; tankId: string; kind: DecorKind; place: number; decorId: string | null };

/**
 * Why a request was turned down. `away`: not at the doors, or not in the
 * player's own hall. `full`: the tank takes no more fish. `bag`: the bag has
 * no room. `size`: the fish is too long for the tank. `none`: every one of
 * that decoration is already set out. `nothing`: nothing waits to be collected.
 * `fed`: they already have food as good. `shut`: that hall takes no visitors.
 * `signed`: a sticker was left there today.
 */
export type HallProblem =
  | 'away'
  | 'aboard'
  | 'fishing'
  | 'level'
  | 'coins'
  | 'owned'
  | 'unknown'
  | 'full'
  | 'bag'
  | 'size'
  | 'none'
  | 'nothing'
  | 'fed'
  | 'shut'
  | 'signed'
  /** Why furniture cannot stand somewhere. `sat`: somebody else sits on it. `plenty`: they own as much as they may. */
  | SpotProblem
  | 'sat'
  /** It is a prize, and not theirs yet. */
  | 'unearned'
  | 'plenty'
  /** A trade is open: nothing the player owns changes until it is over. */
  | 'trading';

/** From the room. */
export type HallMessage =
  /** The hall the player is in: on going in, and after every change. */
  | { type: 'hall'; hall: HallView; welcome?: true }
  /** Outside again. `shut`: because the hall's owner shut its doors. */
  | { type: 'left'; shut?: true }
  | { type: 'bought'; kind: 'tank' | 'habitat' | 'decor' | 'food' | 'piece'; id: string }
  | { type: 'collected'; coins: number; xp: number; bait: { id: string; count: number }[] }
  | { type: 'halls'; halls: HallListing[]; name?: string }
  | { type: 'signed' }
  /** The best earners are in: how many went in and came out, and coins an hour before and after. */
  | {
      type: 'best';
      put: number;
      taken: number;
      before: number;
      after: number;
      favourites: number;
    }
  /** Whether the player's own hall is open to visitors: on joining, and when it changes. */
  | { type: 'doors'; open: boolean }
  | { type: 'refused'; problem: HallProblem };

const CONTENT_ID = /^[a-z0-9:-]{1,60}$/;
const ITEM_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** As much of a player's name as may be looked for. */
const LONGEST_SEARCH = 24;
/** More places than any tank has. */
const MOST_PLACES = 40;
/** Farther out than any hall reaches, in metres, and more paints than there are. */
const FARTHEST = 100;
const MOST_PAINTS = 100;

/** A spot for furniture, if it is one: numbers, and in reach. */
function readSpot(value: unknown): PieceSpot | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { x, z, turn } = value as Record<string, unknown>;
  const isNear = (one: unknown): one is number =>
    typeof one === 'number' && Number.isFinite(one) && Math.abs(one) <= FARTHEST;
  if (!isNear(x) || !isNear(z) || typeof turn !== 'number') return undefined;
  // Whether it is a spot of the net, and a free one, is for the hall to say.
  return { x, z, turn };
}

/** A request from a browser, or nothing if it is not one. */
export function readHallRequest(value: unknown): HallRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const {
    type,
    tankId,
    habitatId,
    decorId,
    itemId,
    kind,
    place,
    name,
    ref,
    sticker,
    open,
    foodId,
    id,
    paint,
    at,
    fishId,
  } = value as Record<string, unknown>;
  const isId = (one: unknown): one is string => typeof one === 'string' && CONTENT_ID.test(one);
  const isItem = (one: unknown): one is string => typeof one === 'string' && ITEM_ID.test(one);
  switch (type) {
    case 'enter':
    case 'leave':
    case 'look':
    case 'collect':
    case 'best':
      return { type };
    case 'halls': {
      if (name === undefined) return { type };
      if (typeof name !== 'string' || name.length > LONGEST_SEARCH) return undefined;
      return name.trim() ? { type, name: name.trim() } : { type };
    }
    case 'visit':
      return isItem(ref) ? { type, ref } : undefined;
    case 'sign':
      return isId(sticker) ? { type, sticker } : undefined;
    case 'open':
      return typeof open === 'boolean' ? { type, open } : undefined;
    case 'feed':
      return isId(foodId) ? { type, foodId } : undefined;
    case 'buyTank':
      return isId(tankId) ? { type, tankId } : undefined;
    case 'buyHabitat':
      return isId(habitatId) ? { type, habitatId } : undefined;
    case 'buyDecor':
      return isId(decorId) ? { type, decorId } : undefined;
    case 'buyPiece':
      return isId(kind) ? { type, kind } : undefined;
    case 'setPiece': {
      const spot = readSpot(at);
      const isPaint =
        Number.isInteger(paint) && (paint as number) >= 0 && (paint as number) < MOST_PAINTS;
      if (!isItem(id) || !spot || !isPaint) return undefined;
      return { type, id, paint: paint as number, at: spot };
    }
    case 'mount':
      return isItem(id) && (fishId === null || isId(fishId)) ? { type, id, fishId } : undefined;
    case 'stowPiece':
      return isItem(id) ? { type, id } : undefined;
    case 'put':
      return isId(tankId) && isItem(itemId) ? { type, tankId, itemId } : undefined;
    case 'take':
      return isItem(itemId) ? { type, itemId } : undefined;
    case 'habitat':
      return isId(tankId) && isId(habitatId) ? { type, tankId, habitatId } : undefined;
    case 'place': {
      const known = DECOR_KINDS.find((one) => one === kind);
      const isPlace =
        Number.isInteger(place) && (place as number) >= 0 && (place as number) < MOST_PLACES;
      if (!isId(tankId) || !known || !isPlace || !(decorId === null || isId(decorId)))
        return undefined;
      return { type, tankId, kind: known, place: place as number, decorId };
    }
    default:
      return undefined;
  }
}

/** How many places a tank has for each kind of decoration. */
export function placesIn(tank: Tank): Record<DecorKind, number> {
  return { ...tank.places, light: 1 };
}

/** The rooms that are open to a hall with these tanks: the first, and any with a tank in it. */
export function openRooms(rules: AquariumRules, tanks: Iterable<string>): HallRoom[] {
  const owned = new Set(tanks);
  const open = new Set(rules.tanks.filter((tank) => owned.has(tank.id)).map((tank) => tank.room));
  return rules.rooms.filter((room, index) => index === 0 || open.has(room.id));
}

/**
 * What must be there before a tank can be bought: the room its own is reached
 * from has to be open. Gives the room still shut, if there is one.
 */
export function shutBefore(
  rules: AquariumRules,
  tank: Tank,
  tanks: Iterable<string>,
): HallRoom | undefined {
  const open = openRooms(rules, tanks);
  const from = rules.rooms.find((room) => room.id === tank.room)?.from?.room;
  if (from === undefined || open.some((room) => room.id === from)) return undefined;
  return rules.rooms.find((room) => room.id === from);
}

// ---------------------------------------------------------------- statues

const STATUE = 'statue:';

/** The gold statue given for mastering a species: a decoration made from the fish itself. */
export const statueOf = (fishId: string): string => `${STATUE}${fishId}`;

/** The species a decoration is a statue of, if it is one. */
export function statueFish(decorId: string): string | undefined {
  return decorId.startsWith(STATUE) ? decorId.slice(STATUE.length) : undefined;
}

// ---------------------------------------------------------------- how long a fish is

/** A fish of one weight is this much longer or shorter than its species' usual length, at most. */
const LENGTHS = { least: 0.5, most: 1.7 } as const;

/** How much larger than its species' usual size a fish of this weight is. */
export function growthOf(species: FishSpecies, grams: number): number {
  const { min, max } = species.weight;
  // Most fish are nearer the light end, so the usual one is a third of the way up.
  const usual = (min + (max - min) / 3) * 1000;
  return Math.max(LENGTHS.least, Math.min(LENGTHS.most, Math.cbrt(grams / usual)));
}

/** The length of a fish from nose to tail tip, in metres. */
export function fishLength(species: FishSpecies, grams: number): number {
  const { length, tail, arms } = species.look;
  return length * (1 + (arms ? 0 : tail.length)) * growthOf(species, grams);
}

// ---------------------------------------------------------------- walking about

const corners = ([minX, minZ, maxX, maxZ]: FloorRect) =>
  [
    [minX + HALL_AT.x, minZ + HALL_AT.z],
    [maxX + HALL_AT.x, minZ + HALL_AT.z],
    [maxX + HALL_AT.x, maxZ + HALL_AT.z],
    [minX + HALL_AT.x, maxZ + HALL_AT.z],
  ] as const;

/** Where a player may walk in a hall with these tanks and this furniture. The page and the room each build it. */
export function hallWalkMap(
  rules: AquariumRules,
  tanks: Iterable<string>,
  pieces: readonly PlacedPiece[] = [],
): WalkMap {
  const owned = new Set(tanks);
  const open = openRooms(rules, owned);
  const land: Record<string, IslandMap['land'][string]> = {};
  for (const room of open) {
    land[room.id] = corners(room.floor);
    if (room.from) land[`${room.id}-door`] = corners(room.from.doorway);
  }
  const obstacles: Placement[] = [];
  const footprints: Record<string, readonly (readonly [number, number, number, number])[]> = {};
  const block = (name: string, x: number, z: number, foot: FloorRect, turn = 0): void => {
    footprints[name] = [foot];
    obstacles.push({ model: name, x: x + HALL_AT.x, y: 0, z: z + HALL_AT.z, turn });
  };
  for (const tank of rules.tanks) {
    if (!owned.has(tank.id)) continue;
    const halfX = tank.size[0] / 2 + TANK_RIM;
    const halfZ = tank.size[1] / 2 + TANK_RIM;
    block(`tank:${tank.id}`, tank.x, tank.z, [-halfX, -halfZ, halfX, halfZ]);
  }
  rules.furniture.forEach((thing, index) => {
    if (!thing.foot || !open.some((room) => room.id === thing.room)) return;
    block(`thing:${index}`, thing.x, thing.z, thing.foot, ((thing.turn ?? 0) * Math.PI) / 180);
  });
  for (const { id, kind, at } of pieces) {
    const known = kindOfPiece(rules, kind);
    if (!known || known.flat || known.wall) continue;
    const [across, deep] = [known.size[0] / 2, known.size[1] / 2];
    block(`piece:${id}`, at.x, at.z, [-across, -deep, across, deep], pieceTurn(at.turn));
  }
  const half = KEEPER_HALF;
  block('keeper', rules.keeper.x, rules.keeper.z, [-half, -half, half, half]);
  return new WalkMap({
    area: rules.doors.area,
    reach: 100,
    wade: 0,
    openWater: '',
    land,
    walls: [],
    waters: [],
    stillWaters: [],
    walkways: [],
    obstacles,
    afloat: [],
    blocking: Object.fromEntries(obstacles.map(({ model }) => [model, 1])),
    footprints: footprints as unknown as IslandMap['footprints'],
  });
}

/** How far a spot is from a tank's frame, in metres: 0 against it. */
export function tankDistance(tank: Tank, x: number, z: number): number {
  const dx = Math.abs(x - HALL_AT.x - tank.x) - tank.size[0] / 2 - TANK_RIM;
  const dz = Math.abs(z - HALL_AT.z - tank.z) - tank.size[1] / 2 - TANK_RIM;
  return Math.hypot(Math.max(0, dx), Math.max(0, dz));
}

/** The room a spot is in, or whose doorway it is in, among those open. */
export function roomAt(rooms: readonly HallRoom[], x: number, z: number): HallRoom | undefined {
  const within = ([minX, minZ, maxX, maxZ]: FloorRect): boolean => {
    const [hx, hz] = [x - HALL_AT.x, z - HALL_AT.z];
    return hx >= minX && hx <= maxX && hz >= minZ && hz <= maxZ;
  };
  return (
    rooms.find((room) => within(room.floor)) ??
    rooms.find((room) => room.from && within(room.from.doorway))
  );
}
