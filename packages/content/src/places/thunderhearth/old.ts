import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { CINDERBLOOM_BEDS } from '../cinderbloomBeds.ts';
import { COPPERWOOD_PLACE } from '../copperwood.ts';
import { GLASSWRACK } from '../glasswrack.ts';
import { offJetty } from '../simmerdown/at.ts';
import { SLAGWATER_CUT } from '../slagwaterCut.ts';
import type { PlaceData } from '../types.ts';
import { JETTIES, LEVEL, moved, type OldSpot, placed, SPOTS } from './at.ts';
import { inPart, ROOTS } from './shape.ts';

/**
 * The four old places that Thunderhearth grew round, each as it was about its own middle and put
 * here. The Cut is whole, with its rock, its crust and its landing. The other three stand on the
 * island's own ground, and have a new jetty on its shore. Their files are beside this folder.
 */
const round = (metres: number): number => Math.round(metres * 100) / 100;
/** What has no place on dry land: the old jetty, its lamp and bell. */
const isOfDock = ([model]: Row): boolean => model === 'landing-bell' || model === 'lantern-post';
const put = (at: OldSpot, place: PlaceData) => ({
  cliffs: placed(at, place.cliffs ?? []),
  lamps: placed(
    at,
    (place.lamps ?? []).filter((row) => !isOfDock(row)),
  ),
  things: placed(
    at,
    place.things.filter((row) => !isOfDock(row)),
  ),
  walls: (place.walls ?? []).map((wall): Corner[] => moved(at, wall)),
  pools: (place.pools ?? []).map((pool) => ({
    ...pool,
    area: place.area,
    outline: moved(at, pool.outline),
  })),
  blocking: place.blocking ?? {},
});

const ROCK = moved('slagwater-cut', SLAGWATER_CUT.land.rock ?? []);
const OLD_CUT = put('slagwater-cut', SLAGWATER_CUT);
const crustIn = (part: 'south' | 'cut') =>
  OLD_CUT.pools.flatMap((pool) => {
    const outline = inPart(part, pool.outline);
    return outline.length > 0 ? [{ ...pool, outline }] : [];
  });
/** The corner of the old rock, and of its crust, that reaches over the wedge between the rivers. */
export const CUT_CORNER = {
  land: { 'cut-corner': inPart('south', ROCK) },
  pools: crustIn('south'),
};
export const CUT = {
  ...OLD_CUT,
  pools: crustIn('cut'),
  shore: placed('slagwater-cut', SLAGWATER_CUT.shore),
  walkways: placed('slagwater-cut', SLAGWATER_CUT.walkways ?? []),
  lamps: placed('slagwater-cut', SLAGWATER_CUT.lamps ?? []),
  things: placed('slagwater-cut', SLAGWATER_CUT.things),
  afloat: placed('slagwater-cut', SLAGWATER_CUT.afloat ?? []),
  land: { 'cut-rock': inPart('cut', ROCK) },
  waters: SLAGWATER_CUT.waters.map((water) => ({
    ...water,
    outline: moved('slagwater-cut', water.outline),
  })),
};
export const GLASS = {
  ...put('glasswrack', GLASSWRACK),
  waters: [{ habitat: 'glass-roots', outline: ROOTS }],
  afloat: [
    ['glass-roots', 107, 0, -7, 0, 0],
    ['glass-roots', 104.6, 0, -16, 80, 1],
    ['glass-roots', 109, 0, 13.6, 30, 1],
    ['glass-roots', 111, 0, -1, 200, 0],
    ['glass-roots', 103, 0, 20.4, 120, 0],
  ] as Row[],
};
export const GARDEN = put('cinderbloom-beds', CINDERBLOOM_BEDS);
export const WOOD = put('copperwood', COPPERWOOD_PLACE);

/** The landing of the Cut as ever, and a new one for each of the others. */
const cut = SLAGWATER_CUT.dock;
const by = <Spot extends { x: number; z: number }>(one: Spot): Spot => ({
  ...one,
  x: round(one.x + SPOTS['slagwater-cut'].x),
  z: round(one.z + SPOTS['slagwater-cut'].z),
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
  { ...by(cut), moorings: cut.moorings.map(by) },
  dockAt('glasswrack', 'Glasswrack'),
  dockAt('cinderbloom-beds', 'Cinderbloom Beds'),
  dockAt('copperwood', 'Copperwood'),
];
export const BELLS: readonly Row[] = (Object.keys(JETTIES) as (keyof typeof JETTIES)[]).map(
  (id): Row => {
    const { x, z } = offJetty(JETTIES[id], 3, -2.4);
    return ['landing-bell', x, LEVEL.sand, z, JETTIES[id].turn - 20];
  },
);
