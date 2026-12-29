import { at } from './maps/quayPlaces.ts';
import { LAWN } from './maps/rows.ts';
import { QUAY_WATER } from './passengers.ts';
import type { Quest, Title, Townsperson } from './types.ts';

/**
 * Posthaste, a snail and an explorer (task 5.105): the hero who comes home with one. He left the
 * well of Lanternquay eleven years ago and has got eight steps. One takes him across the sea and
 * back, and then he finds out what he has had on his back all along. From the end of his tale on
 * he is an animal of the player's own (`pets.ts`), and nobody meets him on the green any more.
 */
export const POSTHASTE_QUEST = 'the-voyage-of-posthaste';

const HOME = { x: -2.6, y: LAWN, z: 27, turn: 20 } as const;
const WELL = { ...at.well(1.9, -0.8), y: LAWN, turn: -60 } as const;
/** On the sand of Gullwing Bar, three steps from the landing. */
const NEW_WORLD = { x: -145, y: 0.55, z: 219.6, turn: 40 } as const;

export const POSTHASTE: readonly Townsperson[] = [
  {
    id: 'posthaste',
    name: 'Posthaste',
    role: 'Explorer',
    area: 'lanternquay',
    ...HOME,
    travels: true,
    gone: POSTHASTE_QUEST,
    reach: 2.2,
    neck: 0.3,
    greeting: 'Make way!',
    lines: [
      'You see before you Posthaste, the explorer. Do not be alarmed. I am going at full speed.',
      'I left the well eleven years ago. I have never once looked back. It takes me a day to turn round.',
      'I have crossed the Great Lawn from end to end. Nobody had done it before. They stepped over it.',
      'I travel light. I have no house, no roof, nothing. An explorer sleeps where he stands.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'My weather!',
        line: 'NOW we are making way. Did you see that? A whole blade of grass. I passed it.',
      },
      {
        when: { weather: ['clear'], time: ['day'] },
        line: 'The desert. I was warned of it. I have had to stop by day, and it has cost me four years.',
      },
      {
        when: { time: ['night'] },
        line: 'I steer by the stars. They go faster than I do. I try not to take it personally.',
      },
    ],
  },
];

