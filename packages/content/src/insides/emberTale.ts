import type { HiddenPlace, Quest, Title, Townsperson } from '../types.ts';
import { BONES, FLOOR, onHim, WHORL } from './emberInsides.ts';
import { inRoom } from './index.ts';

/** The tops of the Caldera, as `maps/emberjawCaldera.ts` has them: they cannot be read from there without a circle. */
const [JAW, FACE] = [2.2, 4.8];

/** The two people who look after the head of the giant. */
export const EAR_FOLK: readonly Townsperson[] = [
  {
    id: 'winifred',
    name: 'Winifred Lobb',
    role: 'Ear keeper',
    area: 'lanternquay',
    ...inRoom('his-ear', -2.8, 5),
    y: FLOOR,
    turn: 20,
    reach: 2.2,
    greeting: 'No need to shout.',
    lines: [
      'This is the sea he lay down in. It ran in when he put his head on the pillow, and it has never run out.',
      'Up on the whorl there is a horn. Say a word into that, softly, and he will dream of it.',
      'Then go round to his eye, on the same side. You can tell by the light under the lid when he has begun.',
      'He dreams for about five minutes. The last of it is the best of it. It always is.',
    ],
    after: {
      quest: 'in-one-ear',
      line: 'I say good night to him myself now, on my way home. He always asks. I always say: soon.',
    },
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'That was not me.',
        line: 'He hears the thunder too. He takes it for his stomach, and I have never put him right.',
      },
      {
        when: { time: ['night'] },
        greet: 'Good evening. Quietly.',
        line: 'He listens best at night, and so do I. We sit here and listen to each other.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'I hear that they have a bell in Mistmere. I do hear it. On a still night it is really quite good.',
      },
    ],
  },
  {
    id: 'solomon',
    name: 'Solomon Winks',
    role: 'Dream reader',
    area: 'lanternquay',
    ...onHim(8.6, -19.6),
    y: FACE,
    turn: 45,
    reach: 2.2,
    greeting: 'Hush. Blue, with a bit of cream.',
    lines: [
      'I read it off the lid. Blue is the sea. Peach is snow, and do not ask me why. Red with green in it is supper.',
      'What you whispered, only you will see. I have stood in there beside a woman who was up to her knees in soup.',
      'Whatever he has shown you he hangs up over his eye, so as not to lose it. He was a child once. I suppose.',
      'He has never seen snow. Somebody told him about it, and I think that they were making it up.',
    ],
    says: [
      {
        when: { carrying: { special: 'shiny' } },
        greet: 'Shut your bag, please.',
        line: 'Something in there shines. Not so near his eye, if you would. He is a light sleeper.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I can read the lid from here. By day I have to guess, and I always guess supper.',
      },
      {
        when: { done: 'in-one-ear', days: 2 },
        line: 'Winifred says that he sleeps better since you came. I could have told her. I did. She said hush.',
      },
    ],
  },
];

const word = (habitat: string) => ({
  by: 'catch' as const,
  count: 1,
  area: 'emberjaw-within' as const,
  habitat,
});

