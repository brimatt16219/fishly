import { CITY_MARKET } from './crookgableMarket.ts';
import { inRoom } from './insides/index.ts';
import { MARKET_DOOR, STALL_SPOTS } from './insides/undersoldInsides.ts';
import { at } from './maps/quayPlaces.ts';
import { LAWN } from './maps/rows.ts';
import type { ChalkWall, MarketRules, MarketStall } from './marketTypes.ts';

/** Before the boards of a stall, where one buys. */
const FRONT = 1.35;
const before = (id: keyof typeof STALL_SPOTS) => {
  const { room, x, z, turn } = STALL_SPOTS[id];
  const way = (turn * Math.PI) / 180;
  const round = (metres: number): number => Math.round(metres * 100) / 100;
  return inRoom(room, round(x + Math.sin(way) * FRONT), round(z + Math.cos(way) * FRONT));
};

/** The boards of a stall, seen from where one buys, with room for so many things side by side. */
const boards = (many: number): MarketStall['shelf'] =>
  Array.from({ length: many }, (_, i) => ({
    x: Math.round((i - (many - 1) / 2) * 0.62 * 100) / 100,
    y: 0.95,
    z: -1.3,
  }));

/** A wall whose face looks this way, with the chalk at a hand's breadth from it. */
const wall = (
  id: string,
  words: string,
  { x, z }: { x: number; z: number },
  turn: 0 | 90 | -90,
): ChalkWall => {
  const way = (turn * Math.PI) / 180;
  return {
    id,
    words,
    area: 'lanternquay',
    x: x + Math.sin(way) * 0.6,
    z: z + Math.cos(way) * 0.6,
    reach: 1.5,
    chalk: { x, y: LAWN + 0.95, z, turn },
  };
};

/**
 * Undersold: a market below the harbour that is there only by night. Whoever
 * knocks on the old boat in the market street is asked for the word of the night. It is
 * chalked on a wall somewhere on Lanternquay, another each night, and is the
 * same for everybody in one sea, so that whoever has read it can tell a friend.
 *
 * Nothing in it is needed, nothing is random and nothing is ever gone: what is
 * not out tonight is out the next night, 24 minutes later, and the rods and the
 * relics always are. Prices are the same for everybody. There is no money but
 * coins, no relic that copies an enchant from rod to rod (the owner decided
 * against it), and nothing that another shop has. The one stall that is shut is
 * kept for somebody who haggles.
 */
