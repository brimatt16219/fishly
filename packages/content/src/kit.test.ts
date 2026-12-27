import { describe, expect, it } from 'vitest';
import { ARCHES } from './arches.ts';
import { ASIDE } from './aside.ts';
import { BAITS } from './baits.ts';
import { BOAT_ACTS, RACES } from './boatActs.ts';
import { BOATS } from './boats.ts';
import { CLOTHES_POWERS, checkClothes, tooMuch } from './clothesPowers.ts';
import { LOOKS } from './looks.ts';

/** Clothes with small powers, what comes in by itself, and what each boat alone does. */
describe('clothes that help a little', () => {
  it('are held to it by the checker', () => {
    const problems: string[] = [];
    checkClothes({ looks: LOOKS }, problems);
    expect(problems).toEqual([]);
  });

  it('may give no luck, no worth and nothing large', () => {
    expect(tooMuch({ stats: { luck: 1 } })).toBeDefined();
    expect(tooMuch({ shiny: 1.1 } as never)).toBeDefined();
    expect(tooMuch({ inCold: { stats: { lure: 40 } } })).toBeDefined();
    expect(tooMuch({ xp: 1.2 })).toBeDefined();
    for (const { gives } of CLOTHES_POWERS) expect(tooMuch(gives)).toBeUndefined();
  });

  it('are never what the wardrobe or a crate sells', () => {
    const sold = LOOKS.styles.hat.find(({ earn }) => earn?.by === 'wardrobe');
    expect(sold).toBeDefined();
    const problems: string[] = [];
    const one = { part: 'hat', style: sold?.id ?? '', gives: { xp: 1.01 }, why: 'No.' } as const;
    checkClothes({ looks: LOOKS }, problems, [one]);
    expect(problems.join()).toContain('is sold');
  });
});

describe('what comes in by itself', () => {
  it('is plain bait of the first town, at half the XP', () => {
    for (const id of ASIDE.animal.bait) {
      const bait = BAITS.find((one) => one.id === id);
      expect(bait?.soldIn, id).toBe('lanternquay');
      expect(bait?.price ?? 99, id).toBeLessThan(10);
    }
    expect(ASIDE.rod.xp).toBeLessThanOrEqual(0.5);
    expect(ASIDE.animal.xp).toBeLessThanOrEqual(0.5);
  });
});

describe('boats with character', () => {
  it('each have an act of their own', () => {
    expect(Object.keys(BOAT_ACTS).sort()).toEqual(BOATS.map(({ id }) => id).sort());
    const all = Object.values(BOAT_ACTS);
    expect(new Set(all.map(({ name }) => name)).size).toBe(all.length);
    for (const { name, words, helps } of all) {
      expect(name.length, name).toBeLessThanOrEqual(22);
      expect(words.length, name).toBeLessThanOrEqual(80);
      if (helps) expect(helps.wait).toBeGreaterThanOrEqual(0.9);
    }
  });

  it('can each race through the arches', () => {
    for (const { id } of BOATS) expect(ARCHES.times[id], id).toBeDefined();
    expect(RACES.least).toBe(2);
  });
});
