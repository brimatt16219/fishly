import { HIGH } from './insides/godsdeepInsides.ts';
import { inRoom } from './insides/index.ts';
import { onSoundings } from './places/godsdeep/at.ts';
import { SOUNDINGS } from './places/godsdeep/index.ts';
import type { Knower } from './townTypes.ts';
import type { Townsperson } from './types.ts';

const { deck: DECK, step: STEP } = SOUNDINGS;

/**
 * Who makes a town of Soundings besides the first eight (`godsdeepFolk.ts`): the post, a
 * child who listens, an angler, the keeper of the inn, and one who sits below, at the edge
 * of the Bedside, out of the way of whatever is landed there. They whisper, all but one.
 * Whoever goes about their day is in `godsdeepWalkers.ts`.
 */
export const GODSDEEP_TOWNSFOLK: readonly Townsperson[] = [
  {
    id: 'wilhelmina',
    name: 'Wilhelmina Drop',
    role: 'Lets the post down',
    area: 'lanternquay',
    ...onSoundings(-3.4, 15.6),
    y: DECK,
    turn: 20,
    reach: 2.4,
    greeting: '(She is reeling. She nods.)',
    lines: [
      'I let the post down on a line, forty letters to a hook. They come up wet, and I am nearly sure, read.',
      'People do write to whoever is at the bottom. They say thank you for the sea. It costs nothing.',
      'One came back with a comma put in. It was in the right place. I have thought of it ever since.',
    ],
    says: [
      {
        when: { post: 'waits' },
        greet: 'Sh. One for you.',
        line: 'It is in the box. I did not ring. I never ring. I stood behind you for a bit, and hoped.',
      },
      {
        when: { sent: 'fish' },
        line: 'You were sent a fish. I had it on the line for a while, by mistake. It went down twice.',
      },
      {
        when: { done: 'kindly-disregard' },
        line: 'I let down a good night to him every evening now. It comes up again with a full stop.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'The wind has never once taken a letter here. I believe that it is waiting for a better one.',
      },
    ],
  },
  {
    // Nine years old, on the edge, with his feet over it.
    id: 'jot',
    name: 'Jot',
    role: 'Listens',
    area: 'lanternquay',
    ...onSoundings(-6.4, 7.4),
    y: DECK,
    turn: 130,
    reach: 2.2,
    pose: 'sits',
    neck: 0.86,
    greeting: 'Ssh! I am counting.',
    lines: [
      'I drop a coin in and listen for it to land. I have done four hundred and twelve. I am on the first.',
      'You count one elephant, two elephant. I had to stop and learn more numbers. Now I know all of them.',
      'Mr Nought says that is not how one measures. But he has not got a number either, has he?',
    ],
    says: [
      {
        when: { done: 'the-first-coin' },
        greet: 'It went TINK!',
        line: 'I do not drop them any more. I know what it sounds like. I am saving up to do it with a cannonball.',
      },
      {
        when: { time: ['night'] },
        line: 'It is easier at night. Everybody else is quiet too. I am allowed up until it lands.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Every drop is one that I have to not count. It is very hard. Do not talk to me.',
      },
    ],
  },
  {
    id: 'thomasina',
    name: 'Thomasina Berth',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...inRoom('sound-bunks', 3.2, 0.8),
    y: 1,
    turn: -30,
    reach: 2.4,
    greeting: 'Shoes off. And no turning.',
    lines: [
      'They hang from one bolt each. The sea may do as it likes, and you will lie as level as soup.',
      'Lie down once, and the bunk is yours. You will wake outside my door the next time you come.',
      'I cannot abide a wrinkle. I do not know why it matters so. I only know that it matters to SOMEBODY.',
    ],
    says: [
      {
        when: { done: 'a-wrinkle' },
        greet: 'Smooth. Feel that? SMOOTH.',
        line: 'I slept right through, for the first time since I came here. And I had so looked forward to getting up.',
      },
      {
        when: { time: ['night'] },
        greet: '(She holds up a hand.)',
        line: 'All four are breathing together. That took me an hour. If you sneeze, I shall have to begin again.',
      },
      {
        when: { been: 'sunken-choir' },
        line: 'She turns down the SEA? Honora does? (She is quiet for a time.) I have only ever tried the wind.',
      },
      {
        when: { time: ['dawn'] },
        line: 'I iron them at five, while they are still in. The guests, I mean. They never notice. It is a small iron.',
      },
    ],
  },
  {
    id: 'caspar',
    name: 'Caspar Lull',
    role: 'Angler',
    area: 'lanternquay',
    ...onSoundings(0.6, -7.5),
    y: DECK,
    turn: 0,
    reach: 2.4,
    greeting: '(He lifts one finger.)',
    lines: [
      'I do not like to wake them. So I let the hook down beside a fish, and wait until it rolls over.',
      'A fish that was woken tastes of having been woken. One that comes up asleep is worth three times that.',
      'Fourteen years at this edge. I have had one bite, and I let it finish. It would have been rude not to.',
    ],
    says: [
      {
        when: { done: 'without-waking-it' },
        greet: '(He lifts TWO fingers.)',
        line: 'You I would let fish beside me. That is, a little farther along. That is, over there. But I would.',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: '{n} have got away from you? Then {n} are awake down there, and telling the others. Hm.',
      },
      {
        when: { rod: 'night-light-rod' },
        line: 'Is that it? (He draws his cap over his eyes.) No, no. Leave it on. I only close them out of respect.',
      },
    ],
  },
  {
    // He has asked for quiet, in writing, and is still up.
    id: 'wakeling',
    name: 'Osgood Wakeling',
    role: 'Cannot sleep',
    area: 'lanternquay',
    ...inRoom('deep-bed', 29.4, -13.6),
    y: HIGH,
    turn: -50,
    reach: 2.6,
    pose: 'sits',
    neck: 1.02,
    greeting: 'Good evening. If it is one.',
    lines: [
      'Forgive me if I do not get up. I have not been down. Eleven years. I should settle for four hours.',
      'I took the quietest room in the sea. (He breathes out. So does somebody else, for much longer.) You hear?',
      'I have written about it. One does not like to make a fuss. I have written about it forty times.',
    ],
    says: [
      {
        when: { done: 'kindly-disregard' },
        greet: '(He is fast asleep.)',
        line: '(One of his fingers lies on the great line. Now and then, in his sleep, he says: "Noted.")',
      },
      {
        when: { done: 'how-deep-is-it' },
        line: 'You waved to him, I saw. That was civil. He has never waved to ME. But then I have only ever complained.',
      },
    ],
    after: {
      quest: 'kindly-disregard',
      line: '(The shears lie under the chair, with a ribbon round them. He has not moved since you were last here.)',
    },
  },
];

