import { type AreaId, BIRD, FISH, OUTLINE_IDS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  birdFish,
  birdLooks,
  birdOut,
  birdRecord,
  birdRested,
  birdSpent,
  birdTable,
  callFell,
  type DivedInto,
  diveUnder,
  readBird,
  readBirdRequest,
} from './bird.ts';
import { catchTable } from './catch.ts';
import { kindsOf, outlineOf } from './passers.ts';

const { birdOdds: odds } = CONTENT;
const SKY = { time: 'day', weather: 'clear', season: 'summer' } as const;
const HARBOUR: DivedInto = { area: 'lanternquay', habitat: 'harbour', ...SKY };
const waters = Object.keys(BIRD.only.waters).flatMap((id) =>
  (CONTENT.areas.find((area) => area.id === id)?.habitats ?? []).map((habitat) => ({
    area: id as AreaId,
    habitat: habitat.id,
    ...SKY,
  })),
);

describe('the hand', () => {
  it('flies out at a steady pace, back, and out again', () => {
    const { least, most, speed } = BIRD.reach;
    const long = (most - least) / speed;
    expect(birdOut(BIRD, 0)).toBe(least);
    expect(birdOut(BIRD, long)).toBeCloseTo(most);
    expect(birdOut(BIRD, long / 2)).toBeCloseTo((least + most) / 2);
    expect(birdOut(BIRD, long * 1.5)).toBeCloseTo((least + most) / 2);
    expect(birdOut(BIRD, long * 2)).toBeCloseTo(least);
    for (let held = 0; held < 20; held += 0.1) {
      expect(birdOut(BIRD, held)).toBeGreaterThanOrEqual(least);
      expect(birdOut(BIRD, held)).toBeLessThanOrEqual(most);
    }
  });

  it('has a press come too early, in time or too late', () => {
    expect(callFell(BIRD, odds, -0.01)).toBe('early');
    expect(callFell(BIRD, odds, 0)).toBe('caught');
    expect(callFell(BIRD, odds, BIRD.shines + odds.late)).toBe('caught');
    expect(callFell(BIRD, odds, BIRD.shines + odds.late + 0.01)).toBe('late');
  });

  it('shines at a moment that the seed alone says, within its bounds', () => {
    for (let seed = 0; seed < 300; seed++) {
      const seconds = diveUnder(odds, seed);
      expect(seconds).toBe(diveUnder(odds, seed));
      expect(seconds).toBeGreaterThanOrEqual(odds.under.least);
      expect(seconds).toBeLessThanOrEqual(odds.under.most);
    }
    expect(diveUnder(odds, 1)).not.toBe(diveUnder(odds, 2));
  });
});

describe('what it brings', () => {
  it('is never heavier than it can carry, nor a Giant, and the same for the same seed', () => {
    for (const water of waters) {
      for (const seen of OUTLINE_IDS) {
        for (let seed = 0; seed < 40; seed++) {
          const fish = birdFish(CONTENT, water, seen, seed);
          expect(birdFish(CONTENT, water, seen, seed)).toEqual(fish);
          if (!fish) continue;
          expect(fish.grams).toBeLessThanOrEqual(BIRD.carries * 1000);
          expect(fish.size).not.toBe('giant');
          expect(fish.xp).toBeGreaterThan(0);
        }
      }
    }
  });

  it('is nothing from under a great one', () => {
    for (const water of waters) expect(birdTable(CONTENT, water, 'great')).toEqual([]);
  });

  it('is of the outline that was seen, wherever a rarity has any of it', () => {
    const kinds = kindsOf(CONTENT, 'lanternquay', 'harbour');
    const table = birdTable(CONTENT, HARBOUR, 'fry');
    expect(table.reduce((sum, { chance }) => sum + chance, 0)).toBeCloseTo(1);
    for (const { fish } of table) {
      const alike = table.filter(({ fish: { rarity } }) => rarity === fish.rarity);
      if (alike.some((one) => kinds.fry?.includes(one.fish.id))) {
        expect(kinds.fry).toContain(fish.id);
      }
    }
  });

  it('is no rarer for the outline that was seen', () => {
    const rare = (seen: 'fry' | 'fish' | 'round'): number =>
      birdTable(CONTENT, HARBOUR, seen)
        .filter(({ fish: { rarity } }) => rarity !== 'common' && rarity !== 'uncommon')
        .reduce((sum, { chance }) => sum + chance, 0);
    expect(rare('fish')).toBeCloseTo(rare('fry'));
    expect(rare('round')).toBeCloseTo(rare('fry'));
  });

  it('is what no hook takes from under a skimmer, in every area that has them, and never otherwise', () => {
    const page = FISH.filter(({ area }) => area === BIRD.only.area).map(({ id }) => id);
    const met = new Set<string>();
    for (const water of waters) {
      const table = birdTable(CONTENT, water, 'skim');
      expect(table.length, water.habitat).toBeGreaterThan(1);
      for (const { fish } of table) {
        expect(page).toContain(fish.id);
        met.add(fish.id);
      }
      for (const { fish } of birdTable(CONTENT, water, 'fish')) expect(page).not.toContain(fish.id);
      const rod = { lure: 0, luck: 0, control: 0, calm: 0, strength: 1e9 };
      for (const { fish } of catchTable(CONTENT, { ...water, rod })) {
        expect(page).not.toContain(fish.id);
      }
    }
    // The whole page can be had.
    expect([...met].sort()).toEqual([...page].sort());
    for (const id of page) {
      const species = FISH.find((one) => one.id === id);
      expect(species && outlineOf(species)).toBe('skim');
    }
  });
});

