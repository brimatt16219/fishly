import shapes from './places/raftmarket.json' with { type: 'json' };
import type { RaftmarketRules, Swap } from './tradeTypes.ts';
import type { Corner, DeckPiece, DeckPost, Townsperson } from './types.ts';
import { WORLD_RULES } from './world.ts';

type Joint = readonly [x: number, y: number, z: number];

const deck = shapes.deck as unknown as readonly DeckPiece[];
/** The narrow gaps between the rafts, which anybody steps over without a plank. */
const seams = shapes.seams as unknown as readonly DeckPiece[];
const [BELL_X = 0, BELL_Z = 0] = shapes.bell;

/** Where the pieces of its model stand, for the page: `tools/models/place_raftmarket.py` builds the rest as one. */
export const RAFTMARKET_SPOTS = {
  /** The three stalls, on the first three rafts of the deck, and which way they face. */
  stalls: (shapes.stalls as unknown as readonly Corner[]).map(([x, z], i) => ({
    x,
    y: deck[i]?.[4] ?? 0,
    z,
    turn: 20,
  })),
  lamps: shapes.lamps as unknown as readonly Joint[],
  cat: shapes.cat as unknown as Joint,
  bell: { x: BELL_X, y: deck[8]?.[4] ?? 0, z: BELL_Z, turn: 20 },
} as const;

const keeper = (
  stall: number,
  person: Omit<Townsperson, 'area' | 'x' | 'y' | 'z' | 'turn' | 'reach'>,
): Townsperson => {
  const [x = 0, z = 0] = shapes.keepers[stall] ?? [];
  return { ...person, area: 'open-sea', x, y: deck[stall]?.[4] ?? 0, z, turn: 35, reach: 2.1 };
};

/** So many of each fish in turn. */
const each = (count: number, ...fish: string[]): Swap['wants'] =>
  fish.map((one) => ({ fish: one, count }));

/**
 * Raftmarket: nine rafts lashed into one, with three stalls and a cat. They
 * lie at a berth for one day of the game and are at the next one the moment it
 * is over, with everybody and every boat that is tied up to them. Which berth
 * it is follows from the time alone (`packages/shared/src/raftmarket.ts`), so
 * every server and every page has it at the same one, and the notice board can
 * say where it goes next.
 *
 * No stall of the three takes coins, or gives any. What one gives costs fish that a fish
 * stall would pay about as much for as the thing would cost (a test measures
 * it), so nothing is made by going round in circles.
 */
