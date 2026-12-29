import { FLEETING } from '../fleeting.ts';
import { BRIGHT_GROUND, DOUBTFUL_GROUND } from '../insides/fleetingInsides.ts';
import { inRoom } from '../insides/index.ts';
import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from '../types.ts';
import { WOOD_AT } from './overnightWood.ts';
import { LEVEL } from './simmerdown/at.ts';

/**
 * Who has to do with what is not always there (tasks 5.14 and 5.55): the man who counts the
 * Overnight Wood, the girl with the rain gauge, the neighbour of somebody who is never in,
 * and whoever winds the colours up when a rainbow is over.
 */
const WOOD = 'as-the-wood-goes';
const HATS = 'nothing-at-night';
const BOWL = 'a-bowl-kept-full';
const TEA = 'tea-for-nobody';
const LIGHTS = 'all-seven-colours';
const { doubtful } = FLEETING;
const wood = (x: number, z: number) => ({ x: WOOD_AT.x + x, z: WOOD_AT.z + z });
const area = 'lanternquay' as const;

export const FLEETING_FOLK: readonly Townsperson[] = [
  {
    id: 'hollis',
    name: 'Hollis Tally',
    role: 'Counts the wood',
    area,
    ...wood(4.6, 4.6),
    y: LAWN,
    turn: 20,
    reach: 2.3,
    greeting: 'Seven. Still seven.',
    lines: [
      'I plant nothing. I count. Somebody lets a fish go, and I count, and in the morning it is taller.',
      'The root by the pond takes back whatever came out of it. Small ones, all at once. Great ones, ask them.',
      'It is all of you together that do it. Alone you can watch it grow. Together you can hardly keep count.',
      'Seed, spring, summer, windfall, winter, and seed again. Each has fish that the others never see.',
      'If nobody comes it grows by itself, slowly, out of stubbornness. It is on the board how far it is.',
    ],
    after: {
      quest: WOOD,
      line: 'There is one mark on my board that is only for you. No, I shall not say which. Count.',
    },
    says: [
      {
        when: { friend: true },
        line: 'Two of you! Stand still. One, two. I like to be sure.',
      },
      {
        when: { carrying: { fish: 'what-hollis-heard' } },
        line: 'That is a branch. You have caught a branch. I do not wish to see it from the front.',
      },
      {
        when: { time: ['night'] },
        greet: 'I am asleep.',
        line: 'Violet? They are brown. It is dark, that is all it is. Go to bed. Mind your hat.',
      },
      {
        when: { carrying: { fish: 'next-year' } },
        line: 'You have Next Year with you. Do not drop it. We should have to go straight on to the one after.',
      },
    ],
  },
  {
    id: 'fenella',
    name: 'Fenella Gage',
    role: 'Measures the rain',
    area,
    x: 186,
    z: -288,
    y: LEVEL.knoll,
    turn: 30,
    reach: 2.3,
    greeting: 'Eleven millimetres!',
    lines: [
      'There are three old bowls: here, among the fruit trees, and in the wood of moths. Rain fills them.',
      'An hour of rain and one of them is full. Then it runs out again, unless somebody puts the stopper in.',
      'Where the fish come from? Down. I have a drawing of it, with arrows.',
      'If you are in a hurry, the keeper of a shrine sells rain. I call that cheating. I do it on birthdays.',
    ],
    after: {
      quest: BOWL,
      line: 'I have written you down under "Rain, helped by". It is a short list, and you are at the top.',
    },
    says: [
      {
        when: { weather: ['rain'] },
        greet: 'It is FILLING!',
        line: 'Go on, go on, the bowl! It will not rain for ever. It never has, and I have looked it up.',
      },
      {
        when: { weather: ['storm'] },
        line: 'My gauge has blown away. I shall write "a great deal".',
      },
      {
        when: { weather: ['clear'] },
        line: 'Nothing today. I have written down a nought. I make them as nicely as I can.',
      },
    ],
  },
  {
    id: 'nan-loomey',
    name: 'Nan Loomey',
    role: 'Has a neighbour',
    area,
    x: -164,
    z: -22,
    y: LAWN,
    turn: 40,
    reach: 2.3,
    greeting: 'Did you see a light?',
    lines: [
      'I have a neighbour. Not here. Over there, some nights. And then again over THERE.',
      'It is on nights with fog, and on nights with no moon. After six in the evening, and gone by six.',
      'One sees a window first. Sail at the window. The rest of the isle comes when it is called.',
      'It is never in the same place two nights running. I put it down to shyness.',
    ],
    after: {
      quest: TEA,
      line: 'So there IS somebody. I shall bake. I shall bake for a somebody.',
    },
    says: [
      {
        when: { weather: ['fog'], time: ['night', 'dusk'] },
        greet: 'Tonight! Look!',
        line: 'It is out there now, I am sure of it. You will find it on your chart if you look sideways.',
      },
      {
        when: { weather: ['fog'] },
        line: 'Fog! If it holds until six you will want to be in your boat.',
      },
    ],
  },
  {
    id: 'orrin-skein',
    name: 'Orrin Skein',
    role: 'Winds up the rainbow',
    area,
    ...inRoom('brightfoot', 6.8, 2.6),
    y: BRIGHT_GROUND,
    turn: 330,
    reach: 2.4,
    greeting: 'Mind the violet, it is wet.',
    lines: [
      'It all has to be wound up again by the evening, or it gets into the weather.',
      'The pool goes with the spool. Warm, green, cold, and round. Each has fish of its own colour.',
      'When it is over you will be put down where you came up. Nobody has ever been dropped. Nobody heavy.',
      'You can order one, at a shrine. They think that they make it there. I say nothing.',
    ],
    after: {
      quest: LIGHTS,
      line: 'All seven, and none of them run. If ever I want a day off, I know who has the hands for it.',
    },
    says: [
      {
        when: { carrying: { fish: 'crock' } },
        line: 'You have found the crock! And everybody down there looks at the END of the rainbow. It is one of two.',
      },
      {
        when: { friend: true },
        line: 'Two at once! Stand apart a little. It was only ever wound for one.',
      },
    ],
  },
];

