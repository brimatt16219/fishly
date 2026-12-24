import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isWonder, type RarityId, type RodStats } from '@fishly/content';
import { CONTENT, type Content } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type Catch, type CatchConditions, catchTable, rollCatch, rollWait } from './catch.ts';
import { luckMultiplier, tierChances, wonderChance } from './luck.ts';
import { createRandom, stream, streamSeed } from './random.ts';
import { catchXp, levelAt, saleValue, unlocksReached, xpToNext, xpToReach } from './reward.ts';
import { hoursIn, timeOfDay } from './time.ts';
import { averageGrams, canHook, rollWeight } from './weight.ts';

const STARTER: RodStats = { lure: 0, luck: 0, control: 0, calm: 0, strength: 5 };
const STRONG: RodStats = { lure: 20, luck: 25, control: 10, calm: 10, strength: 40 };

/** A catch that must exist: these tests use rods that can hook something. */
const roll = (conditions: CatchConditions, seed: number): Catch => {
  const result = rollCatch(CONTENT, conditions, seed);
  if (!result) throw new Error('Nothing could be hooked');
  return result;
};

const cast = (change: Partial<CatchConditions> = {}): CatchConditions => ({
  area: 'lanternquay',
  habitat: 'harbour',
  time: 'day',
  weather: 'clear',
  season: 'summer',
  rod: STARTER,
  ...change,
});

/** The game without its wonders, whose small chances would blur the sums below. */
const PLAIN: Content = { ...CONTENT, fish: CONTENT.fish.filter(({ rarity }) => !isWonder(rarity)) };

