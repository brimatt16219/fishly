import { isWonder, TRAVELS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable, rollCatch } from './catch.ts';
import { darkShapes } from './draws.ts';
import { kindsOf } from './passers.ts';
import { abroad, stopOf, visitorsTo } from './travellers.ts';

const DAY = 86_400_000;
/** Monday 21 December 2026, 00:00 UTC. */
const MONDAY = Date.UTC(2026, 11, 21);
const rod = { lure: 0, luck: 0, control: 0, calm: 0, strength: 600 };
const cast: CatchConditions = {
  area: 'lanternquay',
  habitat: 'harbour',
  time: 'day',
  weather: 'clear',
  season: 'spring',
  rod,
};

describe('fish on their way', () => {
  const [salmon] = TRAVELS.travellers;
  if (!salmon) throw new Error('Nobody travels');

  it('are in one water from midnight to midnight, and at the same place a week later', () => {
    expect(stopOf(salmon, MONDAY)).toBe(salmon.round[0]);
    expect(stopOf(salmon, MONDAY + DAY - 1)).toBe(salmon.round[0]);
    expect(stopOf(salmon, MONDAY + DAY)).toBe(salmon.round[1]);
    expect(stopOf(salmon, MONDAY - 1)).toBe(salmon.round[6]);
    expect(stopOf(salmon, MONDAY + 7 * DAY)).toBe(salmon.round[0]);
    expect(abroad(TRAVELS, MONDAY)['journeyman-salmon']).toEqual({
      where: 'in the harbour of Lanternquay',
      next: 'in the channels out at sea',
    });
  });

  it('are found in the water they are in, and in no other', () => {
    expect(visitorsTo(TRAVELS, cast, MONDAY)).toEqual(['journeyman-salmon']);
    expect(visitorsTo(TRAVELS, cast, MONDAY + DAY)).toEqual([]);
  });

  it('bite there at the cost of the Common fish alone', () => {
    const plain = catchTable(CONTENT, cast);
    const visited = catchTable(CONTENT, { ...cast, visitors: ['journeyman-salmon'] });
    expect(visited.reduce((sum, { chance }) => sum + chance, 0)).toBeCloseTo(1, 9);
    const salmonNow = visited.find(({ fish }) => fish.id === 'journeyman-salmon')?.chance ?? 0;
    expect(salmonNow).toBeGreaterThan(0.03);
    for (const { fish, chance } of plain) {
      const now = visited.find((one) => one.fish.id === fish.id)?.chance;
      if (fish.rarity === 'common') expect(now).toBeLessThan(chance);
      else expect(now).toBeCloseTo(chance, 12);
    }
  });

  it('come up for a line that holds them, and for nothing else', () => {
    const has = (more: Partial<CatchConditions>): boolean =>
      catchTable(CONTENT, { ...cast, visitors: ['tinker-turtle'], ...more }).some(
        ({ fish }) => fish.id === 'tinker-turtle',
      );
    expect(has({})).toBe(true);
    expect(has({ unheld: true })).toBe(false);
    expect(has({ rod: { ...rod, strength: 10 } })).toBe(false);
  });

  it('are worth the XP of the waters they are in', () => {
    const at = (area: CatchConditions['area'], habitat: string) => {
      for (let seed = 0; seed < 4000; seed++) {
        const now = { ...cast, area, habitat, visitors: ['journeyman-salmon'] };
        const fish = rollCatch(CONTENT, now, seed);
        if (fish?.fishId === 'journeyman-salmon') return fish.xp;
      }
      throw new Error('It never bit');
    };
    expect(at('coral-steps', 'lagoon')).toBeGreaterThan(at('lanternquay', 'harbour'));
  });

  it('have no outline in the water that would say that one is there', () => {
    for (const { fish, round } of TRAVELS.travellers) {
      for (const { area, habitat } of round) {
        const kinds = Object.values(kindsOf(CONTENT, area, habitat)).flat();
        expect(kinds).not.toContain(fish);
      }
    }
    expect(JSON.stringify(darkShapes(CONTENT, () => false))).not.toContain('wayfarers');
  });
});

describe('hunters and their prey', () => {
  it('have a water where what they eat swims by, each of them', () => {
    for (const [id, prey] of Object.entries(CONTENT.hunters.eats)) {
      const area = CONTENT.fish.find((fish) => fish.id === id)?.area ?? 'lanternquay';
      const there = (CONTENT.secrets[id]?.habitats ?? []).some((habitat) => {
        const kinds = kindsOf(CONTENT, area, habitat);
        return prey.some((outline) => kinds[outline]?.length);
      });
      expect(there, id).toBe(true);
    }
  });

  it('make a hunter a little likelier beside a school, and nothing else', () => {
    const night = { ...cast, time: 'night' } as const;
    const of = (table: ReturnType<typeof catchTable>, id: string): number =>
      table.find(({ fish }) => fish.id === id)?.chance ?? 0;
    const plain = catchTable(CONTENT, night);
    const beside = catchTable(CONTENT, { ...night, prey: ['fry'] });
    const gain = of(beside, 'moonscale-gar') / of(plain, 'moonscale-gar');
    expect(gain).toBeGreaterThan(1.2);
    expect(gain).toBeLessThanOrEqual(CONTENT.hunters.likelier);
    for (const { fish, chance } of plain) {
      if (CONTENT.hunters.eats[fish.id] || isWonder(fish.rarity)) continue;
      expect(of(beside, fish.id)).toBeLessThan(chance);
      expect(of(beside, fish.id)).toBeGreaterThan(chance * 0.9);
    }
    // A school that nobody there eats changes nothing.
    expect(catchTable(CONTENT, { ...night, prey: ['round'] })).toEqual(plain);
  });
});
