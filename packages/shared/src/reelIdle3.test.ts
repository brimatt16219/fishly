import { expect, it } from 'vitest';
import { idleRods, landedIdle } from './reelIdle.ts';

it.each(idleRods(2))(
  'fish are almost never landed on the $name by a player who does not steer',
  (rod) => {
    expect(landedIdle(rod)).toEqual([]);
  },
);
