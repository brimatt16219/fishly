import { type CellPicture, cellCanvas } from './cellPictures';
import { shortNumber } from './cellWords';
import { spriteCanvas } from './GameWindow';
import { GEAR_COLORS, gearIcon } from './gearIcons';

/** What a quest or a favour pays. */
export interface Pay {
  coins: number;
  xp: number;
  bait?: { id: string; count: number } | undefined;
}

/** Pictures with their numbers, side by side: coins, XP, bait, and then the thing that comes with them. */
export function payStrip(
  { coins, xp, bait }: Pay,
  things: readonly (HTMLElement | undefined)[],
  words: string,
): HTMLElement {
  const strip = document.createElement('span');
  strip.className = 'pay';
  // Read out as the words it stands for.
  strip.setAttribute('role', 'img');
  strip.setAttribute('aria-label', words);
  const add = (picture: HTMLElement | undefined, count?: number): void => {
    if (!picture) return;
    const one = document.createElement('span');
    one.append(picture, ...(count === undefined ? [] : [shortNumber(count)]));
    strip.append(one);
  };
  const mark = (picture: CellPicture): HTMLElement => cellCanvas(picture);
  if (coins > 0) add(mark('coin'), coins);
  if (xp > 0) add(mark('xp'), xp);
  if (bait && bait.count > 0) {
    const sprite = gearIcon(bait.id);
    add(sprite && spriteCanvas(sprite, GEAR_COLORS, 2), bait.count);
  }
  for (const thing of things) add(thing);
  return strip;
}
