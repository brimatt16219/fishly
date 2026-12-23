import type { TrapKind } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type HauledFish, netFish, trapFish } from './haul.ts';
import { readNetRequest, readTrapRequest } from './trapMessages.ts';
import { type TrapSet, trapAfter, trapHolds } from './traps.ts';

const { traps, nets } = CONTENT;
const MINUTE = 60_000;
const POT: TrapKind = { ...(traps.kinds[0] as TrapKind), minutes: 10, holds: 3 };
const T0 = 1_700_000_000_000;
const trap: TrapSet = { kindId: POT.id, since: T0, left: [], taken: 0 };
const count = (one: TrapSet, now: number): number => trapHolds(one, POT, now).inside.length;

describe('a trap filling', () => {
  it('takes in a fish each time its minutes are up, and stands still when full', () => {
    expect(count(trap, T0)).toBe(0);
    expect(trapHolds(trap, POT, T0).next).toBe(T0 + 10 * MINUTE);
    expect(count(trap, T0 + 10 * MINUTE - 1)).toBe(0);
    expect(count(trap, T0 + 10 * MINUTE)).toBe(1);
    expect(trapHolds(trap, POT, T0 + 29 * MINUTE).next).toBe(T0 + 30 * MINUTE);
    const full = trapHolds(trap, POT, T0 + 999_999 * MINUTE);
    expect(full.inside).toHaveLength(3);
    expect(full.next).toBeNull();
  });

  it('is never fuller for a clock that runs backwards', () => {
    expect(count(trap, T0 - 500 * MINUTE)).toBe(0);
  });

  it('keeps the time already waited when some are taken out, and when each of the rest got in', () => {
    const now = T0 + 25 * MINUTE;
    const after = trapAfter(trap, POT, 1, now);
    expect(after.left).toEqual([T0 + 20 * MINUTE]);
    expect(after.taken).toBe(1);
    expect(trapHolds(after, POT, now)).toEqual({
      inside: [T0 + 20 * MINUTE],
      next: T0 + 30 * MINUTE,
    });
    // One that stood full begins afresh from now.
    const late = T0 + 100 * MINUTE;
    const emptied = trapAfter(trap, POT, 3, late);
    expect(trapHolds(emptied, POT, late).next).toBe(late + 10 * MINUTE);
    expect(() => trapAfter(trap, POT, 4, late)).toThrow('Only 3');
    expect(trapAfter(trap, POT, 0, late)).toBe(trap);
  });

  it('gives no more fish than the clock allows, however it is emptied', () => {
    let one: TrapSet = trap;
    let out = 0;
    for (let minute = 0; minute <= 600; minute += 7) {
      const now = T0 + minute * MINUTE;
      const take = Math.min(count(one, now), (minute % 3) + 1);
      one = trapAfter(one, POT, take, now);
      out += take;
      expect(out).toBeLessThanOrEqual(Math.floor(minute / 10));
      expect(one.taken).toBe(out);
    }
    expect(out).toBeGreaterThan(30);
  });
});

