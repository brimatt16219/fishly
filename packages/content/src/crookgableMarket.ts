import { CITY_STALLS } from './insides/crookgableInsides.ts';
import { inRoom } from './insides/index.ts';
import type { MarketStall } from './marketTypes.ts';
import { onCrookgable } from './places/crookgable/at.ts';
import { ROOF_STALL } from './places/crookgable/slates.ts';

/**
 * The stalls of Crookgable (task 5.133): three behind the Blind Gate, and one on the roofs that
 * needs no mark, only somebody who looks up. Each has one thing out a night, by turns: five
 * nights and everything has been out, and then it begins again. So nothing is ever gone, and the
 * window of a stall says what comes again and in how many nights. The night is the room's, and
 * the same for everybody. No random boxes, nothing to win, and only coins.
 */
const FRONT = 1.35;
const before = (id: keyof typeof CITY_STALLS) => {
  const { room, x, z } = CITY_STALLS[id];
  return inRoom(room, x, z + FRONT);
};
const shelf = (many: number): MarketStall['shelf'] =>
  Array.from({ length: many }, (_, i) => ({ x: (i - (many - 1) / 2) * 0.62, y: 0.95, z: -1.3 }));
const PACKS = [1, 10, 50] as const;

export const CITY_MARKET: readonly MarketStall[] = [
  {
    id: 'unlabelled',
    person: 'fallow',
    name: 'Bait, unlabelled',
    line: 'One kind a night',
    ...before('baits'),
    town: 'crookgable',
    reach: 1.6,
    round: 5,
    shelf: shelf(1),
    wares: [
      { kind: 'bait', id: 'hush-crumb', price: 11, packs: PACKS, night: 0 },
      { kind: 'bait', id: 'forged-fly', price: 12, packs: PACKS, night: 1 },
      { kind: 'bait', id: 'secondhand-moon', price: 16, packs: PACKS, night: 2 },
      { kind: 'bait', id: 'loaded-question', price: 13, packs: PACKS, night: 3 },
      { kind: 'bait', id: 'good-excuse', price: 14, packs: PACKS, night: 4 },
    ],
  },
  {
    id: 'somebody-else',
    person: 'veil',
    name: 'Somebody else, by parts',
    line: 'For any wardrobe',
    ...before('clothes'),
    town: 'crookgable',
    reach: 1.6,
    round: 5,
    // The rod stands to one side, every night, as if it belonged to somebody.
    shelf: [
      { x: 0, y: 0.95, z: -1.3 },
      { x: -1.5, y: 0, z: -1.2 },
    ],
    wares: [
      {
        kind: 'look',
        id: 'deephood',
        price: 14_000,
        says: 'Nobody will see your face. It is roomy in there. I once left a sandwich in one.',
        night: 0,
      },
      {
        kind: 'look',
        id: 'halfmask',
        price: 18_000,
        says: 'Half is enough. They remember the half that they did not see.',
        night: 1,
      },
      {
        kind: 'look',
        id: 'hushscarf',
        price: 10_000,
        says: 'Up to the eyes. For cold nights, and for people who whistle without meaning to.',
        night: 2,
      },
      {
        kind: 'look',
        id: 'weathercock',
        price: 24_000,
        says: 'It turns to whoever is talking about you. Or it is only the wind. One never knows.',
        night: 3,
      },
      {
        kind: 'look',
        id: 'roofcloak',
        price: 60_000,
        says: 'Cut from the smoke, as far as that can be cut. The hem never quite arrives.',
        night: 4,
      },
      { kind: 'rod', id: 'second-pocket-rod', price: 460_000, level: 85 },
    ],
  },
  {
    id: 'from-somewhere',
    person: 'loose',
    name: 'Things, from somewhere',
    line: 'For a tank at home',
    ...before('things'),
    town: 'crookgable',
    reach: 1.6,
    round: 5,
    shelf: shelf(1),
    wares: [
      {
        kind: 'decor',
        id: 'shut-door',
        price: 12_000,
        says: 'It does not open. The fish queue in front of it all the same.',
        night: 0,
      },
      {
        kind: 'decor',
        id: 'purple-chimney',
        price: 28_000,
        says: 'It smokes purple when somebody is coming. In a tank somebody is always coming.',
        night: 1,
      },
      {
        kind: 'decor',
        id: 'little-watch',
        price: 16_000,
        says: 'He counts the fish. He has never got the same number, and he suspects them all.',
        night: 2,
      },
      {
        kind: 'decor',
        id: 'sack-of-names',
        price: 20_000,
        says: 'All of them invented, I promise you. One of the fish has already taken one.',
        night: 3,
      },
      {
        kind: 'decor',
        id: 'short-story',
        price: 95_000,
        says: 'The big house, but three floors of it. The lamp was on when I got it.',
        night: 4,
      },
    ],
  },
  {
    id: 'on-the-tiles',
    person: 'slatter',
    name: 'On the tiles',
    line: 'Floats, found where they should not be',
    ...onCrookgable(ROOF_STALL.x, ROOF_STALL.z + 1.2),
    town: 'crookgable',
    reach: 1.7,
    round: 3,
    shelf: shelf(1),
    wares: [
      { kind: 'bobber', id: 'loose-brick', price: 9_000, night: 0 },
      { kind: 'bobber', id: 'spare-key', price: 14_000, night: 1 },
      { kind: 'bobber', id: 'dark-lantern', price: 26_000, night: 2 },
    ],
  },
];
