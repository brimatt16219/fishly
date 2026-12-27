import type {
  GrabMark,
  GrabOdds,
  GrabRules,
  Season,
  TimeOfDay,
  TrayRules,
  Weather,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import type { HauledFish } from './haul.ts';
import { type Grip, Haul, type Tray } from './placetest/tray.ts';
import type { QuestRecord } from './quests.ts';
import { type Random, stream, streamSeed } from './random.ts';
import { catchXp } from './reward.ts';
import { rollVariant } from './variants.ts';
import { rollWeight } from './weight.ts';

/**
 * The cranes of Lashings (task 5.67.2). A haul is one player's own. The room draws what the
 * grab takes hold of and the seed of its swing, the page plays it at once and says at which
 * steps the hand closed and opened, and the room works the same tray out from that. What is
 * on it at the top is kept. The corners of maps, the map laid out of them and the chest it
 * leads to are kept in one record beside the quests.
 */

// ------------------------------------------------------------ one tray

/** Seconds after which the room takes a step for settled, whatever a page still says of it. */
const LATE = 1;
/** A page's clock may seem so many steps ahead. */
const AHEAD = 6;

export const trayRulesOf = (
  { tray, things }: Pick<GrabRules, 'tray' | 'things'>,
  load: readonly string[],
): TrayRules => ({
  ...tray,
  hauls: [load],
  things: Object.fromEntries(
    things.map(({ id, name, wide, weight }) => [id, { name, wide, weight, colour: '' }]),
  ),
});

export interface GrabDraw {
  load: readonly string[];
  seed: number;
  /** So many steps harder than the easiest. */
  hard: number;
}

/** The same tray for the page and the room. */
export const newHaul = (
  rules: Pick<GrabRules, 'way' | 'tray' | 'things'>,
  { load, seed, hard }: GrabDraw,
): Haul => new Haul(trayRulesOf(rules, load), rules.way, seed, hard);

/** A haul as the room follows it. `from` is when its first step is, in seconds on the room's clock. */
export class GrabRun {
  readonly draw: GrabDraw;
  readonly grips: Grip[] = [];
  private readonly work: Haul;
  private readonly steps: number;
  private readonly from: number;

  constructor(rules: GrabRules, draw: GrabDraw, from: number) {
    this.draw = draw;
    this.work = newHaul(rules, draw);
    this.steps = rules.tray.steps;
    this.from = from;
  }

  /** The step that it is at now. */
  stepAt(now: number): number {
    return Math.max(0, Math.round((now - this.from) * this.steps));
  }

  /** Takes a page's word for its hand. False if it lies at another step than the page thinks. */
  hear(hand: 0 | 1, held: boolean, step: number, now: number): boolean {
    const last = this.grips.filter((one) => one.hand === hand).at(-1);
    if ((last?.held ?? false) === held) return true;
    const least = Math.max(this.stepAt(now - LATE), last?.step ?? 0);
    const at = Math.max(least, Math.min(this.stepAt(now) + AHEAD, step));
    this.grips.push({ hand, held, step: at });
    return at === step;
  }

  /** The tray once it is over, and nothing until then. */
  settle(now: number): Tray | undefined {
    this.work.set(this.grips);
    const tray = this.work.at(this.stepAt(now - LATE));
    return tray.isOver ? tray : undefined;
  }
}

/** What is won: all that still lies on a tray that came up. One that never did wins nothing. */
export const wonOf = (tray: Tray): string[] =>
  tray.up >= 1 ? tray.kept.map(({ kind }) => kind) : [];

// ------------------------------------------------------------ what is kept of it

export const GRAB_RECORD = 'lashings-grab';

export interface GrabRecord {
  /** It grows with everything that is paid: each tray that came up with something on it, and each chest dug up. */
  hauls: number;
  /** Which corners of the next map they have, from 0. */
  corners: readonly number[];
  /** Hauls since they last kept a corner. */
  since: number;
  /** The mark that the map in hand leads to. */
  map?: string;
  chests: number;
  /** When the last chest was opened, in milliseconds since 1970. */
  openedAt: number;
}

export function readGrabRecord(
  record: Pick<QuestRecord, 'count' | 'found'> | undefined,
): GrabRecord {
  const kept = new Map(record?.found.map((one) => [one.slice(0, 1), one.slice(2)]));
  const whole = (key: string): number => {
    const value = Number(kept.get(key));
    return Number.isInteger(value) && value > 0 ? value : 0;
  };
  const map = kept.get('m');
  const corners = (kept.get('c') ?? '').split(',').filter((one) => /^\d$/.test(one));
  return {
    hauls: record?.count ?? 0,
    corners: [...new Set(corners.map(Number))],
    since: whole('s'),
    ...(map && { map }),
    chests: whole('n'),
    openedAt: whole('t'),
  };
}

export const writeGrabRecord = (record: GrabRecord): string[] => [
  ...(record.corners.length > 0 ? [`c:${record.corners.join()}`] : []),
  `s:${record.since}`,
  ...(record.map ? [`m:${record.map}`] : []),
  `n:${record.chests}`,
  `t:${record.openedAt}`,
];

const HOUR = 3_600_000;

/** Milliseconds until the grab finds corners again after a chest. */
export const cornersRest = (
  { rests }: Pick<GrabRules, 'rests'>,
  { chests, openedAt }: Pick<GrabRecord, 'chests' | 'openedAt'>,
  now: number,
): number => (chests === 0 ? 0 : Math.max(0, openedAt + rests * HOUR - now));

/** Whether a corner may be in a load at all: they lack one, have no map in hand, and the last chest is long enough ago. */
export const seeksCorner = (rules: GrabRules, record: GrabRecord, now: number): boolean =>
  !record.map && record.corners.length < rules.corners && cornersRest(rules, record, now) === 0;

function weighted(weights: Readonly<Record<string, number>>, random: Random): string {
  const all = Object.entries(weights);
  let left = random() * all.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [id, weight] of all) {
    left -= weight;
    if (left < 0) return id;
  }
  return all.at(-1)?.[0] ?? '';
}

