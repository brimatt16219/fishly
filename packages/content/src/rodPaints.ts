import type { Dye } from './maps/dyes.ts';
import type { ReelBar } from './reelBars.ts';

/**
 * Another colouring of a rod: the same shape in other colours, for the people who
 * repaint a rod one owns. They come with later places, so there is none yet: this
 * is the room kept for them. A rod's shape is its model and never changes here.
 */
export interface RodPaint {
  /** Saved with whoever owns it. Never change one. */
  id: string;
  /** The rod it is for. */
  rod: string;
  name: string;
  /** Which of the rod's colours become which others: `ModelLibrary.spawn` takes it as it does for the kits. */
  dye: Dye;
  /** What changes on the rod's reel bar with it. */
  bar?: Partial<Omit<ReelBar, 'fish'>>;
}

export const ROD_PAINTS: readonly RodPaint[] = [];
