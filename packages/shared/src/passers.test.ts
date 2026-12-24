import { isWonder, OUTLINE_IDS, type OutlineId, PASSERS } from '@fishly/content';
import {
  CONTENT,
  type Content,
  FISH_SECRETS,
  TIMES_OF_DAY,
  WEATHERS,
} from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable, rollCatch } from './catch.ts';
import { tierChances } from './luck.ts';
import {
  isBeside,
  kindsOf,
  lengthOf,
  memberAt,
  outlineOf,
  outlineRule,
  outlineShares,
  type Passer,
  passerAt,
} from './passers.ts';

const { passerOdds: odds, areas, fish } = CONTENT;
const rod = { lure: 0, luck: 0, control: 0, calm: 0, strength: 1e9 };
const sky = { time: 'day', weather: 'clear', season: 'summer' } as const;
/** Every water that has fish to see. */
const waters = areas.flatMap(({ id: area, habitats }) =>
  habitats
    .filter(({ id }) => odds.without[id] === undefined)
    .map(({ id: habitat }) => ({ area, habitat })),
);
const summed = (
  rows: ReturnType<typeof catchTable>,
  by: (row: (typeof rows)[number]) => string,
) => {
  const sums = new Map<string, number>();
  for (const row of rows) sums.set(by(row), (sums.get(by(row)) ?? 0) + row.chance);
  return sums;
};

describe('which fish an outline may be', () => {
  it('has something to see in every water that says of itself no other, and gives each a reason', () => {
    expect(waters.length).toBeGreaterThan(35);
    for (const { area, habitat } of waters) {
      expect(Object.keys(kindsOf(CONTENT, area, habitat)), `${area}/${habitat}`).not.toHaveLength(
        0,
      );
    }
    const known = new Set(areas.flatMap(({ habitats }) => habitats.map(({ id }) => id)));
    for (const [habitat, why] of Object.entries(odds.without)) {
      expect(known.has(habitat), habitat).toBe(true);
      expect(why.length).toBeGreaterThan(20);
    }
  });

  it('is never one fish alone, so that to see one never says which it is', () => {
    for (const { area, habitat } of waters) {
      const kinds = kindsOf(CONTENT, area, habitat);
      for (const [id, all] of Object.entries(kinds)) {
        expect(all.length, `${id} in ${habitat}`).toBeGreaterThan(1);
        // Skimmers are of a page of their own.
        const water = id === 'skim' ? CONTENT.bird.only.waters[area] : habitat;
        for (const one of all) expect(FISH_SECRETS[one]?.habitats).toContain(water);
      }
      // Whatever bites at any time swims there as something.
      const seen = new Set(Object.values(kinds).flat());
      for (const { id, area: its, rarity } of fish) {
        const secret = FISH_SECRETS[id];
        if (its !== area || !secret?.habitats.includes(habitat) || secret.only || secret.under)
          continue;
        // A wonder is never told of, not even as a shape.
        if (isWonder(rarity)) {
          expect(seen.has(id), id).toBe(false);
          continue;
        }
        expect(seen.has(id), `${id} in ${habitat}`).toBe(true);
      }
    }
  });

  it('has great ones that are heavy and rare', () => {
    for (const { area, habitat } of waters) {
      for (const id of kindsOf(CONTENT, area, habitat).great ?? []) {
        const species = fish.find((one) => one.id === id);
        expect(species?.weight.max).toBeGreaterThanOrEqual(odds.greatFrom.kg);
        expect(['common', 'uncommon']).not.toContain(species?.rarity);
      }
    }
  });

  it('goes by what one would see from above', () => {
    const of = (id: string): string => {
      const species = fish.find((one) => one.id === id);
      return species ? outlineOf(species) : 'none';
    };
    expect(of('dock-sprat')).toBe('fry');
    expect(of('rain-mullet')).toBe('fish');
    expect(of('fathom-eel')).toBe('ribbon');
    expect(of('noonshadow-ray')).toBe('round');
    expect(of('bollard-crab')).toBe('round');
  });

  it('shows those oftener that bite at this hour, under this weather', () => {
    for (const { area, habitat } of waters) {
      for (const time of TIMES_OF_DAY) {
        for (const weather of WEATHERS) {
          const shares = outlineShares(CONTENT, { area, habitat, time, weather, season: 'spring' });
          expect(shares.reduce((sum, { share }) => sum + share, 0)).toBeCloseTo(1, 6);
        }
      }
    }
    const reef = (time: 'day' | 'night'): number =>
      outlineShares(CONTENT, { ...sky, time, area: 'open-sea', habitat: 'reef' }).find(
        ({ id }) => id === 'ribbon',
      )?.share ?? 0;
    // The Fathom Eel comes out at night.
    expect(reef('night')).toBeGreaterThan(reef('day') * 1.2);
  });
});

