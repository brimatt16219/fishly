import { broken } from '../../maps/edges.ts';
import type { Corner } from '../../types.ts';
import { DULLSTONE } from '../dullstone.ts';
import { SEVEN_ALONE } from '../sevenAlone.ts';
import { THE_UNMOVED, UNMOVED_CANAL, UNMOVED_POOL } from '../theUnmoved.ts';
import { TURNTURTLE } from '../turnturtle.ts';
import type { PlaceData } from '../types.ts';
import { moved, type OldSpot, placed, SPOTS, UP } from './at.ts';
import { edgeWalls, OVER } from './shape.ts';

/**
 * The four places that Gracefall grew out of, as they always were, each round its own middle and
 * put here: the garden with its twelve statues, the grey rock, the seven rocks in their ring, and
 * the boat that everybody takes for a turtle. Their files are beside this folder.
 */
const round = (metres: number): number => Math.round(metres * 100) / 100;
const put = (at: OldSpot, place: PlaceData) => {
  const { x: atX, z: atZ } = SPOTS[at];
  const walls = (lines: PlaceData['walls'] = []): Corner[][] =>
    lines.map((wall) => moved(at, wall));
  return {
    shore: placed(at, place.shore),
    walkways: placed(at, place.walkways ?? []),
    lamps: placed(at, place.lamps ?? []),
    things: placed(at, place.things),
    afloat: placed(at, place.afloat ?? []),
    land: Object.fromEntries(
      Object.entries(place.land).map(([name, corners]) => [`${at}-${name}`, moved(at, corners)]),
    ),
    walls: broken(walls(place.walls), [OVER.dullstone]),
    waters: place.waters.map((water) => ({
      area: place.area,
      ...water,
      outline: moved(at, water.outline),
    })),
    pools: (place.pools ?? []).map((pool) => ({
      area: place.area,
      ...pool,
      y: round(pool.y + UP[at]),
      outline: moved(at, pool.outline),
    })),
    ways: (place.ways ?? []).map((way) => ({
      ...way,
      walkways: way.walkways.map((one) => ({
        ...one,
        x: round(one.x + atX),
        y: round(one.y + UP[at]),
        z: round(one.z + atZ),
      })),
      ...(way.walls && { walls: walls(way.walls) }),
    })),
    blocking: place.blocking ?? {},
  };
};

const unmoved = put('unmoved', THE_UNMOVED);
/** No rock of its own any more, and no quay: it is let into the lawns of the west garden. */
export const WEST = {
  ...unmoved,
  walkways: [],
  lamps: unmoved.lamps.filter(([model]) => model !== 'lantern-post'),
  land: {},
  walls: [UNMOVED_CANAL, UNMOVED_POOL].flatMap((water) => edgeWalls(moved('unmoved', water), [])),
};
export const DULL = put('dullstone', DULLSTONE);
export const SEVEN = put('seven', SEVEN_ALONE);
export const TURTLE = put('turtle', TURNTURTLE);

/** Where a boat is called at one of them, as ever. */
const dockOf = (at: OldSpot, { dock }: PlaceData): PlaceData['dock'] => {
  const by = <Spot extends { x: number; z: number }>(one: Spot): Spot => ({
    ...one,
    x: round(one.x + SPOTS[at].x),
    z: round(one.z + SPOTS[at].z),
  });
  return { ...by(dock), moorings: dock.moorings.map(by) };
};
const dull = dockOf('dullstone', DULLSTONE);
export const OLD_DOCKS = [
  // The large boat lies with its bow to the open sea, away from the palace.
  {
    ...dull,
    moorings: dull.moorings.map((one) =>
      one.turn === -90 ? { ...one, x: round(one.x + 3), z: round(one.z - 0.2), turn: 90 } : one,
    ),
  },
  dockOf('seven', SEVEN_ALONE),
  dockOf('turtle', TURNTURTLE),
];
