import { CREAM, GOLD, MUTED, NAVY, ORANGE } from '../ui/palette';
import { blank, fill, type Sprite } from '../ui/pixelArt';

/** A lantern, hung by its ring: its glass is what fills. */
const FRAME = [
  '....##....',
  '...#..#...',
  '..######..',
  '.########.',
  '.#......#.',
  '.#......#.',
  '.#......#.',
  '.#......#.',
  '.#......#.',
  '.#......#.',
  '.########.',
  '..######..',
] as const;

/** The lantern of Frostspire Reach as full of oil as it is, or burning. */
export function drawOil(share: number, burns: boolean): Sprite {
  const sprite = blank(10, 12);
  fill(sprite, 2, 4, 6, 6, burns ? GOLD : NAVY);
  const full = Math.round(Math.min(1, share) * 6);
  if (!burns && full > 0) fill(sprite, 2, 10 - full, 6, full, share >= 1 ? GOLD : ORANGE);
  if (burns) fill(sprite, 4, 5, 2, 4, CREAM);
  const color = burns || share >= 1 ? GOLD : MUTED;
  FRAME.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '#') sprite.cells[y * sprite.width + x] = color;
    }
  });
  return sprite;
}
