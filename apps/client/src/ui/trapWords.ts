import { AREAS, BAITS, TRAPS } from '@fishly/content';
import type { NetProblem, TrapProblem, TrapView } from '@fishly/shared';

/** What the page says about traps and nets. */

export const TRAP_PROBLEMS: Readonly<Record<TrapProblem, string>> = {
  away: 'Stand closer to the trap.',
  moving: 'Wait for the boat to stop.',
  fishing: 'Bring your line in first.',
  water: 'Face open water to set a trap.',
  apart: 'Too near your other trap.',
  hook: 'Your other trap hangs on that hook.',
  places: 'All your trap places are taken.',
  bag: 'Your bag is full. Sell some fish first.',
  empty: 'Nothing in it yet.',
  fish: 'There are fish in it. Empty it first.',
  bait: 'You have none of that bait.',
  trading: 'Finish your trade first.',
  unknown: 'That is not here any more.',
};

export const NET_PROBLEMS: Readonly<Record<NetProblem, string>> = {
  helm: 'Take the helm of your own boat first.',
  still: 'The boat must be under way to tow a net.',
  shoal: 'A net needs a shoal. Look for gulls.',
  done: 'You have hauled this shoal already.',
  bag: 'Your bag is full. Sell some fish first.',
  net: 'No net is ready.',
  trading: 'Finish your trade first.',
  unknown: 'You do not have that net.',
};

export const trapName = (kindId: string): string =>
  TRAPS.kinds.find(({ id }) => id === kindId)?.name ?? 'Trap';

/** The water a trap lies in, such as "Harbour". */
export const waterName = ({ area, habitat }: Pick<TrapView, 'area' | 'habitat'>): string =>
  AREAS.find(({ id }) => id === area)?.habitats.find(({ id }) => id === habitat)?.name ?? 'Water';

/** How a trap stands: when the next fish comes, and its bait. */
export function trapLines(trap: TrapView, minutes: number | undefined): string[] {
  if (trap.lost) return ['There is no water there any more.'];
  const bait = BAITS.find(({ id }) => id === trap.baitId)?.name;
  return [
    `${waterName(trap)}: ${minutes === undefined ? 'full' : `next fish in ${minutes} min`}`,
    bait ? `${bait}, ${trap.baitLeft} left` : 'No bait',
  ];
}

/** The button beside traps with fish in them. */
export function emptyLabel(near: readonly TrapView[]): string {
  const fish = near.reduce((sum, one) => sum + one.fish, 0);
  return near.length > 1 ? `Empty all (${fish})` : `Empty trap (${fish})`;
}

/** Said on coming back to the game, when something waits. */
export function waitingWords(traps: readonly TrapView[]): string | undefined {
  const fish = traps.reduce((sum, one) => sum + one.fish, 0);
  if (fish === 0) return undefined;
  const places = [...new Set(traps.filter((one) => one.fish > 0).map(waterName))];
  const where = places.length > 2 ? `${places.length} waters` : `the ${places.join(' and the ')}`;
  return `${fish} fish ${fish === 1 ? 'waits' : 'wait'} in your traps, in ${where}.`;
}
