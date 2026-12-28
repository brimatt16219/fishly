import { block, LINES } from './festivalDress.ts';
import type { Festival, KnocksDeed } from './festivalTypes.ts';
import { DECK, LAWN, placements, type Row } from './maps/rows.ts';

/**
 * Who's There (task 5.124.2): the end of October on Lanternquay. Doors stand in the
 * western wood with no houses to them. What no other festival has: one knocks, something
 * knocks back, and whoever answers with as many knocks has it opened. The models are in
 * `tools/models/festival_hollow.py`.
 */

const STALL = { x: -33.4, z: -12.6 } as const;
const POT = { x: -29.6, z: -13 } as const;

const DOORS: KnocksDeed = {
  kind: 'knocks',
  name: 'Something Knocks Back',
  goal: 'Knock at a door, and answer with as many knocks',
  reach: 1.9,
  least: 2,
  most: 5,
  bait: { id: 'shore-shrimp', count: 3 },
  doors: [
    {
      id: 'red',
      where: 'By the old quay, and embarrassed about it',
      x: -7,
      z: 2.4,
      says: '"Who is it?" says the door. It is you. "I thought so," it says, and is pleased.',
    },
    {
      id: 'teal',
      where: 'Over the bridge on the west road',
      x: -25.6,
      z: -7.6,
      says: 'It opens a crack. Something hands you bait, and asks if it is still Tuesday.',
    },
    {
      id: 'purple',
      where: 'By the west beach',
      x: -38.2,
      z: -1.4,
      says: '"Nobody is in," says nobody, and gives you something for the road.',
    },
    {
      id: 'mustard',
      where: 'On the west shore, past the stall',
      x: -38.6,
      z: -16.8,
      says: 'Behind it is the same wood, the other way round. You are just leaving.',
    },
    {
      id: 'pale',
      where: 'Deep in the wood',
      x: -27,
      z: -31.4,
      says: '"You knock very well," it says. "Most people only shout."',
    },
    {
      id: 'mossy',
      where: 'Where the wood ends, on the south lawn',
      x: -16.6,
      z: -42.4,
      says: 'Behind it is another door. Behind that one somebody is laughing.',
    },
  ],
};

const TREES: readonly (readonly [x: number, z: number, version: number])[] = [
  [-36.4, -9, 0],
  [-26.4, -10.4, 1],
  [-33.6, -18.6, 1],
  [-29.6, -5.2, 0],
];

const DRESS = placements([
  ...LINES.filter(([, , z]) => z > -40).map((at): Row => ['hollow-line', ...at]),
  // Along the west road, and over the middle of it all.
  ['hollow-line', -26.6, LAWN, 0.9, 0],
  ['hollow-line', -33.4, LAWN, 1.4, 0],
  ['hollow-line', -31.4, LAWN, -10.6, 0],
  ...DOORS.doors.map(({ x, z }, i): Row => ['hollow-door', x, LAWN, z, 0, i]),
  ...TREES.map(([x, z, version]): Row => ['hollow-tree', x, LAWN, z, 0, version]),
  ['hollow-stall', STALL.x, LAWN, STALL.z, 0],
  ['hollow-keeper', STALL.x + 1.5, LAWN, STALL.z + 0.1, -8],
  // Gourds at doorsteps, at the end of the dock, and wherever somebody put one down.
  ['hollow-gourd', -1.7, LAWN, 1.7, 20, 0],
  ['hollow-gourd', 4.7, DECK, 24.8, 30, 0],
  ['hollow-gourd', 7.3, LAWN, -5.9, 15, 1],
  ['hollow-gourd', 5.9, LAWN, -18.7, 0, 0],
  ['hollow-gourd', 15, LAWN, -19.2, -10, 2],
  ['hollow-gourd', 23, LAWN, -17.4, -40, 0],
  ['hollow-gourd', 22.9, LAWN, -20.2, -30, 1],
  ['hollow-gourd', -0.9, LAWN, -25.4, 60, 2],
  ['hollow-gourd', 2.4, LAWN, -36.6, -60, 0],
  ['hollow-gourd', 17, LAWN, -36.8, 50, 1],
  ['hollow-gourd', 19.2, LAWN, 6.2, 0, 0],
  ['hollow-gourd', -16.2, LAWN, -0.4, 10, 0],
  ['hollow-gourd', -25.4, LAWN, -1.2, 20, 1],
  ['hollow-gourd', STALL.x - 1.5, LAWN, STALL.z + 0.6, 20, 0],
  ['hollow-gourd', POT.x + 1.7, LAWN, POT.z + 0.7, -20, 2],
  ['hollow-gourd', -34.6, LAWN, -8, 10, 1],
  // Eyes, which are there after dark.
  ['hollow-eyes', -10.6, LAWN, -11.9, 0, 0],
  ['hollow-eyes', -24.9, LAWN, -13.4, 20, 1],
  ['hollow-eyes', -36, LAWN, -20.4, 30, 0],
  ['hollow-eyes', -31, LAWN, -23, 0, 1],
  ['hollow-eyes', -24, LAWN, -29.4, -10, 0],
  ['hollow-eyes', -8.6, LAWN, -22.2, 0, 1],
  ['hollow-eyes', 28.6, LAWN, -29, -20, 0],
  ['hollow-eyes', -21.6, LAWN, -38.6, 0, 1],
]);