/** What Abner Weir says when he is asked. Every word of it has to be true of the game as it is. */
export const GODSDEEP_KNOWER: Knower = {
  town: 'godsdeep',
  person: 'weir',
  dangers: [
    {
      line: 'Down there it is breath. Fifteen seconds, and you wake up at the shrine. Dorothea has a suit for it.',
    },
    {
      line: 'A row of seven lies asleep beyond the Ink. Walk while they snore. Stand while they do not. That is all.',
    },
    {
      line: 'Something blows past the Long Table. It puts the fish into a temper. They bite soon and pull like mules.',
      until: { done: 'a-wrinkle' },
    },
    {
      line: 'And there is a gentleman at the Bedside with a pair of shears. Very polite. I should talk to him.',
      until: { done: 'kindly-disregard' },
    },
  ],
  left: {
    some: 'What is left for you here? I will tell you exactly, and nobody will believe me.',
    none: 'Nothing at all. It is the truth. That is two of us now, and still nobody buys YOU a drink.',
  },
  price:
    '{fish}: {coins} at a stall, to the coin. I never round up. That is why I drink for nothing.',
  empty: 'There is no fish in that bag. I say so because it is true, and not to hurt you.',
};

/** How high the quarterdeck stands, for whoever wakes on it. */
export const QUARTERDECK = STEP;
