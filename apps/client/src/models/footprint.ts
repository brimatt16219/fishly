import type { ModelEntry, Placement } from './ModelLibrary';

/**
 * Says whether a spot on the ground is under any of a list of placed models,
 * going by the box each model fits in. It is how grass knows not to grow
 * through a floor or a paving stone, without testing every blade against
 * every triangle in the scene.
 *
 * `share` says how much of a model's box counts, from 0 to 1: a tree takes
 * up far less ground than its crown is wide.
 */
export function footprints(
  placements: readonly Placement[],
  entryOf: (name: string) => ModelEntry,
  share: (entry: ModelEntry) => number = () => 1,
): (x: number, z: number) => boolean {
  const boxes = placements.map((spot) => {
    const entry = entryOf(spot.model);
    const version = entry.variants[(spot.variant ?? 0) % entry.variants.length];
    if (!version) throw new Error(`Model ${spot.model} has no versions`);
    const part = share(entry);
    const turn = spot.turn ?? 0;
    return {
      x: spot.x,
      z: spot.z,
      cos: Math.cos(turn),
      sin: Math.sin(turn),
      scale: spot.scale ?? 1,
      minX: version.min[0] * part,
      maxX: version.max[0] * part,
      minZ: version.min[2] * part,
      maxZ: version.max[2] * part,
    };
  });
  // Each box is filed under every 4 m square it may reach into, so a spot is
  // only tested against the few boxes near it.
  const SQUARE = 4;
  const squares = new Map<string, typeof boxes>();
  for (const box of boxes) {
    const reach = Math.max(-box.minX, box.maxX, -box.minZ, box.maxZ, 0) * Math.SQRT2 * box.scale;
    for (
      let i = Math.floor((box.x - reach) / SQUARE);
      i <= Math.floor((box.x + reach) / SQUARE);
      i++
    ) {
      for (
        let j = Math.floor((box.z - reach) / SQUARE);
        j <= Math.floor((box.z + reach) / SQUARE);
        j++
      ) {
        const list = squares.get(`${i},${j}`) ?? [];
        list.push(box);
        squares.set(`${i},${j}`, list);
      }
    }
  }
  return (x, z) =>
    (squares.get(`${Math.floor(x / SQUARE)},${Math.floor(z / SQUARE)}`) ?? []).some((box) => {
      // The spot as the model sees it: moved, turned back and scaled back.
      const dx = (x - box.x) / box.scale;
      const dz = (z - box.z) / box.scale;
      const localX = dx * box.cos - dz * box.sin;
      const localZ = dx * box.sin + dz * box.cos;
      return localX >= box.minX && localX <= box.maxX && localZ >= box.minZ && localZ <= box.maxZ;
    });
}
