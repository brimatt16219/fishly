import { inRoom } from './insides/index.ts';
import {
  BELLY,
  HATCH,
  HEART,
  PARLOUR,
  PORCH,
  SWALLOW_FLOOR,
  SWALLOW_QUAY,
  SWALLOW_THINGS,
} from './insides/swallowInsides.ts';
import shapes from './places/swallow.json' with { type: 'json' };
import { SWALLOW_RADIUS, SWALLOW_SECONDS, SWALLOW_SPOTS } from './planned.ts';
import type { SwallowRules } from './swallowTypes.ts';
import type { Corner, DeckPiece, DeckPost, HiddenPlace, Title, Townsperson } from './types.ts';

type Joint = readonly [x: number, y: number, z: number];

const [HATCH_X = 0, HATCH_Z = 0] = shapes.hatch;
const [BELL_X = 0, BELL_Z = 0] = shapes.bell;
const [MOUTH_X = 0, MOUTH_Z = 0] = shapes.mouth;

/** Where the pieces of her model hang, for the page to move: `tools/models/place_swallow.py` builds each about its own. */
export const SWALLOW_JOINTS = {
  jaw: shapes.jaw as unknown as Joint,
  fluke: shapes.fluke as unknown as Joint,
  eyes: shapes.eyes as unknown as readonly Joint[],
  lamp: shapes.lamp as unknown as Joint,
  sign: shapes.sign as unknown as Joint,
  /** Where her breath comes out. */
  spout: [HATCH_X, shapes.top, HATCH_Z] as Joint,
} as const;

/** The corners of her way from each place to the next, by the order of `SWALLOW_SPOTS`: she goes round what stands between. */
const VIA: readonly (readonly Corner[])[] = [
  // Between Simmerdown and Rosewater, past the warm shore of Emberjaw Caldera, and between Highlorn and the Overlock.
  [
    [20, -390],
    [200, -395],
    [430, -350],
    [570, -250],
    [597, -150],
    [597, -80],
  ],
  // Round Duskquill by the west, and past Coral Steps.
  [
    [565, 138],
    [470, 160],
    [421, 250],
    [410, 400],
    [205, 445],
  ],
  // Round the Sunken Choir.
  [[-300, 1060]],
  // Outside the Godsdeep.
  [[-1160, 150]],
  // Under the edge of the ice of Frostspire Reach.
  [
    [-710, -520],
    // Round Longwhile, and between it and Gracefall.
    [-420, -680],
    [-180, -745],
  ],
];
const WORDS = [
  'north of Lanternquay, west of Simmerdown',
  'far out east, past Emberjaw',
  'far south, below Coral Steps',
  'out in the west, beyond the Choir',
  'out in the west, beyond the Fen',
] as const;

/** She looks where she is going. */
const facingTo = ([x, z]: Corner, [toX, toZ]: Corner): number =>
  Math.round((Math.atan2(toX - x, toZ - z) * 180) / Math.PI);

const person = (
  room: string,
  x: number,
  z: number,
  y: number,
  turn: number,
): Pick<Townsperson, 'area' | 'x' | 'z' | 'y' | 'turn' | 'reach'> => ({
  area: 'open-sea',
  ...inRoom(room, x, z),
  y,
  turn,
  reach: 2.3,
});

