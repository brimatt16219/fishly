import { MOSS, onMoss } from '../maps/highMoss.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from '../types.ts';
import { FEN_AT, FLOOR, LANDING, LITTLE_BOAT, TOP_SHELF } from './fenInsides.ts';
import { inRoom } from './index.ts';

const round = (metres: number): number => Math.round(metres * 100) / 100;
const inFen = (x: number, z: number) => ({ x: round(FEN_AT.x + x), z: round(FEN_AT.z + z) });
const moss = (x: number, z: number) => {
  const spot = onMoss(x, z);
  return inFen(spot.x, spot.z);
};
/** Once the mist knows the player. */
const LET_IN = { quests: ['a-light-that-answers'] } as const;
/** Before the guest who sits alone on the garden wall, at the edge of the dance (`past.ts`). */
const GUEST = { x: 22.5, z: 21.9 } as const;

/** Who cuts the High Moss. */
export const MOSS_FOLK: readonly Townsperson[] = [
  {
    id: 'agnes',
    name: 'Agnes Turbary',
    role: 'Peat cutter',
    area: 'lanternquay',
    ...moss(-47.4, 1.7),
    y: MOSS.middle,
    turn: 70,
    reach: 2.2,
    greeting: 'Dry feet up here. Welcome.',
    lines: [
      'This is the one bit of Mistmere that never went under. It was wet already, and saw no need.',
      'A bog grows a thumb in a lifetime. I cut a spade in a minute. We both take the long view.',
      'The night the water came they all walked up here with their lamps. The lamps are still on the top.',
      'They will not light. I have tried. I think that they are waiting for somebody to get home.',
    ],
    after: {
      quest: 'put-by',
      line: 'Somebody has left the plate on the wall, wiped clean. I have not moved it. It looks right there.',
    },
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'More of the same, then.',
        line: 'It is raining on the bog. The bog has never once remarked on it. I admire that.',
      },
      {
        when: { done: 'see-them-home', days: 2 },
        line: 'There is a light on the top, and nobody lit it. I went up to make sure. I went up twice.',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: 'You have let {n} get away. The bog has never let anything get away. You two should talk.',
      },
    ],
  },
];

/** Who is in the kitchen while the bell rings. */
export const KITCHEN_FOLK: readonly Townsperson[] = [
  {
    id: 'nan',
    name: 'Nan',
    role: 'Nine, nearly ten',
    area: 'lanternquay',
    ...inRoom('drowned-kitchen', -1.2, 2.2),
    y: FLOOR,
    turn: 45,
    reach: 1.8,
    greeting: 'You came down the CHIMNEY.',
    lines: [
      'It is only supper. You can stay. People keep coming down the stair today, and then it is later.',
      'Mind the third step. It is always wet, and nobody will tell me why.',
    ],
    says: [
      {
        when: { friend: true },
        greet: 'There are TWO of you!',
        line: 'Did you both come down the chimney? I am not allowed down it any more. It is because of last time.',
      },
      {
        when: { done: 'the-house-under-the-kettle' },
        greet: 'It is you again!',
        line: 'I think I know you. I think you were here tomorrow.',
      },
      {
        when: { number: { of: 'landed', least: 100 } },
        line: 'Have you really caught {n} fish? I have caught one. I put it back, because it looked at me.',
      },
    ],
  },
];

