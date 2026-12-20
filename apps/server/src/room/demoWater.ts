/**
 * Which water a spot is in on the demo island, until Lanternquay's fishing
 * spots are laid out (task 1.12). The dock runs out to sea along x = 2: the
 * water beside it is the harbour, east of it lie the rocks under the
 * lighthouse, and the rest is the shallows off the beach.
 */
export function demoHabitat(x: number, z: number): string {
  if (x > 9) return 'rocks';
  if (z >= 6 && Math.abs(x - 2) <= 7) return 'harbour';
  return 'shallows';
}
