import { DARK, GOLD, ORANGE, SHADE } from '../ui/palette';
import { blank, fill, type Sprite } from '../ui/pixelArt';

const WIDE = 12;
const STOREY = 6;
const TEETH = 3;

/** One tower of a castle of sand, so many buckets high, on its bit of beach. A wrong one is another colour. */
export function towerSprite(tall: number, highest: number, isWrong = false): Sprite {
  const height = highest * STOREY + TEETH + 2;
  const sprite = blank(WIDE, height);
  const sand = isWrong ? ORANGE : GOLD;
  for (let i = 0; i < tall; i++) {
    const inset = 1 + Math.floor(i / 2);
    const top = height - 2 - (i + 1) * STOREY;
    fill(sprite, inset, top, WIDE - inset * 2, STOREY, DARK);
    fill(sprite, inset + 1, top, WIDE - inset * 2 - 2, STOREY - 1, i % 2 === 0 ? sand : SHADE);
  }
  if (tall > 0) {
    const inset = 1 + Math.floor((tall - 1) / 2);
    const top = height - 2 - tall * STOREY - TEETH;
    for (let x = inset; x < WIDE - inset; x += 3) fill(sprite, x, top, 2, TEETH, sand);
  }
  fill(sprite, 0, height - 2, WIDE, 2, SHADE);
  return sprite;
}
