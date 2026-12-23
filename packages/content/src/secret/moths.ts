import type { MothId } from '../moths.ts';
import type { TimeOfDay } from '../types.ts';

/**
 * How many moths are about in Mothwick Wood at each part of the day, how often
 * each kind comes then, and the seconds before another takes the place of one
 * that is gone. By day only the palest two are up, and few of them.
 */
export const MOTH_ODDS: {
  about: Readonly<Record<TimeOfDay, number>>;
  shares: Readonly<Record<TimeOfDay, Readonly<Record<MothId, number>>>>;
  every: number;
} = {
  about: { dawn: 5, day: 3, dusk: 7, night: 10 },
  shares: {
    dawn: { paper: 6, candle: 2, fern: 3, dusk: 1, cinder: 0 },
    day: { paper: 5, candle: 3, fern: 0, dusk: 0, cinder: 0 },
    dusk: { paper: 3, candle: 5, fern: 2, dusk: 4, cinder: 1 },
    night: { paper: 5, candle: 5, fern: 4, dusk: 3, cinder: 2 },
  },
  every: 7,
};
