import shape from './places/slagwaterCut.json' with { type: 'json' };
import { inCut, SLAGWATER_CUT } from './places/slagwaterCut.ts';
import type { CrustCrack, CrustRules } from './slagwaterTypes.ts';

const radians = (degrees: number): number => (degrees * Math.PI) / 180;
const { small, grin, cracks, runnels } = shape;

/** Where slag runs off the edge of the path, a little way out over the sea. */
const drip = (at: number) => {
  const [x = 0, z = 0] = runnels[at] ?? [];
  return inCut(x, z + 1.3);
};

const all: CrustCrack[] = [
  ...cracks.map(
    ({ id, x, z, turn, first }): CrustCrack => ({
      id,
      ...inCut(x, z),
      turn: radians(turn + 45),
      ...small,
      bend: 0,
      first,
      kind: 'small',
    }),
  ),
  // The long one. It smiles, and it does not do it often.
  {
    id: 'grin',
    ...inCut(grin.x, grin.z),
    turn: radians(grin.turn + 45),
    long: grin.long,
    wide: grin.wide,
    bend: grin.bend,
    first: 2,
    kind: 'grin',
  },
];

/**
 * How the crust of Slagwater Cut parts and shuts. Eight small cracks open one
 * after another, so that from anywhere on the path one of them is always open
 * or about to be; the Grin opens four times a day.
 */
export const CRUST: CrustRules = {
  place: SLAGWATER_CUT.sea.id,
  area: SLAGWATER_CUT.area,
  habitat: 'red-cracks',
  beats: {
    small: { every: 3, open: 1.2, dulls: 0.25, glows: 0.25, habitat: 'red-cracks' },
    grin: { every: 6, open: 1.5, dulls: 0.4, glows: 0.5, habitat: 'the-grin' },
  },
  cracks: all,
  covered: 'The crust is shut there. Cast into a crack that is open.',
  shuts: 'The crust shut, and your line is in. Your bait is still on it.',
  drips: {
    spots: [drip(0), drip(2), drip(1), drip(3)],
    every: 1,
    warm: 0.8,
    radius: 2.6,
    wait: 0.65,
  },
};
