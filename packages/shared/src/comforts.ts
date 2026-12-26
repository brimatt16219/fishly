import type { ComfortRules, SeaGoal, SeaGoalKind, ShoreRules } from '@fishly/content';
import { stream } from './random.ts';

/**
 * The comforts: a star that comes down, finds on the shore, a bucket that
 * calls a shoal, one goal for every sea, and one's run of clean catches. The
 * rules that room and page share, and what they say to each other.
 */

/** What is kept of a player, as quests without an end (`findings.ts` does the same). */
export const STAR_RECORD = 'fallen-star';
export const SHORE_RECORD = 'shore-finds';
export const SEA_RECORD = 'every-sea';
export const CLEAN_RECORD = 'clean-run';

// ------------------------------------------------------------------ the star

/** What a player has of stars: how many pieces ever, and those of the last day they took any. */
export interface StarPieces {
  pieces: number;
  day: string;
  today: number;
  /** Milliseconds since 1970 of the last one. */
  at: number;
}

export const readPieces = (count: number, found: readonly string[]): StarPieces => ({
  pieces: count,
  day: found[0] ?? '',
  today: Number(found[1]) || 0,
  at: Number(found[2]) || 0,
});

export const piecesFound = ({ day, today, at }: StarPieces): string[] => [
  day,
  String(today),
  String(at),
];

/** The day of a moment, the same everywhere in the world: "2026-12-25". */
export function calendarDay(now: number): string {
  // The calendar by whole numbers alone, counted from 1 March of the year 0.
  const days = Math.floor(now / 86_400_000) + 719_468;
  const era = Math.floor(days / 146_097);
  const inEra = days - era * 146_097;
  const years = Math.floor(
    (inEra - Math.floor(inEra / 1460) + Math.floor(inEra / 36_524) - Math.floor(inEra / 146_096)) /
      365,
  );
  const inYear = inEra - (365 * years + Math.floor(years / 4) - Math.floor(years / 100));
  const from = Math.floor((5 * inYear + 2) / 153);
  const day = inYear - Math.floor((153 * from + 2) / 5) + 1;
  const month = from < 10 ? from + 3 : from - 9;
  const year = years + era * 400 + (month <= 2 ? 1 : 0);
  const two = (value: number): string => `${value}`.padStart(2, '0');
  return `${year}-${two(month)}-${two(day)}`;
}

/** What a player has after one more piece, or why they get none. */
export function breakOff(
  { star }: Pick<ComfortRules, 'star'>,
  had: StarPieces,
  now: number,
): StarPieces | 'had' | 'enough' {
  const day = calendarDay(now);
  const today = had.day === day ? had.today : 0;
  // A clock that was ahead must not shut a player out for longer than the rest itself.
  if (Math.abs(now - had.at) < star.restMinutes * 60_000) return 'had';
  if (today >= star.daily) return 'enough';
  return { pieces: had.pieces + 1, day, today: today + 1, at: now };
}

// ----------------------------------------------------------------- the shore

/** One thing on a beach, by the place of its spot in the rules and of what it is. */
export interface ShoreFind {
  spot: number;
  kind: number;
}

/** What a player's shores hold, as it is saved. */
export interface Shore {
  /** The day they were last filled. */
  day: string;
  lies: ShoreFind[];
}

/** A spot is saved as its place and its coordinates, so that adding a beach moves nothing. */
const spotWord = ({ spots }: ShoreRules, spot: number): string => {
  const at = spots[spot];
  return at ? `${at.place}/${at.x}/${at.z}` : '';
};

export function readShore(rules: ShoreRules, [day = '', ...rest]: readonly string[]): Shore {
  const lies = rest.flatMap((word): ShoreFind[] => {
    const [where = '', what] = word.split('=');
    const spot = rules.spots.findIndex((_, i) => spotWord(rules, i) === where);
    const kind = Number(what);
    return spot >= 0 && rules.kinds[kind] ? [{ spot, kind }] : [];
  });
  return { day, lies };
}

export const shoreFound = (rules: ShoreRules, { day, lies }: Shore): string[] => [
  day,
  ...lies.map(({ spot, kind }) => `${spotWord(rules, spot)}=${kind}`),
];

/**
 * A new day: the shores a player knows are filled up again, to three in all.
 * What was left lies where it lay, and nothing more comes for it. Two never
 * lie on one spot, nor on one place while there is another.
 */
export function fillShore(
  rules: ShoreRules,
  shore: Shore,
  visited: readonly string[],
  day: string,
  seed: number,
): Shore {
  if (shore.day >= day) return shore;
  const random = stream(seed, 'shore');
  const lies = [...shore.lies];
  const places = new Set(lies.map(({ spot }) => rules.spots[spot]?.place));
  while (lies.length < rules.each) {
    const free = rules.spots.flatMap(({ place }, spot) =>
      visited.includes(place) && !lies.some((one) => one.spot === spot) ? [{ place, spot }] : [],
    );
    const apart = free.filter(({ place }) => !places.has(place));
    const among = apart.length > 0 ? apart : free;
    const chosen = among[Math.floor(random() * among.length)];
    if (!chosen) break;
    places.add(chosen.place);
    lies.push({ spot: chosen.spot, kind: Math.floor(random() * rules.kinds.length) });
  }
  return { day, lies };
}

