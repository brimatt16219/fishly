/**
 * The book of rods (task 5.62): every rod, as a shape until it is owned, with where it comes
 * from and what it has landed. All of it is from what the bag says already.
 */

import {
  AREAS,
  GUILDS,
  LARDER,
  MARKET,
  QUESTS,
  RECIPES,
  type Rod,
  SEA,
  SHOPS,
} from '@fishly/content';
import { placeAt } from '@fishly/shared';
import { earnWords } from './gear';

/** Where it is sold: at a counter that has it alone, by the counter's name and island, and else by the island. */
export function soldAt(rod: Pick<Rod, 'id' | 'soldIn'>): string {
  // The markets of the night have towns of their own.
  const stall = MARKET.stalls.find(({ wares }) =>
    wares.some(({ kind, id }) => kind === 'rod' && id === rod.id),
  );
  if (stall?.town === 'crookgable') return 'at the Blind Market of Crookgable';
  const shop = SHOPS.rodShops.find(({ rods }) => rods?.includes(rod.id));
  if (shop) {
    const isle = placeAt(SEA, shop.x, shop.z);
    return `at ${shop.name.replace(/^The /, 'the ')}${isle ? ` on ${isle.name}` : ''}`;
  }
  const area = AREAS.find(({ id }) => id === rod.soldIn)?.name.replace(/^The /, 'the ');
  return `on ${area ?? rod.soldIn}`;
}

/** Where a rod comes from, in a line. */
export function rodSource(rod: Rod): string {
  const also = rod.needs ? `. It asks: ${earnWords(rod.needs)}` : '';
  if (rod.soldIn) {
    const level = rod.level > 1 ? `, from level ${rod.level}` : '';
    const price = rod.price.toLocaleString('en-GB');
    return `Sold ${soldAt(rod)} for ${price} coins${level}${also}`;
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
