/**
 * Chooses how the low-resolution picture maps onto the screen.
 *
 * The world is drawn small and scaled up by a whole number so every game pixel
 * is the same size on screen. See docs/rendering.md, "Starting values".
 */

/** Extra game pixels on each side, so the picture can shift by part of a pixel. */
export const PAD = 1;

const SHORT_SIDE_MIN = 220;
const SHORT_SIDE_MAX = 400;
const LANDSCAPE_TARGET = 360;
const PORTRAIT_TARGET = 240;

export interface InternalSize {
  /** Screen pixels per game pixel. Always a whole number. */
  scale: number;
  /** Width of the low-resolution picture, including padding. */
  width: number;
  /** Height of the low-resolution picture, including padding. */
  height: number;
}

/** Whole-number scale that puts the short side between 220 and 400 game pixels. */
export function chooseScale(deviceWidth: number, deviceHeight: number): number {
  const short = Math.min(deviceWidth, deviceHeight);
  const target = deviceWidth >= deviceHeight ? LANDSCAPE_TARGET : PORTRAIT_TARGET;
  let scale = Math.max(1, Math.round(short / target));
  while (scale > 1 && short / scale < SHORT_SIDE_MIN) scale--;
  while (short / scale > SHORT_SIDE_MAX) scale++;
  return scale;
}

/**
 * The scale of the wider view a boat is steered in: the smallest whole number
 * that draws no more than `most` times the pixels of the usual view. With only
 * 1 left below the usual scale there is none, as pixels of the screen's own
 * size are no pixel art; such a screen sees the most of all in its usual view.
 */
export function chooseWideScale(usual: number, most: number): number {
  let scale = usual;
  while (scale > 2 && (usual / (scale - 1)) ** 2 <= most) scale--;
  return scale;
}

export function chooseInternalSize(
  deviceWidth: number,
  deviceHeight: number,
  scale = chooseScale(deviceWidth, deviceHeight),
): InternalSize {
  return {
    scale,
    width: Math.ceil(deviceWidth / scale) + PAD * 2,
    height: Math.ceil(deviceHeight / scale) + PAD * 2,
  };
}

/** An interface pixel is about this many screen points across. */
const INTERFACE_POINTS = 3;

/**
 * How many screen pixels one interface pixel covers: always a whole number,
 * and close to three screen points, so buttons are the same size in the hand
 * on any screen. Interface pixels are larger than the world's on purpose:
 * icons stay readable and buttons are easy to hit.
 */
export function chooseInterfacePixel(devicePixelRatio: number, points = INTERFACE_POINTS): number {
  if (!(devicePixelRatio > 0)) return points;
  return Math.max(1, Math.round(points * devicePixelRatio));
}
