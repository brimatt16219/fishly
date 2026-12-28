import type { Boat, GearGives, PetKind, PetRules, PetSpot, TimeOfDay } from '@fishly/content';
import { TIMES_OF_DAY } from '@fishly/content';
import { fitsDeck } from './sail.ts';

/**
 * Animals won by kindness (`packages/content/src/pets.ts`): when one lets a player
 * near, what it eats, how it grows and what it gives. The room decides all of it by
 * these rules, and the page shows it by them.
 */

const HOUR_MS = 60 * 60 * 1000;

/** What a player has with one animal. No row at all: they have not met. */
export interface PetKept {
  kind: string;
  /** Visits with something to eat, up to those it asks for. */
  visits: number;
  /** When it last had a meal that counted, on the real clock in milliseconds, or 0. */
  fedAt: number;
  /** What it has grown by since it came along. */
  grown: number;
  /** How often somebody else has stroked it. */
  strokes: number;
  name: string;
  /** The hat it wears, by its id, or empty. */
  hat: string;
  /** The one that goes with its player. At most one of them does. */
  along: boolean;
}

export const newPet = (kind: string): PetKept => ({
  kind,
  visits: 0,
  fedAt: 0,
  grown: 0,
  strokes: 0,
  name: '',
  hat: '',
  along: false,
});

export const petKind = ({ kinds }: PetRules, id: string): PetKind | undefined =>
  kinds.find((kind) => kind.id === id);

/** Whether it is the player's own by now. */
export const isWon = (rules: PetRules, { kind, visits }: PetKept): boolean =>
  visits >= (petKind(rules, kind)?.visits ?? Number.POSITIVE_INFINITY);

// ------------------------------------------------------------ meeting one

/**
 * Where one waits now, or nothing outside its hours. `led` is how far it has led a player
 * along its way, for one that does. Another with several spots has one for each time of day.
 */
export function petSpot(
  { meets: { spots, time, asks } }: PetKind,
  now: TimeOfDay,
  led = 0,
): PetSpot | undefined {
  if (time && !time.includes(now)) return undefined;
  if (asks.by === 'tale') return undefined;
  if (asks.by === 'leads') return spots[Math.min(led, spots.length - 1)];
  return spots.length === 1 ? spots[0] : spots[TIMES_OF_DAY.indexOf(now)];
}

/** How somebody stands before an animal, as the room has them. */
export interface Caller {
  x: number;
  z: number;
  /** The way they face, in radians, 0 along +z. */
  facing: number;
  /** Seconds since they last took a step. */
  still: number;
  /** What they are doing (`PlayerState.pose`). */
  pose: string;
  /** In a boat, and whether that is under way. */
  boat?: { moves: boolean };
}

/** Farther round than this from facing it is a back turned to it, in radians. */
const BACK_TURNED = (110 * Math.PI) / 180;

/** Whether somebody within its reach has done what it asks. One that leads asks only that they come. */
export function petTakesTo({ meets: { asks } }: PetKind, spot: PetSpot, who: Caller): boolean {
  if (asks.by === 'boat') return who.boat !== undefined && !who.boat.moves;
  if (who.boat || asks.by === 'tale') return false;
  switch (asks.by) {
    case 'still':
      return who.still >= asks.seconds;
    case 'back': {
      const way = Math.atan2(spot.x - who.x, spot.z - who.z) - who.facing;
      const off = Math.abs(Math.atan2(Math.sin(way), Math.cos(way)));
      return off >= BACK_TURNED && who.still >= asks.seconds;
    }
    case 'sits':
      return who.pose === 'sit' || who.pose.startsWith('sit:');
    case 'emote':
      return who.pose === asks.emote;
    case 'leads':
      return true;
  }
}

/** Whether a player is near enough to one for it to take any notice. */
export const nearPet = ({ meets }: PetKind, spot: PetSpot, x: number, z: number, slack = 0) =>
  Math.hypot(spot.x - x, spot.z - z) <= meets.reach + slack;

// ------------------------------------------------------------ feeding it

/** Something out of the bag, as far as an animal cares. */
export type PetTreat = { fish: { area: string; grams: number } } | { bait: string };

export function petEats({ eats }: PetKind, treat: PetTreat): boolean {
  if ('bait' in treat) return eats.bait?.includes(treat.bait) ?? false;
  const { fish } = eats;
  return fish !== undefined && treat.fish.area === fish.area && treat.fish.grams <= fish.most;
}

