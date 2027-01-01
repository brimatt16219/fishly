import { insideOutline, LAWN, type Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { HUSH } from '../hush.ts';
import { MOON_BASIN } from '../moonBasin.ts';
import { offJetty } from '../simmerdown/at.ts';
import { runs } from '../simmerdown/shape.ts';
import { TOLL_ROCK } from '../tollRock.ts';
import type { PlaceData } from '../types.ts';
import { JETTIES, LEVEL, moved, type OldSpot, placed, SPOTS } from './at.ts';
import { edgeWalls, SAND_GROUND } from './shape.ts';

/**
 * The old places that Nodaway grew round, each as it was about its own middle and put here. Hush is
 * whole, with its landing, on the shore. The Moon Basin and the Toll Rock are let into the lawn,
 * which is as high as they always were, and have a new jetty. Their files are beside this folder.
 */
const round = (metres: number): number => Math.round(metres * 100) / 100;
/** The walls of the wells alone: what kept one from the sea has land behind it now. */
const WELLS = (TOLL_ROCK.pools ?? []).flatMap(({ outline }) => edgeWalls(outline, []));
const put = (at: OldSpot, place: PlaceData, walls: readonly (readonly Corner[])[]) => ({
  shore: placed(at, place.shore),
  lamps: placed(at, place.lamps ?? []),
  things: placed(at, place.things),
  walls: walls.map((wall): Corner[] => moved(at, wall)),
  pools: (place.pools ?? []).map((pool) => ({ ...pool, outline: moved(at, pool.outline) })),
  blocking: place.blocking ?? {},
});

const quiet = put('hush', HUSH, HUSH.walls ?? []);
export const QUIET = {
  ...quiet,
  walkways: placed('hush', HUSH.walkways ?? []),
  afloat: placed('hush', HUSH.afloat ?? []),
  land: { 'hush-islet': moved('hush', HUSH.land.islet ?? []) },
  // One walks onto it over the beach, and off it nowhere else.
  walls: runs(quiet.walls, (x, z) => !insideOutline(SAND_GROUND, x, z)),
  waters: HUSH.waters.map((water) => ({ ...water, outline: moved('hush', water.outline) })),
};
export const BASIN = put('moon-basin', MOON_BASIN, []);
export const TOLL = put('toll-rock', TOLL_ROCK, WELLS);

/** What was by the Toe and stands by the asteroid now: the picnic, the stitches, and the windsock. */
export const PICNIC: readonly Row[] = [
  ['toe-picnic', 2.2, LAWN, -30, 20],
  ['bit-stool', 5, LAWN, -28.6, 0],
  ['touch-windsock', -2, LAWN, -24, 15],
];

/** The landing of Hush as ever, and a new one for each of the others. */
const by = <Spot extends { x: number; z: number }>(one: Spot): Spot => ({
  ...one,
  x: round(one.x + SPOTS.hush.x),
  z: round(one.z + SPOTS.hush.z),
});
const dockAt = (id: keyof typeof JETTIES, name: string): PlaceData['dock'] => {
  const jetty = JETTIES[id];
  return {
    ...offJetty(jetty, 0, 6),
    reach: 2.6,
    name,
    sells: false,
    ferry: true,
    moorings: [
      { ...offJetty(jetty, -4.5, 4.4), turn: jetty.turn, length: 6.3, beam: 2.4 },
      { ...offJetty(jetty, 0, 10.95), turn: jetty.turn - 90, length: 15, beam: 4.7 },
    ],
  };
};
export const OLD_DOCKS = [
  { ...by(HUSH.dock), moorings: HUSH.dock.moorings.map(by) },
  dockAt('moon-basin', 'The Moon Basin'),
  dockAt('toll-rock', 'The Toll Rock'),
  dockAt('the-toe', 'The Soft Landing'),
];
export const BELLS: readonly Row[] = (Object.keys(JETTIES) as (keyof typeof JETTIES)[]).map(
  (id): Row => {
    const { x, z } = offJetty(JETTIES[id], 3, -2.4);
    return ['landing-bell', x, LEVEL.sand, z, JETTIES[id].turn - 20];
  },
);
