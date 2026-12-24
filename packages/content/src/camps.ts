import { CAMP_SPOTS, type CampId } from './maps/campThings.ts';
import { onHand, onReach } from './places/frostspireReach/at.ts';
import type { Inn } from './townTypes.ts';

/**
 * The camps on the way up Frostspire Reach (task 5.115.3), in the sea: a fire, a
 * bunk one may wake in and a small store at each of the three huts and at the
 * last camp. A bunk is a bed like those of the inns, so one has either a camp or
 * an inn, and never two. The fires and the huts were there before.
 */

type Spot = { x: number; z: number };

const lies = (id: CampId): { at: (x: number, z: number) => Spot; turn: number } =>
  id === 'camp-last' ? { at: onHand, turn: 45 } : { at: onReach, turn: 0 };

/** Where the counter of a camp is used from. */
export const storesAt = (id: CampId): Spot => lies(id).at(...CAMP_SPOTS[id].buys);

/** So many metres along the counter of a camp to its left, from where it is used. */
export function besideStores(id: CampId, along: number): Spot {
  const { at, turn } = lies(id);
  const [x, , z, turned] = CAMP_SPOTS[id].stores;
  const [counter, buys] = [at(x, z), storesAt(id)];
  const angle = ((turn + turned) * Math.PI) / 180;
  return {
    x: counter.x + Math.cos(angle) * along - buys.x,
    z: counter.z - Math.sin(angle) * along - buys.z,
  };
}

const camp = (id: CampId, rest: Pick<Inn, 'name' | 'person' | 'gives' | 'has'>): Inn => {
  const { bunk, wakes } = CAMP_SPOTS[id];
  const { at, turn } = lies(id);
  return {
    id,
    town: 'frostspire-reach',
    ...rest,
    bed: { area: 'lanternquay', ...at(bunk[0], bunk[2]), reach: 2.1 },
    wakes: { ...at(...wakes), facing: bunk[3] + turn },
  };
};

export const CAMPS: readonly Inn[] = [
  camp('camp-one', {
    name: 'The First Hut',
    person: 'wenke',
    gives:
      'The bunk is yours. The kettle is on your side. If you hear shouting, that is only Anselm.',
    has: "Your bunk is made. I put a hot stone in it. I put one in everybody's. There is only you.",
  }),
  camp('camp-two', {
    name: 'The Second Hut',
    person: 'anselm',
    gives: 'Take it. Sleep with your feet to the edge. Then at least it is the feet that find out.',
    has: 'It is still yours, and still on the pillar. I look every morning, before anything else.',
  }),
  camp('camp-three', {
    name: 'The Third Hut',
    person: 'tove',
    gives: "It is yours. It is made of skis, so lie still, or you will wake up at Dagny's.",
    has: 'Your bunk has not gone anywhere. I tied it on. One learns that, with skis.',
  }),
  camp('camp-last', {
    name: 'The Last Camp',
    person: 'hjalmar',
    gives:
      'Have it. I am going up tomorrow, so I shall not need it. I have been going up tomorrow for years.',
    has: 'Your bunk is there. I have kept it warm for you. I was only sitting on it to think.',
  }),
];
