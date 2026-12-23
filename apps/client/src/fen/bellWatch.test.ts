import { BELL, GHOSTS, GOOD_NIGHTS, ghostAt, SEA_MAP } from '@fishly/content';
import { MISTMERE_FEN, OLD_HOUSES } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { countWords } from './BellCount';
import { BellWatch } from './BellWatch';

describe('the bell as the page hears it', () => {
  it('tells each thing once, in order, and ends with the last stroke', () => {
    const bell = new BellWatch(BELL);
    expect(bell.passed(5)).toEqual([]);
    bell.rung(0.2, 10);
    const heard: string[] = [];
    for (let now = 10; now < 10 + BELL.rings + 5; now += 0.25) {
      for (const event of bell.passed(now))
        heard.push(event.type === 'dark' ? event.house : event.type);
    }
    expect(heard).toEqual([
      'stroke',
      'supper',
      ...GOOD_NIGHTS.map(({ house }) => house),
      'toll',
      'toll',
      'last',
      'last',
      'last',
      'over',
    ]);
  });

  it('does not strike again for whoever joins in the middle', () => {
    const bell = new BellWatch(BELL);
    bell.rung(40, 100);
    expect(bell.passed(100.1)).toEqual([]);
    expect(bell.at(100)).toEqual({ state: 'rings', left: BELL.rings - 40 });
    expect(bell.holds(100 + BELL.rings - 40 + 0.4)).toBe(true);
    expect(bell.holds(100 + BELL.rings - 40 + 0.8)).toBe(false);
    expect(bell.at(100 + BELL.rings)).toMatchObject({ state: 'rests' });
  });

  it('counts down in minutes and seconds', () => {
    expect([120, 65, 9.2, 0].map(countWords)).toEqual(['2:00', '1:05', '0:10', '0:00']);
  });
});

describe('the folk of the past', () => {
  it('walk no faster than a player keeps up with, and are home before the end', () => {
    for (const ghost of GHOSTS) {
      const last = ghost.way.at(-1)?.[3] ?? 0;
      expect(last).toBeLessThan(BELL.rings);
      let was = ghostAt(ghost, 0);
      for (let second = 0.5; second < BELL.rings; second += 0.5) {
        const now = ghostAt(ghost, second);
        if (was && now) {
          expect(Math.hypot(now.x - was.x, now.z - was.z) / 0.5).toBeLessThan(1.65);
        }
        was = now;
      }
    }
  });

  it('put out the windows of houses there are, in good time, and leave three lit', () => {
    const houses = OLD_HOUSES.map(({ id }) => id);
    for (const { house, second } of GOOD_NIGHTS) {
      expect(houses).toContain(house);
      expect(second).toBeLessThan(BELL.rings - 20);
    }
    expect(houses.length - GOOD_NIGHTS.length).toBe(3);
  });

  it('walk on streets there are', () => {
    expect(MISTMERE_FEN.past.streets.length).toBe(
      SEA_MAP.ways?.filter(({ id }) => id.startsWith('fen-')).flatMap(({ walkways }) => walkways)
        .length,
    );
  });
});
