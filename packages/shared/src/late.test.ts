import { LATE } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  biteHookAt,
  doorRound,
  heardAt,
  isFleeting,
  isKeptWater,
  isMoonless,
  type LateNow,
  lateWater,
  moonIn,
  moonsToCome,
  readLateRequest,
  readToll,
  throughDoor,
  tollOf,
  turnsLateDay,
  walkOn,
  writeToll,
} from './late.ts';

const { hush, moon, toll, toe } = LATE;
const now = (one: Partial<LateNow> = {}): LateNow => ({
  day: 0,
  hour: 22,
  still: 0,
  isStirred: false,
  ...one,
});
const water = (habitat: string) => ({ area: LATE.area, habitat });

describe('the day of the late places', () => {
  it('turns once a day, over midnight and with a clock that jumps', () => {
    expect(turnsLateDay(LATE, 11.9, 12)).toBe(true);
    expect(turnsLateDay(LATE, 12, 12.1)).toBe(false);
    expect(turnsLateDay(LATE, 23.9, 0.1)).toBe(false);
    expect(turnsLateDay(LATE, 11, 3)).toBe(true);
    expect(turnsLateDay(LATE, 13, 11)).toBe(false);
    expect(turnsLateDay(LATE, 5, 5)).toBe(false);
  });
});

describe('Hush', () => {
  it('is silent within its ring, fades in outside, and gives a bite longer', () => {
    expect(heardAt(LATE, hush)).toBe(0);
    expect(heardAt(LATE, { x: hush.x + hush.ring + hush.fades / 2, z: hush.z })).toBeCloseTo(0.5);
    expect(heardAt(LATE, { x: 0, z: 0 })).toBe(1);
    expect(biteHookAt(LATE, { x: hush.x + 5, z: hush.z })).toBe(hush.hook);
    expect(biteHookAt(LATE, { x: 0, z: 0 })).toBe(1);
  });

  it('has another water for whoever keeps still', () => {
    const at = { x: hush.x + 14, z: hush.z };
    expect(lateWater(LATE, water(hush.water), at, now({ still: hush.still - 1 }))).toMatchObject({
      habitat: hush.water,
      hook: hush.hook,
    });
    expect(lateWater(LATE, water(hush.water), at, now({ still: hush.still }))?.habitat).toBe(
      hush.deep,
    );
  });
});

