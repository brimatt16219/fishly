import { describe, expect, it } from 'vitest';
import { BAGS, BAITS, BOATS, FISH, LEVELS, RECIPES, ROD_JOBS, RODS, TACKLE } from './index.ts';
import { CONTENT } from './secret.ts';

describe('What opens on the way to 300', () => {
  it('opens something at least every ten levels', () => {
    const at = [
      ...LEVELS.unlocks,
      ...RODS,
      ...BAITS,
      ...BAGS,
      ...RECIPES,
      ...BOATS.map(({ level }) => ({ level: level ?? 1 })),
    ].map(({ level }) => level);
    for (let from = 1; from < LEVELS.cap; from += 1) {
      const opens = at.some((level) => level > from && level <= from + 10);
      expect(opens || from + 10 > LEVELS.cap, `nothing from ${from + 1} to ${from + 10}`).toBe(
        true,
      );
    }
    expect(Math.max(...at)).toBe(LEVELS.cap);
  });

  it('says every drawer, every mark and the almanac in the banner of their level', () => {
    const said = (level: number, words: RegExp): boolean =>
      LEVELS.unlocks.some((one) => one.level === level && words.test(one.words));
    for (const level of TACKLE.drawers) expect(said(level, /tackle drawer/), `${level}`).toBe(true);
    for (const level of TACKLE.marks) expect(said(level, /mark .*chart/), `${level}`).toBe(true);
    expect(said(TACKLE.almanac, /almanac/)).toBe(true);
  });
});

describe('The three jobs of a rod', () => {
  it('has them for every rod, none twice the same', () => {
    expect(Object.keys(ROD_JOBS).sort()).toEqual(RODS.map(({ id }) => id).sort());
    const all = Object.values(ROD_JOBS).map((jobs) => JSON.stringify(jobs));
    expect(new Set(all).size).toBe(all.length);
    for (const jobs of Object.values(ROD_JOBS)) {
      expect(new Set(jobs.map((job) => JSON.stringify(job))).size).toBe(3);
    }
  });

  it('asks for lava only of a rod that lava does not burn', () => {
    for (const { id, heatproof } of RODS) {
      if (ROD_JOBS[id]?.some(({ lava }) => lava)) expect(heatproof, id).toBe(true);
    }
  });
});

describe('Common fish with a liking', () => {
  it('leaves one that minds nothing in every water, and has a liking for all it can', () => {
    const { secrets } = CONTENT;
    const common = FISH.filter(({ rarity }) => rarity === 'common');
    const isPlain = (id: string): boolean => {
      const { prefers, under, only, poured } = secrets[id] ?? { prefers: {} };
      return !(prefers.time || prefers.weather || prefers.season || under || only || poured);
    };
    const waters = new Map<string, string[]>();
    for (const { id, area } of common) {
      for (const habitat of secrets[id]?.habitats ?? []) {
        const water = `${area}/${habitat}`;
        waters.set(water, [...(waters.get(water) ?? []), id]);
      }
    }
    for (const [water, ids] of waters) expect(ids.some(isPlain), water).toBe(true);
    expect(common.filter(({ id }) => !isPlain(id)).length).toBeGreaterThanOrEqual(33);
  });
});
