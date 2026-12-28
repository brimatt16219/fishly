import type { EnoughRules, GoldCorner, GoldOdds, RarityId } from '@fishly/content';
import { doneToday, type HalfShare } from './halfMade.ts';
import type { QuestEvent, QuestRecord } from './quests.ts';
import { stream } from './random.ts';
import type { Pose } from './sail.ts';
import type { WeekEvent } from './week.ts';

/**
 * The map in five corners, the haze it opens and the scales of Enough
 * (`packages/content/src/enough.ts`). The room finds the corners, lets boats by and weighs;
 * the page is told how it stands.
 */

interface Spot {
  x: number;
  z: number;
}

/** Kept as quests without an end: the map, and what was laid on the scales, as a `HalfShare`. */
export const GOLD_RECORD = 'gold-map';
export const SCALES_RECORD = 'enough-scales';

export interface GoldRecord {
  /** The corners found, by their ids. */
  corners: readonly string[];
  /** Tries so far for each that is missing. */
  tries: Readonly<Record<string, number>>;
  /** Laid together: the haze knows it, for good. */
  laid: boolean;
}

const LAID = 'laid';

export function readGoldRecord(record: Pick<QuestRecord, 'found'> | undefined): GoldRecord {
  const found = record?.found ?? [];
  const tries = found.flatMap((one): [string, number][] => {
    const [, id, count] = /^n:([\w-]+)=(\d+)$/.exec(one) ?? [];
    return id ? [[id, Number(count)]] : [];
  });
  return {
    corners: found.flatMap((one) => (one.startsWith('c:') ? [one.slice(2)] : [])),
    tries: Object.fromEntries(tries),
    laid: found.includes(LAID),
  };
}

export const writeGoldRecord = ({ corners, tries, laid }: GoldRecord): string[] => [
  ...corners.map((id) => `c:${id}`),
  ...Object.entries(tries).map(([id, count]) => `n:${id}=${count}`),
  ...(laid ? [LAID] : []),
];

/** Something a player did that a corner may come with: what quests and the week hear, and a job that was paid. */
export type GoldEvent = QuestEvent | WeekEvent | { type: 'paid' };

/** How many tries for this corner something is. */
export function goldTries(
  { from }: GoldCorner,
  event: GoldEvent,
  rarityOf: (fishId: string) => RarityId | undefined,
): number {
  if ('on' in event) return from.by === 'trap' && event.on === 'trapped' ? event.count : 0;
  if (from.by === 'job') return event.type === 'paid' ? 1 : 0;
  if (from.by === 'chest') return event.type === 'acted' && event.act === 'chest' ? 1 : 0;
  if (from.by !== 'fish' || event.type !== 'landed') return 0;
  const rarity = rarityOf(event.fish.fishId);
  return event.water.area === from.area && rarity && from.rarities.includes(rarity) ? 1 : 0;
}

/**
 * What comes of something a player did: the record after it, and the corner they found, if any.
 * Nothing if it has nothing to do with a corner that they lack. By the try that is `sure` it comes.
 */
export function seekGold(
  { corners, level }: Pick<EnoughRules, 'corners' | 'level'>,
  odds: GoldOdds,
  record: GoldRecord,
  event: GoldEvent,
  player: {
    level: number;
    rarityOf: (fishId: string) => RarityId | undefined;
    seed: number;
  },
): { record: GoldRecord; found?: string } | undefined {
  const { rarityOf, seed } = player;
  if (player.level < level) return undefined;
  const corner = corners.find(
    (one) => !record.corners.includes(one.id) && goldTries(one, event, rarityOf) > 0,
  );
  const odd = corner && odds[corner.id];
  if (!odd) return undefined;
  const { id } = corner;
  const random = stream(seed, `gold ${id}`);
  const before = record.tries[id] ?? 0;
  const after = before + goldTries(corner, event, rarityOf);
  let isFound = after >= odd.sure;
  for (let i = before; i < after && !isFound; i++) isFound = random() < odd.chance;
  if (isFound) return { record: withCorner(record, id), found: id };
  return { record: { ...record, tries: { ...record.tries, [id]: after } } };
}

export function withCorner(record: GoldRecord, id: string): GoldRecord {
  const { [id]: _, ...tries } = record.tries;
  return { ...record, corners: [...record.corners, id], tries };
}

export const hasAllGold = (
  { corners }: Pick<EnoughRules, 'corners'>,
  record: Pick<GoldRecord, 'corners'>,
): boolean => corners.every(({ id }) => record.corners.includes(id));

/** The corner that is found by looking where this player stands. */
export const goldUnder = (
  { corners }: Pick<EnoughRules, 'corners'>,
  { x, z }: Spot,
  slack = 0,
): GoldCorner | undefined =>
  corners.find(
    ({ from }) => from.by === 'look' && Math.hypot(from.x - x, from.z - z) <= from.reach + slack,
  );

// ------------------------------------------------------------------ the haze

export type HazeDid = 'in' | 'out' | 'turned';

/**
 * What the haze does with a boat that lies here, and where it lies then. `middle` is that of the
 * island's room, `isWithin` whether the boat is in there, and `hasMap` whether anybody aboard has
 * laid the whole map: one is enough for all of them.
 */
export function throughHaze(
  { haze, arrives, leaves }: Pick<EnoughRules, 'haze' | 'arrives' | 'leaves'>,
  boat: Pose,
  { middle, isWithin, hasMap }: { middle: Spot; isWithin: boolean; hasMap: boolean },
): { did: HazeDid; to: Pose } | undefined {
  if (isWithin) {
    if (Math.hypot(boat.x - middle.x, boat.z - middle.z) <= leaves) return undefined;
    return { did: 'out', to: beside(haze, boat.facing) };
  }
  const [dx, dz] = [boat.x - haze.x, boat.z - haze.z];
  if (Math.hypot(dx, dz) > haze.enters) return undefined;
  if (hasMap) {
    const facing = (arrives.facing / 180) * Math.PI;
    return { did: 'in', to: { x: middle.x + arrives.x, z: middle.z + arrives.z, facing } };
  }
  // Out on the side it came from, whichever way it was pointing.
  const isMiddle = Math.hypot(dx, dz) < 0.5;
  return { did: 'turned', to: beside(haze, isMiddle ? boat.facing : Math.atan2(dx, dz)) };
}

const beside = ({ x, z, outside }: EnoughRules['haze'], facing: number): Pose => ({
  x: x + Math.sin(facing) * outside,
  z: z + Math.cos(facing) * outside,
  facing,
});

// ------------------------------------------------------------------ the scales

/** What a fish weighs on Enough: the plainer, the more, and gold nothing at all. */
export function weighsPlain(
  { scales: { gilt, plain, worth } }: Pick<EnoughRules, 'scales'>,
  { id, rarity }: { id: string; rarity: RarityId },
): number {
  if (gilt.includes(id)) return 0;
  return plain[id] ?? worth[rarity] ?? 0;
}

/** What the pan holds after this fish. Nothing if it is down for today, or the fish weighs nothing. */
export function onTheScales(
  { scales: { aDay } }: Pick<EnoughRules, 'scales'>,
  share: HalfShare,
  today: string,
  weight: number,
): { share: HalfShare; full: boolean } | undefined {
  const before = doneToday(share, today);
  if (before >= aDay || weight <= 0) return undefined;
  const after = before + weight;
  return {
    share: {
      all: share.all + weight,
      day: share.day > today ? share.day : today,
      today: after,
    },
    full: after >= aDay,
  };
}
