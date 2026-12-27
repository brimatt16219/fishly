import {
  type AreaId,
  type Clam,
  type ClamRules,
  type OutlineId,
  type SchoolNetRules,
  type SeaAnimalRules,
  seaAnimalOf,
  type TimeOfDay,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { type CatchConditions, type Coming, catchTable } from './catch.ts';
import type { HauledFish } from './haul.ts';
import type { CaughtFish } from './messages.ts';
import { kindsOf } from './passers.ts';
import { stream, streamSeed } from './random.ts';
import { catchXp } from './reward.ts';
import { rollWeight } from './weight.ts';

/** The animals that are let go, the clams of Coral Steps, and a whole school in the net (task 5.121). */

// --------------------------------------------------------------- animals

/** The animals that may take hold of a float in a water at an hour, each as likely as the next. */
export function animalsComing(
  { animals }: Pick<SeaAnimalRules, 'animals'>,
  water: { area: AreaId; habitat: string; time: TimeOfDay },
  chance: number,
): Coming[] {
  return animals
    .filter(
      ({ waters, time }) =>
        (!time || time.includes(water.time)) &&
        waters.some(({ area, habitat }) => area === water.area && habitat === water.habitat),
    )
    .map(({ fish }, _, all) => ({ fishId: fish, chance: chance / all.length }));
}

/**
 * What becomes of an animal that was on the line: it is let go. It leaves what it would have
 * been worth beside the float, once, and nothing of it can be sold afterwards.
 */
export const letGoOf = (fish: CaughtFish): CaughtFish =>
  seaAnimalOf(fish.fishId) ? { ...fish, letGo: fish.value, value: 0 } : fish;

// ----------------------------------------------------------------- clams

/** What a player has out of the clams, kept as a quest without an end. */
export const PEARLS_RECORD = 'clam-pearls';

export interface Pearls {
  /** Pearls ever, and those since the last of the best. */
  count: number;
  since: number;
  /** The last day one was taken, and the clams that have given theirs on it, by id. */
  day: string;
  clams: readonly string[];
}

export function readPearls(count: number, found: readonly string[]): Pearls {
  const [since = '0', day = '', ...clams] = found;
  const all = Number(since);
  return { count, since: Number.isSafeInteger(all) && all > 0 ? all : 0, day, clams };
}
export const pearlsFound = ({ since, day, clams }: Pearls): string[] => [`${since}`, day, ...clams];

/** The clams that have nothing more for a player on a day. */
export const emptyClams = ({ day, clams }: Pearls, today: string): readonly string[] =>
  day === today ? clams : [];

/** Pearls that come at the most before the best is certain: at 0 it is the next. */
export const pearlsLeft = ({ by }: Pick<ClamRules, 'by'>, { since }: Pick<Pearls, 'since'>) =>
  Math.max(0, by - 1 - since);

/** Seconds that a clam stays open still, or below 0 those until it yawns. The time is handed in, so all agree. */
export function clamStands(
  { clams, every, open }: Pick<ClamRules, 'clams' | 'every' | 'open'>,
  id: string,
  milliseconds: number,
): number {
  const number = clams.findIndex((clam) => clam.id === id);
  const into = (milliseconds / 1000 + (number * every) / clams.length) % every;
  return into < open ? open - into : into - every;
}

/** The clam within reach of a spot, the nearest first. */
export const clamAt = (
  { clams, reach }: Pick<ClamRules, 'clams' | 'reach'>,
  x: number,
  z: number,
  slack = 0,
): Clam | undefined =>
  clams
    .map((clam) => ({ clam, away: Math.hypot(clam.x - x, clam.z - z) }))
    .filter(({ away }) => away <= reach + slack)
    .sort((a, b) => a.away - b.away)[0]?.clam;

/**
 * The pearl that a clam gives, and what its player has after it, or nothing if it has given
 * its own today. The best is certain in the end, and luck has no part in it.
 */
export function takePearl(
  rules: Pick<ClamRules, 'pearls' | 'by'>,
  had: Pearls,
  clam: string,
  today: string,
  seed: number,
): { pearl: string; after: Pearls } | undefined {
  // A clock set back must not fill the clams again.
  const day = had.day > today ? had.day : today;
  const empty = emptyClams(had, day);
  if (empty.includes(clam)) return undefined;
  const best = rules.pearls.at(-1)?.pearl ?? '';
  let roll = stream(seed, 'pearl')();
  const rolled =
    rules.pearls.find(({ chance }) => {
      roll -= chance;
      return roll < 0;
    })?.pearl ?? best;
  const pearl = pearlsLeft(rules, had) === 0 ? best : rolled;
  const since = pearl === best ? 0 : had.since + 1;
  return { pearl, after: { count: had.count + 1, since, day, clams: [...empty, clam] } };
}

// --------------------------------------------------- a school in the net

/** Schools a player has had in the net, and when it was the last, kept as a quest without an end. */
export const SCHOOLS_RECORD = 'school-net';

/** Seconds until the net is dry again, by when it was thrown last in milliseconds since 1970. */
export function netDries({ dries }: SchoolNetRules, last: number, now: number): number {
  // A clock set back must not leave it wet for a year.
  if (last > now) return dries;
  return Math.max(0, Math.ceil(dries - (now - last) / 1000));
}

/**
 * A school of an outline as it comes up: one kind for all of it, Common or Uncommon, in the
 * measure they swim there now, and each fish plain and with a weight of its own. Nothing if
 * what has that outline here is too rare for a net.
 */
export function schoolFish(
  content: Content,
  water: Pick<CatchConditions, 'area' | 'habitat' | 'time' | 'weather' | 'season'>,
  outline: OutlineId,
  many: number,
  seed: number,
): HauledFish[] {
  const kinds = kindsOf(content, water.area, water.habitat)[outline] ?? [];
  const strength = Number.POSITIVE_INFINITY;
  const rod = { lure: 0, luck: 0, control: 0, calm: 0, strength };
  const table = catchTable(content, { ...water, rod, unheld: true }).filter(
    ({ fish }) => content.nets.takes.includes(fish.rarity) && kinds.includes(fish.id),
  );
  let left = stream(seed, 'school')() * table.reduce((sum, { chance }) => sum + chance, 0);
  const fish = (
    table.find(({ chance }) => {
      left -= chance;
      return left < 0;
    }) ?? table.at(-1)
  )?.fish;
  const area = content.areas.find(({ id }) => id === water.area);
  const rarity = content.rarities.find(({ id }) => id === fish?.rarity);
  if (!fish || !area || !rarity) return [];
  const xp = Math.max(
    1,
    Math.round(catchXp(area.baseXp, rarity.xp, false, content.rules) * content.nets.xp),
  );
  return Array.from({ length: many }, (_, i) => {
    const from = streamSeed(seed, `of the school ${i}`);
    const rolls = [stream(from, 'size')(), stream(from, 'weight')()] as const;
    return { fishId: fish.id, ...rollWeight(fish, content.rules, ...rolls), xp };
  });
}

// ------------------------------------------------------------- the words

export type ShoreRequest =
  /** Reach into the clam the player stands by. */
  | { type: 'clam' }
  /** Throw the net over the school nearest them. */
  | { type: 'school' };

/**
 * `shut`: the clam has just closed. `had`: it has given its pearl today. `none`: no school is
 * near. `wet`: the net has to dry. `rare`: what swims there is nothing for a net.
 */
export type ShoreProblem =
  'away' | 'shut' | 'had' | 'none' | 'net' | 'wet' | 'rare' | 'bag' | 'busy' | 'trading';

export type ShoreMessage =
  /** How things stand: clams that are empty today, pearls until the best is sure, seconds until the net is dry, and the clock that the clams go by. */
  | { type: 'shore'; empty: readonly string[]; sure: number; dries: number; now: number }
  /** A pearl is in the pouch. `first`: they never had one. */
  | { type: 'pearl'; clam: string; pearl: string; sure: number; first?: true }
  /** The net is in, over that spot, with a whole school of one kind. */
  | { type: 'netted'; x: number; z: number; fish: CaughtFish[] }
  | { type: 'refused'; problem: ShoreProblem };

export function readShoreRequest(value: unknown): ShoreRequest | undefined {
  const { type } = (typeof value === 'object' && value !== null ? value : {}) as { type?: unknown };
  return type === 'clam' || type === 'school' ? { type } : undefined;
}