describe('a cast beside one', () => {
  const each = (check: (now: CatchConditions, kind: OutlineId, all: readonly string[]) => void) => {
    for (const { area, habitat } of waters) {
      for (const [kind, all] of Object.entries(kindsOf(CONTENT, area, habitat))) {
        check({ ...sky, area, habitat, rod }, kind as OutlineId, all);
      }
    }
  };

  it('makes its kind likelier and no rarity, but for a great one and its little luck', () => {
    let draws = 0;
    each((now, kind, all) => {
      const plain = catchTable(CONTENT, now);
      const beside = catchTable(CONTENT, { ...now, seen: kind });
      expect(beside.reduce((sum, { chance }) => sum + chance, 0)).toBeCloseTo(1, 9);
      const its = (rows: typeof plain): number =>
        rows.reduce((sum, row) => sum + (all.includes(row.fish.id) ? row.chance : 0), 0);
      expect(its(beside)).toBeGreaterThanOrEqual(its(plain) - 1e-9);
      if (its(beside) > its(plain) * 1.2) draws++;
      if (kind === 'great') return;
      const [before, after] = [plain, beside].map((rows) =>
        summed(rows, ({ fish: { rarity } }) => rarity),
      );
      for (const [rarity, chance] of before ?? [])
        expect(after?.get(rarity)).toBeCloseTo(chance, 9);
    });
    expect(draws).toBeGreaterThan(20);
  });

  it('never brings more luck than twice, nor a rarity past its ceiling', () => {
    each((now, kind) => {
      if (kind !== 'great') return;
      const beside = catchTable(CONTENT, { ...now, seen: kind, temporaryLuck: 1.8 });
      const twice = catchTable(CONTENT, { ...now, temporaryLuck: 2 });
      const [mine, most] = [beside, twice].map((rows) =>
        summed(rows, ({ fish: { rarity } }) => rarity),
      );
      for (const [rarity, chance] of mine ?? []) {
        if (rarity === 'common') continue;
        expect(chance).toBeLessThanOrEqual((most?.get(rarity) ?? 0) + 1e-9);
      }
    });
    expect(odds.greatGives.luck).toBeLessThanOrEqual(CONTENT.rules.mostTemporaryLuck);
    expect(tierChances(CONTENT.odds, odds.greatGives.luck).mythic).toBeLessThan(
      CONTENT.odds.tiers.mythic.most,
    );
  });

  it('is no surer to be a fish of it than it says, and a great one is oftener a Giant', () => {
    const now: CatchConditions = { ...sky, area: 'lanternquay', habitat: 'harbour', rod };
    const count = (seen?: OutlineId): number => {
      let giants = 0;
      for (let seed = 0; seed < 3000; seed++) {
        if (rollCatch(CONTENT, { ...now, ...(seen && { seen }) }, seed)?.size === 'giant') giants++;
      }
      return giants / 3000;
    };
    expect(count('fry')).toBeCloseTo(CONTENT.rules.weight.giantChance, 1);
    expect(count('great')).toBeGreaterThan(count() * 4);
  });

  it('does nothing in a water without the outline', () => {
    const now: CatchConditions = { ...sky, area: 'coral-steps', habitat: 'pools', rod };
    expect(catchTable(CONTENT, { ...now, seen: 'ribbon' })).toEqual(catchTable(CONTENT, now));
  });

  it('works a new set of data out anew', () => {
    const none: Content = {
      ...CONTENT,
      passerOdds: { ...odds, without: { ...odds.without, harbour: 'None.' } },
    };
    expect(kindsOf(none, 'lanternquay', 'harbour')).toEqual({});
    expect(kindsOf(CONTENT, 'lanternquay', 'harbour')).not.toEqual({});
  });
});

describe('how one swims', () => {
  const one = (kind: OutlineId, more: Partial<Passer> = {}): Passer => ({
    id: 1,
    kind,
    count: 1,
    x: 10,
    z: -4,
    roam: outlineRule(PASSERS, kind).roam.most,
    seed: 77,
    ...more,
  });

  it('is where the seed and the time say, on the page and in the room', () => {
    const school = one('fry', { count: 12 });
    for (const at of [0, 3.7, 90, 311.25]) {
      for (let i = 0; i < 12; i++) {
        expect(memberAt(PASSERS, { ...school }, i, at)).toEqual(memberAt(PASSERS, school, i, at));
      }
    }
    expect(passerAt(PASSERS, { ...school, seed: 78 }, 5)).not.toEqual(passerAt(PASSERS, school, 5));
  });

  it('keeps to its beat, never jumps, and turns as it goes', () => {
    for (const kind of OUTLINE_IDS) {
      const { roam, speed } = outlineRule(PASSERS, kind);
      for (const wide of [roam.least, roam.most]) {
        for (const seed of [1, 2, 3, 4, 5]) {
          const passer = one(kind, { roam: wide, seed, count: kind === 'fry' ? 9 : 1 });
          for (let i = 0; i < passer.count; i++) {
            let last = memberAt(PASSERS, passer, i, 0);
            for (let t = 0.1; t < 60; t += 0.1) {
              const at = memberAt(PASSERS, passer, i, t);
              expect(Math.hypot(at.x - passer.x, at.z - passer.z)).toBeLessThanOrEqual(wide + 1e-9);
              const went = Math.hypot(at.x - last.x, at.z - last.z) / 0.1;
              expect(went).toBeLessThan(speed * 3 + 0.2);
              last = at;
            }
          }
        }
      }
    }
  });

  it('is beside a bobber that is near its middle, and its school lies about that', () => {
    const school = one('fry', { count: 15 });
    const at = passerAt(PASSERS, school, 40);
    expect(isBeside(PASSERS, 'fry', at, at.x + 3, at.z)).toBe(true);
    expect(isBeside(PASSERS, 'fry', at, at.x + 3.5, at.z)).toBe(false);
    for (let i = 0; i < 15; i++) {
      const fishAt = memberAt(PASSERS, school, i, 40);
      expect(Math.hypot(fishAt.x - at.x, fishAt.z - at.z)).toBeLessThan(3.2);
      // None swims in another.
      for (let j = 0; j < i; j++) {
        const other = memberAt(PASSERS, school, j, 40);
        expect(Math.hypot(fishAt.x - other.x, fishAt.z - other.z)).toBeGreaterThan(0.15);
      }
      expect(lengthOf(school, i)).toBeGreaterThan(0.8);
      expect(lengthOf(school, i)).toBeLessThan(1.2);
    }
  });
});
