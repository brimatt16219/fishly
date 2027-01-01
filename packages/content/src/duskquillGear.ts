import type { LookStyle } from './types.ts';

/** What only Letitia Bodkin sells, in the lane of Duskquill (task 5.143), and what the castle gives its own. */
const ofLane = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'letitia-bodkin', thing, price }) as const;

export const DUSKQUILL_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [
    {
      id: 'sparewindow',
      name: 'Spare window',
      earn: { by: 'quest', quest: 'what-the-plans-leave-out' },
    },
    { id: 'inkpotcap', name: 'Inkpot cap', earn: ofLane('inkpotcap', 24_000) },
    { id: 'starhood', name: 'Star hood', earn: ofLane('starhood', 30_000) },
  ],
  back: [
    {
      id: 'inkgown',
      name: 'Ink gown',
      earn: { by: 'quest', quest: 'a-letter-on-foot' },
    },
    { id: 'bookstrap', name: 'Due Friday', earn: ofLane('bookstrap', 40_000) },
  ],
};
