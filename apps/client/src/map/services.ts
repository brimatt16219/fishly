import {
  AQUARIUM,
  BENCH,
  BOAT_DOCKS,
  LOOKS,
  SEA,
  type SeaPlace,
  SHOPS,
  TOWNS,
} from '@fishly/content';
import { placeAt } from '@fishly/shared';
import { atDoor } from './atDoor';
import type { ShopSign } from './signs';
import type { Spot } from './view';

/** Somewhere a player can do something at a counter, and the place in the sea it is on. */
export interface Service extends Spot {
  sign: ShopSign;
  name: string;
  place: SeaPlace;
}

/**
 * Every shop and service that stands in the open, from the same lists as the game asks when a
 * player stands there. A shop that one walks into is at its door. One in a room under an island is on no place in the sea, and on no map.
 */
export const SERVICES: readonly Service[] = (() => {
  const all: (Spot & { sign: ShopSign; name: string })[] = [
    ...BOAT_DOCKS.map(({ x, z, name }) => ({ x, z, sign: 'boats' as const, name })),
    ...TOWNS.flatMap(({ mailbox, board }) => [
      { x: mailbox.x, z: mailbox.z, sign: 'post' as const, name: 'Mailbox' },
      { x: board.x, z: board.z, sign: 'jobs' as const, name: 'Board of jobs' },
    ]),
    ...BENCH.benches.map(({ x, z }) => ({ x, z, sign: 'bench' as const, name: 'Workbench' })),
    ...LOOKS.wardrobes.map((spot) => {
      const { x, z, name = 'The Last Peg' } = atDoor(spot);
      return { x, z, sign: 'clothes' as const, name };
    }),
    { x: AQUARIUM.doors.x, z: AQUARIUM.doors.z, sign: 'tank', name: 'Aquarium' },
    ...SHOPS.baitShops.map(({ x, z }) => ({ x, z, sign: 'bait' as const, name: 'Bait' })),
    ...SHOPS.rodShops
      .filter(({ behind }) => !behind)
      .map(atDoor)
      .map(({ x, z, name }) => ({
        x,
        z,
        sign: 'rods' as const,
        name,
      })),
    ...SHOPS.merchants.map(({ x, z }) => ({ x, z, sign: 'fish' as const, name: 'Sell fish' })),
  ];
  return all.flatMap((one) => {
    const place = placeAt(SEA, one.x, one.z);
    return place ? [{ ...one, place }] : [];
  });
})();
