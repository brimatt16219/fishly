import { CHOIR, INSIDE_ROOMS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  isFull,
  isLaidDry,
  isLow,
  levelOf,
  liftOf,
  loudest,
  readChoirRequest,
  songAt,
  songPoolAt,
  songWays,
} from './choir.ts';
import { insideAt } from './insides.ts';
import { flowAt, ownSpeed, Whirlpool } from './playtest/whirl.ts';

const { every, changes, lifts, pools } = CHOIR.song;
const BOTH = ['low', 'high'] as const;

describe('the song', () => {
  it('goes by turns, and comes round with the day', () => {
    const day = Array.from({ length: 24 / every }, (_, i) => songAt(CHOIR, i * every + 1).song);
    expect(day).toEqual(['low', 'high', 'low', 'high', 'low', 'high']);
    expect(songAt(CHOIR, 24.5)).toMatchObject({ verse: 0, since: 0.5 });
  });

  it('moves the water without a leap', () => {
    for (let hour = 0; hour < 24; hour += 0.01) {
      for (const song of BOTH) {
        const step = levelOf(songAt(CHOIR, hour + 0.01), song) - levelOf(songAt(CHOIR, hour), song);
        expect(Math.abs(step)).toBeLessThan(0.01 / changes + 1e-6);
      }
    }
  });

  it('never has both sides full, nor a floor that is walked on and fished in at once', () => {
    for (let hour = 0; hour < 24; hour += 0.01) {
      const now = songAt(CHOIR, hour);
      expect(isFull(now, 'low') && isFull(now, 'high')).toBe(false);
      for (const song of BOTH) {
        // With what a room allows for a page that is a little early or late.
        expect(isFull(now, song, 0.1) && isLow(CHOIR, now, song, 0.1)).toBe(false);
      }
    }
  });

  it('opens the wall between two songs, and the hatch while the tenors rest', () => {
    expect(songWays(CHOIR, every + 0.01)).toContain('between');
    expect(songWays(CHOIR, every + changes + 0.01)).toEqual(['high']);
    expect(songWays(CHOIR, every * 2 + changes + 0.01)).toEqual(['low']);
    expect(isLaidDry(['high'], 'low')).toBe(true);
    expect(isLaidDry(['high'], 'high')).toBe(false);
    // The floor that fills stays open until it lifts whoever is on it.
    expect(isLaidDry(songWays(CHOIR, every + lifts * 0.9), 'high')).toBe(true);
    expect(isLaidDry(songWays(CHOIR, every + lifts * 1.1), 'high')).toBe(false);
  });

  it('lets each voice be the loudest by turns, and only over water', () => {
    const heard = new Set<string>();
    for (let hour = 0.5; hour < 24; hour++) {
      const now = songAt(CHOIR, hour);
      const voice = loudest(CHOIR, now);
      expect(pools.find((pool) => pool.voice === voice)?.song).toBe(now.song);
      if (voice) heard.add(voice);
    }
    expect(heard.size).toBe(4);
  });

  it('lifts to ground that is outside every pool, in the same room', () => {
    for (const pool of pools) {
      for (const lift of pool.lifts) {
        expect(songPoolAt(CHOIR, lift.x, lift.z)).toBeUndefined();
        expect(insideAt(INSIDE_ROOMS, lift.x, lift.z)?.room.id).toBe(pool.room);
      }
      const [corner = [0, 0]] = pool.outline;
      expect(pool.lifts).toContain(liftOf(pool, corner[0], corner[1]));
    }
  });
});

describe('the whirlpools', () => {
  const { rules, pool, homes, landings } = CHOIR.whirl;
  const boat = { speed: 9 } as Parameters<typeof flowAt>[2];

  it('never draw in as fast as a boat sails, outside the dark of them', () => {
    for (const speed of [4, 6, 9, 14, 20]) {
      for (let far = pool.black; far < pool.curl; far += 0.5) {
        const flow = flowAt(rules, pool, { ...boat, speed }, far, 0);
        expect(flow.inward).toBeLessThan(ownSpeed(rules, pool, { ...boat, speed }, far));
        if (far > pool.pull) expect(flow.inward).toBe(0);
      }
    }
  });

  it('keep off the Spire for an hour on end', () => {
    for (const [i, home] of homes.entries()) {
      const water = new Whirlpool(rules, pool, home, landings, 7 + i, 0);
      for (let now = 0; now < 3600; now += 1) {
        water.tick(now);
        const mid = water.course.at(now);
        if (!mid) throw new Error('It has gone');
        for (const { x, z } of landings) {
          expect(Math.hypot(mid.x - x, mid.z - z)).toBeGreaterThan(pool.curl + 40);
        }
      }
    }
  });
});

it('reads nothing but what a page may say', () => {
  expect(readChoirRequest({ type: 'here', idle: 2, more: 1 })).toEqual({ type: 'here', idle: 2 });
  for (const bad of [null, 'here', {}, { type: 'here' }, { type: 'here', idle: Number.NaN }]) {
    expect(readChoirRequest(bad)).toBeUndefined();
  }
});
