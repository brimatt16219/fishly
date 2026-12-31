import type { LookStyle } from './types.ts';

/** What only Barley Latterday sells, on the Threshing Floor of Longwhile (task 5.141), and what its stopped clocks give. */
const ofFloor = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'barley-latterday', thing, price }) as const;

export const LONGWHILE_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [
    { id: 'cuckoohat', name: 'Cuckoo clock', earn: { by: 'quest', quest: 'right-twice-a-day' } },
    { id: 'yearwreath', name: 'Year wreath', earn: ofFloor('yearwreath', 26_000) },
  ],
  back: [{ id: 'longcase', name: 'Long clock', earn: ofFloor('longcase', 40_000) }],
};
