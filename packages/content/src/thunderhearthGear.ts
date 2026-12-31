import type { LookStyle } from './types.ts';

/** What only Garnet Bellweather sells, in Emberwick on Thunderhearth (task 5.142), and what the thunder leaves behind. */
const ofWick = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'garnet-bellweather', thing, price }) as const;

export const THUNDERHEARTH_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [
    {
      id: 'smallthunder',
      name: 'Small storm',
      earn: { by: 'quest', quest: 'the-one-who-comes-after' },
    },
    { id: 'emberwreath', name: 'Ember wreath', earn: ofWick('emberwreath', 24_000) },
    { id: 'pointedhat', name: 'Pointed hat', earn: ofWick('pointedhat', 28_000) },
  ],
  back: [{ id: 'stormjar', name: 'Jarred storm', earn: ofWick('stormjar', 42_000) }],
};