export const POSTHASTE_QUESTS: readonly Quest[] = [
  {
    id: POSTHASTE_QUEST,
    name: 'The Voyage of Posthaste',
    kind: 'errand',
    giver: 'posthaste',
    needs: { level: 10 },
    soon: 'You have the boots for it, but not yet the sea legs. Come back at level 10. I shall not be far.',
    ask: [
      'I have done the land. Now for the sea. I have a plan, a flag and great courage. I lack a boat.',
      'You take me across. I discover what is there. We share the fame, though I shall do most of the talking.',
    ],
    replies: [
      {
        say: 'What do you want to discover?',
        answer:
          'I shall know when I have. That is how it is done. If one knew before, it would be shopping.',
      },
      {
        say: 'You are a snail.',
        answer: 'I am an EXPLORER. You are thinking of somebody slower.',
      },
    ],
    no: 'Then I go on foot. Tell the sea to wait.',
    off: 'I shall catch you up!',
    steps: [
      {
        goal: 'Show Posthaste a monster of the deep',
        waiting:
          'One must know what is down there. Bring me something Uncommon, or worse. I shall stand here.',
        task: {
          by: 'show',
          person: 'posthaste',
          wants: { rarity: 'uncommon' },
          lines: [
            '(He goes in. After a while he comes out again.) It has a FACE. Nobody had said that they have faces.',
            'I was not afraid. I had something to do indoors. Now bring the boat, before I think about it.',
          ],
          wrong: 'I have met that one. We nodded. I want a monster: Uncommon, at the least.',
        },
      },
      {
        goal: 'Take Posthaste along by boat',
        waiting: 'I am packed. I have been packed for eleven years. Bring the boat in.',
        task: {
          by: 'ride',
          person: 'posthaste',
          from: HOME,
          to: { x: -148, z: 230.6, reach: 16 },
          aboard: 'Take Posthaste to Gullwing Bar',
          fast: 'We have overtaken a bird. Put it BACK.',
          says: [
            {
              at: 0.02,
              line: 'Farewell, old world! ... It is still there. ... It is still there. ... Farewell!',
            },
            {
              at: 0.25,
              line: 'I have left nothing behind. No house, no roof. The wind whistles round my bare back. Something does.',
            },
            {
              at: 0.5,
              line: 'They told me that the sea was wide. That is not so. It is LONG. They had looked at it from the side.',
            },
            {
              at: 0.85,
              line: 'LAND! I saw it first. Write down that I saw it first. You had your eyes shut, write that too.',
            },
          ],
          reads: [
            'He goes ashore over the anchor rope. It takes a while. You look the other way, as he has asked you to.',
            '"I name this place Posthaste Land," he says to a crab. The crab goes off to tell somebody.',
          ],
        },
      },
      {
        goal: 'Stand guard while Posthaste crosses the island',
        waiting:
          'I shall cross it from this shell to that one. Stand by me, and keep still. The ground must not shake.',
        stands: [{ person: 'posthaste', ...NEW_WORLD }],
        task: {
          by: 'still',
          x: NEW_WORLD.x,
          z: NEW_WORLD.z,
          reach: 2.6,
          seconds: 20,
          reads: [
            'From this shell to that one: a hand and a half. He has done it. There are two gulls who saw it.',
            'He plants a flag: a blade of grass. "It is only that nobody is here whom I could tell," he says.',
          ],
        },
      },
      {
        goal: 'Bow to the flag of Posthaste Land',
        waiting:
          'Now there ought to be a ceremony. I would bow myself, but from down here it does not show.',
        stands: [{ person: 'posthaste', ...NEW_WORLD }],
        task: {
          by: 'emote',
          emote: 'bow',
          x: NEW_WORLD.x,
          z: NEW_WORLD.z,
          reach: 3.2,
          reads: [
            'You bow to a blade of grass. It bows too, for there is some wind. Nobody laughs. It was rather fine.',
            '"And now home," says Posthaste. "One has not been anywhere until one has been back."',
          ],
        },
      },
      {
        goal: 'Take Posthaste home by boat',
        waiting:
          'Home. The well, if you please. I shall be a legend there. I practise the face for it already.',
        task: {
          by: 'ride',
          person: 'posthaste',
          from: NEW_WORLD,
          to: QUAY_WATER,
          aboard: 'Take Posthaste home to Lanternquay',
          fast: 'Slower. I am still in the middle of the way out.',
          says: [
            {
              at: 0.03,
              line: 'I have left them the flag. In a hundred years there will be a town, and it will want to know who I was.',
            },
            {
              at: 0.35,
              line: 'It is a hole in the third stone of the well. Small, a little damp. I have thought of it now and then.',
            },
            {
              at: 0.7,
              line: 'Daily. I have thought of it daily. You need not write that down.',
            },
          ],
          reads: [
            'He wants to be carried the last bit, "so as not to keep people waiting". You set him down by the well.',
          ],
        },
      },
      {
        goal: 'Go to Posthaste by the well',
        waiting: 'I am looking at it. Give me a moment.',
        stands: [{ person: 'posthaste', ...WELL }],
        task: {
          by: 'talk',
          person: 'posthaste',
          lines: [
            'It is let. To a beetle. There are CURTAINS. ... He was very civil. He asked where I lived now.',
            'I said: nowhere. He looked past me, up, and said: "And what is that?" (He turns round. It turns with him.)',
            'That is a house. That is a HOUSE. It has a roof. Has it been there the whole time? Did you KNOW?',
            'Then I have never been away from home for a day. I am the worst explorer there is. ... Or the best.',
            'It would travel well, I think. Is there room aboard, for one hero, with his own roof?',
          ],
          replies: [
            {
              say: 'There is room.',
              answer: 'Then I shall run ahead. You will catch up with me at the gate.',
            },
            {
              say: 'How big is the house?',
              answer: 'I do not know. I have only ever seen the inside, and took it for the dark.',
            },
          ],
        },
      },
    ],
    prize: { coins: 520, xp: 620 },
  },
];

export const POSTHASTE_TITLES: readonly Title[] = [
  {
    id: 'crew-of-the-snail',
    name: 'Of the Snail Expedition',
    earn: { by: 'quest', quest: POSTHASTE_QUEST },
  },
];