export const WHOS_THERE: Festival = {
  id: 'whos-there',
  name: "Who's There",
  line: 'There are doors in the wood, and no houses. Whatever is behind them is very polite.',
  from: { month: 10, day: 18 },
  to: { month: 11, day: 2 },
  soon: { days: 7, line: 'A door is standing in the west wood. Nobody has seen the house.' },
  over: 'The doors have gone home. Nobody saw which way they opened.',
  where: 'in the west wood',
  go: 'Take the west road, over the bridge',
  air: 'autumn',
  pack: 'festival-whos-there',
  dress: DRESS,
  walls: [
    block(STALL.x + 0.4, STALL.z, 2.9, 0.95),
    block(POT.x, POT.z, 2.1, 2.1),
    ...DOORS.doors.map(({ x, z }) => block(x, z, 1.4, 0.6)),
    ...TREES.map(([x, z]) => block(x, z, 0.6, 0.6)),
  ],
  area: 'lanternquay',
  fish: [
    { fish: 'knocking-gurnard', habitats: ['shallows', 'harbour'] },
    { fish: 'somebody-in-a-sheet', habitats: ['shallows', 'rocks'] },
    { fish: 'pumpkin-lumpsucker', habitats: ['shallows', 'rocks'] },
    { fish: 'creaking-hinge', habitats: ['shallows', 'harbour'] },
    { fish: 'nobody-there', habitats: ['shallows', 'harbour', 'rocks'] },
  ],
  stall: {
    name: 'Not a Disguise',
    at: 'The stall in the west wood of Lanternquay',
    keeper: 'The one in the sheet',
    says: [
      'I am a ghost. I have come as a ghost. People say that the sheet is too much.',
      'We have the evening off, once a year. Mostly we stand about. It is lovely.',
      'Boo. Sorry. Force of habit.',
      'The doors knock back because they were brought up properly.',
    ],
    ...STALL,
    reach: 2.6,
    wares: [
      { kind: 'bobber', id: 'grinning-gourd', price: 1_200 },
      {
        kind: 'decor',
        id: 'door-ajar',
        price: 2_400,
        says: 'It was shut when I put it down. It will be when you do, too.',
      },
      {
        kind: 'look',
        id: 'bedsheet',
        price: 3_000,
        says: 'Two holes, for the eyes. Cut by somebody who was guessing.',
      },
    ],
  },
  together: {
    name: 'The Long Simmer',
    goal: 'Land fish here for the pot',
    load: 'Something for the pot',
    give: 'Put it in the pot',
    empty: 'You have nothing for the pot. Land a fish here first.',
    done: 'The Long Simmer is done. Nobody will say what it is. Everybody had some.',
    ...POT,
    reach: 3.4,
    model: 'long-simmer',
    stages: 6,
    needs: { least: 10, each: 6, most: 60 },
    carries: 6,
    stands: 240,
    thanks: { bait: { id: 'shore-shrimp', count: 12 } },
    steps: [
      { day: 2, kind: 'decor', id: 'little-cauldron' },
      { day: 4, kind: 'bobber', id: 'last-inch-of-candle' },
      { day: 6, kind: 'look', id: 'feltwings' },
    ],
  },
  deed: DOORS,
};
