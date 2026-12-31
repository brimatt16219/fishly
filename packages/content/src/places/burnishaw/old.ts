import { broken } from '../../maps/edges.ts';
import { HALF_MADE_ISLAND } from '../halfMadeIsland.ts';
import { HALF_PINT_YARD } from '../halfPintYard.ts';
import { NINEPENNY_LINE_PLACE } from '../ninepennyLine.ts';
import type { PlaceData } from '../types.ts';
import { groundOf, type OldSpot, placed, SPOTS } from './at.ts';
import { GANGWAY_GAPS } from './shape.ts';

/**
 * The three places that Burnishaw grew out of, as they always were, each round its own middle
 * and put here: the island that everybody builds on, the rock with a railway round it, and the
 * yard of a boat that is meant to sink. Their files are beside this folder.
 */
const put = (at: OldSpot, place: PlaceData) => {
  const ground = groundOf(at, place);
  return {
    ...ground,
    walls: broken(ground.walls, GANGWAY_GAPS),
    shore: placed(at, place.shore),
    cliffs: placed(at, place.cliffs ?? []),
    walkways: placed(at, place.walkways ?? []),
    lamps: placed(at, place.lamps ?? []),
    things: placed(at, place.things),
    afloat: placed(at, place.afloat ?? []),
    blocking: place.blocking ?? {},
  };
};
export const HALF = put('half', HALF_MADE_ISLAND);
export const LINE = put('line', NINEPENNY_LINE_PLACE);
export const PINT = put('pint', HALF_PINT_YARD);

/** Where a boat is called at one of them, as ever. */
const dockOf = (at: OldSpot, { dock }: PlaceData): PlaceData['dock'] => {
  const by = <Spot extends { x: number; z: number }>(one: Spot): Spot => ({
    ...one,
    x: Math.round((one.x + SPOTS[at].x) * 100) / 100,
    z: Math.round((one.z + SPOTS[at].z) * 100) / 100,
  });
  return { ...by(dock), moorings: dock.moorings.map(by) };
};
export const OLD_DOCKS = [
  dockOf('half', HALF_MADE_ISLAND),
  dockOf('line', NINEPENNY_LINE_PLACE),
  dockOf('pint', HALF_PINT_YARD),
];
