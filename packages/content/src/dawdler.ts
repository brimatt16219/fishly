import shapes from './places/dawdler.json' with { type: 'json' };
import type { Corner, DeckPiece, DeckPost } from './types.ts';
import type { DawdlerRules } from './wanderTypes.ts';

const [GARDENER_X = 0, GARDENER_Z = 0] = shapes.gardener;
const [BELL_X = 0, BELL_Z = 0] = shapes.bell;

type Joint = readonly [x: number, y: number, z: number];

/** Where the pieces of its model hang, for the page to move: `tools/models/place_dawdler.py` builds each about its own. */
export const DAWDLER_JOINTS = {
  hips: shapes.hips as unknown as readonly Joint[],
  claws: shapes.claws as unknown as readonly Joint[],
  eyes: shapes.eyes as unknown as readonly Joint[],
  lamp: shapes.lamp as unknown as Joint,
} as const;

/**
 * The Dawdler: a hermit crab as big as a house that wades a slow round of the
 * whole sea, with a garden, a bench and a pond on its shell. A place, though
 * it is in no list of places, because it is never where it was.
 *
 * Where it is follows from the time alone (`packages/shared/src/dawdler.ts`),
 * so every server and every page has it in the same spot. Its round keeps
 * clear of every place, those still to be built among them, of the mist and of
 * the sea's edge; a test measures it. Once round is two days of the game.
 */
export const DAWDLER: DawdlerRules = {
  id: 'dawdler',
  name: 'The Dawdler',
  note: 'A garden on a great crab. It walks. This is where it is now.',
  rumour: 'Rock, says one. Garden, says another. They agree it was not there yesterday.',
  radius: 12,
  area: 'midway-isles',
  pondWater: 'shell-pond',
  stirredWater: 'stirred-water',
  round: [
    // Round Owlight on its far side, and Stopclock with it: there is no room between the wood and the Open Palm.
    // It just fits through between them and the cliffs of Highlorn.
    [278, -34],
    [331, -35.4],
    [403, -14.4],
    [430, 8],
    [462, 13],
    [493, 9.5],
    [540, 14],
    [570, 60],
    [520, 145],
    // Round Duskquill on its west side, over where Skyglass Flats lay once.
    [452, 182],
    [404, 236],
    [388, 300],
    [360, 352],
    [300, 362],
    [240, 332],
    [161, 288.5],
    [100, 262],
    [40, 236],
    [-5, 232],
    // Between home and Hollowkeel, where there is just room for it and the boats at its sides.
    [-44, 208],
    [-38, 172],
    [-50.6, 97.6],
    [-79.7, 57],
    [-108.7, 16.4],
    [-128, -48],
    [-172, -124],
    // Between the mist and Simmerdown, out where Mothwick Wood was, and back by the north.
    [-150, -215],
    [-158, -295],
    [-178, -375],
    [-130, -430],
    [-40, -420],
    [90, -404],
    [205, -370],
    [262, -285],
    [272, -218],
    [252, -128],
    [234, -70],
    [240, -42],
  ],
  roundSeconds: 2 * 24 * 60,
  stride: 1.9,
  surge: 0.62,
  body: {
    id: 'dawdler',
    name: 'The Dawdler',
    description: 'Nobody has ever asked it to stop, or known how.',
    fleet: 'odd',
    level: 1,
    places: 40,
    speed: 0,
    turn: 0,
    gather: 1,
    length: 16,
    beam: 14.2,
    helm: { x: 0, z: 0.4 },
    deck: shapes.deck as unknown as readonly DeckPiece[],
    posts: shapes.posts as unknown as readonly DeckPost[],
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
  },
  girths: [
    [0, -0.6, 7.6],
    [0, 5.4, 5.6],
  ],
  solid: [
    [0, -1.6, 6.3],
    [0, -7.4, 3.4],
    [0, 5.6, 3.2],
    [6.3, 0.3, 1.7],
    [-6.3, 0.3, 1.7],
  ],
  pond: { outline: shapes.pond as unknown as readonly Corner[], y: shapes.top + 0.1 },
  stirs: 19,
  climb: 3,
  ledge: shapes.ledge,
  hitches: [
    { side: 1, out: 0, bow: 2.6 },
    { side: -1, out: 0, bow: 2.6 },
    { side: 1, out: 5.6, bow: 0.5 },
    { side: -1, out: 5.6, bow: 0.5 },
    { side: 1, out: 11.2, bow: -1.5 },
    { side: -1, out: 11.2, bow: -1.5 },
  ],
  bell: { x: BELL_X - 0.4, z: BELL_Z, reach: 1.7 },
  people: [
    {
      id: 'perpetua',
      name: 'Perpetua Loam',
      role: 'Gardener',
      area: 'open-sea',
      // On the grass by the bench, with her back to where it is going.
      x: GARDENER_X,
      y: shapes.top,
      z: GARDENER_Z,
      turn: -160,
      reach: 2,
      greeting: 'Wipe your feet. It cannot.',
      lines: [
        'I stepped on for a look at the view, the spring before last. The view keeps changing. I have not got to the end of it.',
        'It goes right round the sea and begins again. I set my beans by it.',
        'Its feet stir up breakfast for half the sea, and a good many come along behind to see what there is.',
        'Ring the bell on the post if you want your boat. She will find you. They always find us. We are not quick.',
      ],
      after: {
        quest: 'a-week-of-crusts',
        line: 'They come when they hear your boat now. So does it. It put a foot wrong on purpose, I am sure of it.',
      },
      says: [
        {
          when: { done: 'post-from-the-dawdler', days: 2 },
          line: 'She WROTE! It came by gull. It says: "Lean left." Nobody has ever understood me so well.',
        },
        {
          when: { season: ['spring'] },
          line: 'I am putting in peas. By the time they are up, we shall be somewhere with a better view of them.',
        },
        {
          when: { friend: true },
          line: 'Two of you! There is only the one bench. You sit, and I shall point at things as they go by.',
        },
        {
          when: { weather: ['storm'] },
          greet: 'Hold on to the beans!',
          line: 'It does not mind a storm. It has never hurried for one, and it has never been late for one either.',
        },
      ],
    },
  ],
  gulls: 170,
};
