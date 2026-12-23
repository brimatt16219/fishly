import { CREAM, DARK, GOLD, GREEN, LIFT, NAVY, SHADE } from './palette';
import { blank, disc, fill, type Sprite, stamp } from './pixelArt';

/** A bag with a clasp. */
export const BAG = [
  '..#####..',
  '.#.....#.',
  '#########',
  '#########',
  '####.####',
  '###...###',
  '####.####',
  '#########',
  '.#######.',
] as const;

/** A book lying open. */
export const BOOK = [
  '.##...##.',
  '#..#.#..#',
  '#.#.#.#.#',
  '#...#...#',
  '#.#.#.#.#',
  '#...#...#',
  '.###.###.',
  '....#....',
] as const;

/** A note with one corner turned down, and a mark on it. */
export const NOTE = [
  '.####.#..',
  '.####.##.',
  '.####....',
  '.#######.',
  '.###.###.',
  '.###.###.',
  '.#######.',
  '.###.###.',
  '.#######.',
] as const;

/** A chart unrolled between its two rods, with a cross on it. */
export const CHART = [
  '#########',
  '.#.....#.',
  '.#.#.#.#.',
  '.#..#..#.',
  '.#.#.#.#.',
  '.#.....#.',
  '#########',
] as const;

/** A speech bubble with three dots. */
export const CHAT = [
  '.#######.',
  '#########',
  '##.#.#.##',
  '#########',
  '.#######.',
  '..##.....',
  '..#......',
] as const;

/** A cog. */
export const GEAR = [
  '....#....',
  '.#.###.#.',
  '..#####..',
  '.##...##.',
  '###...###',
  '.##...##.',
  '..#####..',
  '.#.###.#.',
  '....#....',
] as const;

/** Interface pixels across an icon button. */
export const ICON_BUTTON_SIZE = 15;

export interface IconLook {
  /** The screen it opens is showing: the button is lit. */
  open?: boolean;
  /** Something new waits behind it, such as unread chat. */
  alert?: boolean;
  /** Drawn in gold to warn, as for a full bag. */
  warn?: boolean;
}

/** A square button with rounded corners and an icon in the middle. */
export function iconButton(icon: readonly string[], look: IconLook = {}): Sprite {
  const size = ICON_BUTTON_SIZE;
  const sprite = blank(size, size);
  fill(sprite, 1, 0, size - 2, size, DARK);
  fill(sprite, 0, 1, size, size - 2, DARK);
  fill(sprite, 2, 1, size - 4, size - 2, CREAM);
  fill(sprite, 1, 2, size - 2, size - 4, CREAM);
  fill(sprite, 2, 2, size - 4, size - 4, look.open ? GOLD : NAVY);
  stamp(sprite, icon, look.open ? DARK : look.warn ? GOLD : CREAM);
  if (look.alert) {
    fill(sprite, size - 5, 0, 5, 5, DARK);
    fill(sprite, size - 4, 1, 3, 3, GOLD);
  }
  return sprite;
}

/** A coin, for the money line. */
export function coin(): Sprite {
  const sprite = disc(7, GOLD, DARK);
  fill(sprite, 3, 2, 1, 3, SHADE);
  return sprite;
}

/** Interface pixels across the XP bar. */
export const XP_BAR_WIDTH = 36;

/** A bar filled the given share of the way, 0 to 1. */
export function xpBar(share: number): Sprite {
  const sprite = blank(XP_BAR_WIDTH, 5);
  fill(sprite, 0, 0, XP_BAR_WIDTH, 5, DARK);
  fill(sprite, 1, 1, XP_BAR_WIDTH - 2, 3, LIFT);
  const filled = Math.round(Math.max(0, Math.min(1, share)) * (XP_BAR_WIDTH - 2));
  fill(sprite, 1, 1, filled, 3, GREEN);
  return sprite;
}
