import { CONTENT } from '@fishly/content/secret';
import { burialAt, type Pose, WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { SavedFinds } from '../db/PlayerStore.ts';
import { Finds } from './Finds.ts';
import { Shoals } from './Shoals.ts';

const [MAP] = CONTENT.maps;
if (!MAP) throw new Error('A map is needed');
const walk = new WalkMap(MAP);
const RULES = CONTENT.flotsam;
const ODDS = CONTENT.flotsamOdds;
/** In the channels, with open sea ahead. */
const BOAT: Pose = { x: -70, z: -150, facing: Math.PI };

/** Seeds that differ and repeat from one run to the next. */
function seeds(from = 1): () => number {
  let next = from;
  return () => (next += 7919);
}

const finds = (saved?: Partial<SavedFinds>, from?: number) =>
  new Finds(CONTENT, walk, seeds(from), {
    count: { hour: 0, finds: 0 },
    burial: null,
    chests: 0,
    ...saved,
  });

const near = () => 0;
const far = () => 1000;

describe('what a player finds at sea', () => {
  it('comes only while their boat is under way, and sinks if left', () => {
    const mine = finds();
    for (let i = 0; i < 600; i++) mine.pass(1, undefined, 5);
    expect(mine.view()).toMatchObject({ afloat: [] });
    let first = 0;
    while (first < 100 && !mine.pass(1, BOAT, 5)) first++;
    expect(first).toBeGreaterThanOrEqual(ODDS.every.least - 1);
    expect(first).toBeLessThanOrEqual(ODDS.every.most);
    expect(mine.take(far, 1, 5)).toEqual([]);
    for (let i = 0; i <= ODDS.lasts; i++) mine.pass(1, undefined, 5);
    expect(mine.view()).toMatchObject({ afloat: [] });
  });

  it('comes in open sea alone, never in the harbour', () => {
    const mine = finds();
    expect(mine.float({ x: 0, z: 40, facing: 0 }, 'crate')).toBe(false);
    expect(mine.float(BOAT, 'crate')).toBe(true);
  });

  it('stops at the hourly limit, and starts again in the next hour', () => {
    const mine = finds();
    let taken = 0;
    for (let i = 0; i < 3500; i++) {
      mine.pass(1, BOAT, 5);
      taken += mine.take(near, 1, 5).length;
    }
    expect(taken).toBe(RULES.hourly);
    for (let i = 0; i < 100; i++) mine.pass(1, BOAT, 6);
    expect(mine.take(near, 1, 6).length).toBeGreaterThan(0);
  });

  it('gives a map in a bottle, and no second one until the chest is dug up', () => {
    const mine = finds();
    mine.float(BOAT, 'bottle');
    const [bottle] = mine.take(near, 1, 5);
    expect(bottle).toMatchObject({ from: 'bottle' });
    expect(bottle?.held).toBeUndefined();
    const { burial } = mine.saved;
    const spot = burial === null ? undefined : burialAt(CONTENT, burial);
    if (!spot) throw new Error('No map');
    expect(mine.view()).toMatchObject({ map: spot });
    for (let i = 0; i < 3000; i++) {
      mine.pass(1, BOAT, 5);
      for (const one of mine.take(near, 1, 5)) expect(one.from).toBe('crate');
    }
    // Only where the map says.
    expect(mine.dig(spot.x + 5, spot.z, 1)).toBeUndefined();
    expect(mine.dig(spot.x + 1, spot.z, 1)).toMatchObject({ from: 'chest', x: spot.x });
    expect(mine.chests).toBe(1);
    expect(mine.view()).toMatchObject({ map: null, chests: 1 });
    expect(mine.dig(spot.x, spot.z, 1)).toBeUndefined();
  });

  it('holds the prize for certain in the promised chest', () => {
    for (let from = 0; from < 50; from++) {
      const mine = finds({ burial: 'gullwing-bar:0', chests: RULES.prize.chests - 1 }, from);
      const spot = burialAt(CONTENT, 'gullwing-bar:0');
      if (!spot) throw new Error('No spot');
      expect(mine.dig(spot.x, spot.z, 1)?.prize).toBe(true);
    }
  });

  it('forgets a map to somewhere the game no longer has', () => {
    expect(finds({ burial: 'gullwing-bar:77' }).view()).toMatchObject({ map: null });
  });
});

describe('the shoals of a room', () => {
  it('are one for each water, drift, and move on', () => {
    const shoals = new Shoals(CONTENT, walk, seeds());
    const first = shoals.at(0);
    expect(first).toHaveLength(CONTENT.shoals.waters.length);
    const [one] = first;
    if (!one) throw new Error('No shoal');
    expect(shoals.covers(one.x, one.z, 0)).toBe(true);
    expect(shoals.covers(one.x + CONTENT.shoals.radius + 1, one.z, 0)).toBe(false);
    const later = shoals.at(60).find(({ id }) => id === one.id);
    if (!later) throw new Error('It went too soon');
    const drifted = Math.hypot(later.x - one.x, later.z - one.z);
    expect(drifted).toBeGreaterThan(CONTENT.shoals.drift.least * 59);
    expect(drifted).toBeLessThan(CONTENT.shoals.drift.most * 61);
    // Long after, every one of the first has gone and others have come.
    const seen = new Set<string>();
    for (let now = 60; now < 3600; now += 5) for (const { id } of shoals.at(now)) seen.add(id);
    expect(seen.size).toBeGreaterThan(12);
    const last = shoals.at(3600);
    expect(last.some(({ id }) => first.some((old) => old.id === id))).toBe(false);
  });
});
