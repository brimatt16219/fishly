import { PETS, SEA_MAP } from '@fishly/content';
import { expect, it } from 'vitest';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);

it('the goat of Kitehook Bluff waits where one can stand, each of the three times', () => {
  const goat = PETS.kinds.find(({ id }) => id === 'goat');
  const spots = goat?.meets && 'spots' in goat.meets ? goat.meets.spots : [];
  expect(spots).toHaveLength(3);
  for (const { x, z } of spots) {
    expect(walk.fits(x, z), `${x}, ${z}`).toBe(true);
    expect(walk.poolAt(x, z), `${x}, ${z}`).toBeUndefined();
  }
  for (const [i, to] of spots.entries()) {
    const from = spots[i - 1];
    if (from) expect(walk.route(from, to), `to ${to.x}, ${to.z}`).toBeDefined();
  }
});
