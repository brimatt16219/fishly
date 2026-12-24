import { LOOKS } from './looks.ts';
import type { Follower, Walker, WalkerLeg, WalkerSpot, WalkerThing } from './townTypes.ts';
import type { CharacterLook } from './types.ts';

/**
 * Who goes about their day on Mistmere Fen (task 5.115.3), by the rules of
 * `walkers.ts`: one who cuts reeds, two who pole a raft of peat, and somebody
 * who lights the lamps and leaves one out. While the bell rings four of the old
 * village go along beside them (`past.ts`).
 */

/** The ground of the isles, and the boards between them. */
const [GROUND, BOARDS] = [0.6, 0.72];

const look = (change: Partial<CharacterLook>): CharacterLook => ({
  ...LOOKS.starting,
  hat: 'none',
  back: 'none',
  ...change,
});
const to = (x: number, z: number, y: number): WalkerSpot => [x, z, y];
const back = (way: readonly WalkerSpot[]): WalkerSpot[] => [...way].reverse();
const walks = (way: readonly WalkerSpot[], thing?: WalkerThing): WalkerLeg[] =>
  way.map((spot) => ({ to: spot, ...(thing && { with: thing }) }));

/** Beside the reed hall, where those who work on the water sleep. */
const HALL = to(16.6, 40.4, GROUND);
const HALL_BACK = to(15.4, 37.8, GROUND);

/** From the reeds behind the hall over the boards to the quay. */
const REEDS = to(18.4, 46.8, GROUND);
const OVER = [
  to(15, 36.5, BOARDS),
  to(15.2, 33.2, BOARDS),
  to(21.8, 26.2, BOARDS),
  to(22.5, 25, BOARDS),
  to(27.2, 21.4, BOARDS),
] as const;
const TO_QUAY = [
  to(16.75, 44, GROUND),
  to(15.4, 37.8, GROUND),
  ...OVER,
  to(27.9, 22.4, GROUND),
  to(29.6, 25, GROUND),
] as const;

/** The lamps from the hall to the quay, and those on the way to the inn. */
const LIGHTS = 5;
const lights = (turn: number): WalkerLeg => ({
  act: 'light',
  seconds: LIGHTS,
  turn,
  with: 'lighter',
});
const LAMP_ROUND: readonly WalkerLeg[] = [
  ...walks([to(15, 36.5, BOARDS), to(15.1, 35.2, BOARDS)], 'lighter'),
  lights(15),
  ...walks(OVER.slice(1), 'lighter'),
  lights(20),
  ...walks([...back(OVER.slice(1, -1)), to(15.1, 35.2, BOARDS)], 'lighter'),
  // Then they think of the one by the inn, look over at it, and go home.
  { act: 'look', seconds: 7, turn: -100, with: 'lighter' },
  ...walks([to(15, 36.5, BOARDS), HALL_BACK], 'lighter'),
];

/** Along the south of the isles, over the roofs that lie deep enough. */
const RAFT_WAY = [
  to(-14, 58, 0),
  to(10, 58, 0),
  to(22.5, 51.5, 0),
  to(25.2, 39, 0),
  to(25.6, 33.6, 0),
] as const;
const CUTTING = to(-26, 53.5, 0);
const OUT_THERE = to(-34, 66, 0);