/** Who lives in her, or has meant to leave for some time. */
const PEOPLE: readonly Townsperson[] = [
  {
    id: 'marjorie',
    name: 'Marjorie Sill',
    role: 'Innkeeper',
    ...person(PARLOUR, -3.6, -5.05, SWALLOW_FLOOR, 0),
    greeting: 'Mind the ribs, dear.',
    lines: [
      'We were swallowed thirty years ago, with the furniture. We had only gone out to look at a boat.',
      'No rent, no neighbours, and always warm. I should have been swallowed years before.',
      'The pepper is on the bar. One pinch, a slow count of ten, and she has you out, boat and all.',
      'She breathes at five places, three minutes at each. The rest is under water. One feels nothing.',
    ],
    says: [
      {
        when: { friend: true },
        greet: 'Two of you! And both dry.',
        line: 'There are rooms for twenty. She has never said how many she would like. She hums, if it is a full house.',
      },
      {
        when: { been: 'a-chair-for-her' },
        line: 'You have sat in the chair, then. One of us does, every evening. She goes a little slower when we do.',
      },
      {
        when: { page: { area: 'the-swallow', share: 1 } },
        line: 'You have had the Long Stay up? Put him back, dear? He pays. We have never found out what for.',
      },
    ],
  },
  {
    id: 'norbert',
    name: 'Norbert Sill',
    role: 'Porter',
    ...person(PORCH, 2.1, 3.6, SWALLOW_QUAY, 20),
    greeting: 'In you come. Mind the drip.',
    lines: [
      'Four berths behind the baleen. A fifth boat, she keeps in her cheek. It has never been scratched.',
      'The sign has a bird on it. I painted it before I understood what sort of swallow it was.',
      'While she is up, you sail out by the curtain here. While she is under, you will want my wife, and the pepper.',
      'On every full hour four of them lie beside her. Her nieces, we think. They are the image of her round the eye.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'Filthy night out, I am told.',
        line: 'I would not know. The last weather I saw was a Tuesday. It was all right. I do not miss it.',
      },
      {
        when: { friend: true },
        line: 'One boat between two? Very sensible. I shall put you both down as luggage.',
      },
    ],
  },
  {
    id: 'tarrow',
    name: 'Mr Tarrow',
    role: 'Guest',
    ...person(PARLOUR, 4.4, 3.5, SWALLOW_FLOOR, -30),
    greeting: 'I am just off.',
    lines: [
      'Do not get up. I leave tonight. I have been leaving tonight for eleven years.',
      'It is only that there is pudding on a Thursday, and it is always nearly Thursday.',
      'I have packed. I pack every morning. One should be ready. Have you seen how well those straps go round?',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'One does not set out at night. That would be foolish. First thing tomorrow, then.',
      },
      {
        when: { been: 'a-chair-for-her' },
        line: 'I went in there once, to say goodbye to her. It took me until supper. Then there was supper.',
      },
    ],
  },
  {
    id: 'odile',
    name: 'Odile Cogg',
    role: 'Mends clocks',
    ...person(PARLOUR, -5.5, 1.3, SWALLOW_FLOOR, 60),
    greeting: 'It is ten past four.',
    lines: [
      'I was sent for to see to the clocks. They all stopped as they came in. There is nothing the matter with them.',
      'I know the hour by her. Three minutes up and seven under. I have thrown away my watch, and I feel very well.',
      'Now and then something goes by outside, low, and every clock in the house starts. She holds her breath.',
      'Then it has gone past, and they stop. I have written down the time each time. It was ten past four.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'Ten past four. Evening, is it?',
        line: 'Up there it is getting dark, I suppose. Down here the lamps are the same. I sleep when she turns.',
      },
      {
        when: { friend: true },
        line: 'Which of you has the watch? Hold it to your ear. There. It has only just noticed where it is.',
      },
    ],
  },
  {
    id: 'thermidor',
    name: 'Thermidor',
    role: 'Does the accounts',
    ...person(PARLOUR, 1.2, 4.1, SWALLOW_FLOOR, 10),
    neck: 0.95,
    greeting: 'Name, and boat, if any.',
    lines: [
      'I came aboard for the chef. In a pot. I asked to see his books, and he has not been allowed near them since.',
      'Forty lamps, says the inventory. I count thirty-one. Something in the pool is very well lit.',
      'Income, none. Outgoings, none. It balances. I check it every night with great pleasure.',
    ],
    says: [
      {
        when: { holding: { rarity: 'rare' } },
        line: 'Is that one of ours? Turn it over. If you can read a paper by it, it goes down as lamp oil.',
      },
      {
        when: { number: { of: 'landed', least: 300 } },
        line: 'You have landed {n}, it says here. I have relations in that figure. We shall say no more about it.',
      },
    ],
  },
  {
    id: 'mossop',
    name: 'Mossop',
    role: 'Berth Five',
    ...person(PORCH, 7.4, 2.4, SWALLOW_QUAY, -20),
    neck: 0.42,
    greeting: 'Mrp.',
    lines: [
      'It looks at your boat. It looks at its basket. The basket is tied up with a proper bowline. It is paid for.',
      'It has decided that you may stay. It has also decided where you may stand. You are standing there. Well done.',
      'It smells of fish and of somebody else’s supper. It would like you to know that it was not here at the time.',
    ],
    says: [
      {
        when: { holding: { rarity: 'common' } },
        greet: 'MRP.',
        line: 'It has seen what you are holding. It gets up. It sits down again, somewhat nearer to you.',
      },
      {
        when: { friend: true },
        line: 'It looks from one of you to the other. It has a favourite already. It will not say which.',
      },
    ],
  },
];

const spot = (room: string, x: number, z: number, reach: number) => ({
  room,
  ...inRoom(room, x, z),
  reach,
});
const stand = (room: string, x: number, z: number, facing: number) => ({
  ...inRoom(room, x, z),
  facing,
});

/**
 * The Swallow (tasks 5.70.1 and 5.70.2): an inn inside a whale. She breathes at
 * five places in the sea, one after another, and swims under water between them.
 * Where she is follows from the time alone (`packages/shared/src/swallow.ts`), so
 * every server and every page has her in the same spot. While she is up she carries
 * players as the Dawdler does; her rooms are in `insides/swallowInsides.ts`.
 *
 * The whales that travel (`pod.ts`) lie beside her at two of her places in every hour of
 * real time: Norbert speaks of them, and Odile of the Hum Below. Change `SWALLOW_SECONDS`
 * and `POD.every` together, or they come when she is not there.
 */
