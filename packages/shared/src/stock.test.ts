import { PARTS, RELICS, STOCK } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { chestStock, hasAll, mayTrade, rollDrops, sureWithin } from './stock.ts';

const ALL = { parts: PARTS, relics: RELICS, stock: STOCK };
const SPRAT = { fishId: 'dock-sprat', area: 'lanternquay', level: 60 } as const;

/** Lands fish after fish with only one thing to find, and gives the waits between finds of one thing. */
function waits(id: string, finds: number, at: Parameters<typeof rollDrops>[1]): number[] {
  const since = new Map<string, number>();
  const found: number[] = [];
  let wait = 0;
  const only = { ...ALL, parts: PARTS.filter((part) => part.id === id), relics: [] };
  for (let seed = 0; found.length < finds; seed++) {
    wait++;
    for (const drop of rollDrops(only, at, since, seed)) {
      since.set(drop.id, drop.now);
      if (drop.id !== id || !drop.found) continue;
      found.push(wait);
      wait = 0;
    }
  }
  return found;
}

describe('what comes up beside a fish', () => {
  it('comes as often as the data says, and never later than three times that', () => {
    for (const [id, every] of [
      ['tarred-twine', 18],
      ['harbour-amber', 150],
    ] as const) {
      const all = waits(id, 3000, SPRAT);
      const average = all.reduce((sum, one) => sum + one, 0) / all.length;
      expect(Math.abs(average / every - 1), id).toBeLessThan(0.05);
      expect(Math.max(...all), id).toBeLessThanOrEqual(every * STOCK.sureAfter);
      if (every < 100) expect(Math.max(...all), id).toBe(every * STOCK.sureAfter);
    }
  });

  it('is certain on the very fish the page counts down to', () => {
    const relic = RELICS.find(({ id }) => id === 'clay-relic');
    if (!relic) throw new Error('No clay relic');
    const { every } = relic.drop;
    const before = every * STOCK.sureAfter - 1;
    expect(sureWithin(every, before, STOCK)).toBe(1);
    expect(sureWithin(every, 0, STOCK)).toBe(1050);
    for (let seed = 0; seed < 50; seed++) {
      const drops = rollDrops(ALL, SPRAT, new Map([['clay-relic', before]]), seed);
      expect(drops.find(({ id }) => id === 'clay-relic')).toMatchObject({ found: true, now: 0 });
    }
  });

  it('brings relics sooner on the rod for it, and no other thing', () => {
    const count = (id: string, relicTimes: number) => {
      let found = 0;
      for (let seed = 0; seed < 30_000; seed++) {
        const drops = rollDrops(ALL, { ...SPRAT, relicTimes }, new Map(), seed);
        if (drops.find((drop) => drop.id === id)?.found) found++;
      }
      return found;
    };
    expect(count('clay-relic', 1.5) / count('clay-relic', 1)).toBeGreaterThan(1.2);
    expect(count('clay-relic', 1.5) / count('clay-relic', 1)).toBeLessThan(1.8);
    expect(count('tarred-twine', 1.5)).toBe(count('tarred-twine', 1));
  });

  it('is only what this fish, this water and this level bring', () => {
    const ids = (at: Parameters<typeof rollDrops>[1]): string[] =>
      rollDrops(ALL, at, new Map(), 1).map(({ id }) => id);
    expect(ids({ ...SPRAT, level: 6 })).toEqual([]);
    expect(ids({ ...SPRAT, level: 7 })).toEqual([
      'tarred-twine',
      'sea-oak',
      'harbour-amber',
      'bent-hook',
    ]);
    expect(ids({ ...SPRAT, fishId: 'wickfish', level: 7 })).toContain('lamp-glass');
    expect(ids({ ...SPRAT, level: 20 })).toContain('clay-relic');
    expect(ids({ ...SPRAT, level: 44 })).not.toContain('silver-relic');
    expect(ids({ fishId: 'longhaul-tuna', area: 'open-sea', level: 7 })).toContain('long-sinew');
  });

  it('is rolled apart from the rest, so a new part changes none of them', () => {
    const extra = {
      ...ALL,
      parts: [...PARTS, { ...PARTS[0], id: 'new-part' } as (typeof PARTS)[0]],
    };
    for (let seed = 0; seed < 300; seed++) {
      const without = rollDrops(ALL, SPRAT, new Map(), seed);
      const withIt = rollDrops(extra, SPRAT, new Map(), seed);
      expect(withIt.filter(({ id }) => id !== 'new-part')).toEqual(without);
    }
  });

  it('is more parts with the gear for it, and never more relics', () => {
    const count = (partTimes: number) => {
      let [parts, relics] = [0, 0];
      for (let seed = 0; seed < 20_000; seed++) {
        for (const { id, found } of rollDrops(ALL, { ...SPRAT, partTimes }, new Map(), seed)) {
          if (!found) continue;
          if (RELICS.some((relic) => relic.id === id)) relics++;
          else parts++;
        }
      }
      return { parts, relics };
    };
    const [plain, twice] = [count(1), count(2)];
    expect(twice.parts / plain.parts).toBeCloseTo(2, 0);
    expect(twice.relics).toBe(plain.relics);
  });
});

describe('the pouch', () => {
  it('has what a recipe asks only when it has all of it', () => {
    const held = new Map([
      ['sea-oak', 3],
      ['tarred-twine', 2],
    ]);
    expect(hasAll([{ id: 'sea-oak', count: 3 }], held)).toBe(true);
    expect(hasAll([{ id: 'sea-oak', count: 4 }], held)).toBe(false);
    expect(hasAll([{ id: 'lamp-glass', count: 1 }], held)).toBe(false);
  });

  it('never lets a part that a boss gives change hands', () => {
    for (const part of PARTS) expect(mayTrade(part)).toBe(part.from.by !== 'boss');
    const [twine] = PARTS;
    if (!twine) throw new Error('No parts');
    expect(mayTrade({ ...twine, from: { by: 'boss', boss: 'ithmere', count: 2 } })).toBe(false);
  });

  it('gets plain parts of the sea from every chest, and a relic from every tenth', () => {
    for (let chests = 1; chests <= 40; chests++) {
      const { 'clay-relic': relic, ...parts } = chestStock(ALL, chests, chests);
      expect(relic).toBe(chests % 10 === 0 ? 1 : undefined);
      expect(Object.values(parts).reduce((sum, count) => sum + count, 0)).toBe(2);
      for (const id of Object.keys(parts)) expect(['torn-sailcloth', 'copper-nail']).toContain(id);
    }
  });
});