export const FLEETING_QUESTS: readonly Quest[] = [
  {
    id: WOOD,
    name: 'As the Wood Goes',
    kind: 'errand',
    giver: 'hollis',
    ask: [
      'You fish? Good. Everybody takes something out of a wood. I am short of people who put it back.',
      'Land a few out of the pond. Then go to the root there, and let them go again. That is all. That is everything.',
    ],
    replies: [
      {
        say: 'And what do I get?',
        answer: 'Shade, if you hurry. And I have some coins that I found while I was counting.',
      },
      {
        say: 'Does it matter which fish?',
        answer:
          'Any that came from here. A rarer one is worth more. I did not decide that, the wood did.',
      },
    ],
    no: 'As you like. It will grow without you. It will only take its time about it.',
    steps: [
      {
        goal: 'Land 2 Rootlets from the pond',
        waiting: 'They are in there at any age of the wood. Thin and brown. They take a worm.',
        task: { by: 'catch', count: 2, area: 'midway-isles', fish: 'rootlet' },
      },
      {
        goal: 'Let 2 fish of the wood go at the root',
        waiting:
          'The great root on the left of the pond. Stand by it, with something from the pond in your bag.',
        task: { by: 'act', act: 'let-go', count: 2 },
      },
      {
        goal: 'Tell Hollis Tally what you heard',
        task: {
          by: 'talk',
          person: 'hollis',
          lines: [
            'A creak? Overhead? That was you. That was a finger of a tree, and it is there for good.',
            'I have written it on the board. No names. "Somebody", it says. There are a great many of them by now.',
            'Come back tomorrow. It will be somewhere else by then. In the year, I mean.',
          ],
        },
      },
    ],
    prize: { coins: 1300, xp: 1500, bait: { id: 'glow-grub', count: 12 } },
  },
  {
    // The nights of the wood from its summer on, of which he will not hear.
    id: HATS,
    name: 'Nothing Happens at Night',
    kind: 'errand',
    giver: 'hollis',
    needs: { quests: [WOOD] },
    ask: [
      'I hang my hat on the third mound of an evening. Summer comes, and in the morning it is gone. I am careless.',
      'There is nothing here at night. I have counted. But if you should be up in any case, would you look for it?',
    ],
    replies: [
      {
        say: 'I heard giggling',
        answer: 'That will have been a branch. They do that. I have it down as a branch.',
      },
      {
        say: 'Why only from the summer on?',
        answer: 'In seed and in spring I lose nothing. It is the leaves, I expect. A man looks up.',
      },
    ],
    no: 'Quite right. There is nothing to see. I sleep like a log, and so do they.',
    steps: [
      {
        goal: 'Land a Thumbnip from the pond at night',
        waiting:
          'After nine, in summer, windfall or winter. They bite the bar. Keep them inside, and it heals.',
        task: { by: 'catch', count: 1, area: 'midway-isles', fish: 'thumbnip' },
      },
      {
        goal: 'Take the hat back from whoever wears it',
        waiting:
          'By night, from the summer on. Somebody small, by one of the trees. He runs twice, then he is spent.',
        task: { by: 'act', act: 'hat', count: 1 },
      },
      {
        goal: 'Bring Hollis Tally his hat',
        task: {
          by: 'talk',
          person: 'hollis',
          lines: [
            'My hat! Behind a TREE. Well, there you are. The wind. It will have been the wind.',
            'There is a bite out of the brim. Moths. Do not tell me otherwise, please. I have to sleep here.',
            'For your trouble. And if you should hear anything at night, you did not.',
          ],
        },
      },
    ],
    prize: { coins: 2200, xp: 2600, bait: { id: 'silver-minnow', count: 12 } },
  },
  {
    id: BOWL,
    name: 'A Bowl Kept Full',
    kind: 'errand',
    giver: 'fenella',
    ask: [
      'I can measure the rain, but I cannot keep it. It runs out of the bottom, you see. There is a hole.',
      'When it rains, fish in one of the bowls, and put the stopper in for the next person. Would you?',
    ],
    no: 'It is not raining now in any case. Well. It is not raining HERE now in any case.',
    steps: [
      {
        goal: 'Land a fish out of a rain bowl',
        waiting:
          'Here, in the orchard or in the wood of moths, once it has rained for a while. Stand two steps back.',
        task: { by: 'catch', count: 1, area: 'near-isles', habitat: 'rain-bowl' },
      },
      {
        goal: 'Put the stopper into a full bowl',
        waiting:
          'It hangs on a chain at the rim. If somebody has been before you, try another bowl.',
        task: { by: 'act', act: 'stopper', count: 1 },
      },
      {
        goal: 'Go back to Fenella Gage',
        task: {
          by: 'talk',
          person: 'fenella',
          lines: [
            'And it held? It HELD. I must measure it. I must measure it twice.',
            'Do you know what that is, rain that stays? That is a pond. You have made a pond.',
          ],
        },
      },
    ],
    prize: { coins: 700, xp: 800, bait: { id: 'shore-shrimp', count: 15 } },
  },
  {
    id: TEA,
    name: 'Tea for Nobody',
    kind: 'errand',
    giver: 'nan-loomey',
    ask: [
      'It is about my neighbour. I have waved for thirty years. Nobody waves back, but the window is always lit.',
      'Would you call there for me? It wants a boat and a night with fog, or with no moon. And bring them a fish.',
    ],
    replies: [
      {
        say: 'Where does it lie?',
        answer:
          'One of eight places. Look for a window on the water, and on your chart, once it is night.',
      },
      {
        say: 'What are they like?',
        answer: 'Tidy. I have only ever seen the light go out, but it goes out very tidily.',
      },
    ],
    no: 'No hurry. They will be out. They are always out.',
    steps: [
      {
        goal: 'Call at Doubtful Isle, by the table',
        waiting:
          'A night of fog, or with no moon, from six until six. Your chart has a smudge then. A shrine sells fog.',
        task: {
          by: 'visit',
          ...inRoom(doubtful.room, doubtful.plate.x, doubtful.plate.z),
          reach: 3,
          reads: [
            'A table for one. The tea is hot, the chair is warm, and a door is just falling shut somewhere.',
            'On a card, in a small round hand: "Back in a moment." The ink has not dried.',
          ],
        },
      },
      {
        goal: 'Leave a fish on the empty plate',
        waiting: 'One from your bag that you can spare, Rare at the most. It is only polite.',
        task: { by: 'act', act: 'plate', count: 1 },
      },
      {
        goal: 'Tell Nan Loomey who lives there',
        waiting: 'The garden gate leads out near me, if you should be without a boat.',
        task: {
          by: 'talk',
          person: 'nan-loomey',
          lines: [
            'Hot, you say? And the chair warm? Then they had only just gone. They always have.',
            'Next time there will be an answer on that plate. One does not leave a guest without an answer.',
            'I have put something by, for whoever would go. I thought that it would be for a braver person. It is not.',
          ],
        },
      },
    ],
    prize: { coins: 2200, xp: 2400, bait: { id: 'silver-minnow', count: 12 } },
  },
  {
    id: LIGHTS,
    name: 'All Seven Colours',
    kind: 'errand',
    giver: 'orrin-skein',
    ask: [
      'You have come at the right moment. They run into each other, my colours, if nobody keeps them apart.',
      'One fish from each light of the pool, so that I can see if it is still the right shade. It turns by itself.',
    ],
    no: 'Then enjoy the view. It is all sky. I have asked for something else to be put in.',
    steps: [
      {
        goal: 'Land a fish of the warm light',
        waiting: 'Red, orange, yellow. If the pool is another colour, wait for it to turn over.',
        task: { by: 'catch', count: 1, area: 'midway-isles', habitat: 'warm-light' },
      },
      {
        goal: 'Land a fish of the green light',
        waiting: 'It comes after the warm one. If the rainbow goes first, there will be another.',
        task: { by: 'catch', count: 1, area: 'midway-isles', habitat: 'green-light' },
      },
      {
        goal: 'Land a fish of the cold light',
        waiting:
          'Blue, indigo and violet, after the green. You may come back for it with the next rainbow.',
        task: { by: 'catch', count: 1, area: 'midway-isles', habitat: 'cold-light' },
      },
      {
        goal: 'Show Orrin Skein that none of them has run',
        task: {
          by: 'talk',
          person: 'orrin-skein',
          lines: [
            'Hold them up. Red is red. Green, yes. And that is an indigo, whatever people say about indigo.',
            'Not a drop has run. Here, this was in the crock. It gets in the way of the winding.',
          ],
        },
      },
    ],
    prize: { coins: 2600, xp: 2800, bait: { id: 'silver-minnow', count: 14 } },
  },
];

