import type { LookStyle } from './types.ts';

/** What only Araminta Spindle sells, in Brass Row of Burnishaw (task 5.138). */
const ofBrass = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'araminta', thing, price }) as const;

/** All of it by the part of a look that it goes on. The cap is of a stop that there is not. */
export const BURNISHAW_LOOKS: Readonly<Record<'hat' | 'glasses' | 'back', readonly LookStyle[]>> = {
  hat: [
    {
      id: 'sixthcap',
      name: 'Sixth stop',
      earn: { by: 'quest', quest: 'the-sixth-stop' },
    },
  ],
  glasses: [{ id: 'brassgoggles', name: 'Brass lenses', earn: ofBrass('brassgoggles', 15_000) }],
  back: [{ id: 'windupkey', name: 'Wind-up key', earn: ofBrass('windupkey', 22_000) }],
};
