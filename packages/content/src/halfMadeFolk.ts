import { HALF_MADE } from './halfMade.ts';
import { LAWN } from './maps/rows.ts';
import { HALF_AT, HALF_SPOTS } from './places/halfMadeIsland.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from './types.ts';

/**
 * Who has to do with the Half-Made Island (task 5.117.4): the surveyor, who has measured
 * everything twice and finished nothing, and the cook, who feeds whoever is building.
 */
const HANDS = 'many-hands';
const area = 'lanternquay' as const;
const here = (x: number, z: number) => ({ x: HALF_AT.x + x, z: HALF_AT.z + z });
const [plank, , pot] = HALF_MADE.stations;

export const HALF_MADE_FOLK: readonly Townsperson[] = [
  {
    id: 'lavinia-almost',
    name: 'Lavinia Almost',
    role: 'Surveyor',
    area,
    ...here(1.2, 6),
    y: LAWN,
    turn: 20,
    reach: 2.3,
    greeting: 'Hold this end. No, the other.',
    lines: [
      'There is a plan on the nail. Everybody in every sea is building it, and none of them has met the others.',
      'Planks on the stack, twine on the post, a fish for the cook. A dozen strokes a day and no more. I am strict.',
      'What is finished goes off to where it belongs, and there it stays. For good. Then I hang up the next.',
      'The west is only drawn so far, the middle is nailed, and the east is painted. The fish have noticed.',
      'If nobody comes for a week, we get on by ourselves. Slowly. Nothing is ever taken down again.',
    ],
    after: {
      quest: HANDS,
      line: 'I have rubbed out "nobody" on my list of helpers. There was a mark left, so I drew a hat on it. It is you.',
    },
    says: [
      {
        when: { friend: true },
        line: 'Two! Then somebody can hold the string while the other says "left a bit".',
      },
      {
        when: { carrying: { fish: 'spirit-level' } },
        line: 'You have a Spirit Level with you? Set it down here a moment. Hm. So it is the SEA that is crooked.',
      },
    ],
  },
  {
    id: 'otis-dumpling',
    name: 'Otis Dumpling',
    role: 'Cook to the works',
    area,
    ...here(12.2, 4.2),
    y: LAWN,
    turn: 300,
    reach: 2.2,
    greeting: 'Soup! Nearly.',
    lines: [
      'Any fish will do, so long as it is small and you do not miss it. I never take one that somebody loves.',
      'It is the same soup since the first day. It has only been added to. It is the oldest thing on the island.',
      'Whoever has done a whole day of work gets a bowl. That is the only rule in my kitchen. That, and wet paint.',
      'I cook for people I shall never see. A plank comes from far away, and I think: extra dumpling.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain! Good. It was a little salty.',
      },
      {
        when: { friend: true },
        line: 'Two bowls, then. One spoon. You will have to take turns, or be very good friends.',
      },
    ],
  },
];

export const HALF_MADE_QUESTS: readonly Quest[] = [
  {
    id: HANDS,
    name: 'Many Hands',
    kind: 'errand',
    giver: 'lavinia-almost',
    ask: [
      'Are you anybody? Good. Anybody is exactly who I am looking for. This is being built by anybody.',
      'Fish at both ends, so that you know what we have. Then put something in: a plank, a rope or a fish.',
    ],
    replies: [
      {
        say: 'What am I building?',
        answer: 'It is on the nail over there. It changes when it is done. I only hold the string.',
      },
      {
        say: 'What if I have nothing to give?',
        answer:
          'Then fish until you have. The cook takes the smallest there are, and says thank you to them.',
      },
    ],
    no: 'Then you are nobody, and I have plenty of those. Come back when you are anybody.',
    steps: [
      {
        goal: 'Land 2 fish off the drawn end',
        waiting: 'The west side, where there is only pencil. Stand at its shore and cast out.',
        task: { by: 'catch', count: 2, area: 'midway-isles', habitat: 'drawn-end' },
      },
      {
        goal: 'Land a fish off the painted end',
        waiting: 'The east side, past the house. Mind the paint.',
        task: { by: 'catch', count: 1, area: 'midway-isles', habitat: 'painted-end' },
      },
      {
        goal: 'Put 3 strokes into the work',
        waiting:
          'Small fish go into the pot, Sea Oak on the stack, Tarred Twine on the post. Parts count for two.',
        task: { by: 'act', act: 'build', count: 3 },
      },
      {
        goal: 'Read the plan on the nail',
        waiting: 'The board near the dock, with the plan on it.',
        task: {
          by: 'visit',
          ...here(HALF_SPOTS.nail.x, HALF_SPOTS.nail.z),
          reach: 2.4,
          reads: [
            'The plan has been folded so often that it has mended itself. Names are not asked for, it says.',
            'All along the edge are thumbs, in pencil, in tar and in soup. The last one is still wet. It is yours.',
          ],
        },
      },
      {
        goal: 'Tell Lavinia Almost that it is in',
        task: {
          by: 'talk',
          person: 'lavinia-almost',
          lines: [
            'It is in? Show me. Yes. That one is yours, and the one beside it came from a sea that I cannot pronounce.',
            'I used to do this alone, you know. It was very straight. It was also never any bigger than I am.',
            'Here. And do not come back too soon. Tomorrow is early enough. It will still be half made.',
          ],
        },
      },
    ],
    prize: { coins: 1500, xp: 1700, bait: { id: 'silver-minnow', count: 10 } },
  },
];

export const HALF_MADE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-drawn-door',
    island: HALF_MADE.place,
    name: 'Somebody was in',
    hint: 'A door that is only drawn. Nobody has thought of knocking.',
    label: 'Knock on the drawing',
    ...here(HALF_SPOTS.door.x, HALF_SPOTS.door.z),
    y: LAWN,
    reach: 2,
    lines: [
      'It sounds like paper. Then, from a long way in, somebody says: "Not yet! Come when I have walls!"',
      'A purse is pushed out under the door. It is drawn as well, but the coins in it are not.',
    ],
    prize: { coins: 1200, xp: 1200, bait: { id: 'glow-grub', count: 10 } },
  },
];

export const HALF_MADE_TITLES: readonly Title[] = [
  { id: 'anybody', name: 'Anybody', earn: { by: 'quest', quest: HANDS } },
];

/** Where a step that asks for something to be laid down leads: to the pot, which takes what everybody has. */
export const BUILD_AT = pot ?? plank ?? HALF_MADE.nail;
