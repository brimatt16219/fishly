import { isWonder } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable } from './catch.ts';
import { darkShapes } from './draws.ts';
import { gearOf } from './gear.ts';
import { weatherKind } from './weather.ts';

const baitOf = (id: string) => {
  const bait = CONTENT.baits.find((one) => one.id === id);
  if (!bait) throw new Error(`There is no bait ${id}`);
  return bait;
};

describe('whom a bait draws', () => {
  it('says a shape and an area of the fish not caught yet, and never which fish it is', () => {
    const dark = darkShapes(CONTENT, () => false);
    expect(dark.lugworm).toEqual({ lanternquay: ['fish', 'fry', 'fry', 'fry', 'fry'] });
    for (const id of CONTENT.fish.map((fish) => fish.id)) {
      expect(JSON.stringify(dark)).not.toContain(`"${id}"`);
    }
  });

  it('says less with each fish caught, and nothing of an area without a catch in it', () => {
    const caught = new Set(['pier-darter', 'stepskipper']);
    const dark = darkShapes(CONTENT, (id) => caught.has(id));
    expect(dark.lugworm?.lanternquay).toHaveLength(4);
    // Three more like it on Coral Steps, where something has been caught by now.
    expect(dark.lugworm?.['coral-steps']).toHaveLength(3);
    expect(dark.lugworm?.['mistmere-fen']).toBeUndefined();
    const all = darkShapes(CONTENT, () => true);
    expect(all).toEqual({});
  });

  it('never says that there is a wonder', () => {
    const wonders = CONTENT.fish.filter(({ rarity }) => isWonder(rarity));
    const others = new Set(CONTENT.fish.map(({ id }) => id));
    for (const { id } of wonders) others.delete(id);
    expect(darkShapes(CONTENT, (id) => others.has(id))).toEqual({});
  });
});

describe('the odd baits', () => {
  const rod = { lure: 0, luck: 0, control: 0, calm: 0, strength: 100 };
  const cast: CatchConditions = {
    area: 'lanternquay',
    habitat: 'harbour',
    time: 'day',
    weather: 'clear',
    season: 'spring',
    rod,
  };
  const at = {
    area: 'lanternquay',
    time: 'day',
    sky: weatherKind(CONTENT.weather, 'clear'),
    streak: 0,
  } as const;
  const commons = (bait?: string): number =>
    catchTable(CONTENT, { ...cast, ...(bait && { bait }) }).reduce(
      (sum, { fish, chance }) => (fish.rarity === 'common' ? sum + chance : sum),
      0,
    );

  it('draw plain fish with porridge, and leave the rest as they are beside each other', () => {
    expect(commons('cold-porridge')).toBeGreaterThan(commons() + 0.05);
    expect(commons('cold-porridge')).toBeLessThan(1);
    const sum = catchTable(CONTENT, { ...cast, bait: 'cold-porridge' });
    expect(sum.reduce((all, { chance }) => all + chance, 0)).toBeCloseTo(1, 9);
  });

  it('give XP and weight as gear does', () => {
    const worn = (id: string) => ({
      rod: { stats: rod },
      enchants: [],
      charms: [],
      bait: baitOf(id),
    });
    expect(gearOf(worn('bookworm'), at).xp).toBeCloseTo(1.25, 9);
    expect(gearOf(worn('suet-pudding'), at)).toMatchObject({ heavier: 1.5, giants: 1.5 });
  });

  it('do nothing at all where they are daft', () => {
    const plain = catchTable(CONTENT, cast);
    const daft = CONTENT.baits.filter((bait) => bait.daft);
    expect(daft).toHaveLength(3);
    for (const bait of daft) {
      expect(catchTable(CONTENT, { ...cast, bait: bait.id })).toEqual(plain);
      const worn = { rod: { stats: rod }, enchants: [], charms: [] };
      expect(gearOf({ ...worn, bait }, at)).toEqual(gearOf(worn, at));
    }
  });
});
