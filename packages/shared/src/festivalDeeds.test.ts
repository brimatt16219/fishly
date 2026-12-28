import { type DoorsDeed, FESTIVALS, type KnocksDeed, type PassDeed } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  type DeedKept,
  deedAfter,
  deedBait,
  deedDone,
  deedFound,
  deedSpot,
  NO_DEED,
  nextSeat,
  readDeed,
  whyNotDo,
} from './festivalDeeds.ts';
import { readFestivalRequest } from './festivals.ts';

const deedOf = <T>(kind: string): T => FESTIVALS.find(({ deed }) => deed?.kind === kind)?.deed as T;
const doors = deedOf<DoorsDeed>('doors');
const knocks = deedOf<KnocksDeed>('knocks');
const pass = deedOf<PassDeed>('pass');

describe('the cupboard of doors', () => {
  const on = (day: number, year = 2026) => ({ year, day, today: `day-${day}` });

  it('has a door for each day so far, in any order', () => {
    expect(whyNotDo(doors, [], 'door-20', on(1))).toBeUndefined();
    expect(whyNotDo(doors, ['door-20'], 'door-20', on(5))).toBe('opened');
    expect(whyNotDo(doors, ['door-20'], 'door-3', on(1))).toBe('tomorrow');
    // The days one was not there are not lost.
    expect(whyNotDo(doors, ['door-20'], 'door-3', on(9))).toBeUndefined();
    expect(whyNotDo(doors, [], 'door-25', on(9))).toBe('unknown');
  });

  it('keeps what is open until next year, over the new year too', () => {
    const kept = deedAfter(doors, NO_DEED, 'door-4', on(3));
    expect(deedDone(doors, kept, on(16))).toEqual(['door-4']);
    expect(deedDone(doors, kept, on(1, 2027))).toEqual([]);
    const later = deedAfter(doors, kept, 'door-4', on(1, 2027));
    expect(later).toEqual({ count: 2, stamp: '2027', done: ['door-4'] });
    // A clock that went back opens nothing twice.
    expect(deedDone(doors, later, on(1, 2026))).toEqual(['door-4']);
  });

  it('is read as it was written', () => {
    const kept = deedAfter(doors, NO_DEED, 'door-4', on(3));
    expect(readDeed(kept.count, deedFound(kept))).toEqual(kept);
    expect(readDeed(0, [])).toEqual(NO_DEED);
  });
});

describe('the doors that knock back', () => {
  it('open once a day each', () => {
    const [first, second] = knocks.doors.map(({ id }) => id) as [string, string];
    const on = { year: 2027, day: 2, today: '2027-10-19' };
    const kept = deedAfter(knocks, NO_DEED, first, on);
    const done = deedDone(knocks, kept, on);
    expect(whyNotDo(knocks, done, first, on)).toBe('opened');
    expect(whyNotDo(knocks, done, second, on)).toBeUndefined();
    expect(deedDone(knocks, kept, { ...on, day: 3, today: '2027-10-20' })).toEqual([]);
  });
});

describe('the salt', () => {
  it('goes from guest to guest in their order, and pays once it has been all round', () => {
    const on = { year: 2027, day: 1, today: '2027-11-14' };
    let kept: DeedKept = NO_DEED;
    for (const [i, { id }] of pass.seats.entries()) {
      const done = deedDone(pass, kept, on);
      expect(nextSeat(pass, done)?.id).toBe(id);
      const later = pass.seats[i + 1];
      if (later) expect(whyNotDo(pass, done, later.id, on)).toBe('other');
      expect(whyNotDo(pass, done, id, on)).toBeUndefined();
      expect(deedBait(pass, done, id)).toEqual(later ? undefined : pass.bait);
      kept = deedAfter(pass, kept, id, on);
    }
    const done = deedDone(pass, kept, on);
    expect(whyNotDo(pass, done, pass.seats[0]?.id ?? '', on)).toBe('passed');
    expect(kept.count).toBe(pass.seats.length);
    expect(deedDone(pass, kept, { ...on, day: 2, today: '2027-11-15' })).toEqual([]);
  });
});

it('knows where each spot is, and none that is not there', () => {
  expect(deedSpot(doors, 'door-1')).toMatchObject({ x: doors.x, z: doors.z });
  expect(deedSpot(doors, 'red')).toBeUndefined();
  expect(deedSpot(knocks, 'red')).toMatchObject({ reach: knocks.reach });
  expect(deedSpot(pass, 'nobody')).toBeUndefined();
});

it('reads only what is a request', () => {
  expect(readFestivalRequest({ type: 'do', id: 'red' })).toEqual({ type: 'do', id: 'red' });
  expect(readFestivalRequest({ type: 'do', id: 'red', times: 3, x: 1 })).toEqual({
    ...{ type: 'do', id: 'red', times: 3 },
  });
  for (const times of [0, -1, 1.5, 1e9, '3', null, Number.NaN]) {
    expect(readFestivalRequest({ type: 'do', id: 'red', times })).toBeUndefined();
  }
  expect(readFestivalRequest({ type: 'do', id: 7 })).toBeUndefined();
});
