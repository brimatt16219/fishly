import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { RodStats } from '@fishly/content';
import { CONTENT, type Content } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable, rollCatch, rollWait } from './catch.ts';
import { luckMultiplier, tierChances } from './luck.ts';
import { createRandom, stream, streamSeed } from './random.ts';
import { catchXp, levelAt, saleValue, xpToNext, xpToReach } from './reward.ts';
import { hoursIn, timeOfDay } from './time.ts';
import { averageGrams, rollWeight, strain } from './weight.ts';

const STARTER: RodStats = { lure: 0, luck: 0, control: 0, calm: 0, strength: 5 };
const STRONG: RodStats = { lure: 20, luck: 25, control: 10, calm: 10, strength: 40 };

const cast = (change: Partial<CatchConditions> = {}): CatchConditions => ({
  area: 'lanternquay',
  habitat: 'harbour',
  time: 'day',
  weather: 'clear',
  season: 'summer',
  rod: STARTER,
  ...change,
});

const chanceOf = (conditions: CatchConditions, fishId: string, content: Content = CONTENT) =>
  catchTable(content, conditions).find((entry) => entry.fish.id === fishId)?.chance ?? 0;

const total = (numbers: readonly number[]): number => numbers.reduce((sum, n) => sum + n, 0);

const species = (id: string) => {
  const found = CONTENT.fish.find((fish) => fish.id === id);
  if (!found) throw new Error(`No fish ${id}`);
  return found;
};

describe('seeded randomness', () => {
  it('gives the same numbers for the same seed, and different ones for another', () => {
    const a = createRandom(42);
    const b = createRandom(42);
    const c = createRandom(43);
    const first = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(first);
    expect([c(), c(), c()]).not.toEqual(first);
  });

  it('has not changed: these exact numbers are what saved seeds rely on', () => {
    const random = createRandom(1);
    expect([random(), random()]).toEqual([0.6270739405881613, 0.002735721180215478]);
    expect(streamSeed(1, 'fish')).toBe(streamSeed(1, 'fish'));
    expect(streamSeed(1, 'fish')).not.toBe(streamSeed(1, 'weight'));
    expect(streamSeed(1, 'fish')).not.toBe(streamSeed(2, 'fish'));
  });

  it('stays from 0 up to but not reaching 1, and spreads evenly', () => {
    const random = createRandom(7);
    const tenths = new Array<number>(10).fill(0);
    for (let i = 0; i < 20_000; i++) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      tenths[Math.floor(value * 10)] = (tenths[Math.floor(value * 10)] ?? 0) + 1;
    }
    for (const count of tenths) expect(Math.abs(count - 2000)).toBeLessThan(200);
  });

  it('gives streams for neighbouring seeds that do not move together', () => {
    let rising = 0;
    for (let seed = 0; seed < 2000; seed++) {
      if (stream(seed + 1, 'fish')() > stream(seed, 'fish')()) rising++;
    }
    expect(Math.abs(rising - 1000)).toBeLessThan(120);
  });
});

describe('time of day', () => {
  it('splits the clock into dawn, day, dusk and night', () => {
    expect(timeOfDay(4.99)).toBe('night');
    expect(timeOfDay(5)).toBe('dawn');
    expect(timeOfDay(8)).toBe('day');
    expect(timeOfDay(17.99)).toBe('day');
    expect(timeOfDay(18)).toBe('dusk');
    expect(timeOfDay(21)).toBe('night');
    expect(timeOfDay(0)).toBe('night');
    expect(timeOfDay(24 + 9)).toBe('day');
    expect(timeOfDay(-1)).toBe('night');
  });

  it('accounts for all 24 hours', () => {
    expect([hoursIn('dawn'), hoursIn('day'), hoursIn('dusk'), hoursIn('night')]).toEqual([
      3, 10, 3, 8,
    ]);
  });
});

