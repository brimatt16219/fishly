import type { LeadTask, Quest, ShelterRules } from '@fishly/content';
import { ABOARD, type QuestRecord, stepOf } from './quests.ts';
import type { WalkMap } from './walk.ts';

/**
 * Something small that is walked home at a player's heel, and must not get wet; and who of
 * the tired animals lies in a player's Lie-Down. The room decides by these, and the page
 * draws by them.
 */

/** Something to be led that a player has in hand. */
export interface LeadNow {
  quest: Quest;
  task: LeadTask;
  /** It comes along. Otherwise it waits where it was found. */
  isLed: boolean;
}

/** How far a player may stand from it to have it come along, in metres. */
export const LEAD_REACH = 2.4;
/** Whoever is so much farther on from one look to the next was put somewhere: it cannot have followed. */
export const LEAD_LOST = 14;
/** How far over the edge of a bridge or a pier one may lean before one's feet are wet. */
const EDGE = 0.4;

/** Everything a player has to lead home, in the order of their quests. */
export function leadsNow(quests: readonly Quest[], records: Iterable<QuestRecord>): LeadNow[] {
  const leads: LeadNow[] = [];
  for (const record of records) {
    if (record.done) continue;
    const quest = quests.find(({ id }) => id === record.quest);
    const task = quest && stepOf(quest, record)?.task;
    if (quest && task?.by === 'lead')
      leads.push({ quest, task, isLed: record.found.includes(ABOARD) });
  }
  return leads;
}

/** Whether somebody on their feet stands in water here: past the shore, off every bridge, or in a pool. */
export function wadesAt(walk: WalkMap, x: number, z: number): boolean {
  if (walk.onWalkway(x, z, EDGE)) return false;
  return !walk.onLand(x, z) || walk.poolAt(x, z) !== undefined;
}

/** How much of its way something led has behind it, from 0 to 1. */
export function shareOfLead({ from, to }: LeadTask, at: { x: number; z: number }): number {
  const whole = Math.hypot(to.x - from.x, to.z - from.z);
  const left = Math.hypot(to.x - at.x, to.z - at.z);
  return whole > 0 ? Math.min(1, Math.max(0, 1 - left / whole)) : 1;
}

/** The hunts whose tired animal lies in a player's Lie-Down: every one that they had a part in. */
export function lodgersOf(
  { lodgers }: ShelterRules,
  records: Iterable<{ hunt: string; met: number }>,
): string[] {
  const helped = new Set<string>();
  for (const { hunt, met } of records) if (met > 0) helped.add(hunt);
  return lodgers.filter(({ hunt }) => helped.has(hunt)).map(({ hunt }) => hunt);
}