export const MARKET: MarketRules = {
  door: MARKET_DOOR,
  opens: ['dusk', 'night'],
  words: {
    first: ['Borrowed', 'Reluctant', 'Previous', 'Mild', 'Unsigned', 'Damp', 'Spare', 'Polite'],
    second: [
      'Thunder',
      'Trousers',
      'Herring',
      'Soup',
      'Doorknob',
      'Uncle',
      'Moonlight',
      'Marmalade',
    ],
  },
  // Seven, so that whoever comes every second night meets them all.
  walls: [
    wall('warehouse', 'on the west side of the warehouse', at.warehouse(-3.34, 2.6), -90),
    wall('gideon', "on the far end of the woodcutter's cottage", at.woodcutter(-2.24, 0.4), -90),
    wall('aquarium', 'on the west side of the aquarium hall', at.aquarium(-4.84, -1.4), -90),
    wall('narrow-house', 'on the bakery by the beach lane', at.bakery(-1.74, 0.2), 0),
    wall('tall-house', 'on the tall house by the green', at.tallHouse(2.39, -0.6), 90),
    wall('aquarium-east', 'on the east side of the aquarium hall', at.aquarium(4.84, -1.4), 90),
    wall('south-cottage', 'on the cottage nearest the long beach', at.cottage(-2.24), 0),
  ],
  wrong: { tries: 3, seconds: 20 },
  stalls: [
    {
      id: 'hooks',
      person: 'ephraim',
      name: 'Rods, all of them honest',
      line: 'Here every night, at one price',
      ...before('hooks'),
      reach: 1.6,
      // The rods stand to one side, so that he is seen over his boards.
      shelf: [
        { x: -1.7, y: 0, z: -1.2 },
        { x: -2.1, y: 0, z: -1.5 },
        { x: -2.45, y: 0, z: -1 },
        { x: -0.35, y: 0.95, z: -1.3 },
        { x: 0.35, y: 0.95, z: -1.3 },
      ],
      wares: [
        { kind: 'rod', id: 'nightjar-rod', price: 120_000, level: 50 },
        { kind: 'rod', id: 'second-knock-rod', price: 400_000, level: 80 },
        { kind: 'rod', id: 'say-again-rod', price: 1_750_000, level: 130 },
        { kind: 'relic', id: 'two-faced-relic', price: 30_000, level: 45 },
        { kind: 'relic', id: 'star-relic', price: 600_000, level: 100 },
      ],
    },
    {
      id: 'lamps',
      person: 'flannel',
      name: 'Lights I was fond of',
      line: 'For a tank that wants company',
      ...before('lamps'),
      reach: 1.6,
      shelf: boards(2),
      wares: [
        {
          kind: 'decor',
          id: 'kitchen-window',
          price: 4_000,
          says: 'Somebody is still up. There is a pie on the sill. I looked in for a whole winter.',
          night: 0,
        },
        {
          kind: 'decor',
          id: 'cats-eye',
          price: 18_000,
          says: 'It is not looking at the fish. It is only facing them. We parted as friends.',
          night: 0,
        },
        {
          kind: 'decor',
          id: 'retired-firefly',
          price: 8_000,
          says: 'He does two hours in the evening, from the armchair. He will not be hurried.',
          night: 1,
        },
        {
          kind: 'decor',
          id: 'spare-moon',
          price: 90_000,
          says: 'Full, and only a little used. There is a plaster on it. I do not wish to discuss it.',
          night: 1,
        },
      ],
    },
    {
      id: 'hats',
      person: 'verity',
      name: 'Worn once, by nobody',
      line: 'To be put on at the Last Peg upstairs',
      ...before('hats'),
      reach: 1.6,
      shelf: boards(3),
      wares: [
        {
          kind: 'look',
          id: 'hatonhat',
          price: 3_500,
          says: 'The hat felt a draught. I made it a hat. It has been much more confident since.',
          night: 0,
        },
        {
          kind: 'look',
          id: 'stareyes',
          price: 9_000,
          says: 'They have seen a good deal. They will not say what, but they are still surprised.',
          night: 0,
        },
        {
          kind: 'look',
          id: 'owndoor',
          price: 40_000,
          says: "For whoever does not care for other people's. Knock first. It is only polite.",
          night: 0,
        },
        {
          kind: 'look',
          id: 'awning',
          price: 6_000,
          says: 'It keeps the rain off, and people will come up and ask you what the carrots cost.',
          night: 1,
        },
        {
          kind: 'look',
          id: 'somemedal',
          price: 12_000,
          says: 'For something. It does not say. Nobody has ever dared to ask what.',
          night: 1,
        },
        {
          kind: 'look',
          id: 'spareshadow',
          price: 75_000,
          says: 'It waves. I have asked it not to. Two pins, or it goes home to the last one.',
          night: 1,
        },
      ],
    },
    {
      id: 'worms',
      person: 'dab',
      name: 'BAIT. ALL TRUE.',
      line: 'Used once, or told once',
      ...before('worms'),
      reach: 1.6,
      shelf: boards(2),
      wares: [
        { kind: 'bait', id: 'used-worm', price: 1, packs: [1, 10, 50], night: 0 },
        { kind: 'bait', id: 'loud-cheese', price: 9, packs: [1, 10, 50], night: 0 },
        { kind: 'bait', id: 'old-joke', price: 8, packs: [1, 10, 50], night: 1 },
        { kind: 'bait', id: 'warm-rumour', price: 12, packs: [1, 10, 50], night: 1 },
      ],
    },
    {
      id: 'jars',
      person: 'hob',
      name: 'Kept in jars',
      line: 'Small things for a tank, with the lid on',
      ...before('jars'),
      reach: 1.6,
      shelf: boards(2),
      wares: [
        {
          kind: 'decor',
          id: 'jar-of-rain',
          price: 5_000,
          says: "A Thursday's. It comes down harder if there is anything on the washing line.",
          night: 0,
        },
        {
          kind: 'decor',
          id: 'somebodys-laugh',
          price: 15_000,
          says: 'It thinks of the end again every few minutes. The fish have begun to join in.',
          night: 0,
        },
        {
          kind: 'decor',
          id: 'last-tuesday',
          price: 30_000,
          says: 'All of it: the harbour, about four, and the sun not quite down. Do not shake it.',
          night: 1,
        },
        {
          kind: 'decor',
          id: 'kept-echo',
          price: 120_000,
          says: 'It says what you said, but later. By now it is about a week behind.',
          night: 1,
        },
      ],
    },
    {
      id: 'floats',
      person: 'mire',
      name: 'Floats, more or less',
      line: 'One of them a night',
      ...before('floats'),
      reach: 1.6,
      shelf: boards(1),
      wares: [
        { kind: 'bobber', id: 'knock-knock', price: 4_000, night: 0 },
        { kind: 'bobber', id: 'spare-hole', price: 22_000, night: 1 },
      ],
    },
    ...CITY_MARKET,
  ],
  buyer: {
    person: 'moult',
    ...before('fish'),
    reach: 1.9,
    says: [
      'Its last word was "Tuesday". It did not say which.',
      'This one asked me to look after its stones.',
      'It says it knew you. It does not say how.',
      'It wanted to be a boat. We all want things.',
      'It counted to nine, and then looked at you.',
      'It says the bottom is higher than people think.',
      'It is sorry about the splash.',
      'It had a song. I shall not do the song.',
      'It said "not again". I did not ask.',
      'It left everything to a crab.',
      'It says you were quite right about the weather.',
      'Nothing. Not one word. I shall pay you all the same.',
    ],
  },
  swallowed: { area: 'undersold', chance: 0.2, coins: { least: 5, most: 40 } },
};
