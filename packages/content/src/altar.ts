import type { Relic } from './gearTypes.ts';

/** Small old figures of fish, worn smooth. Beside any fish, anywhere, and never in its place. */
export const RELICS: readonly Relic[] = [
  {
    id: 'clay-relic',
    name: 'Clay Relic',
    description: 'A small clay fish with a thumbprint for an eye. It hums after dark.',
    pool: 'plain',
    level: 30,
    drop: { every: 350, level: 20 },
    sold: { price: 2_500, level: 30 },
  },
  {
    id: 'silver-relic',
    name: 'Silver Relic',
    description: 'Cold, and heavier than it looks. The tide turns it to face the sea.',
    pool: 'strong',
    level: 30,
    drop: { every: 2_000, level: 45 },
    sold: { price: 40_000, level: 60 },
  },
  {
    id: 'two-faced-relic',
    name: 'Two-Faced Relic',
    description: 'One side smiles. It gives with that one and takes with the other.',
    pool: 'bargain',
    level: 30,
    drop: { every: 1_200, level: 45 },
  },
  {
    id: 'star-relic',
    name: 'Star Relic',
    description: 'It fell, it sank, and it never quite went out.',
    pool: 'second',
    level: 100,
    drop: { every: 10_000, level: 100 },
  },
];
