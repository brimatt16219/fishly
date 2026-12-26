import { RECIPES } from '@fishly/content';
import type { BagView } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import {
  benchPages,
  doesWords,
  inBenchOrder,
  kindWords,
  madeName,
  madeWords,
  recipeGoal,
  takenBy,
} from './benchWords';

const bag = (more: Partial<BagView> = {}): BagView => ({
  coins: 0,
  bagId: 'old-satchel',
  capacity: 30,
  fish: [],
  rods: [],
  landedWith: {},
  baits: [],
  bait: null,
  bobbers: [],
  bobber: 'red-cap',
  enchants: {},
  candle: 0,
  charms: [],
  worn: [],
  boats: [],
  pouch: {},
  since: {},
  traps: [],
  nets: [],
  keys: [],
  recipe: null,
  net: null,
  ...more,
});
const recipe = (id: string) => {
  const found = RECIPES.find((one) => one.id === id);
  if (!found) throw new Error(`No recipe ${id}`);
  return found;
};

describe('the workbench on the page', () => {
  it('names everything it makes, and says what it does, in letters the font has', () => {
    for (const one of RECIPES) {
      const words = [madeName(one), kindWords(one), ...doesWords(one, bag()), madeWords(one, 1, 5)];
      expect(madeName(one), one.id).not.toBe(one.makes.id);
      for (const line of words) expect(line, one.id).toMatch(/^[ -~\u00a0]{2,140}$/);
      for (const { name } of takenBy(one, 1, bag())) expect(name, one.id).toMatch(/^[A-Z]/);
    }
    expect(madeName(recipe('twist-of-bait'), 3)).toBe('30 Changeling Grub');
  });

  it('says how much of each part there is, and how soon a missing one is certain', () => {
    const held = bag({ pouch: { 'sea-oak': 5, 'tarred-twine': 9 }, since: { 'sea-oak': 42 } });
    expect(takenBy(recipe('bollard-rod'), 1, held)).toEqual([
      { id: 'sea-oak', name: 'Sea Oak', have: 5, need: 8, hint: 'sure within 12' },
      { id: 'tarred-twine', name: 'Tarred Twine', have: 9, need: 6 },
      { id: 'brass-scale', name: 'Brass Scale', have: 0, need: 4, hint: 'sure within 9' },
    ]);
    expect(takenBy(recipe('moss-perch'), 1, held).at(-1)).toEqual({
      name: 'Fish in the Mossback coat',
      have: 0,
      need: 1,
    });
  });

  it('puts on the goal line what is still short, or that it can be made', () => {
    const goal = (pouch: Record<string, number>) =>
      recipeGoal(recipe('wicker-pot'), bag({ pouch }));
    expect(goal({ 'sea-oak': 1 })).toBe('Wicker Pot: Tarred Twine 0/3, Sea Oak 1/3');
    expect(goal({ 'sea-oak': 3, 'tarred-twine': 4 })).toBe('Wicker Pot: ready at a workbench');
  });

  it('says what a better trap or net adds to the player’s own', () => {
    const owned = bag({ traps: ['wicker-pot'], nets: ['hand-net'] });
    expect(doesWords(recipe('slatted-pot'), owned)).toEqual([
      'A fish every 10 min, holds 3, up to 100 kg',
      'Yours holds 2',
    ]);
    expect(doesWords(recipe('drift-net'), owned)).toEqual([
      'Holds 6 fish a haul, 2 more than yours',
    ]);
  });

  it('has a page for each area, the first to open first, and what can be made at the top', () => {
    expect(benchPages()).toEqual([
      'lanternquay',
      'open-sea',
      'coral-steps',
      'mistmere-fen',
      'far-isles',
      'frostspire-reach',
      'old-daylight',
      'stormcrown-isles',
      'sunken-choir',
      'godsdeep',
    ]);
    const page = RECIPES.filter(({ area }) => area === 'lanternquay');
    const order = inBenchOrder(page, ({ id }) =>
      id === 'pot-buoy' ? 'ready' : id === 'wicker-pot' ? 'made' : 'open',
    );
    expect(order[0]?.id).toBe('pot-buoy');
    expect(order.at(-1)?.id).toBe('wicker-pot');
  });
});