const chanceOf = (conditions: CatchConditions, fishId: string, content: Content = PLAIN) =>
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
      if (id === 'common') continue;
      const rarity = id as RarityId;
      expect(absurd[rarity]).toBe(isWonder(rarity) ? 0 : tier.most);
      if (isWonder(rarity)) expect(wonderChance(odds, rarity, 1000)).toBe(tier.most);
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
      [
        'bellback-turtle',
        'brass-gurnard',
        'pebble-perch',
        'rain-mullet',
        'reed-lancer',
        'tide-gudgeon',
      ].sort(),
    );
  });

  it('gives a missing rarity’s chance to the others', () => {
    // The shallows have no fish above Rare. At dawn in the rain in spring every fish there
    // is in season but the Brass Gurnard, half of Rare, which keeps six tenths.
    const table = catchTable(
      CONTENT,
      cast({ habitat: 'shallows', time: 'dawn', weather: 'rain', season: 'spring' }),
    );
    const common = total(
      table.filter((entry) => entry.fish.rarity === 'common').map((entry) => entry.chance),
    );
    expect(common).toBeCloseTo(0.6 / (0.6 + 0.28 + 0.045 * 1.6), 12);
  });

  it('makes a fish outside its preferred time much rarer, never impossible', () => {
    // Uncommon in the harbour: Lantern Bream and Lampshade Jelly (dusk, night) and Rain Mullet
    // (wet weather).
    const night = chanceOf(cast({ time: 'night', season: 'winter' }), 'lantern-bream');
    const day = chanceOf(cast({ time: 'day', season: 'winter' }), 'lantern-bream');
    expect(day).toBeGreaterThan(0);
    expect(night).toBeGreaterThan(day * 2);
    // Night, clear: bream and jelly keep their thirds of Uncommon and the mullet a quarter of
    // its own. Common 0.6, Moonscale Gar 0.09 and Wickfish 0.024 are whole.
    const third = 0.28 / 3;
    expect(night).toBeCloseTo(third / (0.6 + third * 2.25 + 0.09 + 0.024), 12);
    // Day, clear: all of those keep a quarter, but the Common fish.
    expect(day).toBeCloseTo(third / 4 / (0.6 + third * 0.75 + 0.0225 + 0.006), 12);
  });

  it('applies a preference even to a fish that is alone in its rarity', () => {
    // The Wickfish is the harbour's only Epic. All the chances of the test above add to 0.924 by
    // night and 0.6985 by day.
    const night = chanceOf(cast({ time: 'night', season: 'winter' }), 'wickfish');
    const day = chanceOf(cast({ time: 'day', season: 'winter' }), 'wickfish');
    expect(night).toBeCloseTo(0.024 / 0.924, 12);
    expect(day).toBeCloseTo(0.006 / 0.6985, 12);
  });

  it('follows the weather too', () => {
    const wet = chanceOf(cast({ weather: 'rain', time: 'night', season: 'winter' }), 'rain-mullet');
    const dry = chanceOf(
      cast({ weather: 'clear', time: 'night', season: 'winter' }),
      'rain-mullet',
    );
    expect(wet).toBeCloseTo(0.28 / 3 / 0.994, 12);
    expect(dry).toBeCloseTo(0.07 / 3 / 0.924, 12);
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

  it('leaves out a species whose lightest fish is too heavy for the rod', () => {
    // The Tidewarden weighs 9 kg or more. The starter rod holds 5 kg, the next 15 kg.
    const night = cast({ habitat: 'rocks', time: 'night' });
    expect(chanceOf(night, 'tidewarden')).toBe(0);
    const table = catchTable(CONTENT, night);
    expect(table.map((entry) => entry.fish.id)).not.toContain('tidewarden');
    expect(total(table.map((entry) => entry.chance))).toBeCloseTo(1, 12);
    expect(chanceOf({ ...night, rod: { ...STARTER, strength: 15 } }, 'tidewarden')).toBeGreaterThan(
      0,
    );
  });

  it('judges by the lightest of the species, so the limit itself is enough', () => {
    const night = cast({ habitat: 'rocks', time: 'night' });
    expect(chanceOf({ ...night, rod: { ...STARTER, strength: 9 } }, 'tidewarden')).toBeGreaterThan(
      0,
    );
    expect(chanceOf({ ...night, rod: { ...STARTER, strength: 8.99 } }, 'tidewarden')).toBe(0);
  });

  it('gives a too-heavy fish’s chance to the others', () => {
    const night = cast({ habitat: 'rocks', time: 'night' });
    const weak = chanceOf(night, 'pebble-perch');
    const strong = chanceOf({ ...night, rod: { ...STARTER, strength: 15 } }, 'pebble-perch');
    expect(weak).toBeGreaterThan(strong);
  });

  it('is empty when the rod can hook nothing in the water', () => {
    // The lightest fish in the harbour is the Dock Sprat at 20 g.
    expect(catchTable(CONTENT, cast({ rod: { ...STARTER, strength: 0.01 } }))).toEqual([]);
    expect(catchTable(CONTENT, cast({ rod: { ...STARTER, strength: 0.02 } }))).toHaveLength(1);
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

describe('what a rod can hook', () => {
  it('is any species whose lightest fish is within its strength', () => {
    const gar = species('moonscale-gar'); // 1.2 to 6 kg
    expect(canHook(gar, 5)).toBe(true);
    expect(canHook(gar, 1.2)).toBe(true);
    expect(canHook(gar, 1.19)).toBe(false);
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

  it('names what a level-up opened, rods, baits, boats and unlocks, lowest level first', () => {
    const rods = CONTENT.rods.map((rod, index) => ({ ...rod, level: [1, 8, 12][index] ?? 1 }));
    const content = {
      rods,
      baits: CONTENT.baits.slice(0, 1).map((bait) => ({ ...bait, level: 11 })),
      bags: CONTENT.bags.slice(0, 2).map((bag, index) => ({ ...bag, level: [1, 9][index] ?? 1 })),
      boats: CONTENT.boats.filter((boat) => boat.id === 'sailing-skiff'),
      levels: { ...levels, unlocks: [{ level: 10, words: 'Something new' }] },
    };
    expect(unlocksReached(1, 2, content)).toEqual([]);
    expect(unlocksReached(7, 8, content)).toEqual(['Quayside Rod at the shop']);
    expect(unlocksReached(7, 12, content)).toEqual([
      'Quayside Rod at the shop',
      'Wicker Creel at the shop',
      'Something new',
      'Lugworm bait',
      'Lamplighter Rod at the shop',
      'Sailing Skiff at the boatyard',
    ]);
    // The level already held is not opened again.
    expect(unlocksReached(9, 9, content)).toEqual([]);
    // With the game data as it stands.
    expect(unlocksReached(9, 11, CONTENT)).toEqual([
      'Squeaky Duck bait',
      'Your first charm slot',
      'The workbench and a first trap',
      'The title "Knows a Knot"',
      'Changeling Grub bait',
    ]);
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
      expect(roll(cast(), seed)).toEqual(roll(cast(), seed));
    }
  });

  it('has not changed: this seed gives this exact catch', () => {
    expect(roll(cast(), 2026)).toMatchInlineSnapshot(`
      {
        "cleanXp": 29,
        "fishId": "pier-darter",
        "grams": 59,
        "rarity": "common",
        "size": "normal",
        "value": 3,
        "waitMs": 18362,
        "xp": 19,
      }
    `);
  });

  it('keeps the same fish for a seed when only the rod’s lure changes', () => {
    const slow = roll(cast(), 99);
    const quick = roll(cast({ rod: { ...STARTER, lure: 50 } }), 99);
    expect(quick.fishId).toBe(slow.fishId);
    expect(quick.grams).toBe(slow.grams);
    expect(quick.waitMs).toBeLessThan(slow.waitMs);
  });

  it('matches the catch table over many seeds', () => {
    const conditions = cast({ time: 'night' });
    const counts = new Map<string, number>();
    const rolls = 60_000;
    for (let seed = 0; seed < rolls; seed++) {
      const { fishId } = roll(conditions, seed);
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
      const { size } = roll(cast(), seed);
      if (size === 'tiny') tiny++;
      if (size === 'giant') giant++;
    }
    expect(tiny / rolls).toBeCloseTo(0.02, 2);
    expect(giant / rolls).toBeCloseTo(0.02, 2);
  });

  it('gives every catch a sound weight, value, XP and wait', () => {
    for (let seed = 0; seed < 5000; seed++) {
      const result = roll(cast({ habitat: 'rocks', time: 'night' }), seed);
      const fish = species(result.fishId);
      expect(Number.isInteger(result.grams)).toBe(true);
      expect(result.grams).toBeGreaterThanOrEqual(fish.weight.min * 500 - 1);
      expect(result.grams).toBeLessThanOrEqual(fish.weight.max * 2000 + 1);
      expect(result.value).toBeGreaterThanOrEqual(1);
      expect(result.cleanXp).toBeGreaterThan(result.xp);
      expect(result.waitMs).toBeGreaterThanOrEqual(14_000);
      expect(result.waitMs).toBeLessThanOrEqual(26_000);
    }
  });

  it('never brings up a Tidewarden on the starter rod', () => {
    const conditions = cast({ habitat: 'rocks', time: 'night' });
    for (let seed = 0; seed < 20_000; seed++) {
      expect(roll(conditions, seed).fishId).not.toBe('tidewarden');
    }
  });

  it('can bring up a fish heavier than the rod’s strength, as long as its species is hookable', () => {
    // The Moonscale Gar runs from 1.2 to 6 kg, and a Giant up to 12 kg, on a 5 kg rod.
    const conditions = cast({ time: 'night' });
    let heaviest = 0;
    for (let seed = 0; seed < 60_000; seed++) {
      const result = roll(conditions, seed);
      if (result.fishId === 'moonscale-gar') heaviest = Math.max(heaviest, result.grams);
    }
    expect(heaviest).toBeGreaterThan(5000);
  });

  it('gives nothing when the rod can hook no fish in the water', () => {
    expect(rollCatch(CONTENT, cast({ rod: { ...STARTER, strength: 0.01 } }), 1)).toBeUndefined();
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
