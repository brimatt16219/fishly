import type { LookStyle } from './types.ts';

/** What only Corisande Blow sells, under the arcade of Rosewater (task 5.137). */
const ofGlass = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'corisande', thing, price }) as const;

/** All of it by the part of a look that it goes on. The rose mask is what one is given by the city below. */
export const ROSE_LOOKS: Readonly<Record<'hat' | 'glasses' | 'back', readonly LookStyle[]>> = {
  hat: [{ id: 'boaterrose', name: 'Rose boater', earn: ofGlass('boaterrose', 18_000) }],
  glasses: [
    { id: 'rosemask', name: 'Rose mask', earn: { by: 'quest', quest: 'what-the-water-shows' } },
  ],
  back: [{ id: 'canalcape', name: 'Canal cape', earn: ofGlass('canalcape', 16_000) }],
};
