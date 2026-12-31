import type { LookStyle } from './types.ts';

/** What only Mags Trowel sells, at the Carriage Steps of Gracefall (task 5.140), and what the Listeners give. */
const ofPalace = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'mags-trowel', thing, price }) as const;

export const GRACEFALL_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [
    { id: 'ivywreath', name: 'Ivy wreath', earn: { by: 'quest', quest: 'nobody-stood-here' } },
    { id: 'powderwig', name: 'Powdered wig', earn: ofPalace('powderwig', 24_000) },
  ],
  back: [
    { id: 'brickhod', name: 'Brick hod', earn: ofPalace('brickhod', 26_000) },
    { id: 'balltrain', name: 'Gown train', earn: ofPalace('balltrain', 38_000) },
  ],
};
