import type { Bobber, Decor, LookStyle } from './types.ts';

/**
 * What a festival leaves behind: bought at its stall or given for days of work together
 * (`festivals.ts` says which and for how much). All of it is for the eye. The models are
 * in `tools/models/festival.py` and the three files beside it.
 */
const from = (festival: string, thing: string) => ({ by: 'festival', festival, thing }) as const;

const JUNE = 'shut-till-june';
const KNOCKS = 'whos-there';
const SUPPER = 'seconds';
const WOOL = 'little-muffling';

export const FESTIVAL_BOBBERS: readonly Bobber[] = [
  {
    id: 'beach-ball',
    name: 'Beach Ball',
    description: 'It was told that this was a game. It is having a lovely time.',
    soldIn: null,
    price: 0,
    earn: from(JUNE, 'beach-ball'),
  },
  {
    id: 'castle-flag',
    name: 'Castle Flag',
    description: 'It stood on the very top, until the sea asked for the castle back.',
    soldIn: null,
    price: 0,
    earn: from(JUNE, 'castle-flag'),
  },
  {
    id: 'grinning-gourd',
    name: 'Grinning Gourd',
    description: 'It has seen one face, and does its best.',
    soldIn: null,
    price: 0,
    earn: from(KNOCKS, 'grinning-gourd'),
  },
  {
    id: 'last-inch-of-candle',
    name: 'Last Inch of Candle',
    description: 'It was a whole candle when the evening began. Water does not trouble it.',
    soldIn: null,
    price: 0,
    earn: from(KNOCKS, 'last-inch-of-candle'),
  },
  {
    id: 'last-sprout',
    name: 'Last Sprout',
    description: 'It has been offered to everybody twice.',
    soldIn: null,
    price: 0,
    earn: from(SUPPER, 'last-sprout'),
  },
  {
    id: 'dropped-fork',
    name: 'Dropped Fork',
    description: 'It went under the table in the first hour, and has not stopped going down since.',
    soldIn: null,
    price: 0,
    earn: from(SUPPER, 'dropped-fork'),
  },
  {
    id: 'woolly-bobble',
    name: 'Woolly Bobble',
    description: 'The best part of a hat, without the hat.',
    soldIn: null,
    price: 0,
    earn: from(WOOL, 'woolly-bobble'),
  },
  {
    id: 'lost-mitten',
    name: 'Lost Mitten',
    description: 'The other one is on somebody who is also looking.',
    soldIn: null,
    price: 0,
    earn: from(WOOL, 'lost-mitten'),
  },
];

export const FESTIVAL_DECOR: readonly Decor[] = [
  {
    id: 'little-deckchair',
    name: 'Little Deckchair',
    kind: 'ornament',
    price: 0,
    earn: from(JUNE, 'little-deckchair'),
  },
  {
    id: 'small-castle',
    name: 'Small Castle',
    kind: 'ornament',
    price: 0,
    earn: from(JUNE, 'small-castle'),
  },
  {
    id: 'door-ajar',
    name: 'Door, Ajar',
    kind: 'ornament',
    price: 0,
    earn: from(KNOCKS, 'door-ajar'),
  },
  {
    id: 'little-cauldron',
    name: 'Little Cauldron',
    kind: 'ornament',
    price: 0,
    earn: from(KNOCKS, 'little-cauldron'),
  },
  {
    id: 'table-for-one',
    name: 'Table for One',
    kind: 'ornament',
    price: 0,
    earn: from(SUPPER, 'table-for-one'),
  },
  {
    id: 'small-pie',
    name: 'Small Pie',
    kind: 'ornament',
    price: 0,
    earn: from(SUPPER, 'small-pie'),
  },
  {
    id: 'house-probably',
    name: 'House, Probably',
    kind: 'ornament',
    price: 0,
    earn: from(WOOL, 'house-probably'),
  },
  {
    id: 'knitted-snowman',
    name: 'Knitted Snowman',
    kind: 'ornament',
    price: 0,
    earn: from(WOOL, 'knitted-snowman'),
  },
];

export const FESTIVAL_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [
    { id: 'hanky', name: 'Hanky', earn: from(JUNE, 'hanky') },
    { id: 'bedsheet', name: 'Bedsheet', earn: from(KNOCKS, 'bedsheet') },
    { id: 'gravyboat', name: 'Gravy boat', earn: from(SUPPER, 'gravyboat') },
    { id: 'teacosy', name: 'Tea cosy', earn: from(WOOL, 'teacosy') },
  ],
  back: [
    { id: 'rubberring', name: 'Rubber ring', earn: from(JUNE, 'rubberring') },
    { id: 'feltwings', name: 'Felt wings', earn: from(KNOCKS, 'feltwings') },
    { id: 'sparechair', name: 'Spare chair', earn: from(SUPPER, 'sparechair') },
    { id: 'longestscarf', name: 'Long scarf', earn: from(WOOL, 'longestscarf') },
  ],
};
