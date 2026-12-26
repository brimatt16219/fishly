import { describe, expect, it } from 'vitest';
import * as fen from './fenGear.ts';
import type { Part } from './gearTypes.ts';
import { CONTENT, validate } from './secret.ts';
import type { Content } from './types.ts';
import { WINCHES } from './winches.ts';

/** What the checker says of the game data with some of it spoilt. */
const problemsWith = (change: Partial<Content>): string =>
  validate({ ...CONTENT, ...change }).join('\n');
const partsWith = (id: string, change: Partial<Part>): Partial<Content> => ({
  parts: CONTENT.parts.map((part) => (part.id === id ? { ...part, ...change } : part)),
});

describe('parts and relics', () => {
  it('are five to an area: two plain, two of named fish and one rare', () => {
    const found = CONTENT.parts.filter(
      ({ from }) => !['boss', 'seam', 'pit', 'clam'].includes(from.by),
    );
    for (const area of new Set(found.map((part) => part.area))) {
      const here = CONTENT.parts.filter(
        (part) => part.area === area && !['boss', 'clam'].includes(part.from.by) && !part.junk,
      );
      expect(here, area).toHaveLength(5);
      expect(
        here.filter(({ from }) => from.by === 'species'),
        area,
      ).toHaveLength(2);
      const rare = here.filter(({ from }) => from.by === 'area' && from.every > CONTENT.stock.rare);
      expect(rare, area).toHaveLength(1);
    }
  });

  it('are refused with something wrong in them', () => {
    expect(problemsWith(partsWith('lamp-glass', { worth: 0 }))).toContain('worth');
    const missing = { by: 'species', fish: ['wickfish', 'no-such-fish'], every: 3 } as const;
    expect(problemsWith(partsWith('lamp-glass', { from: missing }))).toContain('no-such-fish');
    const alone = { by: 'species', fish: ['wickfish'], every: 3 } as const;
    expect(problemsWith(partsWith('lamp-glass', { from: alone }))).toContain('at least two fish');
    const away = { by: 'species', fish: ['wickfish', 'longhaul-tuna'], every: 3 } as const;
    expect(problemsWith(partsWith('lamp-glass', { from: away }))).toContain('lives in open-sea');
    const boss = { by: 'boss', boss: 'ithmere', count: 2 } as const;
    expect(problemsWith(partsWith('lamp-glass', { from: boss }))).toContain('never traded');
    expect(problemsWith(partsWith('sea-oak', { id: 'tarred-twine' }))).toContain('two things');
    expect(problemsWith({ relics: [] })).toContain('relic in the chests');
    const { stock } = CONTENT;
    expect(problemsWith({ stock: { ...stock, most: 5000 } })).toContain('most');
  });
});

describe('what gear gives', () => {
  const spoilt = (gives: NonNullable<Content['charms'][number]['gives']>): string =>
    problemsWith({
      charms: CONTENT.charms.map((charm, index) => (index === 0 ? { ...charm, gives } : charm)),
    });

  it('is held to its limits', () => {
    expect(spoilt({ nap: 1 })).toBe('');
    expect(spoilt({})).toContain('gives nothing');
    expect(spoilt({ coats: 9 })).toContain('gives.coats');
    expect(spoilt({ strike: { chance: 0.5, seconds: 3 } })).toContain('strike.seconds');
    expect(spoilt({ when: { stats: { lure: 5 } } })).toContain('never says when');
    expect(spoilt({ coat: { id: 'no-coat', chance: 0.1 } })).toContain('no-coat');
    expect(spoilt({ reel: { fill: 5 } })).toContain('reel.fill');
  });

  it('is asked what it is worth, if it is a rod that no shop sells', () => {
    const [first, second] = CONTENT.rods;
    if (!first || !second) throw new Error('No rods');
    const crafted = { ...second, path: 'crafted', soldIn: null, price: 0 } as const;
    const rods = CONTENT.rods.map((rod) => (rod === second ? crafted : rod));
    expect(problemsWith({ rods })).toContain('must say what it is worth');
  });
});

