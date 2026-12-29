import { OPENING, SEA_MAP } from '@fishly/content';
import { WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { Course } from './course';

const ways = { comes: OPENING.comes, lands: OPENING.lands };
const water = new WalkMap(SEA_MAP);

describe('the way the boat is rowed', () => {
  it.each(Object.entries(ways))('goes evenly from one end to the other: %s', (_, corners) => {
    const course = new Course(corners, OPENING.boat.speed);
    const [first, last] = [corners[0], corners.at(-1)];
    expect(course.at(0)).toMatchObject({ x: first?.[0], z: first?.[1] });
    const end = course.at(course.after(course.takes));
    expect(end.x).toBeCloseTo(last?.[0] ?? 0, 3);
    expect(end.z).toBeCloseTo(last?.[1] ?? 0, 3);
    let before = course.at(0);
    for (let t = 0.1; t <= course.takes; t += 0.1) {
      const now = course.at(course.after(t));
      expect(Math.hypot(now.x - before.x, now.z - before.z)).toBeLessThan(
        OPENING.boat.speed * 0.115,
      );
      before = now;
    }
  });

  it('keeps to the water', () => {
    for (const corners of Object.values(ways)) {
      const course = new Course(corners, OPENING.boat.speed);
      for (let metres = 0; metres <= course.length; metres += 0.5) {
        const { x, z } = course.at(metres);
        expect(water.waterAt(x, z), `${x.toFixed(1)}, ${z.toFixed(1)}`).toBeDefined();
      }
    }
  });
});
