import type { NextStep } from '@fishly/shared/owner';

/**
 * What comes next for a player, by the table under "Enforcement" in the design
 * bible. It is only what the owner's page proposes: the owner decides. What
 * was undone does not count, as it was a mistake.
 */

type Before = readonly { kind: string; why: string; liftedAt?: number }[];

const DAY = 24;

/** For breaking the rules of chat and the like: a warning, a mute, a suspension, a ban. */
export function nextForRules(before: Before): NextStep {
  const given = before.filter(({ why, liftedAt }) => why !== 'cheating' && liftedAt === undefined);
  const had = (...kinds: string[]): boolean => given.some(({ kind }) => kinds.includes(kind));
  if (had('suspension', 'ban')) return { kind: 'ban' };
  if (had('mute')) return { kind: 'suspension', hours: 3 * DAY };
  if (had('warning', 'name')) return { kind: 'mute', hours: DAY };
  return { kind: 'warning' };
}

/** For cheating: gains taken back and off the boards, a suspension, a ban. */
export function nextForCheating(before: Before): NextStep {
  const given = before.filter(({ why, liftedAt }) => why === 'cheating' && liftedAt === undefined);
  const had = (...kinds: string[]): boolean => given.some(({ kind }) => kinds.includes(kind));
  if (had('suspension', 'ban')) return { kind: 'ban' };
  if (had('gains', 'boards')) return { kind: 'suspension', hours: 7 * DAY };
  return { kind: 'gains' };
}

/** How much a reason weighs in what is looked at first: a child's safety before everything. */
const WEIGHT: Record<string, number> = { personal: 6, rude: 3, cheating: 2, other: 2, spam: 1 };

/** The worst first. */
export const byWeight = (a: { why: string }, b: { why: string }): number =>
  (WEIGHT[b.why] ?? 2) - (WEIGHT[a.why] ?? 2);

/** How urgent an open case is: its worst reason, and how many different players reported it. */
export function urgency(
  reports: readonly { why: string }[],
  reporters: number,
  playing: boolean,
): number {
  const worst = Math.max(0, ...reports.map(({ why }) => WEIGHT[why] ?? 2));
  return worst * 10 + Math.min(reporters - 1, 5) * 8 + (playing ? 5 : 0);
}
