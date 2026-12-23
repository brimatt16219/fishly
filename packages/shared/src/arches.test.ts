import { ARCHES, BOATS, SEA_MAP } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  archOver,
  type CourseRun,
  courseAfter,
  courseMark,
  courseTime,
  hummingArch,
  readBests,
  writeBests,
} from './arches.ts';
import { sailCourse } from './courseBot.ts';
import { SeaMap } from './sail.ts';
import { WalkMap } from './walk.ts';

const middle = (index: number): { x: number; z: number } => {
  const arch = ARCHES.arches[index];
  if (!arch) throw new Error('No arch');
  return { x: (arch.left + arch.right) / 2, z: arch.z };
};
/** Goes through an arch in a second, from three metres before it to one past it. */
const through = (run: CourseRun | undefined, arch: number, way: number, at: number) => {
  const { x, z } = middle(arch);
  return courseAfter(ARCHES, run, { x, z: z - way * 3, at }, { x, z: z + way, at: at + 1 });
};

describe('the arch that hums', () => {
  it('is the small one in still air, the middle one in a breeze and the great one in a blow', () => {
    expect(hummingArch(ARCHES, 'clear', 2)).toBe(0);
    expect(hummingArch(ARCHES, 'clear', 12)).toBe(1);
    expect(hummingArch(ARCHES, 'storm', 12)).toBe(2);
  });

  it('has its own water under it, between its piers and a little to each side', () => {
    const { x, z } = middle(1);
    expect(archOver(ARCHES, x, z)).toBe(1);
    expect(archOver(ARCHES, x, z + ARCHES.under - 0.1)).toBe(1);
    expect(archOver(ARCHES, x, z + ARCHES.under + 0.1)).toBeUndefined();
    expect(archOver(ARCHES, x + 6.5, z)).toBeUndefined();
  });
});

describe('the course', () => {
  it('begins at the first arch, to the moment between two reports, and ends at the last', () => {
    let { run, gate } = through(undefined, 0, -1, 10);
    expect(gate).toBe(0);
    expect(run?.from).toBeCloseTo(10.75);
    ARCHES.course.slice(1).forEach(({ arch, way }, i) => {
      const step = through(run, arch, way, 20 + i * 5);
      expect(step.gate).toBe(i + 1);
      if (i === ARCHES.course.length - 2) {
        expect(step.finished).toBeCloseTo(20 + i * 5 + 0.75 - 10.75);
        expect(step.run).toBeUndefined();
      }
      ({ run, gate } = step);
    });
  });

  it('takes no arch out of turn, the wrong way round or past its piers', () => {
    expect(through(undefined, 1, 1, 0)).toEqual({});
    expect(through(undefined, 0, 1, 0)).toEqual({});
    const { run } = through(undefined, 0, -1, 0);
    expect(through(run, 1, -1, 5)).toEqual({ run });
    expect(through(run, 2, -1, 5)).toEqual({ run });
    const { x, z } = middle(1);
    const wide = courseAfter(
      ARCHES,
      run,
      { x: x + 8, z: z - 2, at: 5 },
      { x: x + 8, z: z + 2, at: 6 },
    );
    expect(wide).toEqual({ run });
  });

  it('begins again at the first arch, and is given up after a while', () => {
    const { run } = through(undefined, 0, -1, 0);
    expect(through(run, 0, -1, 30).run).toEqual({ next: 1, from: 30.75 });
    expect(through(run, 1, 1, ARCHES.most + 5)).toEqual({});
  });

  it('has times for every boat, which a steady hand reaches in the smallest of them', () => {
    for (const { id } of BOATS) {
      const times = ARCHES.times[id];
      if (!times) throw new Error(`No times for ${id}`);
      expect(times.swift, id).toBeLessThan(times.fair);
    }
    const sea = new SeaMap(SEA_MAP, new WalkMap(SEA_MAP));
    for (const [id, hand] of [
      ['rowboat', { deep: 4.5, ease: 0, early: 0.3, line: 0 }],
      ['bathtub', { deep: 4.5, ease: 0, early: 0.9, line: 0 }],
    ] as const) {
      const boat = BOATS.find((one) => one.id === id);
      if (!boat) throw new Error(`No ${id}`);
      const seconds = sailCourse(ARCHES, boat, sea, hand) ?? Number.POSITIVE_INFINITY;
      expect(courseMark(ARCHES.times[id], seconds), id).toBe('swift');
    }
  }, 30_000);
});

describe('the best times', () => {
  it('are kept as words, and what is not one is passed over', () => {
    const bests = new Map([
      ['rowboat', 25_310],
      ['old-galleon', 47_002],
    ]);
    expect(readBests(writeBests(bests))).toEqual(bests);
    expect(readBests(['rowboat', 'x:-4', ':9', 'bathtub:12.5'])).toEqual(new Map());
  });

  it('are never written better than they were', () => {
    expect(courseTime(25_310)).toBe('25.4');
    expect(courseTime(25_300)).toBe('25.3');
    expect(courseMark({ fair: 30, swift: 25 }, 25)).toBe('swift');
    expect(courseMark({ fair: 30, swift: 25 }, 25.01)).toBe('fair');
    expect(courseMark({ fair: 30, swift: 25 }, 30.01)).toBeUndefined();
  });
});
