import { chooseInterfacePixel } from '../render/resolution';
import { FONTS } from './fonts';
import { textPoints } from './interfaceFont';
import { DARK, GOLD, NAVY, PALETTE } from './palette';
import { blank, fill, paint, type Sprite } from './pixelArt';
import { CAP_HEIGHT, drawText, measureText } from './pixelFont';

/**
 * Words stamped at a slant in a gold frame, such as the one on the card of a
 * fish new to the book. The browser would turn them by smearing their pixels,
 * so they are drawn: every few columns the frame steps up by one, and so do
 * the letters, each as a whole.
 */

/** Columns that stay level before the next step up. */
const LEVEL = 10;
/** Pixels between the frame's line and the words, at the sides and above and below. */
const ASIDE = 4;
const ABOVE = 3;

/** A picture leaning up to its right, a pixel at a time. */
export function leaning(straight: Sprite, level = LEVEL): Sprite {
  const { width, height, cells } = straight;
  const rise = Math.floor((width - 1) / level);
  const sprite = blank(width, height + rise);
  for (let x = 0; x < width; x++) {
    const down = rise - Math.floor(x / level);
    for (let y = 0; y < height; y++) {
      sprite.cells[(y + down) * width + x] = cells[y * width + x] ?? 0;
    }
  }
  return sprite;
}

export function stampOf(words: string): Sprite {
  const [font] = FONTS;
  if (!font) throw new Error('There is no font to stamp with');
  const width = measureText(font, words) + (ASIDE + 2) * 2;
  // A tail, as on a p, hangs into the room below the line.
  const height = CAP_HEIGHT + (ABOVE + 2) * 2;
  const frame = blank(width, height);
  fill(frame, 0, 0, width, height, DARK);
  fill(frame, 1, 1, width - 2, height - 2, GOLD);
  fill(frame, 2, 2, width - 4, height - 4, NAVY);
  const sprite = leaning(frame);
  const rise = sprite.height - height;
  let left = ASIDE + 2;
  for (const letter of words) {
    const wide = measureText(font, letter);
    const up = Math.floor((left + wide / 2) / LEVEL);
    drawText(sprite, font, letter, left, ABOVE + 2 + rise - up, GOLD);
    left += wide + font.gap;
  }
  return sprite;
}

/** Puts a stamp on a canvas, as large as the text round it. A screen reader reads its words. */
export function paintStamp(canvas: HTMLCanvasElement, words: string): void {
  const ratio = window.devicePixelRatio;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', words);
  paint(canvas, stampOf(words), PALETTE, chooseInterfacePixel(ratio, textPoints()), ratio);
}