describe('what comes out of a trap', () => {
  const lying = (kind: TrapKind, seed = 11, habitat = 'harbour') => ({
    seed,
    area: 'lanternquay' as const,
    habitat,
    kind,
  });
  const summer = { season: 'summer' } as const;
  const rarityOf = ({ fishId }: HauledFish) => CONTENT.fish.find(({ id }) => id === fishId)?.rarity;
  const many = (kind: TrapKind, seasonal = summer, count_ = 4000) =>
    Array.from({ length: count_ }, (_, number) =>
      trapFish(CONTENT, traps, lying(kind), number, seasonal),
    ).flatMap((fish) => fish ?? []);

  it('is decided from its seed and its number, whenever it is asked', () => {
    for (let number = 0; number < 50; number++) {
      const fish = trapFish(CONTENT, traps, lying(POT), number, summer);
      expect(trapFish(CONTENT, traps, lying(POT), number, summer)).toEqual(fish);
    }
    const seeds = new Set(
      Array.from({ length: 30 }, (_, seed) =>
        JSON.stringify(trapFish(CONTENT, traps, lying(POT, seed), 0, summer)),
      ),
    );
    expect(seeds.size).toBeGreaterThan(10);
  });

  it('is mostly Common, at half the XP, and now and then something no hook brings', () => {
    const all = many(POT);
    const share = (test: (fish: HauledFish) => boolean) => all.filter(test).length / all.length;
    expect(share((fish) => rarityOf(fish) === 'common')).toBeGreaterThan(0.6);
    expect(share((fish) => rarityOf(fish) === 'rare')).toBeLessThan(0.15);
    const own = share(
      ({ fishId }) => CONTENT.fish.find(({ id }) => id === fishId)?.area === traps.only.area,
    );
    expect(own).toBeCloseTo(traps.only.chance, 1);
    const sprat = all.find(({ fishId }) => fishId === 'dock-sprat');
    expect(sprat?.xp).toBe(10);
  });

  it('can be Shiny at the plain odds, and is never too heavy for the trap', () => {
    const all = many(POT, summer, 12_000);
    const shiny = all.filter((fish) => fish.shiny).length / all.length;
    expect(shiny).toBeGreaterThan(CONTENT.variants.shiny.chance * 0.6);
    expect(shiny).toBeLessThan(CONTENT.variants.shiny.chance * 1.4);
    for (const { fishId } of all) {
      const species = CONTENT.fish.find(({ id }) => id === fishId);
      expect(species?.weight.min, fishId).toBeLessThanOrEqual(POT.heaviest);
    }
  });

  it('brings every creature of its page to somebody who waits', () => {
    const seen = new Set<string>();
    for (const [area, habitat] of [
      ['lanternquay', 'harbour'],
      ['coral-steps', 'lagoon'],
      ['open-sea', 'channels'],
    ] as const) {
      const kind = { ...POT, heaviest: 100 };
      for (let number = 0; number < 3000; number++) {
        const lying_ = { seed: 5, area, habitat, kind };
        const fish = trapFish(CONTENT, traps, lying_, number, { season: 'autumn' });
        if (fish) seen.add(fish.fishId);
      }
    }
    for (const { id, area } of CONTENT.fish) {
      if (area === traps.only.area) expect(seen, id).toContain(id);
    }
  });

  it('is drawn by its bait', () => {
    const count_ = (bait?: string) =>
      Array.from({ length: 4000 }, (_, number) =>
        trapFish(CONTENT, traps, lying(POT), number, { ...summer, ...(bait && { bait }) }),
      ).filter((fish) => fish?.fishId === 'pier-darter' || fish?.fishId === 'dock-sprat').length;
    expect(count_('lugworm')).toBeGreaterThan(count_());
  });
});

describe('a haul', () => {
  const water = {
    area: 'open-sea',
    habitat: 'channels',
    time: 'day',
    weather: 'clear',
    season: 'spring',
  } as const;

  it('is only Common and Uncommon fish, and plain', () => {
    for (let number = 0; number < 2000; number++) {
      const fish = netFish(CONTENT, nets, water, number, 9);
      if (!fish) throw new Error('An empty net');
      const rarity = CONTENT.fish.find(({ id }) => id === fish.fishId)?.rarity;
      expect(['common', 'uncommon']).toContain(rarity);
      expect(Object.keys(fish).sort()).toEqual(['fishId', 'grams', 'size', 'xp']);
    }
  });
});

describe('what a browser asks', () => {
  it('is read, or nothing', () => {
    expect(readTrapRequest({ type: 'set', kindId: 'wicker-pot' })).toEqual({
      type: 'set',
      kindId: 'wicker-pot',
    });
    expect(readTrapRequest({ type: 'set', kindId: 'wicker-pot', baitId: 'lugworm', x: 3 })).toEqual(
      { type: 'set', kindId: 'wicker-pot', baitId: 'lugworm' },
    );
    expect(readTrapRequest({ type: 'lift', place: 4 })).toEqual({ type: 'lift', place: 4 });
    for (const bad of [
      null,
      'set',
      {},
      { type: 'set' },
      { type: 'set', kindId: 'A B' },
      { type: 'set', kindId: 'wicker-pot', baitId: 3 },
      { type: 'lift', place: 5 },
      { type: 'lift', place: 1.5 },
      { type: 'bait', place: 1 },
      { type: 'steal' },
    ]) {
      expect(readTrapRequest(bad)).toBeUndefined();
    }
    expect(readNetRequest({ type: 'wear', netId: null })).toEqual({ type: 'wear', netId: null });
    expect(readNetRequest({ type: 'drop' })).toEqual({ type: 'drop' });
    for (const bad of [null, { type: 'wear' }, { type: 'wear', netId: 4 }, { type: 'cut' }]) {
      expect(readNetRequest(bad)).toBeUndefined();
    }
  });
});
