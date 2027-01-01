import { CUPBOARD_FOUND } from './insides/nodawayInsides.ts';
import type { LookStyle } from './types.ts';

/** What only Ottoline Quilt sells, in Forty Winks on Nodaway (task 5.144), and what the island gives by itself. */
const ofWinks = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'ottoline-quilt', thing, price }) as const;

export const NODAWAY_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [
    { id: 'tuckedcap', name: 'Night watch', earn: { by: 'quest', quest: 'do-not-wake-it' } },
    { id: 'wrongwayhat', name: 'Hat, falling', earn: ofWinks('wrongwayhat', 26_000) },
    { id: 'lastsheep', name: 'Forty-first', earn: ofWinks('lastsheep', 34_000) },
  ],
  back: [
    {
      id: 'peggeddream',
      name: 'Damp dream',
      earn: { by: 'places', ids: [CUPBOARD_FOUND] },
    },
    { id: 'eiderduvet', name: 'Eider duvet', earn: ofWinks('eiderduvet', 44_000) },
  ],
};