/** Milliseconds until its next meal counts, or 0. A clock that was set back does not make it wait longer than ever. */
export function petFull({ restHours }: PetRules, { fedAt }: PetKept, now: number): number {
  if (fedAt <= 0) return 0;
  return Math.max(0, Math.min(restHours * HOUR_MS, fedAt + restHours * HOUR_MS - now));
}

/** The animal after a meal that counted: one visit nearer, or grown by it. */
export function petFed(rules: PetRules, pet: PetKept, now: number): PetKept {
  if (!isWon(rules, pet)) return { ...pet, visits: pet.visits + 1, fedAt: now };
  return { ...petGrown(rules, pet, rules.grows.meal), fedAt: now };
}

// ------------------------------------------------------------ growing up

/** Grown by some more, up to what the last level asks. */
export function petGrown({ levels }: PetRules, pet: PetKept, by: number): PetKept {
  return { ...pet, grown: Math.min(levels.at(-1) ?? 0, pet.grown + by) };
}

/** Its level, from 1, and what it has grown by in it, of how much. Nothing left to grow at the last. */
export function petLevel(
  { levels }: Pick<PetRules, 'levels'>,
  grown: number,
): { level: number; into: number; of: number } {
  const level = Math.max(1, levels.filter((need) => need <= grown).length);
  const from = levels[level - 1] ?? 0;
  const next = levels[level];
  return { level, into: grown - from, of: next === undefined ? 0 : next - from };
}

const round = (value: number): number => Math.round(value * 1000) / 1000;

/** Everything the same, with each number the same share of the way from the first to the last. */
function between<T>(first: T, last: T, share: number): T {
  if (typeof first === 'number' && typeof last === 'number') {
    return round(first + (last - first) * share) as T;
  }
  if (typeof first !== 'object' || first === null || Array.isArray(first)) return first;
  const to = last as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(first).map(([key, value]) => [key, between(value, to[key], share)]),
  ) as T;
}

/** What one gives at a level. */
export function petGives({ levels }: Pick<PetRules, 'levels'>, kind: PetKind, level: number) {
  const share = Math.max(0, Math.min(1, (level - 1) / Math.max(1, levels.length - 1)));
  return between<GearGives>(kind.gives.first, kind.gives.last, share);
}

/** What the one that goes along gives now, or nothing with none. */
export function aloneGives(rules: PetRules, pets: Iterable<PetKept>): GearGives | undefined {
  for (const pet of pets) {
    if (!pet.along || !isWon(rules, pet)) continue;
    const kind = petKind(rules, pet.kind);
    return kind && petGives(rules, kind, petLevel(rules, pet.grown).level);
  }
  return undefined;
}

// ------------------------------------------------------------ what others see

/** One animal as everybody sees it: what it is, what is on its head, and what it is called. */
export interface PetSeen {
  kind: string;
  hat: string;
  name: string;
}

/** Written into the state of the room: names hold neither of the two signs. */
export const petText = ({ kind, hat, name }: PetSeen): string => `${kind}|${hat}|${name}`;
export const petsText = (pets: readonly PetSeen[]): string => pets.map(petText).join('\n');

export function readPets(text: string): PetSeen[] {
  if (text === '') return [];
  return text.split('\n').map((line) => {
    const [kind = '', hat = '', name = ''] = line.split('|');
    return { kind, hat, name };
  });
}

