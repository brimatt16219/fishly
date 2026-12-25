import { JOBS, ROUND, TOWNS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { owedRods } from './quests.ts';
import {
  deliverParcel,
  newRound,
  parcelLacks,
  parcelPay,
  parcelsOf,
  type RoundParcel,
  readRound,
  readRoundRequest,
  takenOf,
  takeParcel,
  thingOf,
  writeRound,
} from './round.ts';

const facts = { round: ROUND, towns: TOWNS, jobs: JOBS };
const WEEKS = Array.from({ length: 300 }, (_, i) => 2_900 + i);
const everywhere = { level: 100, visited: TOWNS.map(({ id }) => id) };

const parcelAt = (week: number, slot: number): RoundParcel => {
  const parcel = parcelsOf(facts, week)[slot];
  if (!parcel) throw new Error(`No parcel ${slot}`);
  return parcel;
};

describe('the parcels of a week', () => {
  it('are the same for everybody, from as many towns, and each to another', () => {
    for (const week of WEEKS) {
      const parcels = parcelsOf(facts, week);
      expect(parcels).toEqual(parcelsOf(facts, week));
      expect(new Set(parcels.map(({ from }) => from)).size).toBe(ROUND.lie);
      expect(new Set(parcels.map(({ thing }) => thing)).size).toBe(ROUND.lie);
      for (const parcel of parcels) {
        expect(parcel.from).not.toBe(parcel.to);
        expect(thingOf(ROUND, parcel)).toBeDefined();
      }
      expect(parcels[0]?.from).toBe('lanternquay');
    }
  });

  it('differ from week to week', () => {
    const words = WEEKS.map((week) =>
      parcelsOf(facts, week)
        .map(({ from, to, thing }) => `${from} ${to} ${thing}`)
        .join(),
    );
    expect(new Set(words).size).toBeGreaterThan(290);
  });

  it('pay the more the farther they go, and the same both ways', () => {
    const near = parcelPay(facts, { from: 'lanternquay', to: 'coral-steps' });
    const far = parcelPay(facts, { from: 'lanternquay', to: 'frostspire-reach' });
    expect(near.coins).toBeGreaterThan(0);
    expect(far.coins).toBeGreaterThan(near.coins);
    expect(parcelPay(facts, { from: 'coral-steps', to: 'lanternquay' })).toEqual(near);
  });
});

describe('a round', () => {
  it('is three of a week, and no more than three in hand', () => {
    let state = newRound();
    for (const slot of [0, 1, 2]) {
      expect(parcelLacks(ROUND, state, parcelAt(3_000, slot), everywhere)).toBeUndefined();
      state = takeParcel(state, parcelAt(3_000, slot));
      expect(parcelLacks(ROUND, state, parcelAt(3_000, slot), everywhere)).toBe('gone');
    }
    expect(parcelLacks(ROUND, state, parcelAt(3_000, 3), everywhere)).toBe('hands');
    // Delivering one gives no room for a fourth of that week, but for one of the next.
    state = deliverParcel(state, parcelAt(3_000, 1));
    expect(parcelLacks(ROUND, state, parcelAt(3_000, 3), everywhere)).toBe('hands');
    expect(parcelLacks(ROUND, state, parcelAt(3_000, 1), everywhere)).toBe('gone');
    expect(parcelLacks(ROUND, state, parcelAt(3_001, 1), everywhere)).toBeUndefined();
  });

  it('forgets nothing of this week when one of an older week is delivered', () => {
    let state = takeParcel(newRound(), parcelAt(3_000, 0));
    state = takeParcel(state, parcelAt(3_001, 2));
    state = deliverParcel(state, parcelAt(3_001, 2));
    state = deliverParcel(state, parcelAt(3_000, 0));
    expect(state).toEqual({ delivered: 2, hands: [], done: { week: 3_001, slots: [2] } });
    expect(takenOf(state, 3_001)).toEqual([2]);
  });

  it('asks for the level, and for having been where it goes', () => {
    const parcel = parcelAt(3_000, 0);
    const young = { ...everywhere, level: ROUND.level - 1 };
    expect(parcelLacks(ROUND, newRound(), parcel, young)).toBe('level');
    expect(parcelLacks(ROUND, newRound(), parcel, { level: 50, visited: [] })).toBe('place');
  });

  it('is kept as a record, and read from it as it was', () => {
    let state = takeParcel(newRound(), parcelAt(3_000, 0));
    state = deliverParcel(state, parcelAt(3_000, 0));
    state = takeParcel(state, parcelAt(3_000, 4));
    expect(readRound(writeRound(state))).toEqual(state);
    expect(writeRound(state).count).toBe(1);
    expect(readRound(undefined)).toEqual(newRound());
    const spoilt = ['hand:x:1', 'hand:1:1:moon:sun:jam', 'what'];
    expect(readRound({ count: 1, found: spoilt }).hands).toEqual([]);
  });

  it('hears nothing but what a page may ask', () => {
    expect(readRoundRequest({ type: 'look' })).toEqual({ type: 'look' });
    const take = { type: 'take', week: 1, slot: 2 };
    expect(readRoundRequest({ ...take, coins: 9 })).toEqual(take);
    const wrong = [null, 'take', { type: 'pay' }, { type: 'take' }, { ...take, week: 1.5 }];
    for (const one of [...wrong, { type: 'deliver', week: -1, slot: 0 }]) {
      expect(readRoundRequest(one)).toBeUndefined();
    }
  });
});

describe('the rod of a quest', () => {
  const quests = [
    { id: 'a', prize: { coins: 0, xp: 0, rod: 'reed' } },
    { id: 'b', prize: { coins: 0, xp: 0 } },
    { id: 'c', prize: { coins: 0, xp: 0, rod: 'cup' } },
  ];

  it('is owed only to whoever finished it and has not got it', () => {
    expect(owedRods(quests, ['a', 'b'], () => false)).toEqual(['reed']);
    expect(owedRods(quests, ['a', 'c'], (rod) => rod === 'reed')).toEqual(['cup']);
    expect(owedRods(quests, [], () => false)).toEqual([]);
  });
});
