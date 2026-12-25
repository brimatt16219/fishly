import { COMFORTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  breakOff,
  calendarDay,
  countsForSea,
  fillShore,
  goodLeft,
  piecesFound,
  readComfortRequest,
  readPieces,
  readShore,
  seaGoalOf,
  seaNeeds,
  shoreFound,
} from './comforts.ts';

const MINUTE = 60_000;
const NOON = Date.UTC(2026, 11, 25, 12);

describe('a star', () => {
  it('gives one piece a night and only so many a day', () => {
    let had = readPieces(0, []);
    let now = NOON;
    for (let i = 1; i <= COMFORTS.star.daily; i++) {
      const next = breakOff(COMFORTS, had, now);
      if (typeof next === 'string') throw new Error(next);
      expect(next).toMatchObject({ pieces: i, today: i });
      expect(breakOff(COMFORTS, next, now + MINUTE)).toBe('had');
      had = readPieces(next.pieces, piecesFound(next));
      expect(had).toEqual(next);
      now += COMFORTS.star.restMinutes * MINUTE;
    }
    expect(breakOff(COMFORTS, had, now)).toBe('enough');
    const next = breakOff(COMFORTS, had, now + 24 * 60 * MINUTE);
    expect(next).toMatchObject({ pieces: COMFORTS.star.daily + 1, today: 1 });
  });
});

describe('the shores', () => {
  const { shore: rules } = COMFORTS;
  const visited = ['lanternquay', 'pedlars-stack', 'coral-steps', 'brokenback-reef'];
  const none = readShore(rules, []);

  it('hold three on places one knows, and never more', () => {
    for (let seed = 0; seed < 50; seed++) {
      const shore = fillShore(rules, none, visited, '2026-12-25', seed);
      expect(shore.lies).toHaveLength(rules.each);
      const places = shore.lies.map(({ spot }) => rules.spots[spot]?.place);
      expect(new Set(places).size).toBe(rules.each);
      for (const place of places) expect(visited).toContain(place);
      expect(fillShore(rules, shore, visited, '2026-12-25', seed + 1)).toBe(shore);
      expect(fillShore(rules, shore, visited, '2026-12-26', seed + 1).lies).toEqual(shore.lies);
      expect(readShore(rules, shoreFound(rules, shore))).toEqual(shore);
    }
  });

  it('are all of one place for whoever knows no other', () => {
    const { lies } = fillShore(rules, none, ['lanternquay'], '2026-12-25', 5);
    expect(new Set(lies.map(({ spot }) => spot)).size).toBe(rules.each);
  });

  it('forget what is saved of a beach that is no more', () => {
    expect(readShore(rules, ['2026-12-25', 'nowhere/1/2=0', 'junk']).lies).toEqual([]);
  });
});

describe('the goal of every sea', () => {
  const { everySea } = COMFORTS;
  it('changes by the week and grows with those who helped', () => {
    const { goals } = everySea;
    expect(new Set(goals.map((_, week) => seaGoalOf(everySea, week).kind)).size).toBe(goals.length);
    const goal = seaGoalOf(everySea, 0);
    expect(seaNeeds(everySea, goal, 0)).toBe(goal.each * everySea.leastHelpers);
    expect(seaNeeds(everySea, goal, 40)).toBe(goal.each * 40);
  });

  it('counts what it asks for alone', () => {
    const plain = { clean: false, night: false, wet: false, rare: false };
    expect(countsForSea('any', plain)).toBe(true);
    for (const kind of ['clean', 'night', 'rain', 'rare'] as const) {
      expect(countsForSea(kind, plain)).toBe(false);
    }
    expect(countsForSea('rain', { ...plain, wet: true })).toBe(true);
  });

  it('brings a good day that ends', () => {
    expect(goodLeft(everySea, undefined, NOON)).toBe(0);
    expect(goodLeft(everySea, NOON, NOON)).toBe(everySea.goodHours * 60 * MINUTE);
    expect(goodLeft(everySea, NOON, NOON + 48 * 60 * MINUTE)).toBe(0);
  });
});

it('reads requests and nothing else', () => {
  const bucket = { type: 'bucket', fish: ['a', 'b', 'c'], x: 1, z: 2 };
  expect(readComfortRequest({ ...bucket, more: 1 })).toEqual(bucket);
  for (const bad of [
    null,
    'star',
    { type: 'shore' },
    { type: 'shore', spot: -1 },
    { type: 'shore', spot: 0.5 },
    { ...bucket, fish: ['a', 'a', 'b'] },
    { ...bucket, fish: [1, 2, 3] },
    { ...bucket, x: Number.NaN },
    { ...bucket, z: '2' },
  ]) {
    expect(readComfortRequest(bad)).toBeUndefined();
  }
});

describe('the day by the calendar', () => {
  it('is the one everybody else has, over leap years and turns of the century', () => {
    for (let day = 0; day < 60_000; day += 1) {
      const at = day * 86_400_000 + 86_399_999;
      const is = calendarDay(at);
      if (is !== new Date(at).toISOString().slice(0, 10))
        expect(is).toBe(new Date(at).toISOString());
    }
    expect(calendarDay(Date.UTC(2028, 1, 29))).toBe('2028-02-29');
  });
});