export const FEN_TALE: readonly Quest[] = [
  {
    // What is put up on the shelf in the past is there now: the kitchen in both of its times.
    id: 'the-house-under-the-kettle',
    name: 'Under the Kettle',
    kind: 'chain',
    giver: 'posset',
    needs: LET_IN,
    ask: [
      'You know my kettle, on the stump of a chimney? Nobody lives under it. I have always said so.',
      'This morning I put my ear to it, and somebody down there was laying a table.',
      'There are rungs inside. I am the wrong shape for a chimney. You are not.',
    ],
    steps: [
      {
        goal: 'Climb down the chimney under the kettle',
        waiting:
          'It is the stump with my kettle on it, right behind me. Mind the soot, and mind the kettle.',
        task: {
          by: 'visit',
          ...inRoom('drowned-kitchen', 4.6, -3.9),
          reach: 2.6,
          reads: [
            'A landing, with a bed made up. A stair goes down from it, into water with a light in it.',
            'At the bottom, under all that water, the fire is in. That is why the kettle boils.',
          ],
        },
      },
      {
        goal: 'Land a fish from the flooded kitchen',
        waiting: 'A fire, UNDER the water? Then something is minding it. Put a line down and see.',
        task: {
          by: 'catch',
          count: 1,
          area: 'mistmere-within',
          habitat: 'flooded-kitchen',
        },
      },
      {
        goal: 'Ring the bell and see who is in the kitchen',
        waiting:
          'It was not a fish that laid the table. Ring the bell from down there. There is a chain for it.',
        task: {
          by: 'talk',
          person: 'nan',
          bell: 0,
          lines: [
            'Father says that the water comes tonight. We are to go up the Moss, and I may carry one thing.',
            'Mother says a lamp. But there is my boat. It is down there by the door, and it cannot swim yet.',
            'Things on the top shelf never get wet. Never ever. I cannot reach it. You could.',
          ],
        },
      },
      {
        goal: "Pick up Nan's boat from the kitchen floor",
        waiting:
          'By the door, is it? Then you have to be quick. The floor is only there for two minutes.',
        task: {
          by: 'find',
          label: 'Pick up the boat',
          model: 'little-boat',
          reach: 1.7,
          bell: 0,
          spots: [
            {
              id: 'boat',
              ...inRoom('drowned-kitchen', LITTLE_BOAT.x, LITTLE_BOAT.z),
              y: FLOOR,
              turn: 30,
            },
          ],
        },
      },
      {
        goal: 'Put it on the top shelf, while the bell rings',
        waiting: 'The top shelf, over the landing. In HER time, mind, and not in ours.',
        task: {
          by: 'find',
          label: 'Put it on the shelf',
          leaves: 'little-boat',
          reach: 1.9,
          bell: 0,
          spots: [
            {
              id: 'shelf',
              ...inRoom('drowned-kitchen', TOP_SHELF.x, TOP_SHELF.z),
              y: TOP_SHELF.y,
              turn: 80,
            },
          ],
          reads: ['On the tips of your toes it just goes on. Down in the kitchen somebody claps.'],
        },
      },
      {
        goal: 'Look on the top shelf when the bell is still',
        waiting: 'Then it has been on that shelf ever since. Three hundred years. Go and LOOK.',
        task: {
          by: 'find',
          label: 'Look on the shelf',
          reach: 1.9,
          still: true,
          spots: [
            {
              id: 'letter',
              ...inRoom('drowned-kitchen', TOP_SHELF.x, TOP_SHELF.z),
              y: TOP_SHELF.y,
            },
          ],
          reads: [
            'The boat has not moved. The dust on it is as thick as a finger. Under the sail there is a letter.',
            '"We went up the Moss, all of us, with all the lamps. Nobody got wet but the cat."',
            '"Thank you for minding my boat. You may sail it. NAN, aged nine, very nearly ten."',
          ],
        },
      },
      {
        goal: 'Tell Aunt Posset who laid the table',
        task: {
          by: 'talk',
          person: 'posset',
          lines: [
            "Nan! My grandmother's grandmother was a Nan. She had a boat that nobody was allowed to touch.",
            'All of them, dry. I have laid that sixth place my whole life, and never dared to ask who it was for.',
            'I shall leave the kettle on. And you had better sail that boat. She did say that you may.',
          ],
        },
      },
    ],
    prize: { coins: 3_600, xp: 2_600 },
    leaves: [
      {
        id: 'sailing',
        model: 'little-boat',
        variant: 1,
        ...inRoom('drowned-kitchen', -1.4, 3.9),
        y: 2.6,
        turn: 40,
      },
      {
        id: 'landing-lamp',
        model: 'nans-lamp',
        ...inRoom('drowned-kitchen', -4.5, 4.6),
        y: LANDING,
      },
    ],
  },
  {
    id: 'see-them-home',
    name: 'See Them Home',
    kind: 'errand',
    giver: 'wick',
    needs: LET_IN,
    ask: [
      'When the bell rings there is always one who cannot find the house. They stand about and look at the roofs.',
      'I would take them, but I am not allowed out in the olden days.',
      'You have to hold their hand and listen. They never say WHICH house. They say what it is like.',
    ],
    steps: [
      {
        goal: 'See somebody home, and fish by their light',
        waiting:
          'Ring the bell, and look for somebody with a lamp who stands still. When they are in, the window stays lit.',
        task: { by: 'catch', count: 2, area: 'mistmere-within', habitat: 'homelight' },
      },
      {
        goal: 'Tell Wick that they got home',
        task: {
          by: 'talk',
          person: 'wick',
          lines: [
            'I SAW it. The bell stopped and everything went, and that one window stayed on, all by itself.',
            'And there is a lamp lit up on the Moss! I never lit that. I would remember. That is a lot of steps.',
            'There are eight lamps up there. I counted. How many houses did you say there were?',
          ],
        },
      },
    ],
    prize: { coins: 2_400, xp: 1_600, bait: { id: 'glow-grub', count: 15 } },
  },
  {
    id: 'put-by',
    name: 'Put By',
    kind: 'errand',
    giver: 'agnes',
    needs: LET_IN,
    ask: [
      'We put things by in the Moss. It keeps them. Butter, boots, my uncle Turlough, for a week, by accident.',
      "Behind the low cut is my great-gran's larder, with a wedding cake in it. They never got as far as the cake.",
      'It seems a pity. Cut a slice, would you? Somebody at that wedding must still be hungry.',
    ],
    steps: [
      {
        goal: 'Find the cake, inside the High Moss',
        waiting:
          'One step down from here, in the face of the peat. Look for where the moss is too bright.',
        task: {
          by: 'find',
          label: 'Cut a slice',
          reach: 1.8,
          spots: [{ id: 'cake', ...inRoom('cold-larder', 0.4, -1.3), y: FLOOR }],
          reads: [
            'Three tiers, a sugar bride and a sugar groom, and not a crumb of it gone off. You try the edge.',
            'It is delicious. It is about three hundred years old. You wrap a slice in moss, to be safe.',
          ],
        },
      },
      {
        goal: 'Give it to the guest on the garden wall',
        waiting:
          'There is one who sits on the garden wall by the Green and does not dance. Take it to that one.',
        task: {
          by: 'find',
          label: 'Offer the slice',
          leaves: 'cake-plate',
          reach: 2.4,
          bell: 0,
          spots: [{ id: 'guest', ...inFen(GUEST.x, GUEST.z), y: 0.62, turn: 30 }],
          reads: [
            '"Is it over?" says the guest. You hold out the plate. They look at it for a long time.',
            '"Oh," they say. "There is CAKE. Then it has hardly begun."',
          ],
        },
      },
      {
        goal: 'Tell Agnes Turbary who had the slice',
        task: {
          by: 'talk',
          person: 'agnes',
          lines: [
            'The one with the wet hem? Great-gran always said that one was asked, and nobody thought to save a piece.',
            'Well. It is saved now. Have some butter. Go on. It is only from my gran.',
          ],
        },
      },
    ],
    prize: { coins: 2_600, xp: 1_700, bait: { id: 'goldleaf-minnow', count: 4 } },
  },
];