export const EAR_QUESTS: readonly Quest[] = [
  {
    // From its sixth step on the drum gives way (`emberInsides.ts`), and at its end he can be told good night.
    id: 'in-one-ear',
    name: 'In One Ear',
    kind: 'chain',
    giver: 'winifred',
    ask: [
      'Two hundred years they have played him to sleep, and nobody has ever asked what he does once he is there.',
      'He dreams. Of whatever he hears. I sneezed once, and the whole town felt it.',
      'Whisper him something kind, and go and see. The sea first, I think. He knows the sea.',
    ],
    steps: [
      {
        goal: 'Whisper of the sea, and fish in his dream',
        waiting:
          'Up on the whorl, by the horn. Then his eye, on the same side, before he turns over.',
        task: word('dream-sea'),
      },
      {
        goal: 'Whisper of snow, and fish in his dream',
        waiting: 'Knitted? All of it? Now something he has never seen. Try him with snow.',
        task: word('dream-snow'),
      },
      {
        goal: 'Whisper of supper, and fish in his dream',
        waiting: 'It falls UP? Who told him that? Supper next. I want to know what he misses.',
        task: word('dream-supper'),
      },
      {
        goal: 'Tell Winifred Lobb what he dreams of',
        task: {
          by: 'talk',
          person: 'winifred',
          lines: [
            'Soup. Oh, the poor thing. He nodded off before the soup.',
            'And he never dreams of anybody. Did you see? Three dreams, and nobody in them. I do not like that.',
            'Whatever he last heard is in there yet, behind the drum. Nothing ever comes out of an ear. Knock. Softly.',
          ],
        },
      },
      {
        goal: 'Knock on his eardrum, softly',
        waiting:
          'It is at the back, up on the whorl. As you would knock for somebody who is asleep. He is.',
        task: {
          by: 'find',
          label: 'Knock softly',
          reach: 1.6,
          spots: [{ id: 'drum', ...inRoom('his-ear', 0.1, -6.4), y: WHORL }],
          reads: [
            'It gives under your knuckles, and hums, and then it swings open like any other door.',
            'Up over you he smiles, by the feel of it. It must tickle.',
          ],
        },
      },
      {
        goal: 'Tap hammer, anvil and stirrup, in that order',
        waiting:
          'A hammer, an anvil and a stirrup? In a FORGE town? I have said for years that nobody would believe me.',
        task: {
          by: 'find',
          label: 'Tap the bone',
          leaves: 'bone-hum',
          reach: 1.9,
          inOrder: true,
          spots: BONES.map(({ id, x, z }) => ({ id, ...inRoom('small-forge', x, z), y: FLOOR })),
          reads: [
            'Hammer, anvil, stirrup. Everything he ever heard was made here, and the last of it is still in the stirrup.',
            'You put your ear to it. A voice as large as his, a long time ago, not far off: "Good night, Ardere."',
          ],
        },
      },
      {
        goal: 'Tell Winifred Lobb what was in the stirrup',
        task: {
          by: 'talk',
          person: 'winifred',
          lines: [
            'Ardere. So that is what he is called. Two hundred years, and nobody thought to ask him.',
            'Then somebody did say good night to him. I wonder if he ever got to say it back.',
            'You could tell him again. He would know the words. I should like to know what he says.',
          ],
        },
      },
    ],
    prize: { coins: 12_000, xp: 11_000 },
  },
  {
    id: 'one-giant-lower-front',
    name: 'One Giant, Lower, Front',
    kind: 'errand',
    giver: 'tam',
    needs: { quests: ['under-the-pillow'] },
    ask: [
      'I have looked for his front tooth EVERYWHERE. Everywhere that I am allowed.',
      'So somebody has got it. And I know who gets teeth, because they got mine, and you were there.',
      'They have a door behind the last one on the other side. It is very small. You would have to go at night.',
    ],
    steps: [
      {
        goal: "Find the giant's tooth, by night",
        waiting:
          'Round behind the teeth, all the way to the end. Knock first. They like it if you knock.',
        hidden: true,
        task: {
          by: 'find',
          label: 'Look at the counter',
          reach: 1.9,
          spots: [{ id: 'counter', ...inRoom('night-exchange', 0.4, 1.4), y: FLOOR }],
          reads: [
            'The counter is white, a little curved, and as long as a cart. It is not a counter. There is a ticket on it.',
            '"ONE GIANT, LOWER, FRONT. PAID IN FULL." And on the back: "Kept for him, until he asks for it."',
          ],
        },
      },
      {
        goal: 'Tell Tam Wicket where it is',
        task: {
          by: 'talk',
          person: 'tam',
          lines: [
            'They are using it for a TABLE? That is the best thing that I ever heard in my life.',
            'And they are keeping it for him. That is all right, then. I shall put up a notice, so that nobody worries.',
            'I have two more loose ones. Do you think that they would do me a chair?',
          ],
        },
      },
    ],
    prize: { coins: 4_000, xp: 4_000 },
    leaves: [{ id: 'notice', model: 'tooth-notice', ...onHim(2.3, 21.5), y: JAW, turn: 45 }],
  },
];

export const EAR_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'shout-in-his-ear',
    island: 'emberjaw-caldera',
    name: 'The end of the ridge',
    hint: 'One is asked not to shout. One is always asked not to.',
    label: 'Shout',
    ...inRoom('his-ear', 5.4, 1.2),
    y: FLOOR,
    reach: 1.7,
    leads: onHim(17, 36),
    lines: [
      '"HALLO," you say. It goes in, and round, and some time later it comes out on the other side: "Hallo?"',
      'He scratches his ear. It is only one finger, and he is quite gentle. You land on the beach.',
    ],
  },
  {
    id: 'your-drawer',
    island: 'emberjaw-caldera',
    name: 'Your drawer',
    hint: 'They have everybody. They will have you.',
    label: 'Look for your name',
    ...inRoom('night-exchange', 2, -2.2),
    y: FLOOR,
    reach: 1.7,
    lines: [
      'It is there. In the drawer is one very small tooth, on cotton wool, and a card in tiny writing.',
      '"AGED SIX. SAID IT DID NOT HURT. PAID: ONE COIN." Under the card lies another coin. "For coming back."',
    ],
    prize: { coins: 1, xp: 2_000 },
  },
  {
    id: 'the-eighth-bed',
    island: 'emberjaw-caldera',
    name: 'The eighth bed',
    hint: 'Say the last thing that he heard, and count.',
    ...inRoom('his-dream', 5.6, 3.4),
    y: FLOOR,
    reach: 1.6,
    dream: 'night',
    lines: [
      'Eight beds round a lamp, each as large as a boat. In seven of them somebody lies, right up to the chin.',
      'The eighth is turned down, and nobody has slept in it. A fishing rod was leaning there. It has left a mark.',
    ],
    prize: { coins: 3_000, xp: 3_000 },
  },
];

export const EAR_TITLES: readonly Title[] = [
  {
    id: 'no-need-to-shout',
    name: 'No Need to Shout',
    earn: { by: 'places', ids: ['shout-in-his-ear'] },
  },
  { id: 'in-his-dreams', name: 'In His Dreams', earn: { by: 'dreams', count: 4 } },
];