/** What the grab takes hold of. A corner is certain in the end, by the count of hauls that brought none. */
export function drawLoad(
  rules: GrabRules,
  odds: GrabOdds,
  record: GrabRecord,
  { count, now, seed }: { count: number; now: number; seed: number },
): string[] {
  const random = stream(seed, 'grab load');
  const load = Array.from({ length: count }, () => weighted(odds.weights, random));
  const { chance, sure } = odds.corner;
  const isDue = random() < chance || record.since + 1 >= sure;
  const at = Math.floor(random() * count);
  if (isDue && seeksCorner(rules, record, now)) load[at] = 'corner';
  return load;
}

/** A corner of those they lack. */
export function drawCorner(
  { corners }: Pick<GrabRules, 'corners'>,
  has: readonly number[],
  seed: number,
): number {
  const lacking = Array.from({ length: corners }, (_, i) => i).filter((i) => !has.includes(i));
  return lacking[Math.floor(stream(seed, 'grab corner')() * lacking.length)] ?? 0;
}

/** Where a map leads: to an island they have been on, or to open water. */
export function drawMark(
  { marks }: Pick<GrabRules, 'marks'>,
  visited: readonly string[],
  seed: number,
): GrabMark | undefined {
  const known = marks.filter(({ island }) => island === undefined || visited.includes(island));
  return known[Math.floor(stream(seed, 'grab mark')() * known.length)];
}

// ------------------------------------------------------------ what it comes to

export interface GrabWon {
  coins: number;
  xp: number;
  bait: Readonly<Record<string, number>>;
  parts: number;
  fish: number;
  corner: boolean;
  chest: boolean;
}

/** To whole coins, and never nothing for something. */
const whole = (amount: number): number => (amount > 0 ? Math.max(1, Math.round(amount)) : 0);

/**
 * What the things on a tray come to, for somebody whom an hour of fishing brings `hour`.
 * `times` is what a rod made for it does: more of all but corners and chests.
 */
export function worthOf(
  { things, chest }: Pick<GrabRules, 'things' | 'chest'>,
  won: readonly string[],
  hour: { coins: number; xp: number },
  times = 1,
): GrabWon {
  let minutes = 0;
  const bait: Record<string, number> = {};
  const add = (id: string, count: number): void => {
    bait[id] = (bait[id] ?? 0) + count;
  };
  const all = { parts: 0, fish: 0, corner: false, chest: false };
  for (const id of won) {
    const good = things.find((one) => one.id === id)?.good;
    if (good?.by === 'pay') minutes += good.minutes * times;
    else if (good?.by === 'bait') add(good.id, good.count * times);
    else if (good?.by === 'part') all.parts += times;
    else if (good?.by === 'fish') all.fish += times;
    else if (good?.by === 'corner') all.corner = true;
    else if (good?.by === 'chest') {
      all.chest = true;
      minutes += chest.minutes;
      all.parts += chest.parts;
      add(chest.bait.id, chest.bait.count);
    }
  }
  const share = minutes / 60;
  return { ...all, bait, coins: whole(hour.coins * share), xp: whole(hour.xp * share) };
}

