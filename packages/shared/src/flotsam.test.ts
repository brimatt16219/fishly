import { BAITS, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  burialAt,
  countFind,
  rollBurial,
  rollFindings,
  rollFindKind,
  rollFindSpot,
  rollFindWait,
  rollPrize,
} from './flotsam.ts';
import { WalkMap } from './walk.ts';

const RULES = CONTENT.flotsam;
const ODDS = CONTENT.flotsamOdds;
const walk = new WalkMap(SEA_MAP);

describe('things afloat', () => {
  it('puts each ahead of the boat, whichever way it faces', () => {
    for (const turn of [0, 1.6, 3.5, -0.8]) {
      for (let seed = 0; seed < 300; seed++) {
        const spot = rollFindSpot(CONTENT, { x: 40, z: -70, facing: turn }, seed);
        const [dx, dz] = [spot.x - 40, spot.z + 70];
        const on = dx * Math.sin(turn) + dz * Math.cos(turn);
        const off = dx * Math.cos(turn) - dz * Math.sin(turn);
        expect(on).toBeGreaterThanOrEqual(ODDS.ahead.least - 1e-9);
        expect(on).toBeLessThanOrEqual(ODDS.ahead.most + 1e-9);
        expect(Math.abs(off)).toBeLessThanOrEqual(ODDS.aside + 1e-9);
      }
    }
  });

  it('comes neither at once nor never', () => {
    for (let seed = 0; seed < 500; seed++) {
      const wait = rollFindWait(CONTENT, seed);
      expect(wait).toBeGreaterThanOrEqual(ODDS.every.least);
      expect(wait).toBeLessThanOrEqual(ODDS.every.most);
    }
  });

  it('gives a bottle as often as the data says, and none to a player with a map', () => {
    let bottles = 0;
    for (let seed = 0; seed < 20_000; seed++) {
      if (rollFindKind(CONTENT, false, seed) === 'bottle') bottles++;
      expect(rollFindKind(CONTENT, true, seed)).toBe('crate');
    }
    expect(bottles / 20_000).toBeCloseTo(ODDS.bottle, 1);
  });

  it('holds coins within the data, and bait the player could have bought', () => {
    for (const from of ['crate', 'chest'] as const) {
      for (const level of [1, 7, 300]) {
        for (let seed = 0; seed < 500; seed++) {
          const { coins, bait } = rollFindings(CONTENT, from, level, seed);
          expect(coins).toBeGreaterThanOrEqual(ODDS[from].coins.least);
          expect(coins).toBeLessThanOrEqual(ODDS[from].coins.most);
          expect(Number.isInteger(coins)).toBe(true);
          expect(BAITS.find((entry) => entry.id === bait.id)?.level).toBeLessThanOrEqual(level);
          expect(bait.count).toBeGreaterThanOrEqual(1);
          expect(bait.count).toBeLessThanOrEqual(ODDS.mostBait);
        }
      }
    }
  });

  it('stops at the hourly limit and starts afresh in the next hour', () => {
    let count = countFind({ hour: 0, finds: 0 }, 100, RULES);
    expect(count).toEqual({ hour: 100, finds: 1 });
    for (let i = 1; i < RULES.hourly; i++) count = count && countFind(count, 100, RULES);
    expect(count).toEqual({ hour: 100, finds: RULES.hourly });
    expect(countFind({ hour: 100, finds: RULES.hourly }, 100, RULES)).toBeUndefined();
    expect(countFind({ hour: 100, finds: RULES.hourly }, 101, RULES)).toEqual({
      hour: 101,
      finds: 1,
    });
  });
});

describe('a buried chest', () => {
  it('lies where a player can stand, off the paths of everything built', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 2000; seed++) seen.add(rollBurial(CONTENT, seed));
    expect(seen.size).toBe(Object.values(ODDS.spots).flat().length);
    for (const burial of seen) {
      const spot = burialAt(CONTENT, burial);
      expect(spot, burial).toBeDefined();
      if (!spot) continue;
      expect(walk.onLand(spot.x, spot.z), burial).toBe(true);
      expect(walk.fits(spot.x, spot.z), burial).toBe(true);
    }
  });

  it('is nowhere for a map the game no longer has', () => {
    expect(burialAt(CONTENT, 'gullwing-bar:99')).toBeUndefined();
    expect(burialAt(CONTENT, 'atlantis:0')).toBeUndefined();
    expect(burialAt(CONTENT, '')).toBeUndefined();
  });

  it('holds the prize seldom, and always by the promised chest', () => {
    let early = 0;
    for (let seed = 0; seed < 20_000; seed++) {
      if (rollPrize(RULES, 0, seed)) early++;
      expect(rollPrize(RULES, RULES.prize.chests - 1, seed)).toBe(true);
    }
    expect(early / 20_000).toBeCloseTo(RULES.prize.chance, 2);
  });
});
