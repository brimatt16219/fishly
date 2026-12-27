import { BOAT_ACTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { SHAPES } from '../effects/sparkShapes';
import { ACT_SECONDS, leanOf } from './acts';

describe('what each boat alone does', () => {
  it('ends as it began, whatever the hull does', () => {
    for (const { moves } of Object.values(BOAT_ACTS)) {
      for (const since of [-1, 0, ACT_SECONDS, Number.POSITIVE_INFINITY]) {
        expect(leanOf(moves, since)).toEqual({ y: 0, turn: 0, pitch: 0, roll: 0 });
      }
      // Nearly a whole turn is nearly none: it never jumps back at the end.
      const late = leanOf(moves, ACT_SECONDS - 0.001);
      expect(Math.abs(Math.sin(late.turn / 2))).toBeLessThan(0.01);
      expect(Math.abs(late.roll) + Math.abs(late.pitch) + Math.abs(late.y)).toBeLessThan(0.01);
    }
  });

  it('throws only shapes that are drawn', () => {
    const known: readonly string[] = SHAPES;
    for (const { throws } of Object.values(BOAT_ACTS)) expect(known).toContain(throws.shape);
  });
});
