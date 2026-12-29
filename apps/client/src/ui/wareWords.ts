import { AREAS, BAITS, BOBBERS, HAZARDS, RODS, type Ware } from '@fishly/content';
import type { BagView } from '@fishly/shared';
import type { WareWords } from '../scene/Wares';
import type { BagTab } from './BagPanel';
import { smallIcon } from './cameWith';
import { coinCount } from './GameWindow';

/** What a shop has. The stalls of Undersold have more, and a window of their own (`market/StallPanel.ts`). */
export type ShopWare = Exclude<Ware['kind'], 'look' | 'decor' | 'relic'>;
export const isShopWare = (kind: Ware['kind']): kind is ShopWare => kind in WARE_TABS;

/** Where in the shop each kind of thing at a stall is found. */
export const WARE_TABS: Record<ShopWare, BagTab> = {
  rod: 'rods',
  bobber: 'bobbers',
  bait: 'bait',
  gear: 'weather',
};

/** Over a rod that only stands there to be looked at: which island sells it. */
export function shownWords(id: string, bag: Pick<BagView, 'rods'> | undefined): WareWords {
  const rod = RODS.find((one) => one.id === id);
  const isOwn = bag?.rods.includes(id) === true;
  const price = document.createElement('span');
  price.className = 'price';
  const area = AREAS.find((one) => one.id === rod?.soldIn)?.name.replace(/^The /, 'the ');
  price.append(isOwn ? 'Yours' : `Sold on ${area ?? 'another island'}`);
  return { name: rod?.name ?? id, price, key: `${id} ${isOwn}` };
}

/** What the tag over a thing at a stall says: its name, and its price or that it is one's own. */
export function wareWords(
  kind: ShopWare,
  id: string,
  bag: Pick<BagView, 'rods' | 'bobbers' | 'keys'> | undefined,
): WareWords {
  const list = { rod: RODS, bobber: BOBBERS, bait: BAITS, gear: HAZARDS.gear }[kind];
  const thing = (list as readonly { id: string; name: string; price: number }[]).find(
    (one) => one.id === id,
  );
  const own = { rod: bag?.rods, bobber: bag?.bobbers, bait: undefined, gear: bag?.keys }[kind];
  const isOwn = own?.includes(id) === true;
  const price = document.createElement('span');
  price.className = 'price';
  // A bait lies in a tub: its picture says what is in it.
  const picture = kind === 'bait' ? smallIcon(id, 2) : undefined;
  price.append(...(picture ? [picture] : []), isOwn ? 'Yours' : coinCount(thing?.price ?? 0));
  return { name: thing?.name ?? id, price, key: `${id} ${isOwn}` };
}
