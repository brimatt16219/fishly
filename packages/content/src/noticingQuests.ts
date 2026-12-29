import { at } from './maps/quayPlaces.ts';
import type { Quest, Title } from './types.ts';

/** The first errands with something to show, to wait for, to ask of several people and to keep still for. */

const STATUES = at.guilds();
/** The last boards of the old quay, over open water. */
const QUAY_END = at.pier(-0.1, 18.6);

export const NOTICING_QUESTS: readonly Quest[] = [
  {
    id: 'still-wet',
    name: 'Still Wet',
    kind: 'errand',
    giver: 'corin',
    needs: { level: 10, visited: 'coral-steps' },
    ask: [
      'I have made a varnish, and I cannot tell you what colour it is. It keeps changing its mind.',
      'Show me a fish that is dressed up: in a coat, or Shiny. I only want to look, and then I shall know.',
    ],
    replies: [
      {
        say: 'Is it not just brown?',
        answer:
          'Brown is what people say when they have stopped looking. ... It may be a little brown.',
      },
      {
        say: 'I am too tired for varnish.',
        answer:
          'So is the varnish. It has been lying down since Tuesday. There is no hurry at all.',
      },
    ],
    no: 'Then it stays in the tin. It is quite happy in the tin. I am the one who lies awake.',
    off: 'It is NOT just brown!',
    steps: [
      {
        goal: 'Show Corin a fish in a coat, or a Shiny one',
        waiting:
          'Mossy, rusty, glassy, Shiny, whatever they are wearing. You keep the fish. Fog is good for coats.',
        task: {
          by: 'show',
          person: 'corin',
          wants: { special: 'any' },
          lines: [
            'Hold it to the light. No, there. THAT is what it is. I have made that, and by the bucket.',
            'There, one rod done. Now nobody breathes on it for two days. You may breathe elsewhere.',
          ],
          wrong:
            'A good fish, and it is the colour of a fish. I want one that has dressed for something.',
        },
      },
      {
        goal: 'Let the varnish dry',
        waiting: 'Still wet. I touched it, to make sure. Now there is a thumb in it.',
        task: { by: 'wait', days: 2 },
      },
      {
        goal: 'See how the varnish came out',
        task: {
          by: 'talk',
          person: 'corin',
          lines: [
            'Dry! All but the thumb, and I have decided that the thumb is meant.',
            'From now on they will all have one, and people will ask for it. This is your share of the thumb.',
          ],
          replies: [
            { say: 'It is brown.', answer: 'It is brown. But it is brown on PURPOSE.' },
            {
              say: 'Whose thumb is it?',
              answer: 'Mine. I thought it over for a long time, and then I tried them both.',
            },
          ],
        },
      },
    ],
    prize: { coins: 500, xp: 550, bait: { id: 'glow-grub', count: 10 } },
  },
  {
    id: 'nobody-in-particular',
    name: 'Nobody in Particular',
    kind: 'errand',
    giver: 'ida',
    needs: { level: 8 },
    ask: [
      'All the guilds of this sea are in my books, and the same people keep not being in any of them.',
      'So I am founding one for them. It wants three members, and I know just who. Ask them nicely.',
      'Gideon Burr, in the yard by the tackle shop. Enid Tallow, on Tidelight Knoll. Alder Gamp, out at Drizzle End.',
    ],
    replies: [
      { say: 'They will all say no.', answer: 'That is how I know that they are right for it.' },
      {
        say: 'What does this guild do?',
        answer:
          'Nothing whatever, and never on a Thursday. I had to put something down for Thursday.',
      },
    ],
    no: 'That is very nearly the spirit of it. Come back when you mean yes.',
    off: 'I shall put you down as maybe!',
    steps: [
      {
        goal: 'Found the guild nobody will join',
        waiting:
          'Three members, and a bow to the statues. Even this one wants a little ceremony. It has a boat trip in it.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'gideon',
              goal: 'Ask Gideon Burr on Lanternquay',
              task: {
                by: 'talk',
                person: 'gideon',
                lines: [
                  'Me, in a guild? With the meetings, and the biscuits? No. I have a tree to look at.',
                  'Is it the one for people who would sooner not? ... No. But it is a good one. Tell her that.',
                ],
                replies: [
                  {
                    say: 'There are biscuits?',
                    answer: 'There are always biscuits. That is how they get you.',
                  },
                  {
                    say: 'I would not join either.',
                    answer: 'You see? That is two of us not in it.',
                  },
                ],
              },
            },
            {
              id: 'enid',
              goal: 'Ask Enid Tallow on Tidelight Knoll',
              task: {
                by: 'talk',
                person: 'enid',
                lines: [
                  'A guild? Would I have to go anywhere? In the daytime? ... No, then.',
                  'Tell her that I was tempted. Tell her that it lasted nearly a minute.',
                ],
              },
            },
            {
              id: 'alder',
              goal: 'Ask Alder Gamp at Drizzle End',
              task: {
                by: 'talk',
                person: 'alder',
                lines: [
                  'I joined something once. It was put off on account of the weather. This is the weather.',
                  'Put me down as a no. In pencil, mind. Ink runs, here.',
                ],
              },
            },
            {
              id: 'bow',
              goal: 'Bow to the four statues on the square',
              task: {
                by: 'emote',
                emote: 'bow',
                ...STATUES,
                reach: 5,
                reads: [
                  'Four bronze faces look out over your head, at nobody in particular.',
                  'It seems to have been the right thing to do.',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Tell Ida Fairlead who said no',
        task: {
          by: 'talk',
          person: 'ida',
          lines: [
            'Three refusals! Then it is full. I shall write "no" beside each name, in my best hand.',
            'It never meets, it wants nothing, and you are its only officer. Wear the title. Or do not. That is the rule.',
          ],
        },
      },
    ],
    prize: { coins: 380, xp: 420, bait: { id: 'lugworm', count: 15 } },
  },
  {
    id: 'the-old-stick',
    name: 'The Old Stick',
    kind: 'errand',
    giver: 'bascombe',
    needs: { level: 6, quests: ['clean-hands'] },
    ask: [
      'Where is the stick you came here with? The driftwood one. Nobody ever throws that one away.',
      'Land me five on it, round this island. It is slow, and it will not help you one bit.',
      'Then come and tell me which of the two of you did the fishing.',
    ],
    replies: [
      {
        say: 'I have a better rod now.',
        answer: 'So you have. I heard. That sort never stops telling people.',
      },
      {
        say: 'That thing? It is a twig.',
        answer: 'It was a twig before you had it, too. It has never pretended to be anything else.',
      },
    ],
    no: 'No hurry. It has waited in the wet before now.',
    off: 'It can hear you, you know!',
    steps: [
      {
        goal: 'Land fish on your driftwood rod',
        waiting: 'The driftwood one, and off this island. I shall know. The others do not creak.',
        task: { by: 'catch', count: 5, area: 'lanternquay', rod: 'driftwood-rod' },
      },
      {
        goal: 'Tell Old Bascombe who did the fishing',
        task: {
          by: 'talk',
          person: 'bascombe',
          lines: [
            'You did. I thought so. It only came along for the walk.',
            'One thing more, and then I have nothing left to teach you. Go to the end of the quay, at dusk.',
            'Stand still. That is all of it. I will not tell you what it is for.',
          ],
        },
      },
      {
        goal: 'Stand still at the end of the quay, at dusk',
        waiting: 'At dusk, at the very end. Stand still. You will be surprised how hard it is.',
        task: {
          by: 'still',
          ...QUAY_END,
          reach: 2.4,
          seconds: 20,
          time: ['dusk'],
          reads: [
            'The boards tick as they cool. A gull changes its mind. The light goes off along the water, and is gone.',
            'Nothing has happened. You find that you would not have missed it.',
          ],
        },
      },
      {
        goal: 'Go back to Old Bascombe',
        task: {
          by: 'talk',
          person: 'bascombe',
          lines: [
            'There. That is the other half of it. Most of them never get that far. They are too busy catching fish.',
            'Sixty years, and that is all I know. It did not take long to tell you, did it?',
          ],
          replies: [
            { say: 'Nothing happened.', answer: 'No. It was good, was it not?' },
            {
              say: 'I only got cold.',
              answer:
                'So do I. I have a coat for it. I have been cold in this coat for sixty years.',
            },
          ],
        },
      },
    ],
    prize: { coins: 260, xp: 320, bait: { id: 'shore-shrimp', count: 15 } },
  },
];

/** A title for each of them, for no reason anybody could give. */
export const NOTICING_TITLES: readonly Title[] = [
  { id: 'thumbprint', name: 'Thumbprint', earn: { by: 'quest', quest: 'still-wet' } },
  {
    id: 'nobody-in-particular',
    name: 'Nobody in Particular',
    earn: { by: 'quest', quest: 'nobody-in-particular' },
  },
  { id: 'old-stick', name: 'Old Stick', earn: { by: 'quest', quest: 'the-old-stick' } },
];
