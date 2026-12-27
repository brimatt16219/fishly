import {
  AREAS,
  type AreaId,
  CLAMS,
  FISH,
  GEMS,
  PARTS,
  type Part,
  RELICS,
  type Relic,
  STOCK,
} from '@fishly/content';
import { type PouchView, sureWithin } from '@fishly/shared';

/** What the page says about crafting parts and relics. */

const number = (count: number): string => count.toLocaleString('en-GB');

export const areaName = (id: AreaId): string => AREAS.find((area) => area.id === id)?.name ?? id;

/** A part or a relic, by its id. */
export const thingInPouch = (id: string): Part | Relic | undefined =>
  PARTS.find((part) => part.id === id) ?? RELICS.find((relic) => relic.id === id);

export const isRelic = (id: string): boolean => RELICS.some((relic) => relic.id === id);

/** Such as "2 Copper Nail". */
export const stockList = (stock: Readonly<Record<string, number>>): string[] =>
  Object.entries(stock)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => `${number(count)} ${thingInPouch(id)?.name ?? id}`);

/** How often one comes up, and by what: "How often" and "how long at most" stand on lines of their own. */
export function comesFrom(
  thing: Part | Relic,
  { since }: Pick<PouchView, 'since'>,
  level: number,
  caught: (fishId: string) => boolean,
): string[] {
  if ('drop' in thing) {
    const { every, level: from = 1 } = thing.drop;
    if (level < from) return [`Comes up beside fish from level ${from}`];
    return [
      `About 1 in ${number(every)} fish, anywhere`,
      `Sure within ${number(sureWithin(every, since[thing.id] ?? 0, STOCK))} more`,
    ];
  }
  const { from, area } = thing;
  if (from.by === 'boss') return [`${from.count} for every win over a great spirit`];
  if (from.by === 'pit') return ['Dug up on Old Daylight, one a day, or two with few holes'];
  if (from.by === 'clam') {
    const { chance = 0 } = CLAMS.pearls.find(({ pearl }) => pearl === thing.id) ?? {};
    const isBest = CLAMS.pearls.at(-1)?.pearl === thing.id;
    return [
      `Out of the ${CLAMS.clams.length} clams of Coral Steps, one a day from each`,
      `About 1 in ${Math.round(1 / chance)} pearls${isBest ? `, and sure within ${CLAMS.by}` : ''}`,
    ];
  }
  if (from.by === 'seam') {
    const { length } = GEMS.seams.filter(({ gem }) => gem === thing.id);
    return [`Chipped from cave walls, one a day at each of ${length} seams`];
  }
  const start = from.level ?? STOCK.level;
  if (level < start) return [`Comes up beside fish from level ${start}`];
  const sure = sureWithin(from.every, since[thing.id] ?? 0, STOCK);
  if (from.by === 'area') {
    const place = area === 'open-sea' ? `the ${areaName(area)}` : areaName(area);
    return [`About 1 in ${from.every} fish of ${place}`, `Sure within ${sure} more`];
  }
  const met = from.fish.filter(caught).map((id) => FISH.find((fish) => fish.id === id)?.name ?? id);
  const unmet = from.fish.length - met.length;
  const others = unmet === 0 ? [] : [`${unmet} fish you have not met`];
  const all = [...met, ...others];
  const listed = all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`;
  return [`About 1 in ${from.every} beside ${listed}`, `Sure within ${sure} more of them`];
}

/** Parts that a fish carries, for its page in the book, such as "Carries Brass Scale, 1 in 3". */
export const carriedWords = (fishId: string): string[] =>
  PARTS.flatMap(({ name, from }) =>
    from.by === 'species' && from.fish.includes(fishId)
      ? [`Carries ${name}, 1 in ${from.every}`]
      : [],
  );
