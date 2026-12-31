import { DUSKQUILL_RULES, LESSONS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  answerLesson,
  beginLesson,
  type Lecture,
  readSchool,
  readSchoolRequest,
  type SchoolAnswer,
  settlesAt,
  signOf,
  skyOf,
  starTips,
  whyNoLesson,
  writeSchool,
} from './school.ts';

const { school } = DUSKQUILL_RULES;
const NIGHT = '2027-06-10';

/** What is right, found as a player would: from what is shown, or by trying. */
function rightFor({ task, check }: Lecture): SchoolAnswer {
  if (task.by === 'sign') {
    return { path: task.back ? [...task.points].reverse() : task.points };
  }
  if (task.by === 'pour') {
    for (let held = 0; held < 20; held += 0.02) if (check({ held })) return { held };
    throw new Error('it is never right');
  }
  // The picture stands on one of its four sides up there.
  for (let quarters = 0; quarters < 4; quarters++) {
    const path = task.sky.picture.map(([x, y]) => {
      let at = [x, y] as [number, number];
      for (let i = 0; i < quarters; i++) at = [12 - at[1], at[0]];
      return task.sky.stars.findIndex((star) => star[0] === at[0] && star[1] === at[1]);
    });
    if (!path.includes(-1) && check({ path })) return { path };
  }
  throw new Error('the picture is not up there');
}

describe('a lesson', () => {
  it.each([...LESSONS, 'telescope' as const])(
    '%s is passed by whoever is right each time',
    (lesson) => {
      for (let seed = 1; seed <= 60; seed++) {
        let now = beginLesson(school, lesson, seed);
        for (let round = 1; ; round++) {
          const { right, next } = answerLesson(school, now, rightFor(now), seed * 100 + round);
          expect(right).toBe(true);
          if (next === 'passed') {
            expect(round).toBe(now.of);
            break;
          }
          if (typeof next === 'string') throw new Error(next);
          now = next;
        }
      }
    },
  );

  it('asks again after a wrong one, for something else, and is over after so many', () => {
    let now = beginLesson(school, 'signs', 5);
    const { misses } = school.lessons.find(({ id }) => id === 'signs') ?? { misses: 0 };
    for (let miss = 1; miss <= misses; miss++) {
      const { right, next } = answerLesson(school, now, { path: [] }, 50 + miss);
      expect(right).toBe(false);
      if (miss === misses) expect(next).toBe('over');
      else {
        if (typeof next === 'string') throw new Error(next);
        expect(next).toMatchObject({ round: 0, misses: miss });
        expect(next.task).not.toEqual(now.task);
        now = next;
      }
    }
  });

  it('gives time enough at the kettle: a third of a second at least, in every round', () => {
    for (const pour of school.kettle.pours) {
      const good = Array.from({ length: 2000 }, (_, i) => i / 100).filter((held) => {
        const heat = settlesAt(pour, held);
        return heat >= pour.band[0] && heat <= pour.band[1];
      });
      expect(good.length).toBeGreaterThanOrEqual(33);
    }
  });
});

describe('signs and skies', () => {
  it('never pass over a point, nor come to one twice', () => {
    for (let seed = 0; seed < 300; seed++) {
      const sign = signOf(7, seed);
      expect(new Set(sign).size).toBe(7);
      for (const [i, to] of sign.slice(1).entries()) {
        const from = sign[i] as number;
        const middle = (from + to) / 2;
        const isStraight =
          Number.isInteger(middle) &&
          (from % 3) + (to % 3) === (middle % 3) * 2 &&
          Math.abs(from - to) > 1 &&
          (Math.abs((from % 3) - (to % 3)) === 2 || Math.abs(from - to) === 6);
        expect(isStraight, `${from} to ${to}`).toBe(false);
      }
    }
  });

  it('have every star of the picture, and no two in one place', () => {
    for (let seed = 0; seed < 300; seed++) {
      const { sky, order } = skyOf(6, 7, seed);
      expect(sky.picture).toHaveLength(6);
      expect(sky.stars.length).toBeGreaterThanOrEqual(12);
      expect(new Set(sky.stars.map(String)).size).toBe(sky.stars.length);
      expect(new Set(order).size).toBe(6);
      expect(order).not.toContain(-1);
    }
  });
});

describe('what is kept of the school', () => {
  it('comes back as it was written', () => {
    const report = { passed: ['signs', 'stars'] as const, nights: 7, night: NIGHT };
    expect(readSchool({ found: writeSchool(report), count: 7 })).toEqual(report);
    expect(readSchool(undefined)).toEqual({ passed: [], nights: 0 });
  });

  it('opens a lesson only to whoever has come so far', () => {
    const high = school.lessons.find(({ id }) => id === 'unwritten');
    if (!high) throw new Error('no such lesson');
    const player = (level: number, isDone: boolean) => ({ level, hasReached: () => isDone });
    expect(whyNoLesson(high, player(200, false))).toBe('quest');
    expect(whyNoLesson(high, player(119, true))).toBe('level');
    expect(whyNoLesson(high, player(120, true))).toBeUndefined();
  });

  it('listens to nothing that is no request', () => {
    for (const bad of [
      undefined,
      7,
      {},
      { type: 'begin', lesson: 'cooking' },
      { type: 'answer', path: 'no' },
      { type: 'answer', path: Array.from({ length: 99 }, () => 1) },
      { type: 'answer', path: [1.5] },
      { type: 'off', held: -1 },
      { type: 'off', held: Number.NaN },
    ]) {
      expect(readSchoolRequest(bad)).toBeUndefined();
    }
    expect(readSchoolRequest({ type: 'ride', x: 3 })).toEqual({ type: 'ride' });
    expect(readSchoolRequest({ type: 'begin', lesson: 'telescope' })).toBeDefined();
  });
});

describe('what the stars tell', () => {
  it('is only of seas that a player has the level for, and of rare fish that wait for something', () => {
    const { fish, secrets, areas } = CONTENT;
    const early = starTips(fish, secrets, areas, 5);
    const late = starTips(fish, secrets, areas, 200);
    expect(late.length).toBeGreaterThan(early.length);
    const levels = new Map(areas.map(({ id, levels }) => [id, levels?.from ?? 0]));
    for (const { area } of early) expect(levels.get(area)).toBeLessThanOrEqual(5);
    for (const tip of late) {
      expect(['epic', 'legendary']).toContain(tip.rarity);
      expect(tip.time ?? tip.weather).toBeDefined();
      // Never which one.
      expect(Object.keys(tip)).not.toContain('id');
    }
  });
});
