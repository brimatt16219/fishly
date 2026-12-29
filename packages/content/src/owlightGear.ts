import type { LookStyle } from './types.ts';

/** What only Mungo Eiderdown sells, in Nightcap Row on Owlight (task 5.133). */
const forBed = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'eiderdown', thing, price }) as const;

/** All of it by the part of a look that it goes on. The owlet is the thanks for the secret of the wood. */
export const OWL_LOOKS: Readonly<Record<'hat' | 'glasses' | 'back', readonly LookStyle[]>> = {
  hat: [{ id: 'owlhood', name: 'Owl hood', earn: forBed('owlhood', 14_000) }],
  glasses: [{ id: 'sleepmask', name: 'Sleep mask', earn: forBed('sleepmask', 6_000) }],
  back: [
    { id: 'quiltcape', name: 'Quilt', earn: forBed('quiltcape', 11_000) },
    { id: 'owlet', name: 'Owlet', earn: { by: 'quest', quest: 'past-bedtime' } },
  ],
};