/** What nothing points to behind the doors of the Fen and on its Moss (`hidden.ts`). */
export const FEN_WITHIN_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'cold-larder',
    island: 'mistmere-fen',
    name: 'The cold larder',
    hint: 'Where they cut the peat, somebody has cut a little farther.',
    ...inRoom('cold-larder', 0, 0.6),
    y: FLOOR,
    reach: 2.2,
    lines: [
      'Butter, boots, and a cake with a bride on it. The Moss keeps whatever it is given.',
      'On the barrel is a label, in a careful hand: "For the winter." It does not say which.',
    ],
    prize: { coins: 900, xp: 400 },
  },
  {
    id: 'looked-back',
    island: 'mistmere-fen',
    name: 'Where they looked back',
    hint: 'They took the lamps up as far as there was any up to go.',
    ...moss(-47.4, -13.2),
    y: MOSS.top,
    reach: 1.7,
    lines: [
      'Eight lamps in a row, one for each roof down there. This is where they stood, and turned round.',
      'The moss in front of them is worn quite flat. They must have stood here for a good while.',
    ],
    prize: { coins: 600, xp: 600 },
  },
  {
    id: 'the-count',
    island: 'mistmere-fen',
    name: 'The count',
    hint: 'Under the bell, the wrong way up, somebody is counting.',
    label: 'Listen',
    ...inRoom('second-bell', -5.6, 0.2),
    y: FLOOR,
    reach: 1.9,
    lines: [
      'A voice, a long way under the bell, and in no hurry. One. Two. Three. It is how one counts beds.',
      'Six. Seven. It waits there, as if for somebody who is still up. Then it begins again.',
      'Eight pegs are let into the floor, and one of them has never held anything. Over them is cut: SILERE.',
    ],
    prize: { coins: 1_500, xp: 1_500 },
  },
  {
    id: 'up-stool',
    island: 'mistmere-fen',
    name: 'The stool in the tower',
    hint: 'A good place to sit, if you do not think about it.',
    label: 'Sit down',
    ...inRoom('second-bell', 5.6, 1.2),
    y: FLOOR,
    reach: 1.7,
    leads: inFen(30.6, 19.4),
    lines: [
      'You sit down. It takes you a moment to see that the stool is on the ceiling, and that so are you.',
      'You fall up, out of the pool and onto the quay, and stand there and drip, the right way round.',
    ],
  },
];

export const FEN_WITHIN_TITLES: readonly Title[] = [
  { id: 'right-way-up', name: 'Right Way Up', earn: { by: 'places', ids: ['up-stool'] } },
  { id: 'sees-you-home', name: 'Sees You Home', earn: { by: 'homes', count: 8 } },
];
