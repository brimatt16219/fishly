import type { LargePlaceData } from '../types.ts';
import { STORMCROWN_AT } from './at.ts';
import { EYE, EYE_ISLE, GATE, GATE_NORTH } from './eye.ts';
import { HARBOUR } from './harbour.ts';
import { KILN } from './kiln.ts';
import { HANGING } from './market.ts';
import { HIGH, TERRACES } from './terraces.ts';

/**
 * The Stormcrown Isles (task 5.22): somebody's crown fell into the sea, still
 * spinning, and the storm is its spin. Eleven points of gold stand in a ring
 * 360 m across, with five isles caught between them and a round, sunny water in
 * the middle. Anybody may walk about Lee Harbour and sail into the Eye.
 */
export const STORMCROWN: LargePlaceData = {
  sea: {
    id: 'stormcrown-isles',
    name: 'Stormcrown Isles',
    note: 'A crown fell into the sea, still spinning. The storm is its spin.',
    ...STORMCROWN_AT,
    radius: 230,
    sky: { reach: 20, weather: 'storm', eye: EYE },
  },
  area: 'stormcrown-isles',
  dock: {
    x: 14,
    z: 167.6,
    reach: 3,
    name: 'Lee Harbour',
    sells: false,
    ferry: true,
    moorings: [
      { x: 8.6, z: 166, turn: 0, length: 6.3, beam: 2.4 },
      { x: 14, z: 172.4, turn: -90, length: 15, beam: 4.7 },
    ],
  },
  wakes: [
    [-10.6, 136],
    [-9.4, 134.8],
    [-11.8, 137],
    [-9.2, 137],
  ],
  gearShop: {
    x: 26,
    z: 133,
    reach: 2.2,
    name: 'Oilskins',
    sells: ['oilskins', 'glass-clogs'],
  },
  parts: [HARBOUR, TERRACES, HIGH, HANGING, KILN, EYE_ISLE, GATE, GATE_NORTH],
};
