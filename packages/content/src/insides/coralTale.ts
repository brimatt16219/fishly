import { SAND } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from '../types.ts';
import { CORAL_AT, FLOOR, SCULLERY_LAMPS, SOAP, STRAINER } from './coralInsides.ts';
import { inRoom } from './index.ts';

/** The tops of its steps, as `maps/coralSteps.ts` has them: it cannot be read from there without a circle. */
const [TWO, THREE] = [4.8, 7.4];
const on = (x: number, z: number) => ({ x: CORAL_AT.x + x, z: CORAL_AT.z + z });

/** The two people of Coral Steps who have to do with cups. */
export const CUP_FOLK: readonly Townsperson[] = [
  {
    id: 'septimus',
    name: 'Septimus Rill',
    role: 'Cup floater',
    area: 'lanternquay',
    // By the crack at the end of the pool on the second step, looking into it.
    ...on(16.1, -2),
    y: TWO,
    turn: -100,
    reach: 2.2,
    greeting: 'Ssh. I am listening for one.',
    lines: [
      'We float cups here. Set one down at the top spring and run: fish follow a cup as gulls follow a plough.',
      'Cast right beside it, before it goes over the edge. You can let a line down from the step above, too.',
      'I had a rhyme for the five waters it goes through. It was mostly shouting.',
    ],
    after: {
      quest: 'cups-that-went-under',
      line: 'I send one down the crack every morning now, on purpose. It comes back cleaner than I sent it.',
    },
    says: [
      {
        when: { time: ['night'] },
        greet: 'Ssh. That was one. Or a drip.',
        line: 'At night I float one with a candle in it. It goes round the bend like somebody going up to bed.',
      },
      {
        when: { weather: ['rain'] },
        line: 'It is a good day for cups. They go farther, and nobody else wants the stream.',
      },
      {
        when: { time: ['day'] },
        line: 'Three hang their washing out here, one below the other. The lowest wears a rain hat. She never says why.',
      },
      {
        when: { done: 'cups-that-went-under', days: 2 },
        line: 'I have thought about who washes them. I have decided that it is good manners not to know.',
      },
      {
        when: { carrying: { area: 'scullery' } },
        line: 'That one smells of soap. You have been fishing under my crack. Did you hear me listening?',
      },
    ],
  },
  {
    id: 'clemency',
    name: 'Clemency Glazebrook',
    role: 'Cup maker',
    area: 'lanternquay',
    // Behind her wheel.
    ...inRoom('cup-house', 0.7, -2.2),
    y: FLOOR,
    turn: 0,
    reach: 2.6,
    pose: 'works',
    greeting: 'Touch nothing blue. It is hot.',
    lines: [
      'Every cup that goes down the stream is mine. They come back chipped, or they do not come back.',
      'My grandmother papered the back wall herself. There was a draught, she said, that knew her name.',
      'There is a rack of them at the top spring. Take one. That is what they are for.',
    ],
    after: {
      quest: 'cups-that-went-under',
      line: 'Mind the stair on your way down. And wipe your feet on your way up. It is all suds in there.',
    },
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Drip on the mat, please.',
        line: 'In here I only know the weather by who comes in, and what they say about it. You have said enough.',
      },
      {
        when: { time: ['night'] },
        greet: 'Kiln is on. Sleep is not.',
        line: 'I have to sit up with it, like a baby. It is hotter than a baby, and it has never once said thank you.',
      },
      {
        when: { done: 'cups-that-went-under', days: 2 },
        line: 'I throw the bad ones down there now. They come up so clean that I can see where I went wrong.',
      },
      {
        when: { number: { of: 'lost', least: 20 } },
        line: 'You have lost {n} fish? I have dropped more cups than that, and mine were already caught.',
      },
    ],
  },
];

const lamps = SCULLERY_LAMPS.map(({ id, x, z }) => ({
  id,
  ...inRoom('scullery', x, z),
  y: FLOOR,
}));

