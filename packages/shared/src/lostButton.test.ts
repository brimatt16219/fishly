import { CRAB_HIDDEN, FIRST_BOTTLE, LOST_BUTTON, SEA_MAP } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { byButton, nextButton } from './lostButton.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);

describe('the button of a giant', () => {
  it('rolls to every spot, and never twice to the same', () => {
    const { spots } = LOST_BUTTON;
    const last = spots[0]?.id;
    const rolled = Array.from(
      { length: 200 },
      (_, i) => nextButton(LOST_BUTTON, i / 200, last)?.id,
    );
    expect(new Set(rolled).size).toBe(spots.length - 1);
    expect(rolled).not.toContain(last);
    expect(nextButton(LOST_BUTTON, 1)).toBe(spots.at(-1));
  });

  it('lies where somebody can stand right by it', () => {
    for (const spot of LOST_BUTTON.spots) {
      expect(walk.fits(spot.x, spot.z), spot.id).toBe(true);
      expect(byButton(LOST_BUTTON, spot, spot.x + 1, spot.z)).toBe(true);
      expect(byButton(LOST_BUTTON, spot, spot.x + 3, spot.z)).toBe(false);
    }
    expect(byButton(LOST_BUTTON, undefined, 0, 0)).toBe(false);
  });

  it('is a small help, and not for all of the time', () => {
    expect(LOST_BUTTON.wait).toBeGreaterThanOrEqual(0.85);
    expect(LOST_BUTTON.lasts).toBeLessThan(LOST_BUTTON.every);
  });
});

describe('the crabs in hats and the first bottle', () => {
  it('sit where somebody can nod to them from', () => {
    for (const { id, x, z, reach } of CRAB_HIDDEN) {
      const stands = Array.from({ length: 32 }, (_, i) => (i / 16) * Math.PI).filter((way) =>
        walk.fits(x + (reach - 0.4) * Math.sin(way), z + (reach - 0.4) * Math.cos(way)),
      );
      expect(stands.length, id).toBeGreaterThan(5);
    }
  });

  it('lie on sand that one can walk on, the bottle and the cup', () => {
    const { x, z } = FIRST_BOTTLE.starts;
    expect(walk.fits(x, z)).toBe(true);
    const task = FIRST_BOTTLE.steps[0]?.task;
    if (task?.by !== 'find') throw new Error('It begins with a cup');
    for (const spot of task.spots) expect(walk.fits(spot.x, spot.z)).toBe(true);
  });
});
