import type { AreaId, StopclockRules, TimeOfDay } from '@fishly/content';
import { timeOfDay } from './time.ts';

/**
 * Stopclock: the hour a player has set its hands to. It holds in the water
 * inside its face and in the sky over it, for that player alone, until they
 * set it again or let it go with the sun. The room keeps it and rolls by it.
 */

/** Kept as one more quest without an end, as the times of the Whistling Arches are. */
export const HANDS_RECORD = 'stopclock-hands';

/** From the browser: sets the hands to a whole hour, or with null lets them go with the sun. */
export interface HandsRequest {
  hour: number | null;
}

/** `away`: not at the wheel. `lost`: the hands have yet to be brought back. */
export type HandsProblem = 'away' | 'lost';

export type HandsMessage =
  /** The hour they stand at: on joining, and whenever it is set. */
  { type: 'hands'; hour: number | null } | { type: 'refused'; problem: HandsProblem };

const isHour = (hour: unknown): hour is number =>
  Number.isInteger(hour) && (hour as number) >= 0 && (hour as number) < 24;

export function readHandsRequest(value: unknown): HandsRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { hour } = value as { hour?: unknown };
  return hour === null || isHour(hour) ? { hour } : undefined;
}

/** The hour as it was saved, or null for hands that go with the sun. */
export function readHands(found: readonly string[]): number | null {
  const hour = Number(found[0] ?? Number.NaN);
  return isHour(hour) ? hour : null;
}

export const writeHands = (hour: number | null): string[] => (hour === null ? [] : [String(hour)]);

/** Whether a player has brought back what was lost of the clock. */
export const hasHands = (
  { quest }: StopclockRules,
  records: Iterable<{ quest: string; done: boolean }>,
): boolean => [...records].some((record) => record.quest === quest && record.done);

/** The part of the day that the hands lend to a water: only to the clock's own, and only if they are set. */
export function lentHour(
  { area, water }: StopclockRules,
  at: { area: AreaId; habitat: string },
  hour: number | null,
): { time?: TimeOfDay } {
  if (hour === null || at.area !== area || at.habitat !== water) return {};
  return { time: timeOfDay(hour) };
}
