import type { Corner } from '../../types.ts';
import type { PlacePart } from '../types.ts';
import { postsOn } from './jarSpots.ts';
import { bridge, LEVEL, pointsIn, STORM_BLOCKING } from './shape.ts';
import { THIRD_IN_MARKET } from './terraces.ts';

/**
 * The Hanging Market: three decks slung between two points of the crown, over
 * the wildest water there is. Two brothers sell what the waves bring in.
 */
const { five: TOP, four: MID, three: LOW } = LEVEL;
const BOX = [-134, -128, -52, -62] as const;
const FOURTH = bridge(3);
/** What of the bridge to the Kiln Isle lies beyond this part. */
export const FOURTH_IN_KILN = FOURTH.filter(([, x]) => x >= BOX[2]);

const box = (minX: number, minZ: number, maxX: number, maxZ: number): Corner[] => [
  [minX, minZ],
  [maxX, minZ],
  [maxX, maxZ],
  [minX, maxZ],
];

export const HANGING: PlacePart = {
  id: 'market',
  box: BOX,
  givesWay: true,
  shore: [],
  walkways: [
    ['market-deck', -112, TOP, -100, 0, 0],
    ['market-deck', -92.33, MID, -100, 0, 1],
    ['market-deck', -74.33, LOW, -100, 0, 2],
    ['ruin-steps', -101.33, MID, -100, -90],
    ['ruin-steps', -83.33, LOW, -100, -90],
    ...THIRD_IN_MARKET,
    ...FOURTH.filter(([, x]) => x < BOX[2]),
  ],
  lamps: [
    ['storm-lamp', -104, TOP, -90, 0],
    ['storm-lamp', -120, TOP, -110, 0],
    ['storm-lamp', -86.4, MID, -92, 0],
    ['storm-lamp', -67, LOW, -90, 0],
    ['rig-lights', -112, TOP + 3.6, -106, 0, 2],
    ['bit-lamp-stern', -97, MID, -108, 0],
  ],
  things: [
    ['stall-boat', -115.6, TOP, -104.8, 20, 0, 1, 0, 'brine'],
    ['stall-rug', -92.6, MID, -106.4, 0, 0, 1, 0, 'plum'],
    ['stall-barrels', -73.4, LOW, -107.8, 0, 0, 1, 0, 'mustard'],
    ['rig-figurehead', -119.6, TOP, -98, 90, 0],
    ['rig-wheel', -107, TOP, -110.4, 0],
    ['rig-capstan', -70, LOW, -94, 0],
    ['rig-crane', -68, LOW, -109.4, 40, 0],
    ['rig-net', -120, TOP, -92, 90, 1],
    ['rig-flags', -92, MID + 3.4, -100, 0, 1],
    ['bit-lifebelt', -98, MID, -92, 0],
    ['bit-mirror', -90.4, MID, -108.8, 0],
    ['bit-hatbox', -94.4, MID, -108, 20],
    ['bit-hatbox', -95.2, MID, -107, 60],
    ['bit-boot', -95.8, MID, -105.4, 40],
    ['bit-chest', -118.6, TOP, -108.6, 40],
    ['bit-crate', -109, TOP, -91, 10, 0],
    ['bit-crate', -107.6, TOP, -91.6, 50, 1],
    ['bit-keg', -78.6, LOW, -109.6, 0, 0],
    ['bit-keg', -77.4, LOW, -110.4, 0, 1],
    ['bit-globe', -89, MID, -105, 0],
    ['bit-coil', -79.4, LOW, -92],
    ['bit-stool', -114.2, TOP, -96.4],
    ['mouse-crown', -120.4, TOP, -101.6, 0],
    ['hull-ribs', -92, -2.4, -121.4, 80, 0],
    ...pointsIn(BOX),
    ...postsOn('market-west', 'market-east'),
  ],
  land: {},
  waters: [{ habitat: 'wild-sea', outline: box(-132, -127, -53, -72) }],
  hazards: [
    {
      kind: 'storm',
      grade: 1,
      name: 'the Hanging Market',
      outline: box(-123, -113, -64, -87),
    },
  ],
  sounds: [
    { effect: 'chainsPull', x: -92, z: -100, every: { least: 6, most: 15 }, size: 2 },
    { effect: 'crownRings', x: -126, z: -116, every: { least: 20, most: 44 }, size: 1 },
  ],
  blocking: STORM_BLOCKING,
};