export const FLEETING_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-seventh-mound',
    island: 'overnight-wood',
    name: 'The one that is his',
    hint: 'Seven mounds, says Hollis Tally. Who counts Hollis Tally?',
    label: 'Look behind the mound',
    ...wood(-9.4, 4.2),
    y: LAWN,
    reach: 1.5,
    lines: [
      'A small tin, and in it a list of every tree that has ever stood here. It is a very long list.',
      'At the top, in a child\'s hand: "One." It is dated on a day when this was open sea.',
      'Under the list lies something for whoever reads that far.',
    ],
    prize: { coins: 700, xp: 800, bait: { id: 'glow-grub', count: 10 } },
  },
  {
    id: 'nobodys-coat',
    island: 'drizzle-end',
    name: "Nobody's washing",
    hint: 'On an isle that is not there, somebody hung out washing.',
    label: 'Look at the washing',
    ...inRoom(doubtful.room, 6, -4.6),
    y: DOUBTFUL_GROUND,
    reach: 1.6,
    lines: [
      'Two shirts and a sheet with holes for the eyes. All of it is dry, in all this fog.',
      'There is a name sewn into every collar, neatly. It is yours. In the pocket is some change.',
    ],
    prize: { coins: 900, xp: 1000, bait: { id: 'silver-minnow', count: 10 } },
  },
];

export const FLEETING_TITLES: readonly Title[] = [
  { id: 'woodwarden', name: 'of the Overnight Wood', earn: { by: 'quest', quest: WOOD } },
  { id: 'nobodys-guest', name: "Nobody's Guest", earn: { by: 'quest', quest: TEA } },
  { id: 'seven-coloured', name: 'the Seven-Coloured', earn: { by: 'quest', quest: LIGHTS } },
];
