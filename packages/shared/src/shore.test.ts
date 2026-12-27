import { CLAMS, SCHOOL_NET, SEA_ANIMALS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import type { CaughtFish } from './messages.ts';
import { kindsOf } from './passers.ts';
import {
  animalsComing,
  clamAt,
  clamStands,
  emptyClams,
  letGoOf,
  netDries,
  type Pearls,
  pearlsFound,
  pearlsLeft,
  readPearls,
  schoolFish,
  takePearl,
} from './shore.ts';

const TODAY = '2026-12-26';
const NONE = readPearls(0, []);
const BEST = CLAMS.pearls.at(-1)?.pearl;

describe('the animals of the sea', () => {
  it('come in their own waters and hours, and share one chance', () => {
    const floes = { area: 'frostspire-reach', habitat: 'floe-water' } as const;
    const day = animalsComing(SEA_ANIMALS, { ...floes, time: 'day' }, 0.03);
    expect(day).toHaveLength(3);
    expect(day.reduce((sum, { chance }) => sum + chance, 0)).toBeCloseTo(0.03);
    expect(animalsComing(SEA_ANIMALS, { ...floes, time: 'night' }, 0.03)).toHaveLength(1);
    const quay = { area: 'lanternquay', habitat: 'harbour', time: 'day' } as const;
    expect(animalsComing(SEA_ANIMALS, quay, 0.03)).toEqual([]);
  });

  it('are let go: they leave their worth once, and are worth nothing after', () => {
    const fish = { fishId: 'drift-seal', grams: 90_000, value: 700, xp: 40 } as CaughtFish;
    expect(letGoOf(fish)).toMatchObject({ letGo: 700, value: 0, xp: 40 });
    const sprat = { ...fish, fishId: 'dock-sprat' };
    expect(letGoOf(sprat)).toBe(sprat);
  });
});

describe('the clams', () => {
  it('open and shut by the clock, each in its turn', () => {
    for (const { id } of CLAMS.clams) {
      const open = Array.from({ length: CLAMS.every }, (_, s) => clamStands(CLAMS, id, s * 1000));
      const many = open.filter((left) => left > 0).length;
      expect(Math.abs(many - CLAMS.open)).toBeLessThanOrEqual(1);
    }
    const now = CLAMS.clams.map(({ id }) => clamStands(CLAMS, id, 0));
    expect(new Set(now).size).toBe(CLAMS.clams.length);
  });

  it('are reached from beside them alone', () => {
    for (const clam of CLAMS.clams) expect(clamAt(CLAMS, clam.x, clam.z)).toBe(clam);
    expect(clamAt(CLAMS, 0, 0)).toBeUndefined();
  });

  it('give one a day each, and a clock set back fills none', () => {
    const one = takePearl(CLAMS, NONE, 'clam-low', TODAY, 1);
    if (!one) throw new Error('Nothing in it');
    expect(takePearl(CLAMS, one.after, 'clam-low', TODAY, 2)).toBeUndefined();
    expect(takePearl(CLAMS, one.after, 'clam-low', '2026-12-25', 2)).toBeUndefined();
    expect(takePearl(CLAMS, one.after, 'clam-heel', TODAY, 2)?.after.count).toBe(2);
    expect(takePearl(CLAMS, one.after, 'clam-low', '2026-12-27', 2)).toBeDefined();
    expect(emptyClams(one.after, TODAY)).toEqual(['clam-low']);
    expect(readPearls(1, pearlsFound(one.after))).toEqual(one.after);
  });

  it('give the best for certain by the count, and as often as is written', () => {
    let kept: Pearls = NONE;
    let [worst, wait] = [0, 0];
    const seen: Record<string, number> = {};
    const all = 40_000;
    for (let i = 0; i < all; i++) {
      const sure = pearlsLeft(CLAMS, kept) === 0;
      const got = takePearl(CLAMS, { ...kept, day: '' }, 'clam-low', TODAY, i);
      if (!got) throw new Error('Nothing in it');
      if (sure) expect(got.pearl).toBe(BEST);
      kept = got.after;
      wait = got.pearl === BEST ? 0 : wait + 1;
      worst = Math.max(worst, wait);
      seen[got.pearl] = (seen[got.pearl] ?? 0) + 1;
    }
    expect(worst).toBe(CLAMS.by - 1);
    expect(seen['milk-pearl'] ?? 0).toBeGreaterThan(all * 0.27);
    // The count makes it a little likelier than its odds say.
    expect(seen[BEST ?? ''] ?? 0).toBeGreaterThan(all * 0.025);
  });
});

describe('a net thrown over a school', () => {
  const sky = { time: 'day', weather: 'clear', season: 'spring' } as const;

  it('brings one kind for all of it, of that outline, and never a rare one', () => {
    let some = 0;
    for (const area of CONTENT.areas) {
      for (const { id: habitat } of area.habitats) {
        const kinds = kindsOf(CONTENT, area.id, habitat);
        for (const outline of Object.keys(kinds) as (keyof typeof kinds)[]) {
          for (let seed = 0; seed < 4; seed++) {
            const water = { area: area.id, habitat, ...sky };
            const fish = schoolFish(CONTENT, water, outline, 5, seed);
            if (fish.length === 0) continue;
            some++;
            expect(fish).toHaveLength(5);
            const ids = new Set(fish.map(({ fishId }) => fishId));
            expect(ids.size).toBe(1);
            const [id = ''] = ids;
            expect(kinds[outline]).toContain(id);
            const rarity = CONTENT.fish.find((one) => one.id === id)?.rarity;
            expect(['common', 'uncommon']).toContain(rarity);
          }
        }
      }
    }
    expect(some).toBeGreaterThan(100);
  });

  it('has to dry, whatever the clock does', () => {
    expect(netDries(SCHOOL_NET, 0, 1e12)).toBe(0);
    expect(netDries(SCHOOL_NET, 1e12, 1e12 + 60_000)).toBe(SCHOOL_NET.dries - 60);
    expect(netDries(SCHOOL_NET, 1e12 + 9e9, 1e12)).toBe(SCHOOL_NET.dries);
  });
});
