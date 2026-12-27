import type { DriftRules } from './driftTypes.ts';
import shapes from './places/lanternDrift.json' with { type: 'json' };
import { DRIFT_HALF, DRIFT_WAY } from './planned.ts';
import type { Corner, DeckPiece, DeckPost, HiddenPlace, Quest, Title } from './types.ts';

type Spot = readonly [x: number, y: number, z: number];

/** Where the parts of its model stand on it: `tools/models/place_drift.py` builds each about its own. */
export const DRIFT_SPOTS = {
  lamp: shapes.lamp as unknown as Spot,
  bell: shapes.bell as unknown as Spot,
  rack: shapes.rack as unknown as Spot,
  door: shapes.door as unknown as Spot,
} as const;

const ID = 'lantern-drift';
const ERRAND = 'one-street-long';

/**
 * The Lantern Drift: young jellies that take themselves for the street lamps of the drowned city,
 * and go east every night to meet the sun. With them goes a raft of eleven front doors and the
 * lamplighter whose street this was. Where it is follows from the hour and the number of the night
 * in a room, and from nothing else, so that a new version finds it where it was. By day it is nowhere.
 *
 * What no other place has is that one casts onto something: a bobber that comes down on a light
 * lies in other water than one between them, and a light that gave a fish is dim for a while.
 */
export const LANTERN_DRIFT: DriftRules = {
  id: ID,
  name: 'The Lantern Drift',
  note: 'Street lamps, without a street. They go east, and only at night.',
  rumour: 'A row of lights',
  radius: DRIFT_HALF,
  area: 'undertow',
  way: DRIFT_WAY,
  nights: 3,
  where: ['far in the west', 'south of home', 'far in the south-east'],
  comes: 20.5,
  goes: 5.5,
  warns: 60,
  waits: 60,
  waters: DRIFT_HALF,
  dark: 'drift-dark',
  lights: 'drift-lights',
  set: 'set-light',
  jellies: shapes.jellies as unknown as readonly Corner[],
  slots: shapes.slots as unknown as readonly Corner[],
  under: 1.5,
  dims: { jelly: 40, set: 60 },
  rack: { x: shapes.rack[0] ?? 0, z: shapes.rack[2] ?? 0, reach: 2 },
  words: {
    set: 'You set it down on the water. It wobbles, thinks about it, and comes along.',
    again: 'One light a night for each. Yours is out there already, and burns till dawn.',
    warns: 'The first lights are going pale. In a minute it is day, and there is no street by day.',
    boat: 'It is day. The street has gone, and you sit in your boat where it was.',
    shore: 'It is day. The street has gone. Somebody has rowed you ashore, and would not say who.',
    line: 'It is day, and the lights are out.',
  },
  body: {
    id: ID,
    name: 'The Lantern Drift',
    description: 'Eleven front doors, all of them shut.',
    fleet: 'odd',
    level: 1,
    places: 40,
    speed: 0,
    turn: 0,
    gather: 1,
    length: 8.8,
    beam: 8.8,
    helm: { x: 0, z: 2.4 },
    deck: shapes.deck as unknown as readonly DeckPiece[],
    posts: shapes.posts as unknown as readonly DeckPost[],
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
  },
  girths: [
    [0, 0, 4.4],
    [0, 1.9, 3.7],
    [0, -1.9, 3.7],
  ],
  climb: 3,
  ledge: shapes.ledge,
  hitches: [
    { side: 1, out: 0, bow: 2.8 },
    { side: -1, out: 0, bow: 2.8 },
    { side: 1, out: 5.6, bow: 1 },
    { side: -1, out: 5.6, bow: 1 },
    { side: 1, out: 11.2, bow: -1 },
    { side: -1, out: 11.2, bow: -1 },
  ],
  bell: { x: (shapes.bell[0] ?? 0) + 0.3, z: (shapes.bell[2] ?? 0) - 0.4, reach: 1.7 },
  people: [
    {
      id: 'lucan-tapers',
      name: 'Lucan Tapers',
      role: 'Lamplighter',
      area: 'open-sea',
      x: 1.1,
      y: 0.46,
      z: -1.4,
      turn: 150,
      reach: 2,
      greeting: 'Mind the step. It is a door.',
      lines: [
        'I lit the lamps of one street, down in the city. Then the city sank. The lamps never heard about it.',
        'Jellies, says the scholar. Well! They come on at dusk and go out at dawn. That is a lamp. I have a badge.',
        'Drop your bobber right on a light. Not beside it: ON it. The big ones sit under there and read.',
        'A light that has given up a fish goes dim for a bit. It is only sulking. Try the next one along.',
        'They go east, to be there when the sun comes up. Three nights across, and they have always just missed it.',
      ],
      after: {
        quest: ERRAND,
        line: 'Look at it. That is a street. I do not mind where it goes, so long as somebody lives on it.',
      },
      says: [
        {
          when: { friend: true },
          line: 'Two of you! That is two more lights. At eight I shall have to put up a sign with a name.',
        },
        {
          when: { weather: ['fog'] },
          greet: 'Who goes? Come in!',
          line: 'Fog is what a lamp is for. On a clear night, between us, we are only showing off.',
        },
      ],
    },
  ],
};

