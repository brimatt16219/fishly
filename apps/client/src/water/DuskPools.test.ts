import { expect, it } from 'vitest';
import { duskShine } from './DuskPools';

it('shines not at all by day, fully at night, and in flat steps between', () => {
  expect(duskShine(0)).toBe(0);
  expect(duskShine(0.3)).toBe(0);
  expect(duskShine(1)).toBe(1);
  const seen = new Set(Array.from({ length: 101 }, (_, i) => duskShine(i / 100)));
  expect(seen.size).toBe(5);
});
