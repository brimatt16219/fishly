import { block, LINES } from './festivalDress.ts';
import type { Festival, KnocksDeed } from './festivalTypes.ts';
import { at } from './maps/quayPlaces.ts';
import { DECK, LAWN, placements, type Row } from './maps/rows.ts';

/**
 * Who's There (task 5.124.2): the end of October on Lanternquay. Doors stand in the
 * western wood with no houses to them. What no other festival has: one knocks, something
 * knocks back, and whoever answers with as many knocks has it opened. The models are in
 * `tools/models/festival_hollow.py`.
 */

const STALL = at.clearing(-0.8, -1.6);
const POT = at.clearing(2, 2.4);

const DOORS: KnocksDeed = {
  kind: 'knocks',
  name: 'Knock, Knock',
  goal: 'Knock back as often',
  reach: 1.9,
  least: 2,
  most: 5,
  bait: { id: 'shore-shrimp', count: 3 },
  doors: [
    {
      id: 'red',
      where: 'By the old quay, and embarrassed about it',
      x: -6.6,
      z: 27,
      says: '"Who is it?" says the door. It is you. "I thought so," it says, and is pleased.',
    },
    {
      id: 'teal',
      where: 'Over the bridge on the west road',
      x: -36.4,
      z: 13.6,
      says: 'It opens a crack. Something hands you bait, and asks if it is still Tuesday.',
    },
    {
      id: 'purple',
      where: 'By the west beach',
      x: -46.2,
      z: 8.6,
      says: '"Nobody is in," says nobody, and gives you something for the road.',
    },
    {
      id: 'mustard',
      where: 'On the west shore, past the stall',
      x: -47.6,
      z: -11,
      says: 'Behind it is the same wood, the other way round. You are just leaving.',
    },
    {
      id: 'pale',
      where: 'Deep in the wood',
      x: -38.4,
      z: -28.4,
      says: '"You knock very well," it says. "Most people only shout."',
    },
    {
      id: 'mossy',
      where: 'Where the wood ends, on the south lawn',
      x: -14.6,
      z: -40.4,
      says: 'Behind it is another door. Behind that one somebody is laughing.',
    },
  ],
};

const TREES: readonly (readonly [x: number, z: number, version: number])[] = [
  [-49.2, -6.6, 0],
  [-43.8, -8.4, 1],
  [-44, -16.4, 1],
  [-49, 1.4, 0],
];

const DRESS = placements([
  ...LINES.filter(([, , z]) => z > -38).map((line): Row => ['hollow-line', ...line]),
  // Along the west road, and over the middle of it all.
  ['hollow-line', -37.6, LAWN, 16.6, 40],
  ['hollow-line', -41.6, LAWN, 6.6, 0],
  ['hollow-line', -44.6, LAWN, -1.4, 0],
  ...DOORS.doors.map(({ x, z }, i): Row => ['hollow-door', x, LAWN, z, 0, i]),
  ...TREES.map(([x, z, version]): Row => ['hollow-tree', x, LAWN, z, 0, version]),
  ['hollow-stall', STALL.x, LAWN, STALL.z, 0],
  ['hollow-keeper', STALL.x + 1.5, LAWN, STALL.z + 0.1, -8],
  // Gourds at doorsteps, at the end of the dock, and wherever somebody put one down.
  ['hollow-gourd', -8.6, LAWN, 21.3, 20, 0],
  ['hollow-gourd', at.pier(2.7, 17.4).x, DECK, at.pier(2.7, 17.4).z, 30, 0],
  ['hollow-gourd', -3.2, LAWN, 13.2, 15, 1],
  ['hollow-gourd', -6.2, LAWN, -18.6, 0, 0],
  ['hollow-gourd', 1.2, LAWN, -19.2, -10, 2],
  ['hollow-gourd', 18, LAWN, -17.4, 40, 0],
  ['hollow-gourd', 18.2, LAWN, -25.6, 30, 1],
  ['hollow-gourd', 27.2, LAWN, -30.9, 20, 2],
  ['hollow-gourd', 24.9, LAWN, -15.3, -20, 0],
  ['hollow-gourd', 16.8, LAWN, -32.8, 50, 1],
  ['hollow-gourd', 18, LAWN, 21.3, 0, 0],
  ['hollow-gourd', -19.2, LAWN, 16.6, 10, 0],
  ['hollow-gourd', -34, LAWN, 17.8, 20, 1],
  ['hollow-gourd', STALL.x - 1.5, LAWN, STALL.z + 0.6, 20, 0],
  ['hollow-gourd', POT.x + 1.7, LAWN, POT.z + 0.7, -20, 2],
  ['hollow-gourd', -40, LAWN, 9.6, 10, 1],
  // Eyes, which are there after dark.
  ['hollow-eyes', -11.4, LAWN, -20.6, 0, 0],
  ['hollow-eyes', -24.4, LAWN, -13.2, 20, 1],
  ['hollow-eyes', -46.4, LAWN, -19.6, 30, 0],
  ['hollow-eyes', -41, LAWN, -25.6, 0, 1],
  ['hollow-eyes', -33, LAWN, -32.4, -10, 0],
  ['hollow-eyes', -18, LAWN, -25, 0, 1],
  ['hollow-eyes', 36.4, LAWN, -33.4, -20, 0],
  ['hollow-eyes', -22, LAWN, -35.6, 0, 1],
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
    at: 'The stall in the west clearing of Lanternquay',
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