// ---------------------------------------------------------------- every sea

/** The goal of a week, each of them in turn. */
export function seaGoalOf({ goals }: ComfortRules['everySea'], week: number): SeaGoal {
  const goal = goals[((week % goals.length) + goals.length) % goals.length];
  if (!goal) throw new Error('The game data has no goal for every sea');
  return goal;
}

/** How much is asked in a week, by how many helped in the one before. */
export const seaNeeds = (
  { leastHelpers }: ComfortRules['everySea'],
  { each }: SeaGoal,
  helpers: number,
): number => each * Math.max(leastHelpers, Math.floor(helpers));

/** What is known of a landed fish, for the goal of a week. */
export interface SeaCatch {
  clean: boolean;
  night: boolean;
  wet: boolean;
  /** Rare or rarer. */
  rare: boolean;
}

export function countsForSea(kind: SeaGoalKind, fish: SeaCatch): boolean {
  switch (kind) {
    case 'any':
      return true;
    case 'clean':
      return fish.clean;
    case 'night':
      return fish.night;
    case 'rain':
      return fish.wet;
    case 'rare':
      return fish.rare;
  }
}

/** Milliseconds that the good day which a goal brought still lasts. */
export const goodLeft = (
  { goodHours }: ComfortRules['everySea'],
  reachedAt: number | undefined,
  now: number,
): number =>
  reachedAt === undefined || now < reachedAt
    ? 0
    : Math.max(0, reachedAt + goodHours * 3_600_000 - now);

// -------------------------------------------------------------- the messages

/** Browser to room. */
export type ComfortRequest =
  /** Breaks a piece off the star that lies here. */
  | { type: 'star' }
  /** Picks up what lies on a beach, by its spot. */
  | { type: 'shore'; spot: number }
  /** Throws these fish in, at a spot of water. */
  | { type: 'bucket'; fish: string[]; x: number; z: number }
  /** Asks how the goal of all seas stands. */
  | { type: 'everySea' };

export type ComfortProblem =
  'away' | 'trading' | 'gone' | 'had' | 'enough' | 'fish' | 'water' | 'rests' | 'near';

/** How the goal of all seas stands. */
export interface EverySeaView {
  week: number;
  count: number;
  needs: number;
  helpers: number;
  /** Seconds until the week is over. */
  left: number;
  /** Whether the reader has helped this week. */
  helped: boolean;
  /** Seconds that the good day it brought still lasts. */
  good?: number;
}

/** Room to browser. */
export type ComfortMessage =
  /** Where a star lies, or nothing. `falls`: it comes down this moment. */
  | { type: 'star'; at: { x: number; z: number; place: string } | null; falls?: true }
  /** A piece is the player's. */
  | { type: 'piece'; part: string; pieces: number; decor?: string }
  /** What lies on their shores. */
  | { type: 'shore'; lies: ShoreFind[] }
  | { type: 'washed'; kind: number; coins: number; bait: { id: string; count: number } }
  /** A shoal has been called near them, by whom. */
  | { type: 'called'; by: string; own?: true }
  | { type: 'everySea'; now: EverySeaView }
  /** Their thanks for having helped, once for each goal. */
  | { type: 'thanks'; name: string }
  /** Clean catches in a row, and the best of them ever. */
  | { type: 'run'; run: number; best: number }
  | { type: 'refused'; problem: ComfortProblem; seconds?: number };

const ITEM = /^[a-z0-9-]{1,40}$/i;
/** More fish than any bucket holds are not looked at. */
const MOST_FISH = 10;

/** A request from a browser, or nothing if it is not one. */
export function readComfortRequest(value: unknown): ComfortRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, spot, fish, x, z } = value as Record<string, unknown>;
  if (type === 'star' || type === 'everySea') return { type };
  if (type === 'shore') {
    return typeof spot === 'number' && Number.isInteger(spot) && spot >= 0
      ? { type, spot }
      : undefined;
  }
  if (type !== 'bucket' || !Array.isArray(fish) || fish.length > MOST_FISH) return undefined;
  if (!fish.every((one): one is string => typeof one === 'string' && ITEM.test(one))) {
    return undefined;
  }
  if (new Set(fish).size !== fish.length) return undefined;
  if (typeof x !== 'number' || typeof z !== 'number') return undefined;
  return Number.isFinite(x) && Number.isFinite(z) ? { type, fish, x, z } : undefined;
}