/** How often each rarity is the one that was at home in a teapot. Nothing great fits into one. */
const AT_HOME = { common: 6, uncommon: 3, rare: 1 };

/** The fish of a teapot: one of the Drop. Server only. */
export function teapotFish(
  content: Content,
  sky: { time: TimeOfDay; weather: Weather; season: Season },
  seed: number,
): HauledFish | undefined {
  const random = stream(seed, 'teapot');
  const chosen = weighted(AT_HOME, random);
  const kinds = content.fish.filter(
    ({ id, rarity, area }) =>
      area === 'lashings' &&
      rarity === chosen &&
      content.secrets[id]?.habitats.includes('drop') === true,
  );
  const fish = kinds[Math.floor(random() * kinds.length)];
  const area = content.areas.find(({ id }) => id === fish?.area);
  const rarity = content.rarities.find(({ id }) => id === fish?.rarity);
  if (!fish || !area || !rarity) return undefined;
  const { grams, size } = rollWeight(fish, content.rules, random(), random(), 0);
  const variant = rollVariant(
    content,
    { area: area.id, ...sky, clean: false, sinceShiny: 0, coatBoost: 1 },
    streamSeed(seed, 'variant'),
  );
  const xp = catchXp(area.baseXp, rarity.xp, false, content.rules);
  return { fishId: fish.id, grams, size, xp: Math.max(1, Math.round(xp)), ...variant };
}

/** So many plain parts, of those that the waters of home bring. */
export function plainParts(
  { parts, stock }: Pick<Content, 'parts' | 'stock'>,
  count: number,
  seed: number,
): Record<string, number> {
  const plain = parts.filter(
    ({ area, from, junk }) =>
      area === stock.chestParts.area && from.by === 'area' && from.every <= stock.rare && !junk,
  );
  const random = stream(seed, 'grab parts');
  const held: Record<string, number> = {};
  for (let i = 0; i < count && plain.length > 0; i++) {
    const id = plain[Math.floor(random() * plain.length)]?.id ?? '';
    held[id] = (held[id] ?? 0) + 1;
  }
  return held;
}

// ------------------------------------------------------------ messages

/** The grab that is let down from one's own boat, beside the cranes by their ids. */
export const FROM_BOAT = 'boat';

/** From the browser. */
export type GrabRequest =
  | { type: 'haul'; at: string }
  | { type: 'grip'; held: boolean; hand: 0 | 1; step: number }
  | { type: 'leave' }
  /** All corners lie right on the table. */
  | { type: 'lay' }
  | { type: 'dig' };

export function readGrabRequest(value: unknown): GrabRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, at, held, hand, step } = value as Record<string, unknown>;
  if (type === 'leave' || type === 'lay' || type === 'dig') return { type };
  if (type === 'haul') return typeof at === 'string' && at.length <= 20 ? { type, at } : undefined;
  if (type !== 'grip' || typeof held !== 'boolean' || (hand !== 0 && hand !== 1)) return undefined;
  const isStep = typeof step === 'number' && Number.isInteger(step) && step >= 0 && step < 100_000;
  return isStep ? { type, held, hand, step } : undefined;
}

/**
 * Why not. `weak`: the great grab wants a stronger rod. `corners`: some are lacking.
 * `nothing`: nothing is there.
 */
export type GrabProblem = 'away' | 'busy' | 'trading' | 'weak' | 'corners' | 'nothing' | 'unknown';

/** How a player stands with the maps. */
export interface GrabStanding {
  hauls: number;
  corners: readonly number[];
  chests: number;
  /** Where the map in hand has its cross. */
  map?: { name: string; x: number; z: number; atSea: boolean };
  /** Minutes until the grab finds corners again. */
  rest?: number;
}

export type GrabMessage =
  | ({ type: 'standing' } & GrabStanding)
  /** A tray comes up: its first step is `ready` seconds from now. */
  | ({ type: 'haul'; at: string; ready: number } & GrabDraw)
  /** A word came too late: the hands as the room has them, and the step it is at itself. */
  | { type: 'grips'; grips: readonly Grip[]; step: number }
  | {
      type: 'end';
      /** Whether it came up at all. */
      up: boolean;
      kept: readonly string[];
      coins: number;
      xp: number;
      bait: Readonly<Record<string, number>>;
      stock: Readonly<Record<string, number>>;
      /** The fish that were in teapots, by species. */
      fish: readonly string[];
      corner?: number;
    }
  | { type: 'refused'; problem: GrabProblem };
