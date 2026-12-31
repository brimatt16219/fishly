import { broken } from '../../maps/edges.ts';
import { ROCK } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { STOPCLOCK_PLACE } from '../stopclock.ts';
import type { PlaceData } from '../types.ts';
import { UPTURNED_GLASS } from '../upturnedGlass.ts';
import { WEIGHHOUSE_PLACE } from '../weighhouse.ts';
import { moved, type OldSpot, placed, SPOTS } from './at.ts';
import { OVER } from './shape.ts';

/**
 * Three of the four places that Longwhile grew out of, as they always were, each round its own
 * middle and put here: the clock that lay down in the bay of spring, the hourglass in the dunes of
 * summer and the scales on the shore of autumn. Of Quarterholm the island itself is made
 * (`dress.ts`). Their files are beside this folder.
 */
const round = (metres: number): number => Math.round(metres * 100) / 100;
const put = (at: OldSpot, place: PlaceData, opens: Parameters<typeof broken>[1] = []) => ({
  shore: placed(at, place.shore),
  cliffs: placed(at, place.cliffs ?? []),
  walkways: placed(at, place.walkways ?? []),
  lamps: placed(at, place.lamps ?? []),
  things: placed(at, place.things),
  afloat: placed(at, place.afloat ?? []),
  land: Object.fromEntries(
    Object.entries(place.land).map(([name, corners]) => [`${at}-${name}`, moved(at, corners)]),
  ),
  walls: broken(
    (place.walls ?? []).map((wall): Corner[] => moved(at, wall)),
    opens,
  ),
  waters: place.waters.map((water) => ({ ...water, outline: moved(at, water.outline) })),
  pools: (place.pools ?? []).map((pool) => ({ ...pool, outline: moved(at, pool.outline) })),
  blocking: place.blocking ?? {},
});

export const CLOCK = put('stopclock', STOPCLOCK_PLACE, [OVER.stopclock]);
export const GLASS = put('upturned-glass', UPTURNED_GLASS, [OVER.glass]);
const scales = put('weighhouse', WEIGHHOUSE_PLACE);
/** Its two heaps of weights lie farther out, on the beach that it has now: one walks by before them. */
export const SCALES_ON_SHORE = {
  ...scales,
  things: [
    ...scales.things.filter(([model]) => model !== 'weight-pile'),
    ...placed('weighhouse', [
      ['weight-pile', 13.4, ROCK - 0.1, -2.6],
      ['weight-pile', 9.8, ROCK - 0.1, 11, 40, 1],
    ]),
  ],
};

/** Where a boat is called at one of them, as ever. */
const dockOf = (at: OldSpot, { dock }: PlaceData): PlaceData['dock'] => {
  const by = <Spot extends { x: number; z: number }>(one: Spot): Spot => ({
    ...one,
    x: round(one.x + SPOTS[at].x),
    z: round(one.z + SPOTS[at].z),
  });
  return { ...by(dock), moorings: dock.moorings.map(by) };
};
export const OLD_DOCKS = [
  dockOf('weighhouse', WEIGHHOUSE_PLACE),
  dockOf('upturned-glass', UPTURNED_GLASS),
  dockOf('stopclock', STOPCLOCK_PLACE),
];
