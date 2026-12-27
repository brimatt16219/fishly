import { ENOUGH } from '../enough.ts';
import { ENOUGH_GROUND, ENOUGH_SPOTS } from '../insides/enoughInside.ts';
import { inRoom } from '../insides/index.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from '../types.ts';

/** The one man on Enough (task 5.123.2), who has been rich for forty years, and what he would like. */
const POTATO = 'one-potato';
const { room } = ENOUGH;
const { lionel, patch, cow, well, heap } = ENOUGH_SPOTS;
const area = 'lanternquay' as const;
const at = ({ x, z }: { x: number; z: number }, dx = 0, dz = 0) => inRoom(room, x + dx, z + dz);

export const ENOUGH_FOLK: readonly Townsperson[] = [
  {
    id: 'lionel-plenty',
    name: 'Lionel Plenty',
    role: 'Has everything',
    area,
    ...at(lionel),
    y: ENOUGH_GROUND,
    turn: 10,
    reach: 2.3,
    greeting: 'Is that MUD on your boots? May I look at it?',
    lines: [
      'Forty years rich. The first afternoon was very nice.',
      'Take what you want. It is all gold. The haze has it off you again on the way out, so nobody minds.',
      'The scales only go down for something plain. I built them myself. I wanted to know I was not imagining it.',
      'Gold grass does not grow. I mow it anyway. One has to have something for Thursdays.',
      'Round the back, past the well, the water is just water. I go there on my birthday.',
      'I drew the map in five corners so that nobody would come for the gold. By the fifth you no longer want it.',
    ],
    after: {
      quest: POTATO,
      line: 'It has a leaf. A green one! I have told the cow. She took it very well.',
    },
    says: [
      {
        when: { carrying: { fish: 'quite-enough' } },
        line: 'Oh. You have one with you. No, do not hold it up. Let me just know that it is there.',
      },
      {
        when: { carrying: { fish: 'grey-comfort' } },
        line: 'Is that one GREY? All the way round? You lucky, lucky person.',
      },
      {
        when: { friend: true },
        line: 'Two of you! I shall have to find the other chair. It is gold. I am so sorry.',
      },
    ],
  },
];

export const ENOUGH_QUESTS: readonly Quest[] = [
  {
    id: POTATO,
    name: 'One Potato',
    kind: 'errand',
    giver: 'lionel-plenty',
    ask: [
      'You came all this way, and I have nothing to offer you but gold. I am so ashamed.',
      'I have thought about it for forty years, and I would give any of it, or all of it, for a potato.',
    ],
    replies: [
      {
        say: 'Why did you never sail out for one?',
        answer:
          'My boat is gold. It is a very good likeness of a boat. I can show you where it went down.',
      },
      {
        say: 'What will you give me for it?',
        answer: 'Anything you like! No? No. You have seen the grass. I shall think of something.',
      },
    ],
    no: 'No, no. Of course. A person does not simply give away a potato.',
    steps: [
      {
        goal: 'Weigh 3 plain fish on the gold scales',
        waiting:
          'So that I see you know plain from fancy. The scales by the jetty. Common ones, please, the commoner the better.',
        task: { by: 'act', act: 'weigh', count: 3 },
      },
      {
        goal: 'Ask a cook for a potato',
        waiting:
          'There must be a cook somewhere who has one over. One who feeds everybody would never miss it.',
        task: {
          by: 'talk',
          person: 'otis-dumpling',
          lines: [
            'A potato? For a man who has everything? Then he has not got a cook, or he would have a potato.',
            'Here. It is the last but one. It has an eye on it already, so tell him not to eat all of it.',
          ],
        },
      },
      {
        goal: 'Put half the potato into the only earth on Enough',
        waiting:
          'Have you got it with you? Do not show me yet. There is some earth under glass behind my house. Half in there. I could not watch.',
        task: {
          by: 'visit',
          ...at(patch, 0, 1.2),
          reach: 1.7,
          reads: [
            'You lift the glass. It is a square of ordinary earth. It smells of rain, and of being called in for supper.',
            'The half with the eye goes in. You pat it down. There is mud on your hands now, the only mud for miles.',
          ],
        },
      },
      {
        goal: 'Land a plain fish behind the island, to go with the other half',
        waiting: 'Behind the house, where the water is only water. Anything that is not gold.',
        task: { by: 'catch', count: 1, area: ENOUGH.area, habitat: 'plain-water' },
      },
      {
        goal: 'Bring Lionel Plenty his supper',
        task: {
          by: 'talk',
          person: 'lionel-plenty',
          lines: [
            'It is brown. And it is warm. You did not even put it on a gold plate. You put it on your HAND.',
            '(He eats very slowly, and says nothing at all, and neither do you, and it takes until it is finished.)',
            'There. That was enough. Now this is what I had in my pockets on the day I came. It is real, I am afraid.',
          ],
        },
      },
    ],
    prize: { coins: 10_000, xp: 12_000, bait: { id: 'silver-minnow', count: 20 } },
  },
];

export const ENOUGH_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'behind-the-gold-ear',
    island: 'moon-basin',
    name: 'She is not gold',
    hint: 'On an island of gold stands a cow. Has anybody asked the cow?',
    label: 'Look behind her ear',
    ...at(cow),
    y: ENOUGH_GROUND,
    reach: 2.4,
    lines: [
      'Behind the left ear the paint has come off. Under it she is brown, and warm, and she looks at you.',
      'She has known for years. She did not like to tell him. She pushes something towards you with her nose.',
    ],
    prize: { coins: 4_500, xp: 5_000, bait: { id: 'glow-grub', count: 14 } },
  },
  {
    id: 'the-well-of-enough',
    island: 'moon-basin',
    name: 'The well gives it back',
    hint: 'There is a well on Enough. People throw gold in. It has opinions about that.',
    label: 'Throw nothing in',
    ...at(well),
    y: ENOUGH_GROUND,
    reach: 2.2,
    lines: [
      'You stand at the well and wish for nothing. For a moment there is no sound at all down there.',
      'Then something comes flying UP, and lands by your boots. "Thank you," says the well. "At last."',
    ],
    prize: { coins: 4_500, xp: 5_000, bait: { id: 'eel-strip', count: 14 } },
  },
  {
    id: 'the-heap-behind-the-house',
    island: 'moon-basin',
    name: 'What he keeps',
    hint: 'A rich man on Enough has a treasure, and he keeps it behind the house, where nobody would take it for one.',
    label: 'Look at the heap',
    ...at(heap),
    y: ENOUGH_GROUND,
    reach: 2,
    lines: [
      'Pebbles, bits of string, a cork, half a brick. Every one of them has been dusted, and has a number.',
      'Number one is a grey button. "Hers," it says, and nothing more. You put it back just as it lay.',
      'By the wall lies a parcel for "whoever put it back".',
    ],
    prize: { coins: 5_000, xp: 5_200, bait: { id: 'silver-minnow', count: 14 } },
  },
];

export const ENOUGH_TITLES: readonly Title[] = [
  { id: 'had-a-potato', name: 'Who Had a Potato', earn: { by: 'quest', quest: POTATO } },
];