export const RAFTMARKET: RaftmarketRules = {
  id: 'raftmarket',
  name: 'Raftmarket',
  note: 'Three stalls that take fish and no coins. It is here now, and somewhere else tomorrow.',
  radius: 13.3,
  area: 'far-isles',
  water: 'raft-shade',
  shade: 17,
  staySeconds: WORLD_RULES.dayLengthSeconds,
  warns: 45,
  // Eleven, so that somebody who comes at the same hour every day meets them all.
  berths: [
    { id: 'harbour', words: 'off the harbour of Lanternquay', x: 64, z: 74 },
    { id: 'coral', words: 'off Coral Steps', x: 113, z: 463 },
    { id: 'reef', words: 'north of Hollowkeel', x: -160, z: -8 },
    { id: 'arches', words: 'off the Whistling Arches', x: 371, z: -59 },
    { id: 'light', words: 'between Lanternquay and Hollowkeel', x: -56, z: 112 },
    { id: 'scales', words: 'off the Weighhouse', x: -431, z: 245 },
    { id: 'palm', words: 'off the Open Palm', x: 153, z: -7 },
    { id: 'bar', words: 'off Gullwing Bar', x: -130, z: 278 },
    { id: 'knoll', words: 'off Tidelight Knoll', x: 228, z: -189 },
    { id: 'stack', words: "off Pedlar's Stack", x: 139, z: 194 },
    { id: 'clock', words: 'off Stopclock', x: 539, z: 67 },
  ],
  swaps: [
    {
      id: 'minnows',
      person: 'dilly',
      gives: { kind: 'bait', id: 'silver-minnow', count: 9 },
      wants: each(
        4,
        'lantern-bream',
        'spindrift-flyer',
        'kelp-wrasse',
        'snuffercap',
        'caltrop-puffer',
        'barnacle-porter',
        'cosy-pout',
      ),
    },
    {
      id: 'grubs',
      person: 'dilly',
      gives: { kind: 'bait', id: 'changeling-grub', count: 12 },
      wants: each(
        6,
        'reed-lancer',
        'keystone-trigger',
        'awningfin',
        'rain-mullet',
        'lintel-bream',
        'longhaul-tuna',
        'ringfinger-wrasse',
      ),
    },
    {
      id: 'goldleaf',
      person: 'dilly',
      gives: { kind: 'bait', id: 'goldleaf-minnow', count: 8 },
      wants: each(
        2,
        'moonscale-gar',
        'sunspoke',
        'tuning-gar',
        'haggler',
        'fluebrush',
        'gnomon-bream',
        'bellpull-gourami',
      ),
    },
    {
      id: 'leeches',
      person: 'dilly',
      gives: { kind: 'bait', id: 'bloodmoon-leech', count: 8 },
      wants: each(
        3,
        'brass-gurnard',
        'undertread',
        'fortune-fin',
        'croakwader',
        'sabrejaw-barracuda',
        'bellback-turtle',
        'volute-seahorse',
      ),
    },
    {
      id: 'business',
      person: 'juno',
      gives: { kind: 'bobber', id: 'small-business' },
      wants: each(
        5,
        'bellback-turtle',
        'volute-seahorse',
        'gnomon-bream',
        'potted-newt',
        'bellpull-gourami',
        'sunspoke',
        'tuning-gar',
      ),
    },
    {
      id: 'teapot',
      person: 'juno',
      gives: { kind: 'bobber', id: 'mended-teapot' },
      wants: each(
        2,
        'wickfish',
        'cloudbelly',
        'moonbell-opah',
        'diapason',
        'vesper-nautilus',
        'pilgrim-snail',
        'dreambrow',
      ),
    },
    {
      id: 'knot',
      person: 'osric',
      gives: { kind: 'decor', id: 'grand-knot' },
      wants: each(
        8,
        'lampshade-jelly',
        'templebanner',
        'brollyfish',
        'second-hand',
        'anchor-grouper',
        'rafter-catfish',
        'fathom-eel',
      ),
    },
    {
      id: 'stall',
      person: 'osric',
      gives: { kind: 'decor', id: 'tiny-stall' },
      wants: each(
        3,
        'moonscale-gar',
        'potted-newt',
        'avoirdupois',
        'croakwader',
        'volute-seahorse',
        'haggler',
        'hushabye',
      ),
    },
    {
      id: 'lanterns',
      person: 'osric',
      gives: { kind: 'decor', id: 'festoon' },
      wants: each(
        1,
        'strungalong',
        'loosestone-octopus',
        'copperbottom',
        'burning-glass',
        'upstairs-lodger',
        'dimmet-ray',
        'vesper-nautilus',
      ),
    },
  ],
  body: {
    id: 'raftmarket',
    name: 'Raftmarket',
    description: 'It is held together by rope, and by everybody getting on.',
    fleet: 'odd',
    level: 1,
    places: 40,
    speed: 0,
    turn: 0,
    gather: 1,
    length: 19,
    beam: 14,
    helm: { x: 0.4, z: 5.2 },
    deck: [...deck, ...seams],
    posts: shapes.posts as unknown as readonly DeckPost[],
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
  },
  girths: [
    [0.2, -0.7, 9.8],
    [-5, 7.7, 4.2],
    [6.4, 7.7, 4.2],
  ],
  climb: 3,
  ledge: shapes.ledge,
  hitches: [
    { side: -1, out: 0, bow: 4 },
    { side: 1, out: 0, bow: 4 },
    { side: -1, out: 5.6, bow: 3 },
    { side: 1, out: 5.6, bow: 3 },
    { side: -1, out: 11.2, bow: 2 },
    { side: 1, out: 11.2, bow: 2 },
  ],
  bell: { x: BELL_X + 0.4, z: BELL_Z, reach: 1.9 },
  people: [
    keeper(0, {
      id: 'dilly',
      name: 'Dilly Haggerty',
      role: 'Bait',
      greeting: 'Fresh this morning! So am I!',
      lines: [
        'No coins, love. Coins go over the side when we cast off. Fish do too, but they come back.',
        'What I want is never the same two days running. Nor is where we are.',
        'If the ropes creak and somebody shouts, just stay where you are. You will come along with us.',
      ],
      says: [
        {
          when: { been: 'pedlars-stack' },
          line: 'Tamsin Rook takes COINS. I saw her hold one up to the light. As if it was going to hatch!',
        },
        {
          when: { weather: ['rain', 'storm'] },
          line: 'Worms love this. They all come up to look at it. I have half a bucket of volunteers.',
        },
        {
          when: { met: 'long' },
          greet: 'Look who it IS!',
          line: 'I saved you a bucket. Then I sold the bucket. I saved you the thought.',
        },
      ],
    }),
    keeper(1, {
      id: 'juno',
      name: 'Juno Truck',
      role: 'Bobbers',
      greeting: 'You did not see me here.',
      lines: [
        'One of each, and no shop has them. I would not say where they are from. Mostly I make them.',
        'I had truck with a man who only took coins, once. He is very rich now. We do not speak of him.',
        'The cat is called Ballast. She is not for swapping. I have asked her.',
      ],
      after: {
        quest: 'the-cats-share',
        line: 'She sat on your side of the raft all morning. I should not read too much into it.',
      },
      says: [
        {
          when: { time: ['day'] },
          line: 'Cordelia Trove asked me for a list of my stock. I sent one. It says: "Things."',
        },
        { when: { time: ['night'] }, greet: 'You did not see me here either.' },
        {
          when: { weather: ['fog'] },
          line: 'This is the best weather for trade. Nobody sees what you have, and nobody sees whose it was. I mean it kindly.',
        },
        {
          when: { done: 'the-cats-share', days: 2 },
          line: 'She brought me a fish this morning. She put it down, looked me in the eye, and ate it. We are very close.',
        },
        {
          when: { friend: true },
          line: 'Who is that with you? No, do not say. If I know then I have to remember, and I charge for that.',
        },
      ],
    }),
    keeper(2, {
      id: 'osric',
      name: 'Osric Lash',
      role: 'Things for tanks',
      greeting: 'Mind the ropes.',
      lines: [
        'Nine rafts and four hundred knots. I check them all at night. It is how I get to sleep.',
        'The notice board on Lanternquay says where we tie up today, and where we go after that.',
        'I tie things for people to put in with their fish. A fish likes something to go round.',
      ],
      says: [
        {
          when: { weather: ['wind', 'storm'] },
          greet: 'Nine. All nine. Good.',
          line: 'I count the rafts in a wind. Nine. I count again. Nine. One day it will be eight, and I shall be right.',
        },
        {
          when: { time: ['night'] },
          line: 'Three hundred and ninety-eight, three hundred and... Now I shall have to start again. No, no. Do stay.',
        },
        {
          when: { been: 'lanternquay', season: ['spring', 'autumn'] },
          line: 'Hattie Oakum offered me nails. NAILS. I have not slept properly since.',
        },
        {
          when: { been: 'long-legs' },
          line: 'Ottoline Strake has a knot out there that nobody has undone in three lives. I was allowed to touch it.',
        },
      ],
    }),
  ],
};
