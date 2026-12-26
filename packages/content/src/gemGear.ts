import type { Part, Recipe } from './gearTypes.ts';
import type { Decor } from './types.ts';

/** The three gems of task 5.80, and what they are made into. Where they come from is in `gems.ts`. */
export const GEM_PARTS: readonly Part[] = [
  {
    id: 'plum-quartz',
    name: 'Plum Quartz',
    description: 'It hums if you hold it up to your ear. So does everything, a little.',
    area: 'far-isles',
    worth: 800,
    from: { by: 'seam' },
  },
  {
    id: 'honey-agate',
    name: 'Honey Agate',
    description: 'Rings within rings. Nobody has got to the last one.',
    area: 'far-isles',
    worth: 800,
    from: { by: 'seam' },
  },
  {
    id: 'pond-beryl',
    name: 'Pond Beryl',
    description: 'Green as a pond, and one looks into it for as long.',
    area: 'far-isles',
    worth: 800,
    from: { by: 'seam' },
  },
];

export const GEM_DECOR: readonly Decor[] = [
  { id: 'half-a-geode', name: 'Half a Geode', kind: 'ornament', price: 0, earn: { by: 'made' } },
  { id: 'gem-lantern', name: 'Gem Lantern', kind: 'ornament', price: 0, earn: { by: 'made' } },
  { id: 'crystal-choir', name: 'Crystal Choir', kind: 'ornament', price: 0, earn: { by: 'made' } },
];

export const GEM_RECIPES: readonly Recipe[] = [
  {
    id: 'half-a-geode',
    makes: { kind: 'decor', id: 'half-a-geode' },
    level: 60,
    area: 'far-isles',
    parts: [{ id: 'plum-quartz', count: 4 }],
    coins: 8_000,
  },
  {
    id: 'cut-stone',
    makes: { kind: 'bobber', id: 'cut-stone' },
    level: 65,
    area: 'far-isles',
    parts: [
      { id: 'plum-quartz', count: 2 },
      { id: 'honey-agate', count: 2 },
      { id: 'pond-beryl', count: 2 },
      { id: 'tarred-twine', count: 3 },
    ],
    coins: 6_000,
    xp: 3_000,
  },
  {
    id: 'gem-lantern',
    makes: { kind: 'decor', id: 'gem-lantern' },
    level: 70,
    area: 'far-isles',
    parts: [
      { id: 'honey-agate', count: 3 },
      { id: 'pond-beryl', count: 3 },
      { id: 'lamp-glass', count: 4 },
    ],
    coins: 12_000,
  },
  {
    id: 'crystal-choir',
    makes: { kind: 'decor', id: 'crystal-choir' },
    level: 80,
    area: 'far-isles',
    parts: [
      { id: 'plum-quartz', count: 5 },
      { id: 'honey-agate', count: 5 },
      { id: 'pond-beryl', count: 5 },
    ],
    coins: 30_000,
  },
];