describe('luck', () => {
  const { odds, rules } = CONTENT;

  it('leaves the plain chances alone at no luck', () => {
    const plain = tierChances(odds, 1);
    expect(plain.rare).toBe(odds.tiers.rare.chance);
    expect(plain.common).toBeCloseTo(odds.tiers.common.chance, 12);
    expect(total(Object.values(plain))).toBeCloseTo(1, 12);
  });

  it('moves chance from Common to the rarer tiers', () => {
    const lucky = tierChances(odds, 1.5);
    expect(lucky.rare).toBeCloseTo(0.135, 12);
    expect(lucky.legendary).toBeCloseTo(0.0075, 12);
    expect(lucky.common).toBeLessThan(odds.tiers.common.chance);
    expect(total(Object.values(lucky))).toBeCloseTo(1, 12);
  });

  it('never passes a tier ceiling, however much luck', () => {
    const absurd = tierChances(odds, 1000);
    for (const [id, tier] of Object.entries(odds.tiers)) {
      if (id !== 'common') expect(absurd[id as keyof typeof absurd]).toBe(tier.most);
    }
    expect(absurd.common).toBeGreaterThan(0.2);
    expect(total(Object.values(absurd))).toBeCloseTo(1, 12);
  });

  it('caps luck from weather, offerings and events at 2 times in total', () => {
    expect(luckMultiplier(0, 1, rules)).toBe(1);
    expect(luckMultiplier(25, 1, rules)).toBe(1.25);
    expect(luckMultiplier(0, 99, rules)).toBe(2);
    expect(luckMultiplier(25, 99, rules)).toBe(2.5);
    // Temporary sources can only help.
    expect(luckMultiplier(0, 0.2, rules)).toBe(1);
    // A rod with negative luck does hurt, but not below nothing.
    expect(luckMultiplier(-50, 1, rules)).toBe(0.5);
    expect(luckMultiplier(-500, 1, rules)).toBe(0);
  });
});

describe('catch table', () => {
  it('adds up to 1 in every water at every time of day', () => {
    for (const habitat of ['shallows', 'harbour', 'rocks']) {
      for (const time of ['dawn', 'day', 'dusk', 'night'] as const) {
        const table = catchTable(CONTENT, cast({ habitat, time }));
        expect(total(table.map((entry) => entry.chance))).toBeCloseTo(1, 12);
        for (const entry of table) expect(entry.chance).toBeGreaterThan(0);
      }
    }
  });

  it('only offers fish that live in that water', () => {
    const ids = catchTable(CONTENT, cast({ habitat: 'shallows' })).map((entry) => entry.fish.id);
    expect(ids.sort()).toEqual(
      ['brass-gurnard', 'pebble-perch', 'rain-mullet', 'reed-lancer', 'tide-gudgeon'].sort(),
    );
  });

  it('gives a missing rarity’s chance to the others', () => {
    // The shallows have no Epic or Legendary fish. At dawn in the rain every fish there is in season.
    const table = catchTable(CONTENT, cast({ habitat: 'shallows', time: 'dawn', weather: 'rain' }));
    const common = total(
      table.filter((entry) => entry.fish.rarity === 'common').map((entry) => entry.chance),
    );
    expect(common).toBeCloseTo(0.6 / (0.6 + 0.28 + 0.09), 12);
  });

  it('makes a fish outside its preferred time much rarer, never impossible', () => {
    // Uncommon in the harbour: Lantern Bream (dusk, night) and Rain Mullet (wet weather).
    const night = chanceOf(cast({ time: 'night' }), 'lantern-bream');
    const day = chanceOf(cast({ time: 'day' }), 'lantern-bream');
    expect(day).toBeGreaterThan(0);
    expect(night).toBeGreaterThan(day * 2);
    // Night, clear: the bream keeps its half of Uncommon (0.14); the Rain Mullet keeps a
    // quarter of its half (0.035); Common 0.6, Moonscale Gar 0.09 and Wickfish 0.024 are whole.
    expect(night).toBeCloseTo(0.14 / (0.6 + 0.14 + 0.035 + 0.09 + 0.024), 12);
    // Day, clear: bream, mullet, gar and Wickfish each keep a quarter.
    expect(day).toBeCloseTo(0.035 / (0.6 + 0.035 + 0.035 + 0.0225 + 0.006), 12);
  });

  it('applies a preference even to a fish that is alone in its rarity', () => {
    // The Wickfish is the harbour's only Epic.
    const night = chanceOf(cast({ time: 'night' }), 'wickfish');
    const day = chanceOf(cast({ time: 'day' }), 'wickfish');
    expect(night).toBeCloseTo(0.024 / 0.889, 12);
    expect(day).toBeCloseTo(0.006 / 0.6985, 12);
  });

  it('follows the weather too', () => {
    const wet = chanceOf(cast({ weather: 'rain', time: 'night' }), 'rain-mullet');
    const dry = chanceOf(cast({ weather: 'clear', time: 'night' }), 'rain-mullet');
    expect(wet).toBeCloseTo(0.14 / 0.994, 12);
    expect(dry).toBeCloseTo(0.035 / 0.889, 12);
  });

  it('gives more rare fish to a luckier rod, and more still in lucky weather', () => {
    const plain = chanceOf(cast({ time: 'night' }), 'wickfish');
    const rod = chanceOf(cast({ time: 'night', rod: STRONG }), 'wickfish');
    const both = chanceOf(cast({ time: 'night', rod: STRONG, temporaryLuck: 2 }), 'wickfish');
    const capped = chanceOf(cast({ time: 'night', rod: STRONG, temporaryLuck: 50 }), 'wickfish');
    expect(rod).toBeGreaterThan(plain);
    expect(both).toBeGreaterThan(rod);
    expect(capped).toBe(both);
  });

  it('lets a heavy fish bite on a weak rod: strength filters nothing out', () => {
    expect(chanceOf(cast({ habitat: 'rocks', time: 'night' }), 'tidewarden')).toBeGreaterThan(0);
  });

  it('refuses a water with no fish', () => {
    expect(() => catchTable(CONTENT, cast({ habitat: 'lagoon' }))).toThrow(
      /No fish live in lagoon/,
    );
  });
});

