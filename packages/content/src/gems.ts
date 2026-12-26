import { GEODE_FLOOR } from './insides/geode.ts';
import { inRoom } from './insides/index.ts';

/**
 * Gems (task 5.80), chipped from cave walls: three seams in Dullstone and one in each of
 * four caves under the old islands. Each seam gives one a day to each player who has the
 * Society's hammer, and always of the same kind. They are parts like any other, for
 * ornaments and the workbench; none comes up beside a fish. The room pays them
 * (`apps/server/src/room/Dullstone.ts`). What they are made into is in `gemGear.ts`.
 */

/** A place in a cave's wall that a gem can be chipped out of, once a day by each player. */
export interface GemSeam {
  /** Saved with the player. Never change one. */
  id: string;
  /** The part it gives, by id. */
  gem: string;
  x: number;
  y: number;
  z: number;
  /** The way it looks, in degrees: away from its wall. */
  turn: number;
}

export interface GemRules {
  /** Whoever has finished this has the hammer. */
  quest: string;
  /** How near one stands, in metres. */
  reach: number;
  seams: readonly GemSeam[];
  words: { bare: string; hammer: string; first: string };
}

const seam = (
  id: string,
  gem: string,
  room: string,
  [x, z, turn]: readonly [number, number, number],
): GemSeam => ({ id, gem, ...inRoom(room, x, z), y: GEODE_FLOOR, turn });

export const GEMS: GemRules = {
  quest: 'nothing-to-remark',
  reach: 1.9,
  seams: [
    seam('geode-plum', 'plum-quartz', 'geode', [-7.6, -9, 40]),
    seam('geode-honey', 'honey-agate', 'geode', [7.6, -9, -40]),
    seam('geode-pond', 'pond-beryl', 'geode', [0, -10.3, 0]),
    seam('first-rods-honey', 'honey-agate', 'first-rods', [4.5, -6.1, -37]),
    seam('borrowed-light-plum', 'plum-quartz', 'borrowed-light', [-8.9, 1, 95]),
    seam('springs-pond', 'pond-beryl', 'the-springs', [0, -9.4, 0]),
    seam('larder-plum', 'plum-quartz', 'ice-larder', [-7.1, -6.1, 49]),
  ],
  words: {
    bare: 'Nothing more comes loose here today.',
    hammer: 'Something is in the stone, and it sits fast. One would want a small hammer.',
    first: 'The workbench has a use for it, on the page of the Far Isles.',
  },
};
