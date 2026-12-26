/**
 * The book of rods (task 5.62): every rod, as a shape until it is owned, with where it comes
 * from and what it has landed. All of it is from what the bag says already.
 */

import { AREAS, GUILDS, LARDER, QUESTS, RECIPES, type Rod } from '@fishly/content';
import { earnWords } from './gear';

/** Where a rod comes from, in a line. */
export function rodSource(rod: Rod): string {
  const also = rod.needs ? `. It asks: ${earnWords(rod.needs)}` : '';
  if (rod.soldIn) {
    const area = AREAS.find(({ id }) => id === rod.soldIn)?.name ?? rod.soldIn;
    const level = rod.level > 1 ? `, from level ${rod.level}` : '';
    const price = rod.price.toLocaleString('en-GB');
    return `Sold on ${area} for ${price} coins${level}${also}`;
  }
  if (rod.earn) return `${earnWords(rod.earn)}${also}`;
  const quest = QUESTS.find(({ prize }) => prize.rod === rod.id);
  if (quest) return `A prize of the quest "${quest.name}"${also}`;
  if (RECIPES.some(({ makes }) => makes.kind === 'rod' && makes.id === rod.id)) {
    return `Made at a workbench${also}`;
  }
  if (rod.id === LARDER.rod) return `From the larder, when it is full enough${also}`;
  if (GUILDS.gear.some(({ id }) => id === rod.id)) return `From your guild${also}`;
  if (rod.price === 0 && rod.level <= 1) return 'Yours from the first day';
  return `Somebody hands it over, when the time comes${also}`;
}