describe('weight', () => {
  const { rules } = CONTENT;
  const perch = species('pebble-perch'); // 0.15 to 0.9 kg

  it('keeps an ordinary fish inside its range, lighter more often than heavier', () => {
    expect(rollWeight(perch, rules, 0.5, 0)).toEqual({ grams: 150, size: 'normal' });
    expect(rollWeight(perch, rules, 0.5, 1)).toEqual({ grams: 900, size: 'normal' });
    // Half way through the rolls is well under half way through the range.
    expect(rollWeight(perch, rules, 0.5, 0.5).grams).toBe(415);
  });

  it('makes the lowest rolls Tiny and the highest Giant, outside the range', () => {
    expect(rollWeight(perch, rules, 0, 0)).toEqual({ grams: 75, size: 'tiny' });
    expect(rollWeight(perch, rules, 0.0199, 1)).toEqual({ grams: 150, size: 'tiny' });
    expect(rollWeight(perch, rules, 0.02, 0.5).size).toBe('normal');
    expect(rollWeight(perch, rules, 0.9799, 0.5).size).toBe('normal');
    expect(rollWeight(perch, rules, 0.98, 0)).toEqual({ grams: 900, size: 'giant' });
    expect(rollWeight(perch, rules, 0.999, 1)).toEqual({ grams: 1800, size: 'giant' });
  });

  it('never gives a fish of no weight', () => {
    const speck = { ...perch, weight: { min: 0.0001, max: 0.0002 } };
    expect(rollWeight(speck, rules, 0, 0).grams).toBe(1);
  });

  it('has an average that matches many rolls', () => {
    const random = createRandom(5);
    let sum = 0;
    const rolls = 200_000;
    for (let i = 0; i < rolls; i++) sum += rollWeight(perch, rules, random(), random()).grams;
    expect(sum / rolls / averageGrams(perch, rules)).toBeCloseTo(1, 2);
  });
});

describe('a fish too heavy for the rod', () => {
  const { rules } = CONTENT;

  it('is held in full up to the rod’s strength', () => {
    expect(strain(4999, 5, rules)).toBe(1);
    expect(strain(5000, 5, rules)).toBe(1);
  });

  it('is harder the heavier it is: a little over is a fight, far over is hopeless', () => {
    expect(strain(6000, 5, rules)).toBeCloseTo(0.579, 3);
    expect(strain(10_000, 5, rules)).toBe(0.125);
    expect(strain(20_000, 5, rules)).toBeCloseTo(0.03, 12);
    expect(strain(500_000, 5, rules)).toBe(rules.strain.least);
  });
});

