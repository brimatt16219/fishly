import { onSwelter } from './places/swelter/at.ts';
import { LEVEL } from './places/swelter/shape.ts';
import type { HiddenPlace, Quest, Townsperson } from './types.ts';

const { town: TOWN, low: LOW, court: COURT } = LEVEL;

/** The first people of Swelter. Every line must be true of the game, as in `townsfolk.ts`. */
export const SWELTER_FOLK: readonly Townsperson[] = [
  {
    // Whoever lands meets her first, and she says what this is.
    id: 'henna',
    name: 'Henna Gusset',
    role: 'Umbrella mender',
    area: 'lanternquay',
    ...onSwelter(-14.8, 105),
    y: TOWN,
    turn: 62,
    reach: 2.8,
    greeting: 'Is it open or shut, yours?',
    pose: 'sits',
    neck: 1.16,
    lines: [
      'It rains four times a day here: at three and at nine, by day and by night. An hour and a half each time.',
      'They built a temple up there to ask for rain. It was very well built. That is the whole trouble.',
      'Any rod will do for the river. When it rains it rises, and other things come down it.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Both at once. Oh dear.',
        line: 'It rains out at sea as well. Then the river hardly goes down between two of ours. I am very busy.',
      },
      {
        when: { weather: ['clear'] },
        line: 'They say that elsewhere the sky is just there, and nothing comes out. How do they know when to go in?',
      },
      {
        when: { carrying: { fish: 'brolly-ray' } },
        greet: 'Who did those SEAMS?',
        line: 'Turn it over. No, do not tell me. It is one piece. Thirty years, and a fish does it in one piece.',
      },
      {
        when: { done: 'how-was-it-up-there', days: 2 },
        line: 'I have done another panel. That makes it nearly all patches. Soon there will be nothing left to mend but me.',
      },
      {
        when: { met: 'long' },
        line: 'You were away, and you came back dry. I can always tell. It is something about the hair.',
        replies: [
          {
            say: 'I missed the rain.',
            answer: 'You will not have to for long. Look at the clock.',
          },
          { say: 'Dry is nice.', answer: 'I am sure that it is, dear. For the first hour.' },
        ],
      },
    ],
    after: {
      quest: 'how-was-it-up-there',
      line: 'Still the same rain, then. Good. I should not like to have mended it for another one.',
    },
  },
  {
    // A toucan. The town has never regretted it.
    id: 'tuppence',
    name: 'Mayor Tuppence',
    role: 'Mayor',
    area: 'lanternquay',
    ...onSwelter(-12, 73.6),
    y: TOWN,
    turn: 40,
    reach: 2.6,
    neck: 1.72,
    greeting: 'Out of here!',
    lines: [
      'Every three words. Three words. (The town has written that down, and is thinking about it.)',
      'You must decide. Must decide. (It was the boatman who asked, about supper. It has been law since.)',
      'Fish in the river? The river. In the river. (The mayor has never yet been wrong.)',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'Go to bed!',
        line: 'Shall we go to bed? Go to bed. To bed. (All the lamps on the left side of the square go out.)',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: 'It got away. Got away. {n}. (You feel that this has been taken into account.)',
      },
      {
        when: { weather: ['storm'] },
        line: 'Is that thunder? That thunder. Is that. (Two people at once take down different halves of it.)',
      },
      {
        when: { friend: true },
        greet: 'Two of them!',
        line: 'There are two of them. Two of them. Of them. (Somebody fetches a second chair at once.)',
      },
    ],
  },
  {
    id: 'leopold',
    name: 'Leopold Sodden',
    role: 'Fish buyer',
    area: 'lanternquay',
    ...onSwelter(3, 85.9),
    y: TOWN,
    turn: 20,
    reach: 3,
    greeting: 'I weigh them wet.',
    lines: [
      'I weigh them wet, and I say so. The water is mine. You are paid for the fish, the same as anywhere.',
      'Litterleaf goes by the basket. Twice I have bought a basket of leaves. I said nothing. They were good leaves.',
      'When the river is up, stand well back from the edge, or do not. The fish do not care where you stand.',
    ],
    says: [
      {
        when: { carrying: { special: 'shiny' } },
        greet: 'Is that wet, or...?',
        line: 'I thought that it was only wet. I have wiped it three times. It is still doing it. Sell it to me, quickly.',
      },
      {
        when: { been: 'cinderbloom-beds' },
        line: 'You have ash on you. DRY ash. May I? ... No. No, I see. It just blows away. I had wondered.',
      },
      {
        when: { carrying: { fish: 'rootwhisker' } },
        line: 'Mind the moustache. If it takes hold of the counter we shall have to sell the counter with it.',
      },
      {
        when: { number: { of: 'landed', least: 1000 } },
        line: '{n} fish, and every one of them was wet. I like to think that we have that in common.',
      },
    ],
  },
  {
    // She stands with her back to whoever comes, looking up at the fifth door.
    id: 'cosima',
    name: 'Cosima Recto',
    role: 'Scholar of signs',
    area: 'lanternquay',
    ...onSwelter(-10.8, -82.6),
    y: COURT,
    turn: 152,
    reach: 2.6,
    greeting: 'Four out of five!',
    pose: 'away',
    lines: [
      'Drizzle, downpour, steam, dew. A door for each kind of rain. I have read those. It took nine years.',
      'The fifth is a ring with nothing in it. I have tried everything it could be. Nothing does not translate.',
      'They are shut from inside, all five. I have knocked. I have knocked in four languages, and once with my foot.',
    ],
    says: [
      {
        when: { weather: ['rain'] },
        greet: 'I cannot HEAR you!',
        line: 'It never quite stops running today! I have written "wet" in my notes and underlined it! That is all!',
      },
      {
        when: { time: ['dawn'] },
        line: 'At dawn, for a minute, the light goes straight in at the crack of the fifth door. There is dust in it. DUST.',
      },
      {
        when: { been: 'the-sixth-umbrella' },
        line: 'You have seen the stand, then. Five there, one gone. So one of them left by himself. I think about him.',
      },
      {
        when: { done: 'as-far-as-your-breath' },
        line: 'You have been where rain comes down in pieces? And one WALKS on it? I should like to sit down.',
      },
    ],
  },
];

