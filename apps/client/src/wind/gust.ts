/**
 * The shape of the wind. Gusts are bands of stronger wind that travel
 * downwind across the world, with wavy fronts so they do not look ruled.
 *
 * The numbers here are used twice: by `gustAt` for game code, and by the
 * shader in `Wind.ts`, so what the game knows matches what is drawn.
 */

/** Gust bands are this far apart, in metres. */
export const GUST_SPACING = 16;
/** How fast gusts travel downwind, in metres a second. */
export const GUST_SPEED = 4.5;
/** How wavy the front of a gust is. */
export const GUST_WOBBLE = 1.2;
export const GUST_WOBBLE_SPACING = 12;
export const GUST_WOBBLE_RATE = 0.3;
/** Even between gusts the wind keeps this share of its strength. */
export const GUST_FLOOR = 0.3;

/**
 * How hard the wind blows at a spot, from `GUST_FLOOR` between gusts to 1 in
 * the middle of one. Multiply by the wind's strength for the real push.
 *
 * `directionX` and `directionZ` are the way the wind blows, as a unit vector.
 */
export function gustAt(
  x: number,
  z: number,
  seconds: number,
  directionX: number,
  directionZ: number,
): number {
  const along = x * directionX + z * directionZ;
  const across = x * -directionZ + z * directionX;
  const wobble =
    Math.sin((across * Math.PI * 2) / GUST_WOBBLE_SPACING + seconds * GUST_WOBBLE_RATE) *
    GUST_WOBBLE;
  const wave = Math.sin(((along - seconds * GUST_SPEED) * Math.PI * 2) / GUST_SPACING + wobble);
  return GUST_FLOOR + (1 - GUST_FLOOR) * (0.5 + 0.5 * wave);
}
