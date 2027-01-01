import { placeNamed, SEA } from '@fishly/content';
import { expect, it } from 'vitest';
import { smallPlace } from './look.ts';

it('has no seam in the sky of Nodaway, in its districts either', () => {
  const { x = 0, z = 0 } = placeNamed(SEA, 'nodaway') ?? {};
  for (const hour of [1, 13]) {
    for (let across = -100; across <= 100; across += 5) {
      let before: number | undefined;
      for (let along = -60; along <= 60; along += 1) {
        const here = smallPlace(hour, x + along, z + across);
        expect(here?.share, `${along}, ${across}`).toBeGreaterThan(0.9);
        expect(here?.pool).toBeDefined();
        const light = here?.look.ambient ?? 0;
        if (before !== undefined) expect(Math.abs(light - before)).toBeLessThan(0.12);
        before = light;
      }
    }
  }
});
