import { LAWN } from '../maps/rows.ts';
import { DULLSTONE_AT } from '../places/dullstone.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { FLAT_ONE, GEODE_FLOOR } from './geode.ts';
import { inRoom } from './index.ts';

/**
 * Who is at Dullstone: a man who writes down plain stones, and is very careful never to
 * look into the crack of this one, and a woman inside it, who has not told him.
 */
const area = 'lanternquay' as const;
const inGeode = (x: number, z: number) => ({ area, ...inRoom('geode', x, z), y: GEODE_FLOOR });
const TALE = 'nothing-to-remark';

export const GEODE_FOLK: readonly Townsperson[] = [
  {
    id: 'drabble',
    name: 'Edmund Drabble',
    role: 'Society for Plain Stones',
    area,
    x: DULLSTONE_AT.x - 4,
    y: LAWN,
    z: DULLSTONE_AT.z + 5,
    turn: 15,
    reach: 2.3,
    greeting: 'Good day. Nothing to see.',
    lines: [
      'Grey. Round. I come back to it every year, and every year it is just as I left it.',
      'People go to Coral Steps to look at stones. With colours. I should not sleep.',
      'It rang this morning. I have put it down as wind.',
      'The Society has nineteen members. We meet once a year, and nobody shows any pictures.',
    ],
    after: {
      quest: TALE,
      line: 'Gently, with the hammer. There are seams in here, and in four caves under the old islands. I have not looked.',
    },
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'It goes a darker grey in the rain. I look away.',
      },
      { when: { weather: ['wind'] }, line: 'There. Wind. You heard it ring? Wind.' },
      {
        when: { time: ['night'] },
        line: 'There is light in the crack, at night. I sit with my back to it.',
      },
    ],
  },
  {
    id: 'oriel',
    name: 'Oriel Quoin',
    role: 'Cuts stones',
    ...inGeode(-6.4, 6.4),
    turn: 130,
    reach: 2.3,
    greeting: 'Mind your voice. It answers.',
    lines: [
      'Tap one, any one. The light runs on to whichever it is looking at, and then it looks the other way.',
      'Three points hang over the pool: violet, amber, green. Each brings up its own. In the dark it is all grey.',
      'Tap the ones by the door and it has a long way to go. A light that has come far stays longer.',
      'He is still out there? I ring it every morning, so that he knows. He writes it down as wind.',
    ],
    after: {
      quest: TALE,
      line: 'He gave you his hammer? Then he knows. Tap the seams with it, once a day. They grow back overnight.',
    },
    says: [
      {
        when: { friend: true },
        line: 'One to tap and one to fish. You will find out which of you is the patient one.',
      },
      {
        when: { been: 'the-flat-one' },
        line: 'You found it. The real one fell in the pool, nine years ago. Nobody has noticed but you and the pool.',
      },
      {
        when: { carrying: { fish: 'the-flawless' } },
        line: 'Turn it. Slower. There, behind the left gill. Now it knows that I know.',
      },
    ],
  },
];

export const GEODE_QUESTS: readonly Quest[] = [
  {
    id: TALE,
    name: 'Nothing to Remark',
    kind: 'errand',
    giver: 'drabble',
    ask: [
      'Card 4,112. Dullstone. Grey, round, cracked. The plainest stone in the sea, and I have sat by the others.',
      'Only the crack has no entry. The rules say that somebody must look in. I had rather that it was not I.',
    ],
    replies: [
      {
        say: 'What are you afraid of?',
        answer: 'Colours. (He says it very quietly, so that the stone does not hear.)',
      },
      {
        say: 'I am sure that it is quite dull.',
        answer: 'Thank you. That is the kindest thing that anybody has said to me here.',
      },
    ],
    no: 'No. Quite. One does not have to look into everything.',
    steps: [
      {
        goal: 'Look into the crack',
        waiting: 'The crack is in the front. Round the edges it is grey. I have not gone further.',
        task: {
          by: 'visit',
          ...inRoom('geode', 0, 5.6),
          reach: 2.6,
          reads: [
            'It is violet from the floor to the roof, and it goes on being violet wherever you look.',
            'You breathe out. All of it says the same thing back, a little higher.',
          ],
        },
      },
      {
        goal: 'Talk to Oriel Quoin',
        waiting: 'There is somebody in it? With a chair? Oh dear. Do ask what they are doing.',
        task: {
          by: 'talk',
          person: 'oriel',
          lines: [
            'From Edmund? He has sat out there for eleven summers, and he has never once put his head in.',
            'Then he must have something to write down. Fish it out of the light. Violet first, and then green.',
            'Tap a crystal and see where the light goes. If it goes wrong, tap again: they look the other way now.',
          ],
        },
      },
      {
        goal: 'Land a fish by violet light',
        waiting:
          'Violet. (He shuts his eyes.) Which one brings it I cannot tell you. Do ask inside.',
        task: { by: 'catch', count: 1, area: 'far-isles', habitat: 'pool-by-violet' },
      },
      {
        goal: 'Land a fish by green light',
        waiting: 'Green as well? At the back, I suppose. It is always at the back.',
        task: { by: 'catch', count: 1, area: 'far-isles', habitat: 'pool-by-green' },
      },
      {
        goal: 'Ask Oriel what to tell him',
        waiting: 'Well? Is it grey? You may take your time.',
        task: {
          by: 'talk',
          person: 'oriel',
          lines: [
            'Tell him the truth, of course. Every stone here is grey, until somebody brings a light.',
            'And if he goes pale, tell him that it is the same with all the others on his cards.',
          ],
        },
      },
      {
        goal: 'Tell Edmund Drabble about the crack',
        task: {
          by: 'talk',
          person: 'drabble',
          lines: [
            'Grey, until somebody brings a light. Yes. I think that I have always known. All four thousand of them.',
            '(He writes for a long time, and lets you see the card.) "Grey. Round. Cracked. Nothing to remark."',
            "Take the Society's hammer. It is for proving that there is nothing in a stone. I had better not use it now.",
          ],
        },
      },
    ],
    prize: { coins: 6200, xp: 6200, bait: { id: 'silver-minnow', count: 16 } },
  },
];

export const GEODE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-flat-one',
    island: 'dullstone',
    name: 'The flat one',
    hint: 'All of it rings true but one, and that one is glass.',
    label: 'Flick it with a finger',
    ...inRoom('geode', FLAT_ONE.x - 1.1, FLAT_ONE.z + 0.5),
    y: GEODE_FLOOR,
    reach: 1.6,
    lines: [
      'It goes "clunk". It is the foot of a wine glass, set into the floor with great care, and polished.',
      'Under it is scratched, very small: Sorry. I shall find the right one. O. Q.',
    ],
    prize: { coins: 2600, xp: 2400, bait: { id: 'silver-minnow', count: 12 } },
  },
  {
    id: 'the-back-of-it',
    island: 'dullstone',
    name: 'The back of Dullstone',
    hint: 'Somebody walked all the way round it, to be quite sure.',
    label: 'Look at the back of it',
    x: DULLSTONE_AT.x + 1.4,
    y: LAWN,
    z: DULLSTONE_AT.z - 10.7,
    reach: 1.7,
    lines: [
      'It is grey here as well. Somebody has chalked a small tick on it, and the year, eleven times.',
      'Beside the last tick stands: "Still." And under that, in green pencil: "Come in, Edmund."',
    ],
    prize: { coins: 1800, xp: 1800 },
  },
];
