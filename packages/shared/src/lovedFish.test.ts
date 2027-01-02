import { BEDS, CUTTING_ROD, LOVED_BAITS, LOVED_QUESTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable } from './catch.ts';
import { borrowing, headed, headsFor, isLendable, readTackle, writeTackle } from './tackle.ts';

const rod = CONTENT.rods.find(({ id }) => id === 'hundredheat-rod') ?? CUTTING_ROD;
const waters = (fishId: string, more: Partial<CatchConditions> = {}): CatchConditions => {
  const species = CONTENT.fish.find(({ id }) => id === fishId);
  const [habitat = ''] = CONTENT.secrets[fishId]?.habitats ?? [];
  if (!species) throw new Error(`No fish ${fishId}`);
  return {
    ...{ area: species.area, habitat, time: 'day', weather: 'clear', season: 'spring' },
    rod: { ...rod.stats, strength: 1_000_000 },
    ...more,
  };
};
const chances = (conditions: CatchConditions): Map<string, number> =>
  new Map(catchTable(CONTENT, conditions).map(({ fish, chance }) => [fish.id, chance]));

describe('a bait that one fish alone wants', () => {
  it.each(LOVED_BAITS)('$name: that fish comes as often as its rarity may, at any hour', (bait) => {
    const { only = '' } = bait;
    const species = CONTENT.fish.find(({ id }) => id === only);
    const most = CONTENT.odds.tiers[species?.rarity ?? 'epic'].most;
    let worst = 1;
    for (const time of ['dawn', 'day', 'dusk', 'night'] as const) {
      const plain = chances(waters(only, { time }));
      const baited = chances(waters(only, { time, bait: bait.id }));
      // At its best hour a lucky rod may do as well without. The tin has it so at every hour.
      const usual = plain.get(only) ?? 0;
      expect(baited.get(only)).toBeCloseTo(Math.max(usual, most), 9);
      worst = Math.min(worst, usual);
      const all = [...baited.values()].reduce((sum, one) => sum + one, 0);
      expect(all).toBeCloseTo(1, 9);
      // The others stand to each other as they did.
      const [a = '', b = ''] = [...plain.keys()].filter((id) => id !== only);
      const between = (from: Map<string, number>): number =>
        (from.get(a) ?? 0) / (from.get(b) ?? 1);
      expect(between(baited)).toBeCloseTo(between(plain), 9);
    }
    expect(worst).toBeLessThan(most / 2);
  });

  it('is no bait at all anywhere else', () => {
    const elsewhere = waters('wickfish');
    for (const { id } of LOVED_BAITS) {
      expect(chances({ ...elsewhere, bait: id })).toEqual(chances(elsewhere));
    }
  });

  it('comes twenty to a tin, from three people in three towns', () => {
    const givers = LOVED_QUESTS.filter(({ prize }) => prize?.bait);
    expect(givers.map(({ prize }) => prize?.bait?.count)).toEqual([20, 20, 20]);
    expect(new Set(givers.map(({ needs }) => needs?.visited)).size).toBe(3);
    expect(new Set(givers.map(({ giver }) => giver)).size).toBe(3);
  });
});

describe('the rod that takes a flower', () => {
  const heads = CUTTING_ROD.gives?.heads ?? [];

  it('takes each flower of the beds, for whoever has landed the fish that comes to it', () => {
    expect(heads.map(({ flower }) => flower)).toEqual(BEDS.flowers.map(({ id }) => id));
    for (const { flower, fish } of heads) {
      const { habitat } = BEDS.flowers.find(({ id }) => id === flower) ?? { habitat: '' };
      expect(CONTENT.secrets[fish]?.habitats).toEqual([habitat]);
    }
    expect(headsFor(CUTTING_ROD, () => false)).toEqual([]);
    const some = headsFor(CUTTING_ROD, (id) => id === 'everember');
    expect(some.map(({ flower }) => flower)).toEqual(['kindlecrown']);
  });

  it('is another rod with each, and as strong as ever', () => {
    const kinds = heads.map(({ flower }) => headed(CUTTING_ROD, flower));
    expect(new Set(kinds.map(({ gives }) => JSON.stringify(gives))).size).toBe(4);
    for (const one of kinds) expect(one.stats).toEqual(CUTTING_ROD.stats);
    expect(headed(CUTTING_ROD, undefined)).toBe(CUTTING_ROD);
    expect(headed(CUTTING_ROD, 'daisy')).toBe(CUTTING_ROD);
    expect(headed(rod, 'wickbell')).toBe(rod);
  });

  it('lends its flowers to no other rod', () => {
    const any = CONTENT.rods.find(({ gives }) => gives?.borrows) ?? rod;
    expect(isLendable(CUTTING_ROD)).toBe(false);
    expect(borrowing(any, CUTTING_ROD)).toBe(any);
  });

  it('keeps its flower and the reel bar one chose', () => {
    const tackle = { drawers: [], marks: [], lent: 'wick-rod', head: 'wickbell', bar: 'sprig-rod' };
    expect(readTackle(writeTackle(tackle))).toEqual(tackle);
  });
});
