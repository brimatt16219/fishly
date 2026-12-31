import { broken } from '../../maps/edges.ts';
import type { Corner } from '../../types.ts';
import { KITEHOOK_BLUFF } from '../kitehookBluff.ts';
import { THE_UPBEAT, UPBEAT_SHAPE } from '../theUpbeat.ts';
import type { PlaceData } from '../types.ts';
import { WHISTLING_ARCHES } from '../whistlingArches.ts';
import { LEVEL, moved, type OldSpot, onHighlorn, placed, SPOTS } from './at.ts';
import { SHORE_GAPS, TARN_WATER } from './shape.ts';

/**
 * The three places that Highlorn grew out of, as they always were, each round its own middle and
 * put here: the arches in the sea, the headland with its kites, and the three islets under a storm,
 * which lie in the tarn at the top now. Their files are beside this folder.
 */
const put = (at: OldSpot, place: PlaceData) => ({
  shore: placed(at, place.shore),
  cliffs: placed(at, place.cliffs ?? []),
  lawn: placed(at, place.lawn ?? []),
  walkways: placed(at, place.walkways ?? []),
  lamps: placed(at, place.lamps ?? []),
  things: placed(at, place.things),
  afloat: placed(at, place.afloat ?? []),
  land: Object.fromEntries(
    Object.entries(place.land).map(([name, corners]) => [`${at}-${name}`, moved(at, corners)]),
  ),
  walls: broken(
    (place.walls ?? []).map((wall) => moved(at, wall)),
    SHORE_GAPS,
  ),
  waters: place.waters.map((water) => ({ ...water, outline: moved(at, water.outline) })),
  pools: (place.pools ?? []).map((pool) => ({ ...pool, outline: moved(at, pool.outline) })),
  terraces: (place.terraces ?? []).map((one) => ({ ...one, outline: moved(at, one.outline) })),
  blocking: place.blocking ?? {},
});
/** Two rims lie a step farther out than Highlorn itself reaches: one is stopped just before. */
const RIMS: Record<'gates' | 'bluff', readonly Corner[]> = {
  gates: [
    [-55, 69.5],
    [-45, 76.3],
  ],
  bluff: [
    [80.4, 37.2],
    [75.6, 46.2],
  ],
};
/** The bait hangs over the young cloud down here alone. */
const kitehook = put('kitehook', KITEHOOK_BLUFF);
export const KITEHOOK = {
  ...kitehook,
  walls: [...kitehook.walls, RIMS.bluff],
  pools: kitehook.pools.map((pool) => ({ ...pool, area: KITEHOOK_BLUFF.area })),
};
const arches = put('arches', WHISTLING_ARCHES);
export const ARCHES = { ...arches, walls: [...arches.walls, RIMS.gates] };

const upbeat = put('upbeat', THE_UPBEAT);
/** Its two waters lie in the tarn now: the dry middle of the storm, and all that is under the cloud. */
export const UPBEAT = {
  ...upbeat,
  waters: [],
  pools: [
    {
      habitat: 'dry-middle',
      y: LEVEL.tarn,
      outline: moved('upbeat', UPBEAT_SHAPE.middle as unknown as readonly Corner[]),
      // It is a part of the tarn, which is drawn whole.
      comesAndGoes: true as const,
    },
    { habitat: 'under-the-cloud', y: LEVEL.tarn, outline: TARN_WATER, still: true as const },
  ],
  // Nothing is afloat in a tarn: its two rocks stand in it.
  afloat: [],
  things: [...upbeat.things, ...upbeat.afloat.filter(([model]) => model === 'rock')],
};

/** Where a boat is called at one of them, as ever. */
const dockOf = (at: OldSpot, { dock }: PlaceData): PlaceData['dock'] => {
  const by = <Spot extends { x: number; z: number }>(one: Spot): Spot => ({
    ...one,
    x: Math.round((one.x + SPOTS[at].x) * 100) / 100,
    z: Math.round((one.z + SPOTS[at].z) * 100) / 100,
  });
  return { ...by(dock), moorings: dock.moorings.map(by) };
};
export const OLD_DOCKS = [dockOf('arches', WHISTLING_ARCHES), dockOf('kitehook', KITEHOOK_BLUFF)];
