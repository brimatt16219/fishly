import type { SleeperRules } from '@fishly/content';

/**
 * The giant of Emberjaw Caldera in his sleep. When he stirs follows from the
 * hour of the day, so the room and every page reckon it alike. How far the
 * lullaby has got, and whether he has sighed, are the room's to say.
 */

export type SleeperState =
  /** Asleep, and how long until he next stirs, in hours of the day. */
  | { state: 'sleeps'; left: number }
  /** `left` until he settles by himself; `share`, how far through it is, from 0 to 1. */
  | { state: 'stirs'; left: number; share: number };

/** What he does at an hour. */
export function sleeperAt({ first, every, stirs }: SleeperRules, hour: number): SleeperState {
  const since = (((hour - first) % every) + every) % every;
  if (since < stirs) return { state: 'stirs', left: stirs - since, share: since / stirs };
  return { state: 'sleeps', left: every - since };
}

/** Which anvil the next stroke of the lullaby falls on, after so many: none once it is played. */
export const anvilNext = ({ tune }: SleeperRules, struck: number): number | undefined =>
  tune[struck];

/** Asks the room to strike one of the anvils, by its place in the list. */
export interface AnvilRequest {
  type: 'strike';
  anvil: number;
}

export function readAnvilRequest(value: unknown): AnvilRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, anvil } = value as { type?: unknown; anvil?: unknown };
  if (type !== 'strike' || !Number.isInteger(anvil)) return undefined;
  return { type, anvil: anvil as number };
}
