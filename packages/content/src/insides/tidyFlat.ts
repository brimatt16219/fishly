import { placeNamed } from '../districts.ts';
import type { Inside, RoomShape } from '../insideTypes.ts';
import { SEA } from '../sea.ts';
import type { HiddenPlace } from '../types.ts';
import shapes from './tidyFlat.json' with { type: 'json' };

/**
 * The tidy flat (task 5.116.2): on Gullwing Bar stands a door without a house, and behind
 * it lives somebody who cannot sleep. Nobody is ever in. Cushions on every wall, eight
 * clocks under tea cosies, a bed that was made and never slept in, and six windows on
 * six places that he thought might be quiet. Whose it is one can work out much later,
 * at Number Eight in the Godsdeep (`godsdeepErrands.ts`), and nobody says it.
 * The outline is in `tidyFlat.json`, which Blender builds the shell from
 * (`tools/models/inside_flat.py`).
 */

const shape = shapes.rooms['tidy-flat'] as unknown as RoomShape;
const FLOOR = shape.floor;

/** What stands in it that others speak of, round the middle of the room. */
export const HAT_STAND = { x: -3.9, z: 1.7 } as const;
/** The stand by the wall. Its tray is let into the floor, and is a good deal deeper than a tray. */
const DESK = { x: 3.7, z: -1.9 } as const;
const CLOCKS = { x: -0.7, z: -2.9 } as const;

const bar = placeNamed(SEA, 'gullwing-bar') ?? { x: 0, z: 0 };
/** The door, round the middle of the bar. */
export const BAR_DOOR = { x: 2.4, z: -3.4 } as const;

export const FLAT_INSIDE: Inside = {
  id: 'the-tidy-flat',
  name: 'The Tidy Flat',
  of: 'gullwing-bar',
  pack: 'flat',
  rooms: [
    {
      id: 'tidy-flat',
      name: 'The Tidy Flat',
      shape,
      look: {
        rules: 0xa8a4b8,
        breaks: 0xc85a48,
        wears: 'the wax on the envelopes',
        light: { color: 0xf0ecfc, strength: 1.1 },
        soft: { above: 0xd4d0e4, below: 0x746c7c, strength: 1.3 },
        lamps: 0xffdca8,
        lampsLit: 0.3,
        dark: 0x12101a,
        underfoot: 'grass',
        motes: [{ colors: [0xffffff, 0xd4d0e4, 0xa8a4b8], rise: -0.04, every: 2, shape: 'dot' }],
      },
      // What drips off four umbrellas in eleven years. Something lives in it, and he has not noticed.
      pools: [
        {
          area: 'near-isles',
          habitat: 'drip-tray',
          pool: 'tray',
          glow: { rim: 0xa8a4b8, deep: 0x34304c, light: 0xd4d0e4 },
          shines: [],
        },
      ],
      things: [
        ['flat-hat-stand', HAT_STAND.x, FLOOR, HAT_STAND.z, 0],
        ['flat-umbrellas', -4.86, FLOOR, 0.2, 90],
        ['flat-clocks', CLOCKS.x, FLOOR, CLOCKS.z, 0],
        ['flat-bed', -3.7, FLOOR, -1.9, 0],
        ['flat-desk', DESK.x, FLOOR, DESK.z, -90],
        ['flat-armchair', 3.4, FLOOR, 1.6, -120],
        ['flat-mat', 0, FLOOR, 2.9, 0],
      ],
      hung: [
        ['flat-cushions', -2, FLOOR, -3.4, 0, 0],
        ['flat-cushions', 3.2, FLOOR, -3.4, 0, 1],
        ['flat-window', -5.2, FLOOR, -1.7, 90, 0],
        ['flat-window', -5.2, FLOOR, 0.2, 90, 1],
        ['flat-window', -5.2, FLOOR, 2.1, 90, 2],
        ['flat-window', 5.2, FLOOR, -1.7, -90, 3],
        ['flat-window', 5.2, FLOOR, 0.2, -90, 4],
        ['flat-window', 5.2, FLOOR, 2.1, -90, 5],
      ],
      blocking: {
        'flat-hat-stand': 0.7,
        'flat-umbrellas': 0.9,
        'flat-clocks': 1,
        'flat-bed': 1,
        'flat-desk': 1,
        'flat-armchair': 0.9,
      },
    },
  ],
  doors: [
    {
      id: 'bar-door',
      kind: 'door',
      a: {
        x: bar.x + BAR_DOOR.x,
        z: bar.z + BAR_DOOR.z + 0.7,
        reach: 1.8,
        label: 'Knock softly',
        stand: { x: bar.x + BAR_DOOR.x, z: bar.z + BAR_DOOR.z + 1.5, facing: 0 },
      },
      b: {
        room: 'tidy-flat',
        x: 0,
        z: 2.9,
        reach: 0.75,
        label: 'Go out',
        stand: { x: 0, z: 1.7, facing: 180 },
      },
    },
  ],
};

/** What there is to find in it, for whoever knows where its room lies. */
export const flatHidden = (
  inRoom: (id: string, x: number, z: number) => { x: number; z: number },
): readonly HiddenPlace[] => [
  {
    id: 'eight-tea-cosies',
    island: 'gullwing-bar',
    name: 'Eight tea cosies',
    hint: 'Time was put to bed, behind a door without a house.',
    ...inRoom('tidy-flat', CLOCKS.x, CLOCKS.z + 1),
    y: FLOOR,
    reach: 1.7,
    label: 'Lift a tea cosy',
    lines: [
      'Under it is a clock. It has been stopped with a folded card, very gently. So have the other seven.',
      'On each card stands an hour, in a neat hand, and "awake". There are cards for eleven years.',
    ],
    prize: { coins: 180, xp: 240 },
  },
  {
    id: 'a-neat-pile',
    island: 'gullwing-bar',
    name: 'A neat pile of envelopes',
    hint: 'Not one of the envelopes has gone anywhere.',
    ...inRoom('tidy-flat', DESK.x - 1.2, DESK.z),
    y: FLOOR,
    reach: 1.6,
    label: 'Look at the desk',
    lines: [
      'Envelopes, edge on edge, all addressed already: "To the Occupant". Only where he lives is still left open.',
      'Beside them lies a list of quiet places. Five are crossed out, with a ruler. The sixth is "Below".',
    ],
    prize: { coins: 180, xp: 240 },
  },
];
