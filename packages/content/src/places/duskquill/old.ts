import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { BRUSHWORK_COVE } from '../brushworkCove.ts';
import { LENDING_ROCKS } from '../lendingRocks.ts';
import { LODESTONE_ROCK } from '../lodestoneRock.ts';
import { offJetty } from '../simmerdown/at.ts';
import { SKYGLASS_FLATS } from '../skyglassFlats.ts';
import type { PlaceData } from '../types.ts';
import { JETTIES, LEVEL, moved, type OldSpot, placed, SPOTS } from './at.ts';

/**
 * The four old places that Duskquill grew round, each as it was about its own middle and put here.
 * The Flats and the Rocks are whole, with their own ground and landing. The Cove and the Lodestone
 * stand on the island's ground, and have a new jetty on its shore. Their files are beside this folder.
 */
const round = (metres: number): number => Math.round(metres * 100) / 100;
/** What has no place on dry land: the lamp of the old jetty. */
const isOfDock = ([model]: Row): boolean => model === 'landing-bell' || model === 'lantern-post';
const put = (at: OldSpot, place: PlaceData, isWhole = false) => {
  const rows = (all: readonly Row[] = []): Row[] =>
    placed(
      at,
      all.filter((row) => isWhole || !isOfDock(row)),
    );
  return {
    lamps: rows(place.lamps),
    things: rows(place.things),
    afloat: rows(place.afloat),
    walls: (place.walls ?? []).map((wall): Corner[] => moved(at, wall)),
    pools: (place.pools ?? []).map((pool) => ({ ...pool, outline: moved(at, pool.outline) })),
    waters: place.waters.map((water) => ({ ...water, outline: moved(at, water.outline) })),
    blocking: place.blocking ?? {},
    ...(isWhole
      ? {
          shore: placed(at, place.shore),
          walkways: placed(at, place.walkways ?? []),
          land: Object.fromEntries(
            Object.entries(place.land).map(([name, outline]) => [
              `${at}-${name}`,
              moved(at, outline),
            ]),
          ),
        }
      : {}),
  };
};
export const ROCKS = put('lending-rocks', LENDING_ROCKS, true);
export const FLATS = put('skyglass-flats', SKYGLASS_FLATS, true);
export const COVE = put('brushwork-cove', BRUSHWORK_COVE);
export const LODESTONE = put('lodestone-rock', LODESTONE_ROCK);

const by =
  (at: OldSpot) =>
  <Spot extends { x: number; z: number }>(one: Spot): Spot => ({
    ...one,
    x: round(one.x + SPOTS[at].x),
    z: round(one.z + SPOTS[at].z),
  });
const kept = (at: OldSpot, { dock }: PlaceData): PlaceData['dock'] => ({
  ...by(at)(dock),
  moorings: dock.moorings.map(by(at)),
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
      { ...offJetty(jetty, -4.5, 7.4), turn: jetty.turn, length: 6.3, beam: 2.4 },
      { ...offJetty(jetty, 0, 10.95), turn: jetty.turn - 90, length: 15, beam: 4.7 },
    ],
  };
};
const lendingRocks = kept('lending-rocks', LENDING_ROCKS);
/** The large boats lie the other way round there: with the bow to the land they would not get out. */
const lendingDock: PlaceData['dock'] = {
  ...lendingRocks,
  moorings: lendingRocks.moorings.map((one) =>
    one.length > 10 ? { ...one, turn: one.turn + 180 } : one,
  ),
};
export const OLD_DOCKS = [
  kept('skyglass-flats', SKYGLASS_FLATS),
  lendingDock,
  dockAt('brushwork-cove', 'Brushwork Cove'),
  dockAt('lodestone-rock', 'Lodestone Rock'),
];
export const BELLS: readonly Row[] = (Object.keys(JETTIES) as (keyof typeof JETTIES)[]).map(
  (id): Row => {
    const { x, z } = offJetty(JETTIES[id], 3, -2.4);
    return ['landing-bell', x, LEVEL.sand, z, JETTIES[id].turn - 20];
  },
);
