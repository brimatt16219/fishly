import { onDial, STOPCLOCK_PLACE } from './places/stopclock.ts';
import type { StopclockRules } from './tradeTypes.ts';

const { sea } = STOPCLOCK_PLACE;
const crank = onDial(8.4, 0);

/**
 * What can be done on Stopclock and nowhere else: set the hands, and it is
 * that hour in the water inside its face, for whoever set them and nobody
 * else. It is a borrowed hour (`CatchOdds.borrowed`): fish that wish for it
 * bite there, though less often than when it is really so.
 */
export const STOPCLOCK: StopclockRules = {
  place: sea.id,
  area: 'far-isles',
  water: 'still-hour',
  crank: { area: 'lanternquay', x: sea.x + crank.x, z: sea.z + crank.z, reach: 1.9 },
  quest: 'what-stopped-the-clock',
  sky: 26,
};
