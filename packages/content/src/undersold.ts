import { inRoom } from './insides/index.ts';
import { MARKET_DOOR, STALL_SPOTS } from './insides/undersoldInsides.ts';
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
const wall = (id: string, words: string, x: number, z: number, turn: 0 | 90 | -90): ChalkWall => {
  const way = (turn * Math.PI) / 180;
  return {
    id,
    words,
    area: 'lanternquay',
    x: x + Math.sin(way) * 0.6,
    z: z + Math.cos(way) * 0.6,
    reach: 1.5,
    chalk: { x, y: LAWN + 1.05, z, turn },
  };
};

/**
 * Undersold: a market below the harbour that is there only by night. Whoever
 * knocks on an old boat on the sand is asked for the word of the night. It is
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
    wall('warehouse', 'on the west side of the warehouse', 22.26, 0.4, -90),
    wall('gideon', "on the far end of the woodcutter's cottage", -15.64, -2.8, -90),
    wall('aquarium', 'on the west side of the aquarium hall', 5.66, -26, -90),
    wall('narrow-house', 'on the narrow house by the beach lane', 25.4, -20.86, 0),
    wall('tall-house', 'on the tall house by the cliff stairs', 26.6, -13.01, 0),
    wall('aquarium-east', 'on the east side of the aquarium hall', 15.34, -26, 90),
    wall('south-cottage', 'on the cottage nearest the long beach', 14.2, -32.56, 0),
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
      shelf: [
        { x: -1.55, y: 0, z: -0.95 },
        { x: 1.35, y: 0, z: -0.95 },
        { x: 1.75, y: 0, z: -1.25 },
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
        { kind: 'decor', id: 'kitchen-window', price: 4_000, night: 0 },
        { kind: 'decor', id: 'cats-eye', price: 18_000, night: 0 },
        { kind: 'decor', id: 'retired-firefly', price: 8_000, night: 1 },
        { kind: 'decor', id: 'spare-moon', price: 90_000, night: 1 },
      ],
    },
    {
      id: 'hats',
      person: 'verity',
      name: 'Worn once, by nobody',
      line: 'To be put on at the wardrobe upstairs',
      ...before('hats'),
      reach: 1.6,
      shelf: boards(3),
      wares: [
        { kind: 'look', id: 'hatonhat', price: 3_500, night: 0 },
        { kind: 'look', id: 'stareyes', price: 9_000, night: 0 },
        { kind: 'look', id: 'owndoor', price: 40_000, night: 0 },
        { kind: 'look', id: 'awning', price: 6_000, night: 1 },
        { kind: 'look', id: 'somemedal', price: 12_000, night: 1 },
        { kind: 'look', id: 'spareshadow', price: 75_000, night: 1 },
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
        { kind: 'decor', id: 'jar-of-rain', price: 5_000, night: 0 },
        { kind: 'decor', id: 'somebodys-laugh', price: 15_000, night: 0 },
        { kind: 'decor', id: 'last-tuesday', price: 30_000, night: 1 },
        { kind: 'decor', id: 'kept-echo', price: 120_000, night: 1 },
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
  swallowed: { area: 'undersold', chance: 0.6, coins: { least: 5, most: 40 } },
};