describe('the Moon Basin', () => {
  it('is dry by day, and has another water on each of eight nights', () => {
    const at = { x: moon.x, z: moon.z + 3 };
    expect(lateWater(LATE, water(moon.habitat), at, now({ hour: 12 }))).toBeUndefined();
    const nights = Array.from(
      { length: 8 },
      (_, day) => lateWater(LATE, water(moon.habitat), at, now({ day }))?.habitat,
    );
    expect(new Set(nights).size).toBe(8);
    expect(nights[0]).toBe(moon.habitat);
    // The same night after midnight, and the same moon eight days on.
    expect(moonIn(LATE, 3, 2)).toBe(moonIn(LATE, 11, 20));
    expect(moonIn(LATE, 3, moon.sets)).toBeUndefined();
  });

  it('has the moon that somebody hung in it for them, and its door bare on one night in eight', () => {
    expect(moonIn(LATE, 0, 22, 4)?.id).toBe('full');
    const bare = Array.from({ length: 16 }, (_, day) => isMoonless(LATE, day, 22));
    expect(bare.filter(Boolean)).toHaveLength(2);
    expect(isMoonless(LATE, 0, 12)).toBe(false);
  });

  it('tells every moon to come once, each on its own night', () => {
    const told = moonsToCome(LATE, 5);
    expect(told.map(({ nights }) => nights)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(new Set(told.map(({ phase }) => phase.id)).size).toBe(8);
    for (const { phase, nights } of told) expect(moonIn(LATE, 5 + nights, 20)).toBe(phase);
  });
});

describe('the Toll Rock', () => {
  it('asks for another fish each day, and no two doors for the same one on one day', () => {
    for (let day = 0; day < 12; day++) {
      const asked = toll.doors.map(({ id }) => tollOf(LATE, day, id));
      expect(new Set(asked).size).toBe(toll.doors.length);
      expect(tollOf(LATE, day, 'red')).not.toBe(tollOf(LATE, day + 1, 'red'));
    }
    expect(tollOf(LATE, 1, 'pink')).toBeUndefined();
  });

  it('opens only the door that was paid for', () => {
    const [red, yellow] = toll.doors;
    if (!red || !yellow) throw new Error('No doors');
    const behind = { area: red.area, habitat: red.habitat };
    expect(lateWater(LATE, behind, red, now())?.shut).toContain(red.name);
    expect(lateWater(LATE, behind, red, now({ door: yellow.id }))?.shut).toBeDefined();
    expect(lateWater(LATE, behind, red, now({ door: red.id }))).toEqual({
      ...behind,
      wait: toll.wait,
      giants: toll.giants,
    });
    // The same water at home is nobody's toll.
    expect(lateWater(LATE, behind, { x: 0, z: 0 }, now())).toBe(behind);
    expect(isKeptWater(LATE, red)).toBe(true);
    expect(isKeptWater(LATE, hush)).toBe(false);
  });

  it('is saved and read again, and nonsense is no door', () => {
    expect(readToll(writeToll('red', 1234))).toEqual({ door: 'red', until: 1234 });
    expect(readToll([])).toBeUndefined();
    expect(readToll(['red', 'soon'])).toBeUndefined();
  });
});

describe('the Toe', () => {
  it('stirs the water about it, and hurries the fish of the Godsdeep', () => {
    expect(lateWater(LATE, water(toe.water), toe, now())?.habitat).toBe(toe.water);
    expect(lateWater(LATE, water(toe.water), toe, now({ isStirred: true }))?.habitat).toBe(
      toe.stirred,
    );
    const far = { area: toe.far.area, habitat: 'the-ink', wait: 0.8 };
    expect(lateWater(LATE, far, { x: 0, z: 0 }, now({ isStirred: true }))?.wait).toBeCloseTo(
      0.8 * toe.far.wait,
    );
    expect(lateWater(LATE, far, { x: 0, z: 0 }, now())).toBe(far);
    expect(isFleeting(LATE, toe.stirred)).toBe(true);
    expect(isFleeting(LATE, toe.water)).toBe(false);
  });
});

describe('what a page may ask', () => {
  it('is read, or nothing', () => {
    expect(readLateRequest({ type: 'tickle', more: 1 })).toEqual({ type: 'tickle' });
    expect(readLateRequest({ type: 'toll', door: 'red', fish: 'a-1' })).toBeDefined();
    expect(readLateRequest({ type: 'toll', door: 'red', fish: ['a'] })).toBeUndefined();
    expect(readLateRequest({ type: 'hang', phase: 2.5 })).toBeUndefined();
    expect(readLateRequest('tickle')).toBeUndefined();
  });
});

describe('the doors that stand alone', () => {
  const ids = LATE.doors.all.map(({ id }) => id);

  it('lead round through every one of them, whatever the day and whichever comes first', () => {
    for (let day = -3; day < 30; day += 1) {
      for (const first of ids) {
        const seen = new Set<string>();
        let at = first;
        for (let step = 0; step < ids.length; step += 1) {
          const next = throughDoor(LATE, day, at);
          expect(next, `day ${day}, door ${at}`).toBeDefined();
          at = next?.id ?? '';
          seen.add(at);
        }
        expect(seen.size).toBe(ids.length);
        expect(at).toBe(first);
      }
    }
  });

  it('lead somewhere else each night, and to the same spot for everybody all night', () => {
    for (let day = -3; day < 60; day += 1) {
      expect(doorRound(LATE, day)).toEqual(doorRound(LATE, day));
      for (const id of ids) {
        expect(throughDoor(LATE, day, id)?.id).not.toBe(throughDoor(LATE, day + 1, id)?.id);
      }
    }
    expect(throughDoor(LATE, 1, 'no-such-door')).toBeUndefined();
  });

  it('count a walk until a rest or another day', () => {
    const one = walkOn(LATE, undefined, 4, 1_000);
    expect(one.count).toBe(1);
    const two = walkOn(LATE, one, 4, 1_000 + LATE.doors.within * 1000);
    expect(two.count).toBe(2);
    expect(walkOn(LATE, two, 4, two.at + LATE.doors.within * 1000 + 1).count).toBe(1);
    expect(walkOn(LATE, two, 5, two.at + 10).count).toBe(1);
  });

  it('are read from a page only with a word for the door', () => {
    expect(readLateRequest({ type: 'through', door: 'nod' })).toEqual({
      type: 'through',
      door: 'nod',
    });
    expect(readLateRequest({ type: 'through', door: 4 })).toBeUndefined();
  });
});