describe('what is kept of it', () => {
  it('comes back as it was, and as a rested bird without a name from nothing', () => {
    const fresh = readBird(BIRD, undefined);
    expect(fresh).toEqual({
      name: '',
      look: 'harbour',
      out: true,
      brought: 0,
      left: BIRD.dives,
      since: 0,
    });
    const kept = {
      name: 'Your Grace',
      look: 'fog',
      out: false,
      brought: 41,
      left: 2,
      since: 5_000,
    };
    expect(readBird(BIRD, birdRecord(kept))).toEqual(kept);
  });

  it('does not believe a name or a plumage that is in no list', () => {
    const record = birdRecord({
      ...readBird(BIRD, undefined),
      name: 'Bob',
      look: 'gold',
      left: 900,
    });
    expect(readBird(BIRD, record)).toMatchObject({ name: '', look: 'harbour', left: BIRD.dives });
  });

  it('tires with every dive and rests by the clock, also while its keeper is away', () => {
    const each = BIRD.rests * 1000;
    let bird = readBird(BIRD, undefined);
    const start = 1_000_000_000;
    for (let i = 0; i < BIRD.dives; i++) {
      const after = birdSpent(BIRD, bird, start + i * 1000);
      if (!after) throw new Error('It was tired too soon');
      bird = after;
    }
    const last = start + (BIRD.dives - 1) * 1000;
    expect(birdSpent(BIRD, bird, last)).toBeUndefined();
    // The rest began with the first dive, and the others did not put it off.
    expect(birdRested(BIRD, bird, start + each - 1).left).toBe(0);
    expect(birdRested(BIRD, bird, start + each)).toEqual({ left: 1, next: each });
    expect(birdRested(BIRD, bird, start + each * 99)).toEqual({ left: BIRD.dives, next: null });
    // A clock that is set back gives nothing.
    expect(birdRested(BIRD, bird, start - each * 99).left).toBe(0);
  });

  it('is good for no more in an hour than its rests allow', () => {
    let bird = readBird(BIRD, undefined);
    let dives = 0;
    for (let now = 1e9; now < 1e9 + 3_600_000; now += 500) {
      const after = birdSpent(BIRD, bird, now);
      if (!after) continue;
      bird = after;
      dives++;
    }
    expect(dives).toBeLessThanOrEqual(BIRD.dives + 3600 / BIRD.rests);
  });

  it('earns its plumages by fish and by its page', () => {
    expect(birdLooks(BIRD, 0, 0)).toEqual(['harbour']);
    expect(birdLooks(BIRD, 40, 4)).toEqual(['harbour', 'fog']);
    expect(birdLooks(BIRD, 39, 5)).toEqual(['harbour', 'brass']);
    expect(birdLooks(BIRD, 40, 9)).toHaveLength(BIRD.looks.length);
  });
});

it('reads what a page may ask and nothing else', () => {
  expect(readBirdRequest({ type: 'dive', x: 1, z: 2, fish: 9 })).toEqual({
    type: 'dive',
    x: 1,
    z: 2,
  });
  expect(readBirdRequest({ type: 'call' })).toEqual({ type: 'call' });
  for (const bad of [
    null,
    'dive',
    { type: 'dive', x: '1', z: 2 },
    { type: 'dive', x: Number.NaN, z: 2 },
    { type: 'dive', x: 1e9, z: 2 },
    { type: 'name', name: '' },
    { type: 'name', name: 'x'.repeat(200) },
    { type: 'along', out: 1 },
    { type: 'catch' },
  ]) {
    expect(readBirdRequest(bad)).toBeUndefined();
  }
});