export const CUP_QUESTS: readonly Quest[] = [
  {
    // From its third step on the back door of the cup maker's house is open (`coralInsides.ts`).
    id: 'cups-that-went-under',
    name: 'The Cups That Went Under',
    kind: 'chain',
    giver: 'septimus',
    needs: { level: 10, visited: 'coral-steps' },
    ask: [
      'See that crack? The stream goes in there, and since spring forty of our cups have gone with it.',
      'I sit and listen. Not one of them has ever broken. Something down there is CATCHING them.',
      'Float one yourself first, so that you know what a cup is to us. Then we shall see about the crack.',
    ],
    steps: [
      {
        goal: 'Float a cup and land a fish beside it',
        waiting:
          'The rack is at the top spring. Set one down, run after it, and cast right beside it.',
        task: { by: 'catch', count: 1, area: 'scullery', habitat: 'cup-wake' },
      },
      {
        goal: 'Ask the cup maker about the crack',
        waiting:
          'Clemency makes them. Hers is the house with the cup over the door, on the first step.',
        task: {
          by: 'talk',
          person: 'clemency',
          lines: [
            'Not broken? Forty of them, and not one broken? Then somebody down there has good hands.',
            'There is a door behind that paper. I have known it all my life, and so has the draught.',
            'There. I have cut the paper. It opens. I am not going down, I have a kiln on. You go.',
          ],
        },
      },
      {
        goal: 'Light the lamps in the Scullery',
        waiting: 'Behind her kiln? All these years? Well, go on. Take a light with you.',
        task: {
          by: 'find',
          label: 'Light the lamp',
          leaves: 'lamp-lit',
          reach: 1.7,
          spots: lamps,
        },
      },
      {
        goal: 'See what has caught the cups',
        waiting: 'A sink. A SINK? Then it has a strainer. They all have a strainer.',
        task: {
          by: 'find',
          label: 'Lift the strainer',
          model: 'strainer-shut',
          leaves: 'strainer-open',
          reach: 1.8,
          spots: [{ id: 'strainer', ...inRoom('scullery', STRAINER.x, STRAINER.z), y: FLOOR }],
          reads: [
            'Forty cups, nested one in another as neat as you like, and every one of them washed.',
            'You stand them up to dry. With the strainer out, the next one will go straight through.',
          ],
        },
      },
      {
        goal: 'Tell Septimus where his cups are',
        task: {
          by: 'talk',
          person: 'septimus',
          lines: [
            'WASHED? By whom? There is no by whom? I shall think about that for the rest of my life.',
            'Then they can go that way and come home. Two ways down the stair! Take this one. It was always the odd one.',
          ],
        },
      },
    ],
    prize: { coins: 800, xp: 750 },
    leaves: [
      {
        id: 'home',
        model: 'home-cups',
        ...inRoom('cup-house', 3.1, 0.2),
        y: 1.86,
        turn: 90,
      },
    ],
  },
];

/** What nothing points to on Coral Steps, out of doors and in (`hidden.ts`). */
export const CORAL_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'wet-way',
    island: 'coral-steps',
    name: 'The quiet fall',
    hint: 'All the water in the cove makes a noise, but for some.',
    ...on(18.2, 13.9),
    y: SAND,
    reach: 1.3,
    lines: [
      'The water here runs down over nothing at all. Behind it is a gap, and cold air, and a smell of soap.',
    ],
    prize: { coins: 150, xp: 150 },
  },
  {
    id: 'bar-of-soap',
    island: 'coral-steps',
    name: 'The pale stone',
    hint: 'A flat pale stone under the steps. A good place to stand.',
    label: 'Step up onto the stone',
    ...inRoom('scullery', SOAP.x, SOAP.z),
    y: FLOOR,
    reach: 1.9,
    leads: on(-9, 16.9),
    lines: [
      'It is not a stone. It is soap.',
      'You come out of the wall, cross the beach on your back and stop at the lagoon, cleaner than for weeks.',
    ],
  },
  {
    id: 'eight-rings',
    island: 'coral-steps',
    name: 'Eight rings',
    hint: 'Something stood here so long that the board remembers it.',
    ...inRoom('high-shelf', 5.4, 0.6),
    y: FLOOR,
    reach: 2,
    lines: [
      'Rings in the board, each as wide as a cartwheel. Cups stood here, one beside the other. Eight of them.',
      'Seven rings are thick with dust. The eighth has been wiped.',
    ],
    prize: { coins: 250, xp: 300 },
  },
  {
    id: 'behind-the-picture',
    island: 'coral-steps',
    name: 'Behind the picture',
    hint: 'Tobias hangs everything straight. Nearly everything.',
    ...inRoom('behind-the-picture', 0, 0.6),
    y: FLOOR,
    reach: 2.4,
    lines: [
      'The same small island, nine times over: one house, one table, one lit window. It is on no chart.',
      'Each has a date on the back, and each date says "fog". In every one of them it stands somewhere else.',
    ],
    prize: { coins: 200, xp: 250 },
  },
  {
    id: 'nobody-in',
    island: 'coral-steps',
    name: 'Nobody at home',
    hint: 'One door on the third step has worn a hollow in its own mat.',
    label: 'Knock',
    ...on(-8.75, -18.3),
    y: THREE,
    reach: 1.2,
    lines: [
      '"Nobody is in," says a voice.',
      'You knock again. "Nobody is in, and Nobody is having his tea."',
    ],
  },
  {
    id: 'the-marble',
    island: 'coral-steps',
    name: 'The lost marble',
    hint: 'It rolled a long way, and it looks back.',
    label: 'Look into the marble',
    ...on(26.4, 22.2),
    y: SAND,
    reach: 1.8,
    lines: [
      'There is a very small sea in it, with a very small stair, and on the beach somebody very small.',
      'They are looking into a marble. You wave. After a moment you have the feeling of being waved at.',
    ],
    prize: { coins: 50, xp: 200 },
  },
];

export const CORAL_TITLES: readonly Title[] = [
  { id: 'squeaky-clean', name: 'Squeaky Clean', earn: { by: 'places', ids: ['bar-of-soap'] } },
  { id: 'nobodys-friend', name: "Nobody's Friend", earn: { by: 'places', ids: ['nobody-in'] } },
  { id: 'cupbearer', name: 'Cupbearer', earn: { by: 'cup', waters: 5 } },
];
