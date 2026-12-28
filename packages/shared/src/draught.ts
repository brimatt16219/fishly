import type { ChoirRules } from '@fishly/content';
import { type HeldWater, isLowIn, type SongNow, songPoolAt } from './choir.ts';
import { hasReached, type QuestRecord } from './quests.ts';

/**
 * The draught that goes through the Streets of the Sunken Choir (`quarters.draught`). It
 * puts out one of the five lamps at a time, and only for those who have once lit it in the
 * tale: for anybody else that one has been out all along. Whoever lights it again is paid,
 * and for a while the fish near it bite sooner, for everybody.
 */
export type DarkLamp = ChoirRules['quarters']['lamps'][number];

/** Whether a player has lit a lamp in the tale: the step that lights it follows on the one that says why. */
export function hasLit(
  { quest, lamps }: ChoirRules['quarters'],
  records: Iterable<Pick<QuestRecord, 'quest' | 'step' | 'done'>>,
  id: string,
): boolean {
  const at = lamps.findIndex((lamp) => lamp.id === id);
  return at >= 0 && hasReached(records, quest, 2 * at + 2);
}

/**
 * The lamp whose quarter a spot of the Streets lies in: the nearest one. Fish are calmer
 * there for whoever has lit it, until the draught puts it `out` again.
 */
export function isLitFor(
  quarters: ChoirRules['quarters'],
  records: Iterable<Pick<QuestRecord, 'quest' | 'step' | 'done'>>,
  { x, z }: { x: number; z: number },
  out?: string,
): boolean {
  const far = (lamp: DarkLamp): number => Math.hypot(lamp.x - x, lamp.z - z);
  const [first, ...rest] = quarters.lamps;
  if (!first) return false;
  const lamp = rest.reduce((best, one) => (far(one) < far(best) ? one : best), first);
  return lamp.id !== out && hasLit(quarters, records, lamp.id);
}

/** The lamps that one can walk to while this is sung. */
export const dryLamps = (rules: ChoirRules, now: SongNow, held?: HeldWater): readonly DarkLamp[] =>
  rules.quarters.lamps.filter(({ x, z }) => {
    const pool = songPoolAt(rules, x, z);
    return !pool || isLowIn(rules, now, pool, held);
  });

/** Under which quest records keep how many lamps somebody has lit again, and the last day it was paid in full. */
export const DRAUGHT_RECORD = 'choir-draught';
