import {
  type AreaId,
  type BookRules,
  FESTIVAL_PAGE,
  type FishOnly,
  type FishSpecies,
  type FruitId,
  GREAT_PAGE,
  type OutlineId,
  pageOf,
  type RarityId,
  type RodStats,
  type Season,
  type TellsOf,
  type TimeOfDay,
  TRAVEL_PAGE,
  type Weather,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { type CatchConditions, catchTable } from './catch.ts';
import type { DarkShapes } from './draws.ts';
import { kindsOf } from './passers.ts';
import { riddleOf, tellsNow } from './riddle.ts';
import type { FishVariant } from './variants.ts';
import type { FishSize } from './weight.ts';

/**
 * The collection book: what a player has caught of each species, and what
 * their mastery of it lets the book show.
 *
 * Only species the player has caught are ever sent. A species' secrets (when
 * it bites best, and the odds) come from the server, a little at a time as
 * more of it are caught, so a browser never holds more than the player has earned.
 */

/** What the server keeps about one species for one player. */
export interface BookRecord {
  fishId: string;
  catches: number;
  /** The heaviest one caught, in grams. */
  heaviestGrams: number;
  /** Whether a Giant one, or a Tiny one, has been caught. */
  giant: boolean;
  tiny: boolean;
  /** Whether a Shiny one, or a Blessed one, has been caught. */
  shiny: boolean;
  blessed: boolean;
  /** The coats it has been caught in, by id, in the order they came. */
  coats: string[];
  /** Catches since the last Shiny one, toward the guarantee. */
  sinceShiny: number;
  /** When the first of them came, in milliseconds since 1970. */
  firstAt?: number;
}

/** One species in the book as the browser is sent it. */
export interface BookEntry extends BookRecord {
  /** The mastery tier, from 0 before the first. */
  tier: number;
  /** The catches that reach the next tier; left out at the top tier. */
  nextTier?: number;
  /** What it likes, as a riddle (`riddle.ts`). There from the first catch on. */
  riddle?: string;
  /**
   * What it likes, bit by bit (`tells` in the rules). An empty list means it has no
   * preference; a list left out is not shown yet.
   */
  prefers?: {
    time?: readonly TimeOfDay[];
    weather?: readonly Weather[];
    season?: readonly Season[];
    /** The ids of its baits. */
    bait?: readonly string[];
    /** Said with its hours: it bites only while the Spirit Bell rings, or a machine of Burnishaw is awake. */
    only?: FishOnly;
    /** The same for one that comes up only for fallen fruit. */
    under?: readonly FruitId[];
    /** It comes only with a pour of so many jugs, on Swelter. */
    poured?: number;
  };
  /** The outlines it is seen as from above, before it is caught (`passers.ts`). Shown with its hours. */
  outlines?: readonly OutlineId[];
  /** Its chance in each water it lives in, now, with the rod, bait and charms in use. */
  odds?: { habitat: string; chance: number }[];
}

/** Room to browser: the player's whole book. */
/** What the room adds up of a player for the page of their own numbers (task 5.62). */
export interface BookNumbers {
  lost: number;
  /** The most clean catches in a row. */
  cleanRun: number;
  places: number;
  quests: number;
  chests: number;
  bossWins: number;
  firsts: number;
}

export interface BookMessage {
  /** Sent with the book; left out by whatever only needs the entries. */
  numbers?: BookNumbers;
  entries: BookEntry[];
  /** The title they wear; left out when they wear none. */
  title?: string;
  /** What else each bait draws, by its shape alone (`draws.ts`). */
  dark?: DarkShapes;
}

/**
 * Browser to room: send the book again, as when it is opened, or wear a
 * title, where nothing takes the one worn off.
 */
export type BookRequest = { type: 'open' } | { type: 'title'; title: string | null };

/** The longest title id taken from a browser. */
const LONGEST_TITLE = 64;

/** A book request from a browser, or nothing if it is not one. */
export function readBookRequest(value: unknown): BookRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, title } = value as { type?: unknown; title?: unknown };
  if (type === 'open') return { type };
  if (type !== 'title') return undefined;
  if (title === null) return { type, title };
  if (typeof title !== 'string' || title.length > LONGEST_TITLE) return undefined;
  return { type, title };
}

/** The mastery tier reached with this many catches, from 0. */
export function masteryTier(catches: number, rules: BookRules): number {
  let tier = 0;
  for (const needed of rules.mastery) {
    if (catches < needed) break;
    tier += 1;
  }
  return tier;
}

/** Whether a hooked fish is landed at once, after this many catches of it before. */
export function quickReels(rarity: RarityId, catches: number, rules: BookRules): boolean {
  const { tier, rarities } = rules.quickReel;
  return rarities.includes(rarity) && masteryTier(catches, rules) >= tier;
}