describe('rewards', () => {
  const { rules, levels } = CONTENT;

  it('pays by weight', () => {
    expect(saleValue(30, 200, rules)).toBe(6);
    expect(saleValue(30, 400, rules)).toBe(12);
    expect(saleValue(28, 20_000, rules)).toBe(560);
  });

  it('pays at least 1 coin for any fish', () => {
    expect(saleValue(9, 20, rules)).toBe(1);
  });

  it('caps variant multipliers at 25 times together', () => {
    expect(saleValue(10, 1000, rules, [2, 3])).toBe(60);
    expect(saleValue(10, 1000, rules, [8, 8, 8])).toBe(250);
  });

  it('gives XP by area and rarity, and half as much again for a clean catch', () => {
    expect(catchXp(17, 1, false, rules)).toBe(17);
    expect(catchXp(17, 1, true, rules)).toBe(26);
    expect(catchXp(17, 15, false, rules)).toBe(255);
  });

  it('keeps the level curve the pacing targets were worked out with', () => {
    expect(xpToNext(1, levels)).toBe(136);
    expect(xpToNext(100, levels)).toBe(27_000);
    expect(xpToReach(15, levels)).toBe(15_544);
    expect(xpToReach(300, levels)).toBe(18_144_045);
  });

  it('finds the level for any amount of XP', () => {
    expect(levelAt(0, levels)).toEqual({ level: 1, into: 0, needed: 136 });
    expect(levelAt(135, levels)).toEqual({ level: 1, into: 135, needed: 136 });
    expect(levelAt(136, levels)).toEqual({ level: 2, into: 0, needed: 275 });
    expect(levelAt(15_544, levels).level).toBe(15);
    expect(levelAt(18_144_044, levels).level).toBe(299);
    expect(levelAt(18_144_045, levels)).toEqual({ level: 300, into: 0, needed: 0 });
    expect(levelAt(1e12, levels).level).toBe(300);
    expect(levelAt(-5, levels).level).toBe(1);
  });
});

describe('the wait for a bite', () => {
  const { rules } = CONTENT;

  it('falls in the starter range and shortens with lure', () => {
    expect(rollWait(0, 0, rules)).toBe(14_000);
    expect(rollWait(1, 0, rules)).toBe(26_000);
    expect(rollWait(0.5, 20, rules)).toBe(16_000);
  });

  it('never drops below the floor', () => {
    expect(rollWait(0, 95, rules)).toBe(3000);
    expect(rollWait(0.5, 100, rules)).toBe(3000);
    expect(rollWait(0.5, 400, rules)).toBe(3000);
  });
});

