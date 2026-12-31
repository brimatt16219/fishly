import type { FlotsamRules, Span } from '@fishly/content';
import { placeNamed } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { stream } from './random.ts';
import type { Pose } from './sail.ts';

/**
 * What a player finds afloat and digs up. Server only, but for the count
 * toward the prize, which the bag shows. Each thing is decided by a seed the
 * room makes for it.
 */

export type FindKind = 'crate' | 'bottle';

/** Something afloat, seen only by the player it is for. */
export interface Find {
  id: number;
  kind: FindKind;
  x: number;
  z: number;
}

/** Browser to room: dig where the player stands. */
export interface FindsRequest {
  type: 'dig';
}

/** Room to browser. */
export type FindsMessage =
  /** All there is to know: what floats near, where the player's map says to dig, and chests so far. */
  | {
      type: 'finds';
      afloat: Find[];
      map: { place: string; x: number; z: number } | null;
      chests: number;
    }
  /** Something was taken from the water or dug up, at this spot, with what was in it. */
  | {
      type: 'found';
      from: FindKind | 'chest';
      x: number;
      z: number;
      held?: Findings;
      /** It came by post, onto the shore. */
      post?: true;
      stock?: Record<string, number>;
      /** The key to the Low Hold lay under it. */
      key?: true;
    };

export function readFindsRequest(raw: unknown): FindsRequest | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  return (raw as { type?: unknown }).type === 'dig' ? { type: 'dig' } : undefined;
}

/** Coins and bait out of a crate or a chest. */
export interface Findings {
  coins: number;
  bait: { id: string; count: number };
}

const within = ({ least, most }: Span, roll: number): number => least + (most - least) * roll;
const wholeWithin = ({ least, most }: Span, roll: number): number =>
  Math.min(most, least + Math.floor((most - least + 1) * roll));

/** Seconds under way until the next find. */
export function rollFindWait(content: Content, seed: number): number {
  return within(content.flotsamOdds.every, stream(seed, 'find wait')());
}

/** A bottle comes only to a player with no map: one hunt at a time. */
export function rollFindKind(content: Content, hasMap: boolean, seed: number): FindKind {
  return !hasMap && stream(seed, 'find kind')() < content.flotsamOdds.bottle ? 'bottle' : 'crate';
}

/** Where a find is put: ahead of a boat, a little to one side. */
export function rollFindSpot(content: Content, boat: Pose, seed: number): { x: number; z: number } {
  const random = stream(seed, 'find spot');
  const { ahead, aside } = content.flotsamOdds;
  const on = within(ahead, random());
  const off = (random() * 2 - 1) * aside;
  const [sin, cos] = [Math.sin(boat.facing), Math.cos(boat.facing)];
  return { x: boat.x + sin * on + cos * off, z: boat.z + cos * on - sin * off };
}

/**
 * What is inside. The bait is one the player's level could buy, and fewer
 * pieces the dearer it is, so no crate is worth much more than another.
 */
export function rollFindings(
  content: Content,
  from: 'crate' | 'chest',
  level: number,
  seed: number,
): Findings {
  const odds = content.flotsamOdds;
  const random = stream(seed, `${from} holds`);
  const coins = wholeWithin(odds[from].coins, random());
  const known = content.baits.filter((bait) => bait.level <= level);
  const bait = known[Math.floor(random() * known.length)] ?? content.baits[0];
  if (!bait) throw new Error('The game data has no baits');
  const count = Math.round(odds[from].baitWorth / bait.price);
  return { coins, bait: { id: bait.id, count: Math.max(1, Math.min(odds.mostBait, count)) } };
}

/** What comes up on a rod that finds things (`GearGives.finds`): a chest, a bottle with a map, or a crate. */
export function rollHaul(
  { bottle, chest }: { bottle: number; chest: number },
  hasMap: boolean,
  seed: number,
): FindKind | 'chest' {
  const drawn = stream(seed, 'haul')();
  if (drawn < chest) return 'chest';
  return !hasMap && drawn < chest + bottle ? 'bottle' : 'crate';
}

/** Where a map says to dig: an islet's id and which of its spots, such as `gullwing-bar:2`. */
export function rollBurial(content: Content, seed: number): string {
  const all = Object.entries(content.flotsamOdds.spots).flatMap(([id, spots]) =>
    spots.map((_, index) => `${id}:${index}`),
  );
  const chosen = all[Math.floor(stream(seed, 'burial')() * all.length)];
  if (!chosen) throw new Error('There is nowhere to bury a chest');
  return chosen;
}

/** The place and the spot in the sea a map means, or nothing if the game no longer has it. */
export function burialAt(
  content: Content,
  burial: string,
): { place: string; x: number; z: number } | undefined {
  const [id = '', index = ''] = burial.split(':');
  const place = placeNamed(content.sea, id);
  const spot = content.flotsamOdds.spots[id]?.[Number(index)];
  return place && spot && { place: id, x: place.x + spot[0], z: place.z + spot[1] };
}

/** Whether a chest holds the prize, for a player who has dug up `before` others. */
export function rollPrize(rules: FlotsamRules, before: number, seed: number): boolean {
  return before + 1 >= rules.prize.chests || stream(seed, 'prize')() < rules.prize.chance;
}

/** How many finds a player has had in which hour, counted from any fixed moment. */
export interface FindCount {
  hour: number;
  finds: number;
}

/** The count with one more find in it, or nothing when the hour's finds are spent. */
export function countFind(
  { hour, finds }: FindCount,
  now: number,
  rules: FlotsamRules,
): FindCount | undefined {
  if (hour !== now) return { hour: now, finds: 1 };
  return finds < rules.hourly ? { hour, finds: finds + 1 } : undefined;
}
