import { LAWN } from '../maps/rows.ts';
import type { Townsperson } from '../types.ts';
import { DRIZZLE_END_AT } from './hollowkeel/at.ts';
import { LEVEL, SMITH_AT } from './simmerdown/at.ts';

/** Somebody at a spot round a place's own middle. */
const at = (
  { sea }: { sea: { x: number; z: number } },
  x: number,
  z: number,
  person: Omit<Townsperson, 'area' | 'x' | 'z'>,
): Townsperson => ({
  ...person,
  area: 'lanternquay',
  x: Math.round((sea.x + x) * 100) / 100,
  z: Math.round((sea.z + z) * 100) / 100,
});

/** The people of the Near Isles. Every line must be true of the game, as in `townsfolk.ts`. */
export const NEAR_FOLK: readonly Townsperson[] = [
  at({ sea: DRIZZLE_END_AT }, 2.7, -4.5, {
    id: 'win',
    travels: true,
    name: 'Win Puddock',
    role: 'Optimist',
    y: LAWN,
    turn: 70,
    reach: 2,
    greeting: 'It is brightening up!',
    lines: [
      'Two minutes and it will stop. I would not even open that if I were you.',
      'I hung my washing out the day I came. No sense in bringing it in now.',
      'The fish here think it is raining. I have not the heart to tell them.',
    ],
    says: [
      {
        when: { weather: ['rain'] },
        greet: 'This is the LAST of it!',
        line: 'It is raining at your end as well? There you are, then. So it is not us. I have told Alder.',
      },
      {
        when: { weather: ['clear'] },
        line: 'Clear everywhere else, they say. It is working its way over. I felt it just now. That was not a drip.',
      },
      {
        when: { weather: ['rainbow'] },
        greet: 'LOOK at it!',
        line: 'That is what it does just before it stops. Or just after. It is certainly one or the other.',
      },
      {
        when: { done: 'about-to-stop', days: 2 },
        line: 'I have picked out a hat for when it stops. Alder has picked out a bigger slate.',
      },
    ],
  }),
  at({ sea: DRIZZLE_END_AT }, 7.5, -3.1, {
    id: 'alder',
    name: 'Alder Gamp',
    role: 'Realist',
    y: LAWN,
    turn: 5,
    reach: 2,
    greeting: 'Wet enough?',
    lines: [
      'It rains here every day, whatever it does at your end. I chalk them up. I am on my ninth slate.',
      'Fish that wait for rain need not wait here. Some of ours are seen nowhere else.',
      'She says it will stop. She said so the day we met. I bought a bigger umbrella.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'Now THIS is weather.',
        line: 'It is the first honest day we have had since the spring.',
      },
      {
        when: { weather: ['rainbow'] },
        line: 'She has seen the rainbow, then. I shall be hearing about that until the autumn.',
      },
      {
        when: { done: 'about-to-stop', days: 1 },
        line: 'She said "soon" again this morning. I have had to start another slate, for those.',
      },
      {
        when: { done: 'nobody-in-particular' },
        line: 'A letter came to say that I am a member, on account of my refusal. The ink had run. I was quite moved.',
      },
    ],
  }),
  at({ sea: SMITH_AT }, -6, 3.4, {
    id: 'berrin',
    name: 'Berrin Hobday',
    role: 'Retired smith',
    y: LEVEL.garden,
    turn: 45,
    reach: 2.2,
    greeting: 'Mind the steam.',
    lines: [
      'At three, six, nine and twelve she whistles, and then she boils. I have not owned a clock since.',
      'What swims in her when she is quiet stays down when she boils. Something else comes up.',
      'Forty years I hit hot iron. Now there are geraniums in the forge, and I water them.',
      'Ysolt has my old trade now, at Emberjaw, far out to the north-east. Her lava is the real thing.',
    ],
    after: {
      quest: 'out-of-the-boil',
      line: 'How is the Pothook? It pulls a little to the left. So did the kettle.',
    },
    says: [
      {
        when: { done: 'the-last-three', days: 2 },
        line: 'She counted to four. I heard it from here. I had to go in and be short with a geranium.',
      },
      {
        when: { done: 'he-said-hm', days: 2 },
        line: 'I sat down to write to Ysolt, and could not think how to put it. So I sent it like that.',
      },
      {
        when: { time: ['dusk'] },
        line: 'She has done six, and she will do nine. In between I see to the geraniums. They do not whistle.',
      },
      {
        when: { season: ['spring', 'summer'] },
        line: 'A geranium has no idea what a hammer is. You cannot think how restful that is, to be looked at like that.',
      },
      {
        when: { met: 'long' },
        greet: 'You took your time. Good.',
        line: 'People come back too soon, mostly. Iron, people. It is the same mistake.',
      },
    ],
  }),
];
