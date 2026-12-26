import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { inRoom } from './index.ts';
import { CRUST_FLOOR } from './upperCrust.ts';

/**
 * Who lives in Upper Crust: a baker who will not hear the word stale, and a boy who has
 * been eating the house. The errand is about not saying it.
 */
const at = (room: string, x: number, z: number) => ({
  area: 'lanternquay' as const,
  ...inRoom(room, x, z),
  y: CRUST_FLOOR,
});
const TALE = 'the-s-word';

export const CRUST_FOLK: readonly Townsperson[] = [
  {
    id: 'cobb',
    name: 'Clementine Cobb',
    role: 'Baker, and landlady',
    ...at('crust-kitchen', -1.4, -1.5),
    turn: 0,
    reach: 2.6,
    greeting: 'Wipe your feet. On the way OUT.',
    lines: [
      'One loaf. I had made too much dough, and then it seemed a pity to cut it. So we moved in.',
      'It is resting. It is settled. It has character. If you were about to use another word, do not.',
      'The marmalade came with the place. We dug for a cellar, and there it was. One does not ask a loaf about its past.',
      'Everything that swims in there has something on it. I should be ashamed to serve a fish with nothing on.',
    ],
    after: {
      quest: TALE,
      line: 'Toast! All this time. One only had to look at it from the warm side.',
    },
    says: [
      {
        when: { been: 'supper-under-the-trees' },
        line: 'You have eaten up there, under the trees? Then you have had my bread. Say something nice about it.',
      },
      {
        when: { weather: ['rain'] },
        greet: 'Is it raining on my roof?',
        line: 'Rain is the one thing. A crust can stand anything but rain. We put up an orchard over it.',
      },
      {
        when: { time: ['dawn'] },
        line: 'I have been up since three. The bread has not. It is allowed to lie in, at its size.',
      },
    ],
  },
  {
    id: 'morsel',
    name: 'Morsel',
    role: 'Is not eating anything',
    ...at('crust-kitchen', 4.6, 2.8),
    turn: -30,
    reach: 2.2,
    neck: 0.76,
    greeting: 'Mmf?',
    lines: [
      'That hole was there before. It was smaller, before.',
      'I am making a window. You start with the soft part.',
      'If you press the wall it comes back. Mostly. There is one bit at the back of the marmalade where it does not.',
    ],
    after: {
      quest: TALE,
      line: 'I am on butter now. It is a job. You go round with it, and nobody says "Morsel, stop that".',
    },
    says: [
      {
        when: { been: 'soft-spot' },
        greet: 'You FOUND it.',
        line: 'There is somebody in there, is there not? I leave them crumbs. It is only manners.',
      },
      {
        when: { time: ['night'] },
        line: 'At night you can hear it cool down. It goes tick. I am allowed to stay up for that.',
      },
    ],
  },
];

export const CRUST_QUESTS: readonly Quest[] = [
  {
    id: TALE,
    name: 'The S-Word',
    kind: 'errand',
    giver: 'cobb',
    ask: [
      'Something is the matter with the heel. It has gone... firm. Do not say it.',
      'Go and give it a knock, in three places. If it sounds hollow, that is only its way.',
    ],
    no: 'Then tread softly. It can hear you.',
    steps: [
      {
        goal: 'Knock on the crust of the heel',
        waiting: 'The first room, where you came in. A knuckle will do.',
        task: {
          by: 'find',
          label: 'Knock on the crust',
          reach: 1.6,
          spots: [
            { id: 'heel-1', ...at('crust-heel', -5, -3.2), tells: ['Tock.'] },
            {
              id: 'heel-2',
              ...at('crust-heel', 5, 0.2),
              tells: ['Tock. Something falls off the shelf.'],
            },
            {
              id: 'heel-3',
              ...at('crust-heel', -4.8, 3.2),
              tells: ['Tock, tock. One could shoe a horse with it.'],
            },
          ],
          reads: ['It is as hard as a doorstep. There is a word for it, and you do not say it.'],
        },
      },
      {
        goal: 'Ask Morsel what one does with bread like that',
        waiting: 'Ask the boy. He has made a study of it.',
        task: {
          by: 'talk',
          person: 'morsel',
          lines: [
            'You cut it thin and hold it to the fire. Everybody knows that. I have only never been let near the fire.',
            'And then you want something ON it. The dab for the butter, and out of the marmalade whatever there is.',
          ],
        },
      },
      {
        goal: 'Bring Clementine 2 Butter Dabs',
        waiting:
          'Two dabs, out of the marmalade, and wipe them off a little. What is it that you are up to?',
        task: {
          by: 'bring',
          person: 'cobb',
          fish: 'butter-dab',
          count: 2,
          lines: [
            'Butter. And you want me to cut the heel? Thin? And hold it... Oh. Oh, but that smells wonderful.',
            'It was never the S-word at all. It was only waiting to be toast.',
            'Here. I pressed it myself, and it floats. Do not leave it in the sun.',
          ],
        },
      },
    ],
    prize: { coins: 420, xp: 480, bait: { id: 'bread-crust', count: 20 } },
  },
];

export const CRUST_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'soft-spot',
    island: 'windfall-orchard',
    name: 'The soft spot',
    hint: 'Press a loaf, and it comes back. There is one place where it does not.',
    label: 'Press the wall',
    ...at('crust-marmalade', 0.6, -6.7),
    reach: 1.5,
    lines: [
      'Your thumb goes in, and the wall gives, and there is a very small room behind it, all of crumb.',
      'In it stands a roll with a door, a window of sugar and a chimney. Somebody in there turns the light down.',
      'You smooth it over again as well as you can. A coin has been put out for you, for the thumb.',
    ],
    prize: { coins: 300, xp: 300, bait: { id: 'bread-crust', count: 15 } },
  },
];