describe('the workbench', () => {
  const { recipes, bench, areas } = CONTENT;

  it('can finish every recipe in areas open at its own level', () => {
    const from = (id: string): number => areas.find((area) => area.id === id)?.levels?.from ?? 1;
    for (const recipe of recipes) {
      if (recipe.makes.kind === 'key') continue;
      for (const { id } of recipe.parts) {
        const part = CONTENT.parts.find((one) => one.id === id);
        if (part) expect(from(part.area), `${recipe.id} ${id}`).toBeLessThanOrEqual(recipe.level);
      }
    }
  });

  it('asks nothing of the main path that a level would close', () => {
    for (const { makes, level } of recipes) {
      if (makes.kind === 'key') expect(level).toBe(bench.level);
    }
  });

  it('never makes a rod better than the best sold at its level', () => {
    // By the level an area ends at, which is when its best rod is in reach.
    const sold = CONTENT.rods.filter((rod) => rod.soldIn !== null);
    for (const rod of CONTENT.rods.filter(({ path }) => path === 'crafted')) {
      const beside = sold.filter((one) => {
        const area = areas.find(({ id }) => id === one.soldIn);
        return (area?.levels?.from ?? 1) <= rod.level;
      });
      const best = Math.max(...beside.map(({ stats }) => stats.lure + stats.luck));
      // One that is quick and lucky at once earns the most: none is both beyond the best.
      expect(rod.stats.lure + rod.stats.luck, rod.id).toBeLessThanOrEqual(best);
    }
  });

  it('has no more than two lines to a level in what levels open', () => {
    const levels = CONTENT.levels.unlocks.map(({ level }) => level);
    for (const level of levels) {
      expect(levels.filter((one) => one === level).length, String(level)).toBeLessThanOrEqual(2);
    }
  });

  it('is refused with something wrong in it', () => {
    const with_ = (id: string, change: Partial<(typeof recipes)[number]>) =>
      problemsWith({
        recipes: recipes.map((one) => (one.id === id ? { ...one, ...change } : one)),
      });
    const unearned = recipes.map(({ needs: _, ...bare }) => bare);
    expect(problemsWith({ recipes: unearned })).toContain('must be earned');
    expect(with_('bollard-rod', { parts: [{ id: 'no-part', count: 1 }] })).toContain('no-part');
    expect(with_('bollard-rod', { level: 9 })).toContain('level');
    expect(with_('wicker-pot', { parts: [{ id: 'stair-chip', count: 1 }] })).toContain('above its');
    expect(with_('clay-relic', { parts: [{ id: 'clay-relic', count: 1 }] })).toContain('it makes');
    expect(with_('clay-relic', { xp: 10 })).toContain('again and again');
    expect(with_('moss-perch', { fish: { coat: 'no-coat', count: 1 } })).toContain('no-coat');
    expect(with_('moss-perch', { fish: { count: 1 } })).toContain('only one of the two');
    expect(problemsWith({ recipes: recipes.slice(1) })).toContain('no recipe makes it');
    const again = [...bench.again, 'rod'] as const;
    expect(problemsWith({ bench: { ...bench, again } })).toContain('owned once');
  });
});

describe('what only a trap brings', () => {
  it('is a page of its own, that no other page and no rod waits for', () => {
    const { area } = CONTENT.traps.only;
    const only = CONTENT.fish.filter((fish) => fish.area === area);
    // Three for each island and the sea, and seven on the deeper hooks of Long Legs.
    expect(only).toHaveLength(9 + 7);
    // Its waters are the areas a trap can lie in and those hooks, and no map has any of them.
    for (const { id } of CONTENT.areas.find((one) => one.id === area)?.habitats ?? []) {
      const isHook = WINCHES.hooks.some((hook) => hook.area === area && hook.habitat === id);
      expect(isHook || CONTENT.areas.some((one) => one.id === id)).toBe(true);
    }
    for (const map of CONTENT.maps) {
      expect(map.waters.some((water) => water.area === area)).toBe(false);
    }
  });
});

describe('what waits for the boss', () => {
  /** The lists as they are once the switches of `fenGear.ts` are thrown. */
  const opened = <T extends { id: string }>(
    list: readonly T[],
    ...more: (readonly T[])[]
  ): readonly T[] => {
    const ids = new Set(list.map(({ id }) => id));
    return [...list, ...more.flat().filter(({ id }) => !ids.has(id))];
  };
  const all: Content = {
    ...CONTENT,
    parts: opened(CONTENT.parts, fen.BOSS_PARTS),
    recipes: opened(CONTENT.recipes, fen.BOSS_RECIPES),
    aquarium: {
      ...CONTENT.aquarium,
      decor: opened(CONTENT.aquarium.decor, fen.BOSS_DECOR),
    },
  };

  it('is sound as soon as they are there', () => {
    expect(validate(all)).toEqual([]);
  });

  it('leaves every part with three uses or more', () => {
    for (const { id } of all.parts.filter(({ junk }) => !junk)) {
      const uses = all.recipes.filter(({ parts }) => parts.some((part) => part.id === id));
      expect(uses.length, id).toBeGreaterThanOrEqual(3);
    }
  });
});
