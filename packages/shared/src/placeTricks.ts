import type { ChargeRules, SandRules, SlabRules, WildRules } from '@fishly/content';
import type { Deepness } from './deep.ts';
import { inside } from './walk.ts';

/**
 * The four rules of task 5.103 (`packages/content/src/placeTricks.ts`), for the room, which
 * decides by them, and for the page, which shows the same.
 */

/** Whether an hour of the clock lies between two others, which may go over midnight. */
export const isBetween = (hour: number, from: number, until: number): boolean =>
  from <= until ? hour >= from && hour < until : hour >= from || hour < until;

// ------------------------------------------------------------------ the charged catch

/** What a player's pool on the Kiln Isle has kept, as a quest without an end: points, which only ever grow. */
export const CHARGE_RECORD = 'charged-pool';

type Full = Pick<ChargeRules, 'full'>;

/**
 * How full the pool is, from 0 to `full`. One round is all the points until it is full and
 * one more for the fish that takes them, so that a number that only grows says it all.
 */
export const chargeOf = ({ full }: Full, points: number): number => points % (full + 1);
export const isCharged = (rules: Full, points: number): boolean =>
  chargeOf(rules, points) === rules.full;

/** The points after so many more. A full pool takes none: it waits for its fish. */
export const chargedBy = (rules: Full, points: number, more: number): number =>
  points + Math.max(0, Math.min(more, rules.full - chargeOf(rules, points)));

/** The points once a fish has taken all that there was: the next round has begun. */
export const discharged = (rules: Full, points: number): number =>
  isCharged(rules, points) ? points + 1 : points;

/** How many of the beads round the pool are lit. The last one only when it is full. */
export const beadsLit = ({ full, beads }: Pick<ChargeRules, 'full' | 'beads'>, charge: number) =>
  Math.floor((charge * beads) / full);

/** Whether a water is the pool that fills. */
export const isChargeWater = (
  { area, habitats }: Pick<ChargeRules, 'area' | 'habitats'>,
  water: { area: string; habitat: string },
): boolean => water.area === area && habitats.includes(water.habitat);

// ------------------------------------------------------------------ a night gone wild

export const isWild = ({ from, until }: Pick<WildRules, 'from' | 'until'>, hour: number) =>
  isBetween(hour, from, until);

/** What the stream is at this hour. Any other water stays as it is. */
export function wildWater<W extends { area: string; habitat: string }>(
  rules: Pick<WildRules, 'area' | 'habitat' | 'wild' | 'from' | 'until' | 'longer'>,
  water: W,
  hour: number,
): W & { depth?: Deepness } {
  if (water.area !== rules.area || water.habitat !== rules.habitat) return water;
  if (!isWild(rules, hour)) return water;
  return { ...water, habitat: rules.wild, depth: { wait: 1, longer: rules.longer } };
}

// ------------------------------------------------------------------ sand that runs by turns

/** Which bulb the sand runs in at this hour, by its id. There is always one. */
export const runningPan = ({ pans }: Pick<SandRules, 'pans'>, hour: number): string | undefined =>
  pans.find(({ from, until }) => isBetween(hour, from, until))?.id;

/** What the sand is at a spot: where it lies still it is shut, with the words that say where it runs. */
export function sandWater<W extends { area: string; habitat: string }>(
  rules: SandRules,
  water: W,
  { x, z }: { x: number; z: number },
  hour: number,
): W & { shut?: string } {
  if (water.area !== rules.area || water.habitat !== rules.habitat) return water;
  const pan = rules.pans.find(({ outline }) => inside(outline, x, z));
  return pan?.id === runningPan(rules, hour) ? water : { ...water, shut: rules.words.still };
}

// ------------------------------------------------------------------ a door for two

/** The wheel within reach of a spot, by its place in the rules. */
export function wheelAt(
  { wheels, reach }: Pick<SlabRules, 'wheels' | 'reach'>,
  x: number,
  z: number,
  slack = 0,
): number | undefined {
  const index = wheels.findIndex((wheel) => Math.hypot(wheel.x - x, wheel.z - z) <= reach + slack);
  return index < 0 ? undefined : index;
}

/**
 * How far up the slab is after so many seconds more, from 0 to 1, with hands on the wheels
 * in `held`. More hands on one wheel do not help it: what is quick is somebody on either side.
 */
export function liftSlab(
  { wheels, alone, both, sinks }: Pick<SlabRules, 'wheels' | 'alone' | 'both' | 'sinks'>,
  up: number,
  held: ReadonlySet<number>,
  seconds: number,
): number {
  const speed = held.size === 0 ? -sinks : held.size >= wheels.length ? both : 1;
  const next = up + (speed * seconds) / alone;
  // A sum of twenty-fourths comes to a hair under one.
  return next > 1 - 1e-9 ? 1 : Math.max(0, next);
}
