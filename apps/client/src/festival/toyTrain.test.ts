import { TOY_TRAIN } from '@fishly/content';
import { expect, it } from 'vitest';
import { onRing, ringLengths } from './ToyTrain';

it('goes round its rails at one speed, looking where it goes', () => {
  const lengths = ringLengths(TOY_TRAIN);
  const all = lengths.at(-1) ?? 0;
  const step = all / 200;
  for (let i = 0; i < 200; i++) {
    const here = onRing(TOY_TRAIN, lengths, i * step);
    const next = onRing(TOY_TRAIN, lengths, (i + 1) * step);
    const [dx, dz] = [next.x - here.x, next.z - here.z];
    expect(Math.hypot(dx, dz)).toBeCloseTo(step, 2);
    expect(Math.sin(here.facing) * dx + Math.cos(here.facing) * dz).toBeGreaterThan(step * 0.98);
  }
  // A car behind the start of the ring is at the end of it.
  expect(onRing(TOY_TRAIN, lengths, -1)).toEqual(onRing(TOY_TRAIN, lengths, all - 1));
});
