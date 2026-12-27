import { SEA_MARKS_RULES } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { CONTENT, SEA_MARK_ODDS } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { SEA_MARK_RADIUS, SEA_MARKS } from '../../content/src/planned.ts';
import { catchTable } from './catch.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const { marks, reach } = SEA_MARKS_RULES;
const { times, lift } = SEA_MARK_ODDS;

describe('the sea marks', () => {
  it('stand where they were planned, no wider than was planned for, with a model each', () => {
    expect(marks.map(({ x, z }) => [x, z])).toEqual(SEA_MARKS);
    for (const { id } of marks) {
      const box = SEA_MAP.footprints[`mark-${id}`]?.[0];
      expect(box, id).toBeDefined();
      for (const side of box ?? []) expect(Math.abs(side), id).toBeLessThan(SEA_MARK_RADIUS);
      expect(SEA_MAP.afloat.some(({ model }) => model === `mark-${id}`)).toBe(true);
    }
  });

  it('have each a fish of their own, which lives in the water they stand in, all round them', () => {
    // Two may share one, if they lie at two ends of the sea.
    marks.forEach((mark, i) => {
      for (const other of marks.slice(i + 1)) {
        if (SEA_MARK_ODDS.fish[mark.id] !== SEA_MARK_ODDS.fish[other.id]) continue;
        expect(Math.hypot(mark.x - other.x, mark.z - other.z), mark.id).toBeGreaterThan(400);
      }
    });
    for (const { id, x, z } of marks) {
      const own = CONTENT.secrets[SEA_MARK_ODDS.fish[id] ?? ''];
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const water = walk.waterAt(x + Math.cos(a) * reach, z + Math.sin(a) * reach);
        expect(water?.area, id).toBe('open-sea');
        expect(own?.habitats, id).toContain(water?.habitat);
      }
    }
  });

  it('have plenty of it, and make no rarity much likelier', () => {
    for (const { id, x, z } of marks) {
      const habitat = walk.waterAt(x + 8, z)?.habitat ?? '';
      const plain = {
        area: 'open-sea',
        habitat,
        time: 'day',
        weather: 'clear',
        season: 'summer',
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 100 },
      } as const;
      const fish = SEA_MARK_ODDS.fish[id] ?? '';
      const before = catchTable(CONTENT, plain);
      const here = catchTable(CONTENT, { ...plain, plenty: { fish, times, lift } });
      const chance = (table: typeof here, of: string) =>
        table.find((one) => one.fish.id === of)?.chance ?? 0;
      const rarity = before.find((one) => one.fish.id === fish)?.fish.rarity;
      const all = (table: typeof here) =>
        table.reduce((sum, one) => sum + (one.fish.rarity === rarity ? one.chance : 0), 0);
      expect(here.reduce((sum, one) => sum + one.chance, 0)).toBeCloseTo(1, 6);
      expect(chance(here, fish), id).toBeGreaterThan(chance(before, fish) * 1.2);
      // Of its own rarity it is nearly all there is.
      expect(chance(here, fish) / all(here), id).toBeGreaterThan(0.65);
      expect(all(here), id).toBeLessThan(all(before) * (lift + 0.01));
    }
  });
});
