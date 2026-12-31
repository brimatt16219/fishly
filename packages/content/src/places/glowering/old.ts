import type { Row } from '../../maps/rows.ts';
import { CANDLEMOUTH } from '../candlemouth.ts';
import { OVERLOCK } from '../overlock.ts';
import type { PlaceData } from '../types.ts';
import { moved, type OldSpot, placed, SPOTS } from './at.ts';

/**
 * The two old places that Glowering grew round, each whole as it was about its own middle, with its
 * rock and its landing. Their files are beside this folder. What walls them in is in `shape.ts`,
 * since their backs lie in the new cliffs now.
 */
const round = (metres: number): number => Math.round(metres * 100) / 100;
const put = (at: OldSpot, place: PlaceData) => ({
  shore: placed(at, place.shore),
  cliffs: placed(at, place.cliffs ?? []),
  walkways: placed(at, place.walkways ?? []),
  lamps: placed(at, place.lamps ?? []),
  things: placed(at, place.things),
  afloat: placed(at, place.afloat ?? []),
  land: { [at]: moved(at, place.land.isle ?? []) },
  waters: place.waters.map((water) => ({ ...water, outline: moved(at, water.outline) })),
  blocking: place.blocking ?? {},
});
/** What drifted off its shore on every side, where there is land now. */
const ASHORE = 14;
const candle = put('candlemouth', CANDLEMOUTH);
export const CANDLE = {
  ...candle,
  afloat: candle.afloat.filter(([, x]: Row) => x < SPOTS.candlemouth.x + ASHORE),
};
export const LOCK = put('overlock', OVERLOCK);

/** Their landings, as ever. */
const dockOf = (id: OldSpot, { dock }: PlaceData): PlaceData['dock'] => {
  const by = <Spot extends { x: number; z: number }>(one: Spot): Spot => ({
    ...one,
    x: round(one.x + SPOTS[id].x),
    z: round(one.z + SPOTS[id].z),
  });
  return { ...by(dock), moorings: dock.moorings.map(by) };
};
export const OLD_DOCKS = [dockOf('candlemouth', CANDLEMOUTH), dockOf('overlock', OVERLOCK)];
