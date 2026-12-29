import type { Corner } from '@fishly/content';

/** Water is looked for on a net this wide, in metres. */
const NET = 2;
/** Room for the waves, which throw a reflection a little to the side, and for how wide a thing is. */
const SPARE = 4;

function within(outline: readonly Corner[], x: number, z: number): boolean {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, zi] = outline[i] ?? [0, 0];
    const [xj, zj] = outline[j] ?? [0, 0];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * Which things of an island its water can never mirror. The camera has no
 * perspective, so what the water at a spot mirrors stands behind that spot, and
 * the farther behind it the higher it is: a barrel ten metres from any shore is
 * in no reflection at all. Leaving such things out of the mirrored picture
 * changes nothing in it, and spares half of its work in a town.
 *
 * `land` lies over the sea, but for the `ponds` in it. `flat` is how far back
 * the camera's look goes for each metre it goes down.
 */
export function neverMirrored(
  land: readonly (readonly Corner[])[],
  ponds: readonly (readonly Corner[])[],
  flat: number,
): (x: number, z: number, top: number) => boolean {
  const wet = new Map<number, boolean>();
  const isWet = (i: number, j: number): boolean => {
    const key = i * 100_003 + j;
    let known = wet.get(key);
    if (known === undefined) {
      const [x, z] = [i * NET, j * NET];
      known =
        !land.some((outline) => within(outline, x, z)) ||
        ponds.some((outline) => within(outline, x, z));
      wet.set(key, known);
    }
    return known;
  };
  return (x, z, top) => {
    const reach = Math.max(0, top) * flat + SPARE;
    const cells = Math.ceil(reach / NET);
    const [mi, mj] = [Math.round(x / NET), Math.round(z / NET)];
    for (let i = -cells; i <= cells; i++) {
      for (let j = -cells; j <= cells; j++) {
        if (Math.hypot(i, j) * NET <= reach && isWet(mi + i, mj + j)) return false;
      }
    }
    return true;
  };
}