describe('a whole catch', () => {
  it('is the same every time for the same seed and conditions', () => {
    for (const seed of [0, 1, 2, 12345, 0xffffffff]) {
      expect(rollCatch(CONTENT, cast(), seed)).toEqual(rollCatch(CONTENT, cast(), seed));
    }
  });

  it('has not changed: this seed gives this exact catch', () => {
    expect(rollCatch(CONTENT, cast(), 2026)).toMatchInlineSnapshot(`
      {
        "canEscape": false,
        "cleanXp": 29,
        "fishId": "pier-darter",
        "grams": 59,
        "rarity": "common",
        "size": "normal",
        "strain": 1,
        "value": 3,
        "waitMs": 18362,
        "xp": 19,
      }
    `);
  });

  it('keeps the same fish for a seed when only the rod’s lure changes', () => {
    const slow = rollCatch(CONTENT, cast(), 99);
    const quick = rollCatch(CONTENT, cast({ rod: { ...STARTER, lure: 50 } }), 99);
    expect(quick.fishId).toBe(slow.fishId);
    expect(quick.grams).toBe(slow.grams);
    expect(quick.waitMs).toBeLessThan(slow.waitMs);
  });

  it('matches the catch table over many seeds', () => {
    const conditions = cast({ time: 'night' });
    const counts = new Map<string, number>();
    const rolls = 60_000;
    for (let seed = 0; seed < rolls; seed++) {
      const { fishId } = rollCatch(CONTENT, conditions, seed);
      counts.set(fishId, (counts.get(fishId) ?? 0) + 1);
    }
    for (const { fish, chance } of catchTable(CONTENT, conditions)) {
      const seen = (counts.get(fish.id) ?? 0) / rolls;
      // Within five standard errors, so a correct roll essentially never fails this.
      const slack = 5 * Math.sqrt((chance * (1 - chance)) / rolls);
      expect(Math.abs(seen - chance), fish.id).toBeLessThan(slack);
    }
  });

  it('makes about 2 in 100 Tiny and 2 in 100 Giant', () => {
    let tiny = 0;
    let giant = 0;
    const rolls = 50_000;
    for (let seed = 0; seed < rolls; seed++) {
      const { size } = rollCatch(CONTENT, cast(), seed);
      if (size === 'tiny') tiny++;
      if (size === 'giant') giant++;
    }
    expect(tiny / rolls).toBeCloseTo(0.02, 2);
    expect(giant / rolls).toBeCloseTo(0.02, 2);
  });

  it('gives every catch a sound weight, value, XP and wait', () => {
    for (let seed = 0; seed < 5000; seed++) {
      const result = rollCatch(CONTENT, cast({ habitat: 'rocks', time: 'night' }), seed);
      const fish = species(result.fishId);
      expect(Number.isInteger(result.grams)).toBe(true);
      expect(result.grams).toBeGreaterThanOrEqual(fish.weight.min * 500 - 1);
      expect(result.grams).toBeLessThanOrEqual(fish.weight.max * 2000 + 1);
      expect(result.value).toBeGreaterThanOrEqual(1);
      expect(result.cleanXp).toBeGreaterThan(result.xp);
      expect(result.waitMs).toBeGreaterThanOrEqual(14_000);
      expect(result.waitMs).toBeLessThanOrEqual(26_000);
      expect(result.strain).toBeGreaterThan(0);
      expect(result.strain).toBeLessThanOrEqual(1);
    }
  });

  it('lets the Tidewarden bite on the starter rod, strained and able to escape', () => {
    const conditions = cast({ habitat: 'rocks', time: 'night' });
    let seed = 0;
    while (rollCatch(CONTENT, conditions, seed).fishId !== 'tidewarden') seed++;
    const weak = rollCatch(CONTENT, conditions, seed);
    expect(weak.grams).toBeGreaterThan(5000);
    expect(weak.strain).toBeLessThan(0.2);
    expect(weak.canEscape).toBe(true);
  });

  it('lets even a Common fish escape when it is too heavy for the rod', () => {
    const feeble = cast({ rod: { ...STARTER, strength: 0.01 } });
    const result = rollCatch(CONTENT, feeble, 3);
    expect(result.strain).toBeLessThan(1);
    expect(result.canEscape).toBe(true);
    // The same fish on a rod that holds it cannot get away if it is Common or Uncommon.
    const held = rollCatch(CONTENT, cast(), 3);
    expect(held.fishId).toBe(result.fishId);
    expect(held.strain).toBe(1);
    expect(held.canEscape).toBe(['common', 'uncommon'].includes(held.rarity) === false);
  });
});

describe('this package', () => {
  const source = import.meta.dirname;
  const files = readdirSync(source).filter(
    (name) => name.endsWith('.ts') && !name.includes('.test.'),
  );
  const read = (name: string): string => readFileSync(join(source, name), 'utf8');

  it('never uses unseeded randomness or the clock', () => {
    const banned = /Math\.random|Date\.now|new Date|performance\.now/;
    expect(files.length).toBeGreaterThan(5);
    // random.ts names Math.random in a comment, to say it is not allowed.
    const guilty = files.filter((name) =>
      banned.test(read(name).replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')),
    );
    expect(guilty).toEqual([]);
  });

  it('takes only types from the secret half of the game data, so the client can import it', () => {
    const guilty = files.filter((name) =>
      /^import (?!type )[^;]*'@fishly\/content\/secret'/m.test(read(name)),
    );
    expect(guilty).toEqual([]);
  });
});
