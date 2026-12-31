import type { Row } from '../../maps/rows.ts';
import ebb from '../ebbStreet.json' with { type: 'json' };
import { EBB_STREET } from '../ebbStreet.ts';
import { LONG_LEGS } from '../longLegs.ts';
import quarry from '../theLowering.json' with { type: 'json' };
import { THE_LOWERING } from '../theLowering.ts';
import type { PlaceData } from '../types.ts';
import { groundOf, OLD_AT, type OldSpot, placed, round, SPOTS } from './at.ts';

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
/** The broad stairs up to the two old terraces, in the sea: each goes up towards -z. */
export const BROAD_STAIRS = (
  [
    ['ebb', ebb.ramp],
    ['quarry', quarry.ramp],
  ] as const
).map(([at, { x, from, to, width }]) => ({
  x: round(x + OLD_AT[at].x),
  foot: round(from + OLD_AT[at].z),
  head: round(to + OLD_AT[at].z),
  width,
}));
export type { Row };