export const DRIFT_QUESTS: readonly Quest[] = [
  {
    id: ERRAND,
    name: 'One Street Long',
    kind: 'errand',
    giver: 'lucan-tapers',
    ask: [
      'There were sixty lamps in my street, and I am short of a good many. I cannot set them all by myself.',
      'Set one down for me. Then sit by it a while, as people used to. A lamp likes to be of use.',
    ],
    replies: [
      {
        say: 'Where do I get a light?',
        answer: 'Off the rack, at the back there. One a night. It costs nothing. It never did.',
      },
      {
        say: 'And if morning comes?',
        answer:
          'Then I see you off, to your boat or a dock, and we go on another night. I keep count.',
      },
    ],
    no: 'Then stay for the light. That is free as well.',
    steps: [
      {
        goal: 'Set a light down on the water',
        waiting: 'The rack with the spare lights is at the back of the raft.',
        task: { by: 'act', act: 'set-light', count: 1 },
      },
      {
        goal: 'Land 3 fish from under the lights',
        waiting:
          'Your bobber has to come down on a round light that is bright. One that gave a fish is dim for a bit.',
        task: { by: 'catch', count: 3, area: 'undertow', habitat: 'drift-lights' },
      },
      {
        goal: 'Land a fish by a light that was set down',
        waiting: 'Those that people set down are square, in a frame. They lie close by the raft.',
        task: { by: 'catch', count: 1, area: 'undertow', habitat: 'set-light' },
      },
      {
        goal: 'Tell Lucan Tapers that it is lit',
        task: {
          by: 'talk',
          person: 'lucan-tapers',
          lines: [
            'I saw. You sat there. Anybody going by would have said: look, somebody is in, on that street.',
            'I shall tell you what I never told the scholar. I know that they are jellies. I have known for years.',
            "But THEY do not. And they do it so well! Here, a lamplighter's wage. You have a street now.",
          ],
        },
      },
    ],
    prize: { coins: 9000, xp: 9500, bait: { id: 'silver-minnow', count: 16 } },
  },
];

export const DRIFT_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'post-for-the-floor',
    island: ID,
    on: ID,
    name: 'Post for the floor',
    hint: 'One of the doors that one walks on has a slot for letters.',
    label: 'Lift the flap',
    x: DRIFT_SPOTS.door[0],
    y: DRIFT_SPOTS.door[1],
    z: DRIFT_SPOTS.door[2],
    reach: 1.4,
    lines: [
      'You look through the letter box, straight down. A long way below, one window is lit.',
      'Somebody there looks up. Then an envelope comes up through the slot, quite dry. It says: "For the light."',
    ],
    prize: { coins: 5000, xp: 5200, bait: { id: 'silver-minnow', count: 12 } },
  },
];

export const DRIFT_TITLES: readonly Title[] = [
  { id: 'lit-till-dawn', name: 'Lit Till Dawn', earn: { by: 'quest', quest: ERRAND } },
];
