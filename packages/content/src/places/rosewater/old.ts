import type { Row } from '../../maps/rows.ts';
import { EBB_STREET } from '../ebbStreet.ts';
import { LONG_LEGS } from '../longLegs.ts';
import { THE_LOWERING } from '../theLowering.ts';
import type { PlaceData } from '../types.ts';
import { groundOf, type OldSpot, placed, round, SPOTS } from './at.ts';

/**
 * The three places that Rosewater grew out of, as they always were, each round its own middle and
 * put here: the village on stilts, the street that dries out twice a day, and the quarry that
 * every fish drains a little. Their files are beside this folder.
 */
const put = (at: OldSpot, place: PlaceData) => ({
  ...groundOf(at, place),
  shore: placed(at, place.shore),
  walkways: placed(at, place.walkways ?? []),
  lamps: placed(at, place.lamps ?? []),
  things: placed(at, place.things),
  afloat: placed(at, place.afloat ?? []),
  blocking: place.blocking ?? {},
});
export const LEGS = put('legs', LONG_LEGS);
export const EBB = put('ebb', EBB_STREET);
export const QUARRY = put('quarry', THE_LOWERING);

/** Where a boat is called at one of them, as ever. */
const dockOf = (at: OldSpot, { dock }: PlaceData): PlaceData['dock'] => ({
  ...dock,
  x: round(dock.x + SPOTS[at].x),
  z: round(dock.z + SPOTS[at].z),
  moorings: dock.moorings.map((one) => ({
    ...one,
    x: round(one.x + SPOTS[at].x),
    z: round(one.z + SPOTS[at].z),
  })),
});
export const OLD_DOCKS = [
  dockOf('legs', LONG_LEGS),
  dockOf('ebb', EBB_STREET),
  dockOf('quarry', THE_LOWERING),
];
export type { Row };