/** Letters, digits, spaces, and what stands inside a name. */
const NAME = /^[A-Za-z0-9][A-Za-z0-9 .'-]*$/;

/** A name as it will be kept, or nothing if it cannot be one. The room's word filter comes after it. */
export function readPetName({ longestName }: PetRules, typed: string): string | undefined {
  const name = typed.replace(/\s+/g, ' ').trim();
  return name.length <= longestName && NAME.test(name) ? name : undefined;
}

// ------------------------------------------------------------ aboard

/** Metres of deck an animal has to itself, and how far from the helm it lies. */
const APART = 0.75;
const FROM_HELM = 0.55;
/** Square metres of deck to an animal, so that people still have room. */
const DECK_EACH = 1.3;

/**
 * Where animals lie about on a deck, the first of them farthest forward: that is where
 * one goes that looks out as the boat sails. Fewer than asked for on a small boat.
 */
export function deckSpots(boat: Boat, count: number): { x: number; z: number }[] {
  const room = boat.deck.reduce((all, [ax, az, bx, bz]) => all + (bx - ax) * (bz - az), 0);
  const most = Math.min(count, Math.max(1, Math.floor(room / DECK_EACH)));
  const spots: { x: number; z: number }[] = [];
  const open = boat.deck.flatMap(([ax, az, bx, bz]) => {
    // A little in from the edge, or on the middle line of what is narrower than that.
    const along = (from: number, to: number): number[] => {
      const [low, high] = to - from > 0.5 ? [from + 0.25, to - 0.25] : [(from + to) / 2, 0];
      const steps = Math.max(0, Math.floor((high - low) / 0.25));
      return Array.from({ length: steps + 1 }, (_, i) => low + i * 0.25);
    };
    return along(ax, bx).flatMap((x) => along(az, bz).map((z) => ({ x, z })));
  });
  const free = open
    .filter(
      ({ x, z }) =>
        fitsDeck(boat, x, z) && Math.hypot(x - boat.helm.x, z - boat.helm.z) >= FROM_HELM,
    )
    .sort((a, b) => b.z - a.z || Math.abs(a.x) - Math.abs(b.x));
  // By turns to one side and the other, so that they do not lie in a row.
  for (const spot of free) {
    if (spots.length >= most) break;
    const side = spots.length % 2 === 0 ? 1 : -1;
    const same = free.find((one) => one.z === spot.z && one.x * side >= Math.abs(spot.x)) ?? spot;
    const at = [same, spot].find((one) =>
      spots.every(({ x, z }) => Math.hypot(one.x - x, one.z - z) >= APART),
    );
    if (at) spots.push(at);
  }
  return spots;
}

// ------------------------------------------------------------ between page and room

export type PetRequest =
  /** Something to eat out of the bag, for one that waits here or for one's own. */
  | { type: 'feed'; kind: string; itemId: string }
  | { type: 'feed'; kind: string; baitId: string }
  /** Which one goes along, or none. */
  | { type: 'along'; kind: string | null }
  | { type: 'name'; kind: string; name: string }
  | { type: 'hat'; kind: string; hat: string }
  /** Strokes one of a player's, by their id in the room. */
  | { type: 'stroke'; of: string; kind: string };

/**
 * Why not. `full`: its last meal was too short a while ago. `food`: it does not eat that.
 * `kept`: a fish marked to keep. `name`: that cannot be its name. `fast`: too often in a row.
 */
export type PetProblem =
  'unknown' | 'away' | 'shy' | 'full' | 'food' | 'kept' | 'name' | 'fast' | 'muted' | 'trading';

/** One animal as its player's page is told of it. */
export interface PetView {
  kind: string;
  visits: number;
  won: boolean;
  name: string;
  hat: string;
  along: boolean;
  grown: number;
  strokes: number;
  /** Milliseconds until a meal counts again, or 0. */
  full: number;
}

export type PetMessage =
  /** All of a player's, on joining and after each change, and the hats they have earned. */
  | { type: 'pets'; pets: PetView[]; hats: string[] }
  /** One that leads has gone on to this spot of its way. */
  | { type: 'leads'; kind: string; led: number }
  /** One has taken to the player. */
  | { type: 'met'; kind: string }
  /** One has eaten: whether it is the player's own from now on, and its new level, if it is one. */
  | { type: 'fed'; kind: string; won: boolean; level?: number }
  /** One that goes along has come to a new level by the fish it saw landed. */
  | { type: 'grew'; kind: string; level: number }
  /** Somebody strokes an animal: everybody sees it. */
  | { type: 'stroked'; of: string; kind: string; by: string }
  | { type: 'refused'; problem: PetProblem };

const isWord = (value: unknown, most = 40): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= most;

/** A request from a browser, or nothing if it is not one. */
export function readPetRequest(value: unknown): PetRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, kind, itemId, baitId, name, hat, of } = value as Record<string, unknown>;
  if (type === 'along' && kind === null) return { type, kind };
  if (!isWord(kind)) return undefined;
  switch (type) {
    case 'feed':
      if (isWord(itemId)) return { type, kind, itemId };
      return isWord(baitId) ? { type, kind, baitId } : undefined;
    case 'along':
      return { type, kind };
    case 'name':
      return isWord(name, 80) ? { type, kind, name } : undefined;
    case 'hat':
      return typeof hat === 'string' && hat.length <= 24 ? { type, kind, hat } : undefined;
    case 'stroke':
      return isWord(of) ? { type, kind, of } : undefined;
    default:
      return undefined;
  }
}
