import type { RootWindowRules } from '@fishly/content';
import { ownOrder, ownPlaces } from './own.ts';
import type { QuestRecord } from './quests.ts';

/**
 * The window on top of the lighthouse (task 5.51): six drops of glass into six panes, in an
 * order of each player's own. The window only says how many sit right, not which. Every so many
 * tries that were wrong one pane sets itself, so nobody is stuck.
 */

/** The record of the window, among a player's quests. `count` is how often it was shut, and only grows. */
export const WINDOW_RECORD = 'root-window';

/** Which drop is in each pane, by its place in the rules. */
export type Panes = readonly number[];

export interface WindowKept {
  panes: Panes;
  shuts: number;
  /** How many sat right when it was last shut. */
  right?: number;
  solved: boolean;
}

type Drops = Pick<RootWindowRules, 'drops' | 'helps'>;

export const isPanes = (value: unknown, count: number): value is Panes =>
  Array.isArray(value) &&
  value.length === count &&
  Array.from({ length: count }, (_, i) => i).every((one) => value.includes(one));

/** Where each drop belongs for whoever has this number. */
export const windowAnswer = ({ drops }: Drops, seed: number): Panes =>
  ownPlaces(seed, 'panes', drops.length);

export function readWindow({ drops }: Drops, record?: QuestRecord): WindowKept {
  const after = (what: string): string | undefined =>
    record?.found.find((one) => one.startsWith(what))?.slice(what.length);
  const panes = after('panes:')?.split('').map(Number);
  const right = Number(after('right:') ?? Number.NaN);
  return {
    panes: isPanes(panes, drops.length) ? panes : drops.map((_, i) => i),
    shuts: record?.count ?? 0,
    ...(Number.isInteger(right) && { right }),
    solved: record?.done ?? false,
  };
}

export const writeWindow = ({ panes, right }: WindowKept): string[] => [
  `panes:${panes.join('')}`,
  ...(right === undefined ? [] : [`right:${right}`]),
];

/** The panes that have set themselves after so many tries. The last two would be one and the same. */
export function setPanes({ drops, helps }: Drops, seed: number, shuts: number): number[] {
  const all = ownOrder(
    seed,
    'helps',
    drops.map((_, i) => i),
  );
  return all.slice(0, Math.min(drops.length - 2, Math.floor(shuts / helps)));
}

/**
 * The window after somebody shut it with these panes. `right` is counted after the root has set
 * a pane of its own, so that the count is always of the panes one sees.
 */
export function shutWindow(rules: Drops, seed: number, kept: WindowKept, panes: Panes): WindowKept {
  const answer = windowAnswer(rules, seed);
  const shuts = kept.shuts + 1;
  const now = [...panes];
  for (const pane of setPanes(rules, seed, shuts)) {
    const drop = answer[pane] ?? pane;
    const from = now.indexOf(drop);
    now[from] = now[pane] ?? drop;
    now[pane] = drop;
  }
  const right = now.filter((drop, i) => drop === answer[i]).length;
  return { panes: now, shuts, right, solved: right === answer.length };
}
