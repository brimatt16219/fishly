import { edgeWalls } from '../maps/edges.ts';
import { turned } from '../maps/emberjawCaldera.ts';
import { placements, type Row } from '../maps/rows.ts';
import type { Corner, SeaPlace } from '../types.ts';
import shape from './bellows.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

/**
 * The Bellows (task 4.11), inside the chest of the giant that Emberjaw Caldera
 * is. It lies past the edge of the sea, where nobody can sail and no chart shows
 * it: the way in and out is the hatch behind the town's forge (`bellows.ts`
 * beside this folder).
 *
 * One stands on a shelf at the near side and looks over a lake of lava to his
 * ribs, his lungs and his heart. While he breathes in, the lava lies low and a
 * line of ledges goes out to his breastbone, and on to a shelf under the heart.
 * Those two are never covered. It is written as the first camera sees it and
 * turned by 45 degrees; its outlines are in `bellows.json`, which Blender reads
 * too (tools/models/place_bellows.py).
 */
export const BELLOWS_PLACE: SeaPlace = {
  id: 'bellows',
  name: 'The Bellows',
  note: 'The chest of the giant of Emberjaw, behind the forge.',
  x: 0,
  z: 2000,
  radius: 50,
};

/** The tops of the floor by the door, of what is never covered, and of the ledges that are. */
export const CHEST = {
  floor: 1.6,
  bone: 1.7,
  ledge: 0.95,
  dew: 1.5,
  high: 1.2,
  low: 0.35,
} as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot as this file writes it, round the place's own middle. */
const spot = (x: number, z: number): { x: number; z: number } => {
  const [toX, toZ] = turned(x, z);
  return { x: round(toX), z: round(toZ) };
};
/** The same in the sea's metres. */
export const inChest = (x: number, z: number): { x: number; z: number } => {
  const { x: toX, z: toZ } = spot(x, z);
  return { x: round(BELLOWS_PLACE.x + toX), z: round(BELLOWS_PLACE.z + toZ) };
};
const line = (corners: Outline): Corner[] => corners.map(([x, z]) => turned(x, z));
const rows = (list: readonly Row[]): Row[] =>
  list.map(([model, x, y, z, turn = 0, ...rest]) => {
    const at = spot(x, z);
    return [model, at.x, y, at.z, turn + 45, ...rest];
  });

const LEDGES = rows(
  shape.ledges.map(
    ([x = 0, z = 0, turn = 0], i): Row => ['chest-ledge', x, CHEST.ledge, z, turn, i % 2],
  ),
);
const { breastbone, shelf } = shape;
const banked = shape.banked as unknown as Outline;
const heart = shape.heart as unknown as Outline;
const dew = shape.dew as unknown as Outline;
/** How far the dark goes on round it, past any picture. */
const DARK_TO = 46;

export const BELLOWS: Omit<PlaceData, 'dock'> = {
  sea: BELLOWS_PLACE,
  area: 'ember-isles',
  // The ledges are always there to be seen: it is the lava over them that comes and goes.
  shore: [['isle-bellows', 0, 0, 0, 45], ...LEDGES],
  walkways: rows([
    ['breastbone', breastbone.x, CHEST.bone, breastbone.z, 0],
    ['heart-shelf', shelf.x, CHEST.bone, shelf.z, 0],
  ]),
  lamps: rows([
    ['bellows-stair', -15.8, CHEST.floor, 7.2, 38],
    ['chest-lamp', -13.4, CHEST.floor, 9.9, 0],
    ['chest-lamp', -4.4, CHEST.floor, 10.2, 0],
    ['chest-lamp', 6.6, CHEST.floor, 9.9, 0],
    ['chest-lamp', 0.9, CHEST.bone, -2.9, 0],
  ]),
  things: [
    ...rows([
      ['isle-bellows-ribs', 0, 0, 0],
      ['chart-stand', -10.6, CHEST.floor, 9.8, 160],
      ['listening-stool', -7.2, CHEST.floor, 9.6, 200],
      ['tonic-crate', -11.8, CHEST.floor, 6.9, 12],
      ['swallowed-anchor', 3.4, CHEST.floor, 9.9, 24],
      ['swallowed-boat', 13.2, CHEST.bone - 0.1, -8.2, 118],
      ['drip-rib', 15.4, CHEST.floor, 8.8, 0],
    ]),
  ],
  land: {
    rock: line([
      [-DARK_TO, -DARK_TO],
      [DARK_TO, -DARK_TO],
      [DARK_TO, DARK_TO],
      [-DARK_TO, DARK_TO],
    ]),
  },
  walls: [
    // The floor by the door ends at his side, and in front at the dark.
    line([
      [15.8, 0.4],
      ...(shape.strip.slice(1) as unknown as Outline),
      shape.strip[0] as unknown as Corner,
      [-16.4, 4.4],
    ]),
    ...edgeWalls(dew, []).map(line),
  ],
  waters: [],
  pools: [
    { habitat: 'breath-dew', y: CHEST.dew, outline: line(dew) },
    { habitat: 'banked-fire', y: CHEST.high, outline: line(banked), moves: true },
    { habitat: 'heart-fire', y: CHEST.high, outline: line(heart), moves: true },
  ],
  ways: [{ id: 'chest-ledges', walkways: placements(LEDGES), open: [{ by: 'breath' }] }],
  blocking: {
    'bellows-stair': 0.85,
    'chest-lamp': 0.7,
    'chart-stand': 0.85,
    'listening-stool': 0.8,
    'tonic-crate': 0.9,
    'swallowed-anchor': 0.8,
    'swallowed-boat': 0.85,
    'drip-rib': 0.7,
  },
};
