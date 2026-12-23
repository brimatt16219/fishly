import { ALTAR, AQUARIUM, AREAS, BAITS, BOBBERS, FISH, LOOKS, WEEK } from '@fishly/content';
import type { WeekPrize, WeekProblem, WeekTask, WeekView } from '@fishly/shared';
import { KEPT_SPACE } from './keptSpace';
import { stockList } from './pouchWords';

/** What the page says about the Tide Table. */

export const WEEK_PROBLEMS: Readonly<Record<WeekProblem, string>> = {
  level: `The Tide Table is for anglers of level ${WEEK.level}.`,
  done: 'That one is done already.',
  swaps: 'No swaps are left this week.',
  none: 'There is nothing else to swap it for.',
  changed: 'That job is not there any more.',
  unknown: 'That did not work. Try again.',
};

const number = (count: number): string => count.toLocaleString('en-GB');

/** A water, written area/habitat, as "the Harbour, Lanternquay"; or a fish by its name. */
function aboutWords(about: string | null): string {
  if (about === null) return '';
  const [areaId, habitatId] = about.split('/');
  const area = AREAS.find(({ id }) => id === areaId);
  const habitat = area?.habitats.find(({ id }) => id === habitatId);
  if (area && habitat) return `${habitat.name}, ${area.name}`;
  return FISH.find(({ id }) => id === about)?.name ?? about;
}

/** Such as "Land 80 fish". */
export function taskWords({
  kindId,
  about,
  goal,
}: Pick<WeekTask, 'kindId' | 'about' | 'goal'>): string {
  const kind = WEEK.kinds.find(({ id }) => id === kindId);
  return (kind?.words ?? 'A job that is no more')
    .replace('{n}', number(goal))
    .replace('{x}', aboutWords(about));
}

/** Such as "12 of 80". One that is done once has no count. */
export const countWords = ({ count, goal }: { count: number; goal: number }): string =>
  goal === 1 ? 'Not yet' : `${number(count)} of ${number(goal)}`;

/** When a new table comes: in days, and in hours on the last. Never in seconds. */
export function newInWords(secondsLeft: number): string {
  const days = Math.floor(secondsLeft / 86_400);
  if (days > 0) return `New in ${days + 1}${KEPT_SPACE}days`;
  const hours = Math.ceil(secondsLeft / 3600);
  return hours > 1 ? `New in ${hours}${KEPT_SPACE}hours` : 'New within the hour';
}

/** What a prize is, before it is given: "Bait for 60 coins". */
export function prizeRule(tasks: number, level: number): string {
  const rule = WEEK.prizes.find((one) => one.tasks === tasks);
  if (!rule) return '';
  const { bait, relic, parts, card } = rule;
  return [
    ...(bait ? [`bait for ${bait} coins`] : []),
    ...(relic && level >= relic.level ? ['a Clay Relic'] : []),
    ...(parts && card ? [`${parts} of the part you have fewest of`] : []),
    ...(parts && !card ? [`${parts} parts`] : []),
    ...(card ? ['a card'] : []),
  ].join(', ');
}

/** What a prize was. */
export const prizeGot = ({ bait = {}, stock = {}, card }: WeekPrize): string =>
  [
    ...Object.entries(bait).map(
      ([id, count]) => `${count} ${BAITS.find((one) => one.id === id)?.name ?? id}`,
    ),
    ...stockList(stock),
    ...(card ? ['a card'] : []),
  ].join(', ');

/** Said the moment a job is done. */
export function doneWords(task: WeekTask, done: number, prize: WeekPrize | undefined): string {
  const pays = `${number(task.coins)} coins, ${number(task.xp)} XP`;
  const words = `Tide Table: ${taskWords(task)}. ${pays}.`;
  return prize ? `${words} ${done} done: ${prizeGot(prize)}.` : words;
}

/** Everything that cards earn, by how many it takes. */
export const cardPrizes: readonly { cards: number; name: string }[] = [
  ...AQUARIUM.decor,
  ...BOBBERS,
  ...Object.values(LOOKS.styles).flat(),
]
  .flatMap(({ name, ...one }) => {
    const earn = 'earn' in one ? one.earn : undefined;
    return earn?.by === 'cards' ? [{ cards: earn.cards, name }] : [];
  })
  .sort((a, b) => a.cards - b.cards);

/** Such as "2 cards. At 3: Tide Dial". */
export function cardWords(cards: number): string {
  const have = `${number(cards)} card${cards === 1 ? '' : 's'}`;
  const next = cardPrizes.find((one) => one.cards > cards);
  return next ? `${have}. At ${next.cards}: ${next.name}` : have;
}

export const doneCount = ({ tasks }: Pick<WeekView, 'tasks'>): number =>
  tasks.filter(({ count, goal }) => count >= goal).length;

/** The names of the three groups, over the jobs of each. */
export const GROUP_NAMES = { line: 'On the line', where: 'Where and when', else: 'Anything else' };

export const groupOf = (kindId: string): keyof typeof GROUP_NAMES =>
  WEEK.kinds.find(({ id }) => id === kindId)?.group ?? 'else';

/** What a job about the altar needs to be told besides. */
export const altarHint = (kindId: string): string[] =>
  kindId === 'draw' ? [`Under Tidelight Knoll, from dusk to dawn, level ${ALTAR.level}`] : [];