export const FEN_WALKERS: readonly Walker[] = [
  {
    // Cuts an armful, carries it to the quay, and finds that they have grown.
    id: 'reed-cutter',
    town: 'mistmere-fen',
    speed: 1.05,
    look: look({
      build: 'lean',
      skin: 0x8a5a3a,
      face: 'calm',
      hairStyle: 'braids',
      hair: 0x2a2018,
      hat: 'straw',
      hatColor: 0xc8b07a,
      topStyle: 'checked',
      top: 0x7a8f45,
      topTrim: 0xe6d8b8,
      bottomStyle: 'waders',
      bottom: 0x4a5a3a,
      shoeStyle: 'wellies',
      hands: 'gloves',
    }),
    day: [
      { from: 0, there: [HALL], away: true },
      {
        from: 6.4,
        there: [to(16.75, 44, GROUND), REEDS],
        round: [
          { act: 'lift', seconds: 9, turn: 70 },
          ...walks(TO_QUAY, 'reeds'),
          { act: 'look', seconds: 6, turn: 40, with: 'reeds' },
          ...walks([...back(TO_QUAY.slice(0, -1)), REEDS]),
        ],
        rests: { act: 'lift', turn: 70 },
      },
      { from: 18.6, there: [to(16.75, 44, GROUND), HALL], away: true },
    ],
  },
  {
    // A raft of peat. It is going to the quay, and so it has been since the morning.
    id: 'raft',
    town: 'mistmere-fen',
    model: 'walker-raft',
    speed: 0.75,
    afloat: true,
    day: [
      { from: 0, there: [OUT_THERE], away: true },
      {
        from: 6.8,
        there: [CUTTING],
        round: [
          { act: 'stand', seconds: 14, turn: 110 },
          ...walks(RAFT_WAY),
          { act: 'stand', seconds: 14, turn: 0 },
          ...walks([...back(RAFT_WAY.slice(0, -1)), CUTTING]),
        ],
        rests: { act: 'stand', turn: 110 },
      },
      { from: 19.4, there: [OUT_THERE], away: true },
    ],
  },
  {
    // Lights the lamps, one fewer than Wick has counted, and puts them out in the morning.
    id: 'lamp-less',
    town: 'mistmere-fen',
    speed: 0.95,
    look: look({
      build: 'round',
      skin: 0xf0c8a0,
      face: 'wide',
      hairStyle: 'tufts',
      hair: 0xb06a30,
      hat: 'cap',
      hatColor: 0x3f4a6a,
      topStyle: 'longcoat',
      top: 0x3f4a6a,
      topTrim: 0xd8a838,
      bottom: 0x3a2c24,
      shoeStyle: 'boots',
      neck: 'longscarf',
      neckColor: 0xd8a838,
    }),
    day: [
      { from: 0, there: [HALL_BACK], away: true },
      { from: 5.6, round: LAMP_ROUND, rests: { act: 'look', turn: 100, with: 'lighter' } },
      { from: 9.6, away: true },
      { from: 16.4, round: LAMP_ROUND, rests: { act: 'look', turn: 100, with: 'lighter' } },
      { from: 21.4, away: true },
    ],
  },
];

export const FEN_FOLLOWERS: readonly Follower[] = [
  {
    // In front, and quite sure of the way.
    id: 'raft-fore',
    town: 'mistmere-fen',
    after: 'raft',
    look: look({
      build: 'sturdy',
      skin: 0x6e4630,
      hairStyle: 'buzz',
      hair: 0x2a2018,
      beard: 'short',
      hat: 'beanie',
      hatColor: 0x8f3a34,
      topStyle: 'jumper',
      top: 0x5e4230,
      topTrim: 0xc8b07a,
      bottomStyle: 'waders',
      bottom: 0x3a4a4a,
      shoeStyle: 'wellies',
    }),
    beside: [1.2, 0.35],
    rides: { up: 0.25, act: 'pole', with: 'pole' },
    lags: [{ from: 0, seconds: 0 }],
  },
  {
    // Behind, and quite sure of another.
    id: 'raft-aft',
    town: 'mistmere-fen',
    after: 'raft',
    look: look({
      build: 'broad',
      skin: 0xe0b088,
      face: 'stern',
      hairStyle: 'bun',
      hair: 0x8a8a90,
      hat: 'headscarf',
      hatColor: 0x47708c,
      topStyle: 'checked',
      top: 0x2f6f6a,
      topTrim: 0xe6d8b8,
      bottomStyle: 'waders',
      bottom: 0x4a4438,
      shoeStyle: 'wellies',
    }),
    beside: [-1.2, -0.35],
    rides: { up: 0.25, act: 'pole', with: 'pole' },
    lags: [{ from: 0, seconds: 0 }],
  },
];