export const SWELTER_QUESTS: readonly Quest[] = [
  {
    // Shows whoever has just landed the way up, and what the rain does.
    id: 'how-was-it-up-there',
    name: 'How Was It Up There?',
    kind: 'errand',
    giver: 'henna',
    needs: { visited: 'swelter' },
    ask: [
      'Thirty years I have been mending this one. It is for the rain at the temple. It has to be right for that rain.',
      'What if it has changed? I cannot go and look. I have a customer coming, she has been coming since spring.',
      'Go up and stand before the steps for me. Follow the blue flowers. Then bring me word, and mind the river.',
    ],
    steps: [
      {
        goal: 'Follow the blue flowers up to the temple',
        waiting:
          'Up. Behind me, through the leaves, a blue flower wherever the path cannot make up its mind.',
        task: {
          by: 'visit',
          ...onSwelter(2, -84.6),
          reach: 4,
          reads: [
            'Five doors, five signs, and over them a bowl of stone as wide as a house, turned up to the sky.',
            'It is full to the brim. Whenever it rains, all that you see here is water.',
          ],
        },
      },
      {
        goal: 'Land a fish while the river is up',
        waiting:
          'It rises when it rains, and stays up a while after. The clock on the square knows when.',
        task: { by: 'catch', count: 1, area: 'swelter', habitat: 'risen-river' },
      },
      {
        goal: 'Tell Henna how the rain was',
        task: {
          by: 'talk',
          person: 'henna',
          lines: [
            'Straight down? And loud? And it went on a bit too long? Then that is the one. That is still the one.',
            'Look at the state of you. There. You may keep the drops, I have plenty.',
            'She will be glad, my customer. It is her umbrella. She only went to see if it was still raining.',
          ],
        },
      },
    ],
    prize: { coins: 2_500, xp: 3_000, bait: { id: 'glow-grub', count: 20 } },
  },
];

export const SWELTER_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-same-frog',
    island: 'swelter',
    name: 'The same frog',
    hint: 'Somebody sits in one place on five shelves at once.',
    label: 'Sit down beside it',
    ...onSwelter(33.6, -53.6),
    y: COURT,
    reach: 1.6,
    lines: [
      'You passed this frog on the shelf below, and on the one below that. Its hands are folded. It has not moved.',
      'You look down over the edge. There it sits. It is looking up at you.',
      'You both decide to say nothing about it.',
    ],
    prize: { coins: 3_000, xp: 3_000 },
  },
  {
    id: 'the-sixth-umbrella',
    island: 'swelter',
    name: 'The sixth umbrella',
    hint: 'The builders left in good order. Nearly.',
    label: 'Count the umbrellas',
    ...onSwelter(20.6, -93.1),
    y: COURT,
    reach: 1.6,
    lines: [
      'An umbrella stand, cut from one stone, with a hole for each of six. The umbrellas are stone as well.',
      'There are five. The sixth hole is worn quite smooth. Somebody took theirs, and used it, for years.',
    ],
    prize: { coins: 4_000, xp: 4_000 },
  },
  {
    id: 'a-jar-of-nothing',
    island: 'swelter',
    name: 'A jar of nothing',
    hint: 'In one place here nobody has ever put up an umbrella.',
    label: 'Look into the jar',
    ...onSwelter(82.6, 4.1),
    y: LOW,
    reach: 1.7,
    lines: [
      'It is empty. It is so empty that you put your head in to make sure, and breathe in.',
      'Dust. You sneeze for some time. It is the only sound there is, and the yard listens to all of it.',
      'When you can see again there is a drop on the ground beside the green shoot. That was you.',
    ],
    prize: { coins: 2_500, xp: 3_000 },
  },
  {
    id: 'the-shut-vine',
    island: 'swelter',
    name: 'The vine that will not',
    hint: 'After dark one garden opens, all but one wall of it.',
    label: 'Look at the buds',
    ...onSwelter(-71.6, 6.2),
    y: LOW,
    reach: 2,
    hours: {
      from: 19,
      to: 24,
      else: 'All shut, like everything else here. Perhaps after dusk.',
    },
    lines: [
      'All round you the great flowers stand open and shine. The vine on the wall has not opened a single bud.',
      'Someone has tied a label to it, a long time ago: WANTS ASHES. DO NOT ASK ME WHY. IT TOLD THE GARDENER.',
    ],
    prize: { coins: 3_500, xp: 4_000 },
  },
];
