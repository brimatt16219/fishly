import { BIRD, FISH, isWonder, NETS, pageOf, RARITIES, RARITY_IDS, TRAPS } from '@fishly/content';
import { CONTENT, type Content } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { birdTable } from './bird.ts';
import { pageFinished } from './book.ts';
import { type CatchConditions, catchTable } from './catch.ts';
import { findingsOf } from './findings.ts';
import { netFish, trapFish } from './haul.ts';
import { hallRates } from './income.ts';
import { earnProgress } from './loadout.ts';
import { wonderChance } from './luck.ts';
import { averageGrams } from './weight.ts';

const WONDERS = FISH.filter(({ rarity }) => isWonder(rarity));
/** The same sea before there was any of them. */
const BEFORE: Content = {
  ...CONTENT,
  fish: CONTENT.fish.filter(({ rarity }) => !isWonder(rarity)),
};
const cast = (change: Partial<CatchConditions>): CatchConditions => ({
  area: 'lanternquay',
  habitat: 'harbour',
  time: 'night',
  weather: 'clear',
  season: 'summer',
  rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 10 },
  ...change,
});
const watersOf = (fishId: string) => CONTENT.secrets[fishId]?.habitats ?? [];

describe('a wonder', () => {
  it('is one of the four rarities past Mythic, and each has a fish by now', () => {
    expect(RARITIES.filter(({ wonder }) => wonder).map(({ id }) => id)).toEqual(
      RARITY_IDS.slice(RARITY_IDS.indexOf('mythic') + 1),
    );
    for (const rarity of ['exotic', 'prismatic', 'secret', 'divine'] as const) {
      expect(
        WONDERS.some((fish) => fish.rarity === rarity),
        rarity,
      ).toBe(true);
    }
  });

  it('comes once in 10,000 casts by the old quay at night, on any rod', () => {
    const table = catchTable(CONTENT, cast({}));
    const ferry = table.find(({ fish }) => fish.id === 'last-ferry-home');
    expect(ferry?.chance).toBeCloseTo(1 / 10_000, 12);
    // By day a quarter of that, and with the bait it likes not twice as often.
    const chance = (change: Partial<CatchConditions>): number =>
      catchTable(CONTENT, cast(change)).find(({ fish }) => fish.id === 'last-ferry-home')?.chance ??
      0;
    expect(chance({ time: 'day' })).toBeCloseTo(1 / 40_000, 12);
    expect(chance({ bait: 'glow-grub' })).toBeCloseTo(1.8 / 10_000, 12);
  });

  it('makes nothing rarer but the Common fish beside it, and nothing at all where none lives', () => {
    const rod = { lure: 0, luck: 300, control: 0, calm: 0, strength: 1e9 };
    for (const { id: area, habitats } of CONTENT.areas) {
      for (const { id: habitat } of habitats) {
        if (!CONTENT.fish.some((one) => one.area === area && watersOf(one.id).includes(habitat)))
          continue;
        const here = WONDERS.some((one) => one.area === area && watersOf(one.id).includes(habitat));
        for (const time of ['day', 'night'] as const) {
          for (const stats of [rod, { ...rod, luck: 0 }]) {
            const at = cast({ area, habitat, time, rod: stats, past: true, fruit: 'golden' });
            const old = new Map(
              catchTable(BEFORE, at).map(({ fish, chance }) => [fish.id, chance]),
            );
            for (const { fish, chance } of catchTable(CONTENT, at)) {
              if (isWonder(fish.rarity)) continue;
              const was = old.get(fish.id) ?? 0;
              if (here && fish.rarity === 'common') expect(was - chance).toBeLessThan(0.001);
              else expect(chance, fish.id).toBe(was);
            }
          }
        }
      }
    }
  });

  it('is likelier with luck, up to twice', () => {
    for (const id of ['exotic', 'prismatic', 'secret', 'divine'] as const) {
      const plain = CONTENT.odds.tiers[id].chance;
      expect(wonderChance(CONTENT.odds, id, 1.5)).toBeCloseTo(plain * 1.5, 12);
      expect(wonderChance(CONTENT.odds, id, 50)).toBeCloseTo(plain * 2, 12);
    }
  });

  it('is on no page, and neither a page nor a prize ever waits for it', () => {
    for (const { area, id } of WONDERS) {
      const page = pageOf(FISH, area);
      expect(page.map((fish) => fish.id)).not.toContain(id);
      const caught = new Set(page.map((fish) => fish.id));
      expect(
        pageFinished(FISH, area, (fishId) => caught.has(fishId)),
        area,
      ).toBe(true);
      const book = [...caught].map((fishId) => ({ fishId, catches: 1 }) as never);
      const { have, need } = earnProgress(
        { by: 'page', area },
        { fish: FISH, book: CONTENT.book },
        book,
      );
      expect(have).toBe(need);
      const found = findingsOf(CONTENT, { visited: [], rods: [], caught: [...caught] });
      expect(found.filter(({ kind }) => kind === 'page').map((one) => one.id)).toEqual([area]);
      // And alone it is no part of the way to one.
      const alone = [{ fishId: id, catches: 1 } as never];
      const rules = { fish: FISH, book: CONTENT.book };
      expect(earnProgress({ by: 'page', area }, rules, alone).have).toBe(0);
    }
  });

  it('is only for a hand that holds the line: no trap, net or bird ever has one', () => {
    const often: Content = {
      ...CONTENT,
      odds: {
        ...CONTENT.odds,
        tiers: { ...CONTENT.odds.tiers, secret: { chance: 0.5, most: 0.5 } },
      },
    };
    expect(catchTable(often, cast({}))[0]).toBeDefined();
    const [kind] = TRAPS.kinds;
    if (!kind) throw new Error('No trap');
    const water = { area: 'lanternquay', habitat: 'harbour' } as const;
    const sky = { time: 'night', weather: 'clear', season: 'summer' } as const;
    for (let i = 0; i < 200; i++) {
      const trapped = trapFish(often, TRAPS, { seed: i, ...water, kind }, i, { season: 'summer' });
      expect(trapped?.fishId).not.toBe('last-ferry-home');
      expect(netFish(often, NETS, { ...water, ...sky }, i, i)?.fishId).not.toBe('last-ferry-home');
    }
    for (const seen of ['fry', 'fish', 'round'] as const) {
      const table = birdTable(often, { ...water, ...sky }, seen);
      expect(table.map(({ fish }) => fish.id)).not.toContain('last-ferry-home');
    }
    expect(BIRD.carries).toBeGreaterThan(0);
  });

  it('sells for more the rarer it is, and earns in a hall no more than a Mythic', () => {
    const worth = (rarity: string): number[] =>
      FISH.filter((fish) => fish.rarity === rarity && fish.area !== 'great-fish').map(
        (fish) => (averageGrams(fish, CONTENT.rules) / 1000) * fish.pricePerKg,
      );
    let last = Math.max(...worth('mythic'));
    for (const rarity of ['exotic', 'prismatic', 'secret', 'divine']) {
      expect(Math.min(...worth(rarity)), rarity).toBeGreaterThan(last);
      last = Math.max(...worth(rarity));
    }
    const earns = (fishId: string): number => {
      const species = FISH.find(({ id }) => id === fishId);
      if (!species) throw new Error(fishId);
      const grams = averageGrams(species, CONTENT.rules);
      const one = { id: 'a', fishId, grams, habitat: 'none' };
      return hallRates([one], CONTENT, () => 0).get('a')?.coins ?? 0;
    };
    for (const { id } of WONDERS) {
      expect(earns(id), id).toBeLessThanOrEqual(CONTENT.aquarium.income.wonder * 0.25 + 1e-9);
      expect(earns(id), id).toBeGreaterThan(earns('wickfish'));
    }
  });
});
