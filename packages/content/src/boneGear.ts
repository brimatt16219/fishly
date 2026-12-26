import type { Part, Recipe } from './gearTypes.ts';
import type { Decor } from './types.ts';

/** The three bones of task 5.80, and what they are made into. Where they lie is in `bones.ts`. */
export const BONE_PARTS: readonly Part[] = [
  {
    id: 'old-knuckle',
    name: 'Old Knuckle',
    description: 'It fits your palm so well that one wonders whose idea that was.',
    area: 'old-daylight',
    worth: 1_000,
    from: { by: 'pit' },
  },
  {
    id: 'old-rib',
    name: 'Old Rib',
    description: 'Bent round something that has long since got up and left.',
    area: 'old-daylight',
    worth: 1_000,
    from: { by: 'pit' },
  },
  {
    id: 'old-tooth',
    name: 'Old Tooth',
    description: 'Flat on top. It never bit anybody. It chewed, and thought.',
    area: 'old-daylight',
    worth: 1_000,
    from: { by: 'pit' },
  },
];

export const BONE_DECOR: readonly Decor[] = [
  { id: 'doorstep', name: 'Doorstep', kind: 'ornament', price: 0, earn: { by: 'laid' } },
  { id: 'rib-arch', name: 'Rib Arch', kind: 'ornament', price: 0, earn: { by: 'made' } },
  { id: 'tooth-lamp', name: 'Tooth Lamp', kind: 'ornament', price: 0, earn: { by: 'made' } },
  { id: 'knuckle-stack', name: 'Knuckle Stack', kind: 'ornament', price: 0, earn: { by: 'made' } },
];

export const BONE_RECIPES: readonly Recipe[] = [
  {
    id: 'knuckle-stack',
    makes: { kind: 'decor', id: 'knuckle-stack' },
    level: 130,
    area: 'old-daylight',
    parts: [
      { id: 'old-knuckle', count: 4 },
      { id: 'old-tooth', count: 1 },
    ],
    coins: 12_000,
  },
  {
    id: 'old-chewer',
    makes: { kind: 'bobber', id: 'old-chewer' },
    level: 135,
    area: 'old-daylight',
    parts: [
      { id: 'old-tooth', count: 4 },
      { id: 'old-knuckle', count: 2 },
      { id: 'old-rib', count: 1 },
      { id: 'tarred-twine', count: 3 },
    ],
    coins: 10_000,
    xp: 4_000,
  },
  {
    id: 'tooth-lamp',
    makes: { kind: 'decor', id: 'tooth-lamp' },
    level: 138,
    area: 'old-daylight',
    parts: [
      { id: 'old-tooth', count: 3 },
      { id: 'old-rib', count: 2 },
    ],
    coins: 16_000,
  },
  {
    id: 'rib-arch',
    makes: { kind: 'decor', id: 'rib-arch' },
    level: 140,
    area: 'old-daylight',
    parts: [
      { id: 'old-rib', count: 6 },
      { id: 'old-knuckle', count: 2 },
    ],
    coins: 24_000,
  },
];