/** What mastery multiplies a species' sale value by, for `saleValue`. */
export function masterySale(catches: number, rules: BookRules): number[] {
  return masteryTier(catches, rules) >= rules.sale.tier ? [rules.sale.multiplier] : [];
}

/** The record after one more catch of its species. Only one off the line moves the way to a certain Shiny. */
export function addToBook(
  record: BookRecord | undefined,
  fish: { fishId: string; grams: number; size: FishSize; counts?: number } & FishVariant,
  onLine = true,
): BookRecord {
  const coats = record?.coats ?? [];
  return {
    fishId: fish.fishId,
    catches: (record?.catches ?? 0) + (fish.counts ?? 1),
    heaviestGrams: Math.max(record?.heaviestGrams ?? 0, fish.grams),
    giant: (record?.giant ?? false) || fish.size === 'giant',
    tiny: (record?.tiny ?? false) || fish.size === 'tiny',
    shiny: (record?.shiny ?? false) || fish.shiny === true,
    blessed: (record?.blessed ?? false) || fish.blessed === true,
    coats: fish.coat && !coats.includes(fish.coat) ? [...coats, fish.coat] : coats,
    sinceShiny: onLine
      ? fish.shiny
        ? 0
        : (record?.sinceShiny ?? 0) + 1
      : (record?.sinceShiny ?? 0),
    ...(record?.firstAt !== undefined && { firstAt: record.firstAt }),
  };
}

/** What changes the odds the book shows. */
export interface BookConditions {
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  /** The rod's stats with those of the rest of the gear added. */
  rod: RodStats;
  bait?: string;
  gear?: CatchConditions['gear'];
}

/**
 * One species' entry, showing what its mastery tier has earned. Runs on the
 * server: it needs the secret half of the game data.
 */
export function bookEntry(content: Content, record: BookRecord, now: BookConditions): BookEntry {
  const rules = content.book;
  const tier = masteryTier(record.catches, rules);
  const entry: BookEntry = { ...record, tier };
  const next = rules.mastery[tier];
  if (next !== undefined) entry.nextTier = next;

  const species = content.fish.find((fish) => fish.id === record.fishId);
  const secret = content.secrets[record.fishId];
  if (!species || !secret) return entry;

  const { reveal } = rules;
  const tells = (of: TellsOf): boolean => tellsNow(rules, of, record.catches);
  entry.riddle = riddleOf(content, secret);
  const { time = [], weather = [], season = [], bait = [] } = secret.prefers;
  entry.prefers = {
    ...(tells('bait') && { bait }),
    ...(tells('time') && { time }),
    ...(tells('weather') && { weather }),
    ...(tells('season') && { season }),
    // What it cannot do without, whoever has caught one has seen for themselves.
    ...(secret.only && { only: secret.only }),
    ...(secret.under && { under: secret.under }),
    ...(secret.poured && { poured: secret.poured }),
  };
  if (tells('time')) {
    const all = secret.habitats.flatMap((habitat) =>
      Object.entries(kindsOf(content, species.area, habitat)).flatMap(([id, kind]) =>
        kind.includes(species.id) ? [id as OutlineId] : [],
      ),
    );
    if (all.length > 0) entry.outlines = [...new Set(all)];
  }
  // One that travels has no water to have odds in. Its page tells its round instead.
  if (tier >= reveal.odds && species.area !== TRAVEL_PAGE && species.area !== FESTIVAL_PAGE) {
    entry.odds = secret.habitats.map((habitat) => {
      // One that bites only while the bell rings is shown as if it rang.
      const past = secret.only === 'bell';
      // And one that comes up only for fruit as if that lay there.
      const fruit = secret.under?.[0];
      // Or that needs a great pour as if one had come down.
      const { poured } = secret;
      const table = catchTable(content, {
        area: species.area,
        habitat,
        past,
        ...(secret.only && { awake: [secret.only] }),
        ...(fruit && { fruit }),
        ...(poured && { poured }),
        ...now,
      });
      const chance = table.find((row) => row.fish.id === species.id)?.chance ?? 0;
      return { habitat, chance };
    });
  }
  return entry;
}

/**
 * Whether every species of an area has been caught: its page of the book is
 * finished. An area with no fish yet has no page to finish, and that of the great
 * fish never is: there are always more to come. A wonder is no part of any page.
 */
export function pageFinished(
  fish: readonly FishSpecies[],
  area: AreaId,
  caught: (fishId: string) => boolean,
): boolean {
  const page = pageOf(fish, area);
  if (area === GREAT_PAGE) return false;
  return page.length > 0 && page.every((species) => caught(species.id));
}
