import type { Bobber, HiddenPlace, Quest, Townsperson } from '../types.ts';
import { CUT, inCut } from './slagwaterCut.ts';

/** Who lives at Slagwater Cut. Every line must be true of the game, as in `townsfolk.ts`. */
export const SLAGWATER_FOLK: readonly Townsperson[] = [
  {
    id: 'crispin',
    name: 'Crispin Scaldwell',
    role: 'Crust reader',
    area: 'lanternquay',
    ...inCut(-16.6, 2.6),
    y: CUT.path,
    turn: 60,
    reach: 2.2,
    greeting: 'Left is hot, right is wet.',
    lines: [
      'A crack glows before it parts, and it goes dull before it shuts. Be out of it by then.',
      'If it shuts on your line you only lose the wait. Your bait comes back, a little toasted.',
      'With a fish on, it stays open for you. Even the crust likes to see how it ends.',
      'No rod for lava? Fish the other side. Where the slag drips in they come to warm their noses.',
      'The Grin opens at two, at eight, and again at two and at eight. I would not stand it up.',
    ],
    after: {
      quest: 'while-it-grins',
      line: 'I have started to grin back at it. My wife says it is only polite.',
    },
    says: [
      {
        when: { been: 'kitehook-bluff' },
        line: 'Dorcas Mangle sends my shirts back with a list of the holes. Some of them have names by now.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain says HSSS on the left and plip on the right. On dark nights that is how I get home.',
      },
      {
        when: { time: ['night'] },
        line: 'You could read by it at night, if you could stand there long enough to finish the page.',
      },
      {
        when: { done: 'while-it-grins', days: 3 },
        line: 'I have not fished it yet myself. I said one of these days. It has not been one of those days.',
      },
    ],
  },
];

/** What is asked for at Slagwater Cut, by the rules of `quests.ts`. The first needs no rod for lava. */
export const SLAGWATER_QUESTS: readonly Quest[] = [
  {
    id: 'a-step-away',
    name: 'A Step Away',
    kind: 'errand',
    giver: 'crispin',
    ask: [
      'Everybody comes here for the lava, and stands with their back to the best warm sea there is.',
      'Slag runs under the path and drips in, first in one place and then in another. Watch for the steam.',
      'Land me three out of that water. Any rod will do. Then turn round, if you must.',
    ],
    steps: [
      {
        goal: 'Land fish from the sea at Slagwater Cut',
        waiting: 'On the blue side. Where it steams, they bite sooner.',
        task: { by: 'catch', count: 3, area: 'ember-isles', habitat: 'quench' },
      },
      {
        goal: 'Tell Crispin Scaldwell how warm they were',
        task: {
          by: 'talk',
          person: 'crispin',
          lines: [
            'Warm as toast, all three? That is what I tell them. Nobody listens. They want the red side.',
            'Here. I made it out of a lump that would not sink. I took that as a sign.',
          ],
        },
      },
    ],
    prize: { coins: 900, xp: 1400 },
  },
  {
    id: 'while-it-grins',
    name: 'While It Grins',
    kind: 'errand',
    giver: 'crispin',
    needs: { quests: ['a-step-away'] },
    ask: [
      'There is a long crack in the middle that I have never fished. It looks at me, and I look at my boots.',
      'It opens at two and at eight, morning and evening, for a minute and a half. You want a heat-proof rod.',
      'Bring something up out of it while it grins. I should like to know what is so funny.',
    ],
    steps: [
      {
        goal: 'Land a fish from the Grin, at two or at eight',
        waiting: 'Two and eight, morning and evening. It glows for half a minute first.',
        task: { by: 'catch', count: 1, area: 'ember-isles', habitat: 'the-grin' },
      },
      {
        goal: 'Tell Crispin Scaldwell what is so funny',
        task: {
          by: 'talk',
          person: 'crispin',
          lines: [
            'That? That was in there? All these years I took it personally.',
            'I shall sleep better, and I shall fish it myself, one of these days. Not today.',
          ],
        },
      },
    ],
    prize: { coins: 2200, xp: 3500, bait: { id: 'goldleaf-minnow', count: 5 } },
  },
];

/** The bobber of Slagwater Cut, by the rules of `bobbers.ts`. */
export const SLAGWATER_BOBBERS: readonly Bobber[] = [
  {
    id: 'slag-cork',
    name: 'Slag Cork',
    description: 'A stone that floats, out of spite. At a bite it remembers that it was lava.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'a-step-away' },
  },
];

/** What nobody points to at Slagwater Cut, by the rules of `hidden.ts`. */
export const SLAGWATER_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'cold-drip',
    island: 'slagwater-cut',
    name: 'The drip that waited',
    hint: 'All of it falls in the end, except for one.',
    label: 'Touch the cold drip',
    ...inCut(25.6, 4.2),
    y: CUT.path,
    reach: 1.8,
    lines: [
      'It ran as far as the edge, a long time ago, and thought better of it.',
      'It is quite cold. There are the marks of a great many hands on it, worn smooth, all at one height.',
      'Somebody has left something in the hollow for the next hand.',
    ],
    prize: { coins: 1200, xp: 1200, bait: { id: 'silver-minnow', count: 8 } },
  },
];
