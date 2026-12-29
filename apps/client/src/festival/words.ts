import { AQUARIUM, BAITS, type DailyGift, type FestivalStep, FISH, PARTS } from '@fishly/content';
import type { DailyProblem, FestivalProblem } from '@fishly/shared';
import { MARKET_PROBLEMS, wareName } from '../market/words';
import { TRADE_PROBLEMS } from '../ui/tradeWords';

/** Why nothing came of it, as the page says it. */
export const FESTIVAL_PROBLEMS: Readonly<Record<FestivalProblem, string>> = {
  ...MARKET_PROBLEMS,
  changed: 'They have just packed up.',
  unknown: 'There is no such thing here.',
  over: 'It is over for this year.',
  // Each festival has words of its own for this one.
  sand: 'You have nothing to put to it. Land a fish here first.',
  stands: 'It is done. Let it stand a while.',
  opened: 'That one is open.',
  tomorrow: 'There is one for each day so far. The next is for tomorrow.',
  passed: 'It has been all round today. They will not speak tomorrow either.',
  other: 'This one did not ask for it. Not from them.',
  miscounted: 'Something behind it coughs. That was not how many it knocked.',
};

export const DAILY_PROBLEMS: Readonly<Record<DailyProblem, string>> = {
  ...TRADE_PROBLEMS,
  far: 'They are too far off for that.',
  theirs: 'They cannot take anything now.',
  unknown: 'That cannot be given away.',
  had: 'You have had what there was today.',
  alone: 'There is something here for two. Bring somebody.',
  away: 'You are too far off for that.',
  friend: 'You give things to a friend of a week or more.',
  given: 'You have given something today. Tomorrow you may again.',
  trading: 'Finish your trade first.',
};

/** "Knock, knock, knock." */
export const knockWords = (times: number): string =>
  `Knock${', knock'.repeat(Math.max(0, times - 1))}.`;

const number = (value: number): string => value.toLocaleString('en-GB');
export const baitName = (id: string): string => BAITS.find((bait) => bait.id === id)?.name ?? id;
const partName = (id: string): string => PARTS.find((part) => part.id === id)?.name ?? id;

/** What was given: "Dock Sprat", or "10 Lugworm". */
export const givenWords = (kind: 'fish' | 'bait', what: string, count: number): string =>
  kind === 'fish'
    ? (FISH.find(({ id }) => id === what)?.name ?? 'a fish')
    : `${count} ${baitName(what)}`;

/** What is in one of the seven, each thing in a few words. */
export function giftWords(
  coins: number,
  bait: DailyGift['bait'],
  parts: DailyGift['parts'] = {},
): string[] {
  return [
    ...(coins > 0 ? [`${number(coins)} coins`] : []),
    ...(bait && bait.count > 0 ? [`${bait.count} ${baitName(bait.id)}`] : []),
    ...Object.entries(parts)
      .filter(([, count]) => count > 0)
      .map(([id, count]) => `${count} ${partName(id)}`),
  ];
}

/** Where something that came with a day of help waits for whoever earned it. */
export const STEP_WAITS: Readonly<Record<FestivalStep['kind'], string>> = {
  decor: 'It waits in your aquarium hall',
  bobber: 'It is in your bag, with the bobbers',
  look: 'It hangs at the Last Peg, on the market street',
};

export const stepName = ({ kind, id }: Pick<FestivalStep, 'kind' | 'id'>): string =>
  kind === 'decor'
    ? (AQUARIUM.decor.find((decor) => decor.id === id)?.name ?? id)
    : wareName({ kind, id });

const MONTHS = [
  ...['January', 'February', 'March', 'April', 'May', 'June', 'July'],
  ...['August', 'September', 'October', 'November', 'December'],
];
export const dayWords = ({ month, day }: { month: number; day: number }): string =>
  `${day} ${MONTHS[month - 1]}`;

/** So long still, by the largest of days, hours or minutes. */
export function stillWords(seconds: number): string {
  const [size, unit] =
    seconds >= 2 * 86_400
      ? [86_400, 'day']
      : seconds >= 2 * 3_600
        ? [3_600, 'hour']
        : [60, 'minute'];
  const count = Math.max(1, Math.floor(seconds / Number(size)));
  return `${count} ${unit}${count === 1 ? '' : 's'}`;
}
