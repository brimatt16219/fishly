import type { LookStyle } from './types.ts';

/** What only Rurik Stane sells, in Stillsteps on Highlorn (task 5.139), and what the five stones give. */
const ofStone = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'rurik-stane', thing, price }) as const;

export const HIGHLORN_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [
    {
      id: 'dawnfeather',
      name: 'Dawn feather',
      earn: { by: 'quest', quest: 'those-who-wait' },
    },
    { id: 'snowhood', name: 'Snow hood', earn: ofStone('snowhood', 14_000) },
  ],
  back: [{ id: 'bellropes', name: 'Rope & bell', earn: ofStone('bellropes', 21_000) }],
};
