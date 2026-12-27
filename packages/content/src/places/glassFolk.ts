import { WORKS_FLOOR } from '../insides/glassWorks.ts';
import { inRoom } from '../insides/index.ts';
import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { GLASS_AT } from './upturnedGlass.ts';

/**
 * Who is at the Upturned Glass: a woman who fishes in sand and thinks nothing of it, and
 * a man who has stood at one of two wheels for a long time, waiting for a second person.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: GLASS_AT.x + x,
  z: GLASS_AT.z + z,
});
const TALE = 'the-other-wheel';

export const GLASS_FOLK: readonly Townsperson[] = [
  {
    id: 'lowri',
    name: 'Lowri Spill',
    role: 'Fishes in sand',
    ...at(-5.6, 7.2),
    y: LAWN,
    turn: 25,
    reach: 2.3,
    greeting: 'Dry feet. That is the secret.',
    lines: [
      'Cast where it runs. From six to six by day that is the west half, and by night it is the east.',
      'Where it lies still there is nothing in it but sand. I have tried. I have been very patient with it.',
      'Of course they swim in it. It runs, does it not? The sea runs too, and nobody asks a cod about that.',
      'The blue in the middle is water. Real water. I do not trust it.',
      'You need no other rod and no other bait. You only have to stop expecting a splash.',
    ],
    after: {
      quest: TALE,
      line: 'He came out! He stood on this side for a whole afternoon, and told me about gears. It was lovely.',
    },
    says: [
      {
        when: { time: ['night'] },
        line: 'It runs in the east half now. Mind the shell on your way round, it hums in the dark.',
      },
      {
        when: { carrying: { fish: 'dune-sole' } },
        line: 'You trod on that one first, did you not? Everybody treads on that one first.',
      },
    ],
  },
  {
    id: 'emrys',
    name: 'Emrys Verge',
    role: 'Waits at a wheel',
    ...at(-6.6, -5.4),
    y: LAWN,
    // Out of reach of the wheel, so that a hand on it never meets a word with him.
    turn: 50,
    reach: 2.3,
    greeting: 'Are you two people, by chance?',
    lines: [
      'There are two wheels, one on each side of the slab. With somebody at both it is up in six seconds.',
      'One person can do it as well. Hold on to one wheel, and count to twenty-four. If you let go, it sinks.',
      'Once up it stays for two minutes, for everybody. And from inside it always opens. I looked into that first.',
      'I have a bad shoulder. I hold the lamp. It is also a job.',
    ],
    after: {
      quest: TALE,
      line: 'It has gone round once more since you were in there. I felt it in my shoulder. The good one!',
    },
    says: [
      {
        when: { friend: true },
        greet: 'You ARE two people!',
        line: 'One of you left, one of you right. Do not talk. Turn. Oh, this is going to be so quick.',
      },
      {
        when: { time: ['night'] },
        line: 'I can hear it turn over in the evening. West stops, east starts. It has never once been late.',
      },
    ],
  },
];

export const GLASS_QUESTS: readonly Quest[] = [
  {
    id: TALE,
    name: 'The Other Wheel',
    kind: 'errand',
    giver: 'emrys',
    ask: [
      'My grandmother built a room under the neck, to turn the glass over when it ran out. It never ran out.',
      'She said that the last grain would come to rest down there. I should so like to know what it looks like.',
    ],
    replies: [
      {
        say: 'Why has nobody been in?',
        answer:
          'It wants two at the wheels, or somebody very patient. I am patient, but not in this shoulder.',
      },
      {
        say: 'What if it does run out?',
        answer:
          'Then we turn it over. That is all there ever was to it, she said. People make such a fuss.',
      },
    ],
    no: 'No hurry. If there is one thing we have here, it is time. It is all over the floor.',
    steps: [
      {
        goal: 'Land two fish out of running sand',
        waiting:
          'By day it runs in the west half, by night in the east. Lowri says that you must not expect a splash.',
        task: { by: 'catch', count: 2, area: 'far-isles', habitat: 'running-sand' },
      },
      {
        goal: 'Lift the slab by its wheels, and go in',
        waiting:
          'Hold on to either wheel until it is up. Twenty-four seconds alone, and six with somebody at the other.',
        task: {
          by: 'visit',
          ...inRoom('glass-works', 0, 3.4),
          reach: 2.4,
          reads: [
            'Two great wheels, with their teeth in nothing. The sand comes down past them without a sound.',
            'On the desk lies a note: "Turn over when empty. Not before. Have some tea first. E. V."',
          ],
        },
      },
      {
        goal: 'Land a fish in the Last Minute',
        waiting: 'In the pool in there, yes. That is where the last grain would be.',
        task: { by: 'catch', count: 1, area: 'far-isles', habitat: 'last-minute' },
      },
      {
        goal: 'Tell Emrys Verge what is down there',
        task: {
          by: 'talk',
          person: 'emrys',
          lines: [
            'Water. She had the time run out into WATER, so that it would never pile up. Oh, she was good.',
            'And tea first. (He sits down on the step for a while, and looks at his hands.) She always said that.',
            'Then I need not wait here at all. I could go round to the other side. What does one do there? Fish?',
          ],
        },
      },
    ],
    prize: { coins: 4200, xp: 4200, bait: { id: 'silver-minnow', count: 14 } },
  },
];

export const GLASS_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-tea-drawer',
    island: 'upturned-glass',
    name: 'The tea drawer',
    hint: 'Somebody meant to have some tea first, and wrote it down.',
    label: 'Open the drawer',
    ...inRoom('glass-works', 3.6, 4),
    y: WORKS_FLOOR,
    reach: 1.5,
    lines: [
      'There is a tin in it, and two cups. One of them has "me" on it, and the other "whoever comes".',
      'The tea has kept. In here everything has.',
    ],
    prize: { coins: 1500, xp: 1500, bait: { id: 'silver-minnow', count: 10 } },
  },
];