export const SWALLOW: SwallowRules = {
  id: 'swallow',
  name: 'The Swallow',
  note: 'An inn, in a whale. This is where she breathes next.',
  radius: SWALLOW_RADIUS,
  area: 'the-swallow',
  breaths: SWALLOW_SPOTS.map(([x, z], i) => {
    const via = VIA[i] ?? [];
    const next = SWALLOW_SPOTS[(i + 1) % SWALLOW_SPOTS.length] ?? [0, 0];
    return { x, z, facing: facingTo([x, z], via[0] ?? next), words: WORDS[i] ?? '', via };
  }),
  up: SWALLOW_SECONDS.up,
  under: SWALLOW_SECONDS.under,
  rises: 9,
  sinks: 9,
  warns: 25,
  body: {
    id: 'swallow',
    name: 'The Swallow',
    description: 'She does not mind.',
    fleet: 'odd',
    level: 1,
    places: 40,
    speed: 0,
    turn: 0,
    gather: 1,
    length: 34,
    beam: 16,
    helm: { x: 0, z: 0 },
    deck: shapes.deck as unknown as readonly DeckPiece[],
    posts: shapes.posts as unknown as readonly DeckPost[],
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
  },
  // The first is her side with the flippers, which boats lie against. Past the last is her mouth.
  girths: [
    [0, 0.8, 8.1],
    [0, 7, 6.6],
    [0, 12, 4.9],
    [0, -5, 6.2],
    [0, -10.5, 4],
    [0, -15.5, 2.8],
  ],
  climb: 3,
  ledge: shapes.ledge,
  hitches: [
    { side: 1, out: 0, bow: 1.4 },
    { side: -1, out: 0, bow: 1.4 },
    { side: 1, out: 5.6, bow: 0.5 },
    { side: -1, out: 5.6, bow: 0.5 },
    { side: 1, out: 11.2, bow: -1 },
    { side: -1, out: 11.2, bow: -1 },
  ],
  bell: { x: BELL_X - 0.5, z: BELL_Z, reach: 1.6 },
  people: [],
  mouth: { x: MOUTH_X, z: MOUTH_Z, reach: 6 },
  hatch: { x: HATCH_X, z: HATCH_Z, reach: 2 },
  atHatch: { x: 0, z: 2.6, facing: 180 },
  rooms: { porch: PORCH, parlour: PARLOUR, belly: BELLY, heart: HEART, hatch: HATCH },
  berths: (
    [
      [-7.1, -4.6],
      [-2.4, -5],
      [2.4, -5],
      [7.1, -4.6],
    ] as const
  ).map(([x, z]) => inRoom(PORCH, x, z)),
  stands: {
    porch: stand(PORCH, 0, 2.6, 0),
    parlour: stand(PARLOUR, 0.4, 0.4, 20),
    hatch: stand(HATCH, 0, -1.6, 0),
  },
  curtain: spot(PORCH, 0, 1.6, 2.6),
  pepper: spot(PARLOUR, -1.9, -3.4, 1.5),
  ladder: spot(HATCH, 0, -2.6, 1.3),
  rope: spot(BELLY, SWALLOW_THINGS.rope.x, SWALLOW_THINGS.rope.z, 1.6),
  sneezes: 10,
  mouthful: { lasts: 90, rests: 120 },
  pool: 'belly-pool',
  berthWater: 'berth-water',
  seas: [
    {
      area: 'open-sea',
      habitat: 'deep',
      x: 0,
      z: 0,
      within: 2000,
      name: 'The Deep',
      glow: { rim: 0x9cc4ff, deep: 0x2440a0, light: 0xdce8ff },
    },
    {
      area: 'emberjaw-caldera',
      habitat: 'warm-shore',
      x: 520,
      z: -470,
      within: 330,
      name: 'Off Emberjaw',
      glow: { rim: 0xffc890, deep: 0x9a4a3c, light: 0xfff0d0 },
    },
    {
      area: 'coral-steps',
      habitat: 'lagoon',
      x: 128,
      z: 380,
      within: 320,
      name: 'Off Coral Steps',
      glow: { rim: 0xa8ffd4, deep: 0x189a90, light: 0xfff4c8 },
    },
    {
      area: 'frostspire-reach',
      habitat: 'floe-water',
      x: -60,
      z: -960,
      within: 400,
      name: 'Under the ice',
      glow: { rim: 0xf0fbff, deep: 0x6aa0cc, light: 0xffffff },
    },
  ],
  keeps: 5 * 60,
};

export const SWALLOW_FOLK = PEOPLE;

export const SWALLOW_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'a-chair-for-her',
    island: 'swallow',
    name: 'A chair, by her heart',
    hint: 'In a whale, past the pool: a room with one thing in it.',
    label: 'Sit down',
    ...inRoom(HEART, 0.2, 1.5),
    y: SWALLOW_FLOOR,
    reach: 1.4,
    lines: [
      'One chair. The arms are worn smooth. It has been turned so that whoever sits in it looks at her.',
      'You sit. It goes slowly. After a while it goes a little slower. So do you.',
      'On the back somebody has cut two rows of small marks, one for every evening. There is room for more.',
    ],
    prize: { coins: 900, xp: 700, bait: { id: 'silver-minnow', count: 15 } },
  },
];

export const SWALLOW_TITLES: readonly Title[] = [
  { id: 'well-kept', name: 'Well Kept', earn: { by: 'places', ids: ['a-chair-for-her'] } },
  { id: 'long-stay', name: 'Staying On', earn: { by: 'page', area: 'the-swallow' } },
];
