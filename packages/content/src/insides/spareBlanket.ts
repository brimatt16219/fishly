import type { Inside, RoomShape } from '../insideTypes.ts';
import { at } from '../maps/quayPlaces.ts';
import shapes from './spareBlanket.json' with { type: 'json' };

/**
 * The Spare Blanket, the inn of Lanternquay (task 5.115.1): one long room on
 * the green of the quiet quarter with four beds in it, of which three were asked for. The
 * outline is in `spareBlanket.json`, which Blender builds the shell from
 * (`tools/models/inside_inn.py`).
 */

const shape = shapes.rooms['spare-blanket'] as unknown as RoomShape;
const FLOOR = shape.floor;

export const SPARE_BLANKET = {
  /** The bed by the window, which is anybody's. Round the middle of the room. */
  bed: [-3.1, -1.3],
  /** Out on the green, before the door. */
  wakes: { ...at.inn(0, 5), facing: 0 },
} as const;

/** The four beds, from the window on. The last is the one nobody has asked for. */
const BEDS = [-3.1, -1.05, 1.05, 3.1] as const;

export const INN_INSIDES: readonly Inside[] = [
  {
    id: 'the-spare-blanket',
    name: 'The Spare Blanket',
    of: 'lanternquay',
    pack: 'quay',
    rooms: [
      {
        id: 'spare-blanket',
        name: 'The Spare Blanket',
        shape,
        look: {
          rules: 0x9fb4c4,
          breaks: 0xd8a838,
          wears: 'the one blanket too many',
          light: { color: 0xffecd0, strength: 1.1 },
          soft: { above: 0xd8dce0, below: 0x7a6a58, strength: 1.25 },
          lamps: 0xffb868,
          lampsLit: 0.2,
          dark: 0x10141c,
          underfoot: 'boards',
          rain: 0.55,
          motes: [{ colors: [0xffffff, 0xe0dcd0, 0xa8a8a8], rise: -0.05, every: 1, shape: 'dot' }],
          sounds: [{ effect: 'clockTick', every: [9, 17] }],
        },
        things: [
          ...BEDS.map((x, i) => ['spare-bed', x, FLOOR, -1.95, 0, i] as const),
          ['linen-press', -3.85, FLOOR, 2.1, 90],
          ['wash-stand', -3.75, FLOOR, 0.4, 90],
          ['quay-mat', 0.4, FLOOR, 2.85, 0],
        ],
        hung: [
          ['spare-window', -4.2, FLOOR, -1.3, 90],
          ['spare-hooks', 0, FLOOR, -3.2, 0],
        ],
        blocking: { 'spare-bed': 1, 'linen-press': 1, 'wash-stand': 0.9 },
      },
    ],
    doors: [
      {
        id: 'spare-blanket-door',
        kind: 'door',
        a: {
          ...at.inn(0, 3),
          reach: 1.9,
          label: 'Go in',
          stand: { ...at.inn(0, 4.2), facing: 0 },
        },
        b: {
          room: 'spare-blanket',
          x: 0.4,
          z: 2.85,
          reach: 0.75,
          label: 'Go out',
          stand: { x: 0.4, z: 1.7, facing: 180 },
        },
      },
    ],
  },
];
