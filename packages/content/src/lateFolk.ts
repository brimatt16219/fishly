import { inRoom } from './insides/index.ts';
import { LAWN } from './maps/rows.ts';
import { HUSH_TREE } from './places/hush.ts';
import { HUSH_AT, lateSpot, MOON_AT, TOE_AT, TOLL_AT } from './places/lateAt.ts';
import { MOON_PAN } from './places/moonBasin.ts';
import { TOE } from './places/theToe.ts';
import type { Flight, HiddenPlace, Quest, Title, Townsperson } from './types.ts';

/**
 * Who lives on the last small places, what they ask for, and what is hidden there and in the
 * Paintbox. Every line must be true of the game, as in `townsfolk.ts`. The Toll Rock has
 * nobody: the rock does its own talking (`latePlaces.ts`).
 */
const LEDGE = 1;

export const LATE_FOLK: readonly Townsperson[] = [
  {
    id: 'mumm',
    name: 'Perpetua Mumm',
    role: 'Says nothing',
    area: 'late-isles',
    ...lateSpot(HUSH_AT, 3.6, 5.2),
    y: LAWN,
    turn: 10,
    reach: 2.4,
    greeting: '(She lays a finger on her lips.)',
    lines: [
      '(She holds up a card: NO SOUND GETS IN HERE. NONE GETS OUT. IT WAS LIKE THIS WHEN I CAME.)',
      '(A card: A BITE MAKES NO SPLASH. IT MAKES RINGS. WATCH FOR THE WHITE ONES.)',
      '(A card: STAND QUITE STILL, AND IT GOES QUIETER YET. OTHER FISH COME THEN.)',
      '(A card, rather worn: YES, IT IS LONELY. NO, I WOULD NOT CHANGE IT.)',
    ],
    after: {
      quest: 'not-a-word',
      line: '(She holds up a card. There is nothing on it. She looks very pleased with it.)',
    },
    says: [
      {
        when: { weather: ['storm'] },
        line: '(A card: THERE IS THUNDER. I CAN SEE IT. IT LOOKS SILLY WITHOUT THE NOISE.)',
      },
      {
        when: { been: 'whistling-arches' },
        line: '(A card: BRYONY FETCH SENT ME A TUNE ONCE. IN AN ENVELOPE. I LIKED THE STAMP.)',
      },
    ],
  },
  {
    id: 'merrin',
    name: 'Merrin Halfpenny',
    role: 'Minds the moon',
    area: 'late-isles',
    ...lateSpot(MOON_AT, -8.8, 5.4),
    y: LAWN,
    turn: 40,
    reach: 2.4,
    greeting: 'It fills at dusk. Mind the edge.',
    lines: [
      "It fills at dusk and is dry by sunrise. In between, tonight's moon lies in it. The real one. Go and see.",
      'Eight nights, eight moons, and each has a fish that comes for no other. The board says which is when.',
      'You may wade in, if you like. She does not mind feet. It is oars that she cannot abide.',
      'One night in eight there is none. Then the door is bare, and I do not have to polish anything.',
    ],
    after: {
      quest: 'seven-on-their-hooks',
      line: 'All seven, and you put them back straight. Take one down for a night whenever the door is bare.',
    },
    says: [
      {
        when: { time: ['day'] },
        greet: 'Dry as a plate. Come back at dusk.',
        line: 'By day it is only a bowl. I sweep it. You would not believe what a moon leaves behind.',
      },
      {
        when: { time: ['night'], weather: ['fog'] },
        line: 'In a fog she looks like an egg. I have told her so. She was quite good about it.',
      },
    ],
  },
  {
    id: 'honoria',
    name: 'Honoria Hamper',
    role: 'Picnics',
    area: 'late-isles',
    ...lateSpot(TOE_AT, 7, 7.4),
    y: LAWN,
    turn: 200,
    reach: 2.4,
    greeting: 'Have a sandwich! Mind the hill.',
    lines: [
      'We come every summer. Such a nice warm hill. Nobody can say why it is warm. It is a warm hill, dear.',
      'There is a white rock on top, quite smooth. Horace says it wants cutting. He never says what he means.',
      'The sign says not to tickle it. I ask you! Who would tickle a hill?',
      'If somebody does, the water is all odd for two minutes. Some people fish in it. I hold on to the cups.',
    ],
    after: {
      quest: 'a-quite-ordinary-hill',
      line: 'I have written it in the visitors\' book. "Hill moved. Weather fair. Egg sandwiches very good."',
    },
    says: [
      {
        when: { been: 'godsdeep' },
        line: 'You have been all the way to that deep place? And is there anybody at the bottom? ... Fancy.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'It is only a shower!',
        line: 'We stay. One does not give up a picnic for a little water. The bread is past saving, of course.',
      },
    ],
  },
];

export const LATE_QUESTS: readonly Quest[] = [
  {
    id: 'not-a-word',
    name: 'Not a Word',
    kind: 'errand',
    giver: 'mumm',
    needs: { level: 200, visited: 'hush' },
    soon: '(A card: YOU ARE STILL VERY LOUD. COME BACK AT LEVEL 200.)',
    ask: [
      '(She holds up a card: CAN YOU BE QUIET?)',
      '(A second card: NOT LIKE THAT. PROPERLY. WITH YOUR FEET AS WELL.)',
      '(A third: SIT BY MY TREE. THEN FISH WITHOUT STIRRING. I SHALL BE WATCHING, AS THERE IS NOTHING TO HEAR.)',
    ],
    replies: [
      {
        say: 'How shall I know that it bites?',
        answer: '(A card: WHITE RINGS. A MARK OVER THE BOBBER. EYES, DEAR.)',
      },
      {
        say: 'Can you not talk at all?',
        answer: '(A card: I CAN. IT IS THE LISTENING THAT DOES NOT WORK HERE.)',
      },
    ],
    no: '(A card: THEN GO AND BE LOUD SOMEWHERE NICE.)',
    off: '(She waves a card after you.)',
    steps: [
      {
        goal: 'Keep still beside the bare tree',
        waiting: '(A card: BY THE TREE. NOT ME. THE TREE.)',
        task: {
          by: 'still',
          ...lateSpot(HUSH_AT, HUSH_TREE.x, HUSH_TREE.z),
          reach: 2.6,
          seconds: 15,
        },
      },
      {
        goal: 'Catch fish in the Dead Quiet of Hush',
        waiting: '(A card: STAND STILL UNTIL IT GOES QUIETER YET. THEN CAST. DO NOT WALK ABOUT.)',
        task: { by: 'catch', count: 3, area: 'late-isles', habitat: 'dead-quiet' },
      },
      {
        goal: 'Show yourself to Perpetua Mumm',
        task: {
          by: 'talk',
          person: 'mumm',
          lines: [
            '(She holds up a card. It says: OH, WELL DONE.)',
            '(On the back, very small: I SAID THAT ALOUD. THE FIRST TIME IN NINE YEARS. NOBODY COULD TELL.)',
          ],
        },
      },
    ],
    prize: { coins: 12_000, xp: 17_000 },
  },
  {
    id: 'seven-on-their-hooks',
    name: 'Seven on Their Hooks',
    kind: 'errand',
    giver: 'merrin',
    needs: { level: 225, visited: 'moon-basin' },
    soon: 'I would ask you to count something for me. At level 225 I should even believe the number.',
    ask: [
      'There is one moon in the basin. So where are the other seven? I lie awake over it. By day, I mean.',
      'They must be under the round door. It is bare on the one night without a moon, and I am afraid of the dark.',
      'Would you look? First get a few Moonpennies, so that you know her light when you see it.',
    ],
    replies: [
      {
        say: 'When is the night without a moon?',
        answer:
          'It is on the board, with all the rest. Every eighth night, and never later than that.',
      },
      {
        say: 'You are afraid of the dark?',
        answer: 'I took this job for the light, dear.',
      },
    ],
    no: 'Then I shall go on wondering. It passes the day.',
    off: 'There had better be seven!',
    steps: [
      {
        goal: 'Catch Moonpennies in the basin, after dark',
        waiting: 'After dusk, any night. They are under every moon.',
        task: { by: 'catch', count: 3, fish: 'moonpenny' },
      },
      {
        goal: 'Go through the round door on a moonless night',
        waiting: 'Look at the board. On that night the water is black, and the door is bare.',
        task: { by: 'visit', ...inRoom('moon-cellar', 0, -1.6), reach: 4.4 },
      },
      {
        goal: 'Tell Merrin Halfpenny how many there are',
        task: {
          by: 'talk',
          person: 'merrin',
          lines: [
            'Seven! On hooks! Like coats! Oh, I shall sleep. I shall sleep all day.',
            'If you are down there again, take one and lay it in the basin. It stays till the morning, for you alone.',
          ],
        },
      },
    ],
    prize: { coins: 15_000, xp: 21_000 },
  },
  {
    id: 'a-quite-ordinary-hill',
    name: 'A Quite Ordinary Hill',
    kind: 'errand',
    giver: 'honoria',
    needs: { level: 250, visited: 'the-toe' },
    soon: 'You look peaky. Eat something, and come and see us at level 250.',
    ask: [
      'Horace has lost his socks. He hung them over the side to wash, and now there is one here and one there.',
      'And he says that the hill MOVED. I told him, hills do not. He says that it did so when he scratched it.',
      'Do find a sock or two. And then go and scratch it, so that he can see that nothing happens.',
    ],
    replies: [
      {
        say: 'The sign says not to.',
        answer: 'That will be about the grass, dear. It is always about the grass.',
      },
      {
        say: 'Is it not a toe?',
        answer: 'What an imagination you have! Horace, did you hear? A TOE.',
      },
    ],
    no: 'Quite right. You are on your holidays.',
    off: 'Take a sandwich with you!',
    steps: [
      {
        goal: 'Catch Odd Socks by the Toe',
        waiting: 'Anywhere round the hill. Stripy ones. He is not proud.',
        task: { by: 'catch', count: 2, fish: 'odd-sock' },
      },
      {
        goal: 'Tickle the hill, and catch something at once',
        waiting: 'Just under the front of it, where it is softest. Then be quick with the rod.',
        task: { by: 'catch', count: 1, area: 'late-isles', habitat: 'toe-stirred' },
      },
      {
        goal: 'Tell Honoria Hamper what happened',
        task: {
          by: 'talk',
          person: 'honoria',
          lines: [
            'Well! It did move. I had the teapot in my hand. Horace is unbearable now.',
            'I dare say that it is a landslip. Upwards. One reads about such things. Here, for your trouble.',
          ],
        },
      },
    ],
    prize: { coins: 14_000, xp: 20_000 },
  },
];

export const LATE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-last-word',
    island: 'hush',
    name: 'The last word',
    hint: 'There is a bell on Hush. Somebody has seen to it.',
    label: 'Look inside the bell',
    ...lateSpot(HUSH_AT, -5.6, 3.4),
    y: LAWN,
    reach: 2,
    lines: [
      'The clapper is wrapped in a stocking. There is a scrap of paper in it, folded very small.',
      'It says: "I was going to say something. Then I heard how nice it was."',
    ],
    prize: { coins: 9_000, xp: 10_000 },
  },
  {
    id: 'a-ladder-to-nowhere',
    island: 'moon-basin',
    name: 'A ladder that stops',
    hint: 'By the basin stands a ladder that leans on nothing.',
    label: 'Look up the ladder',
    ...lateSpot(MOON_AT, 8.6, 5.8),
    y: LAWN,
    reach: 1.9,
    lines: [
      'It goes up eleven rungs, and there it stops. On the last one hangs a duster, still faintly silver.',
      'Eight names are cut into the side, from the tallest down. The lowest is at the height of your knee.',
    ],
    prize: { coins: 10_000, xp: 11_000 },
  },
  {
    id: 'the-first-toll',
    island: 'toll-rock',
    name: 'The first toll',
    hint: 'The Toll Rock keeps the bones. Look behind its back.',
    label: 'Look at the small bones',
    ...lateSpot(TOLL_AT, 4.6, -12.4),
    y: LAWN,
    reach: 2,
    lines: [
      'One set of bones is laid out neatly, with a stone at the head. It was a very small fish.',
      'Scratched into the rock, in letters as deep as your arm: MY FURST. I WAS NOT EVEN HUNGRY. IT SAID PLEESE.',
    ],
    prize: { coins: 9_000, xp: 10_000 },
  },
  {
    id: 'who-sews-here',
    island: 'the-toe',
    name: 'A very long hem',
    hint: 'At the back of the Toe the ground has been mended.',
    label: 'Look at the stitches',
    ...lateSpot(TOE_AT, 3.4, -10),
    y: LAWN,
    reach: 2,
    lines: [
      'The grass is sewn to more grass, with a thread as thick as a mooring rope. It is wool, all of it.',
      'It does not end at the water. It goes on down, and west, and as far as you can see it never once wrinkles.',
    ],
    prize: { coins: 10_000, xp: 11_000 },
  },
  {
    id: 'the-smallest-brush',
    island: 'godsdeep',
    name: 'The smallest brush',
    hint: 'In the Paintbox somebody small has left brushes to dry.',
    label: 'Look at the small brush',
    ...inRoom('deep-paintbox', 21.4, 12.6),
    y: LEDGE,
    reach: 1.9,
    lines: [
      'Eight brushes hang to dry, from as long as a mast to as long as your arm. The smallest is the most worn.',
      'Under it, on the stone, is one small dab of every colour, and a line in chalk: ALL CLEAN. MAY I GO TO BED NOW?',
    ],
    prize: { coins: 11_000, xp: 12_000 },
  },
];

export const LATE_TITLES: readonly Title[] = [
  {
    id: 'last-of-the-small',
    name: 'Round by the Edges',
    earn: { by: 'places', ids: LATE_HIDDEN.map(({ id }) => id) },
  },
];

export const LATE_FLIGHTS: readonly Flight[] = [
  {
    place: 'hush',
    line: 'Nothing whatever to hear',
    seconds: 3.6,
    stops: [[HUSH_TREE.x, 2.4, HUSH_TREE.z]],
  },
  {
    place: 'moon-basin',
    line: 'It is really in there',
    seconds: 4,
    stops: [
      [-4, 3, -7],
      [0, MOON_PAN.water, 0],
    ],
  },
  { place: 'toll-rock', line: 'It would like a word', seconds: 3.8, stops: [[-7, 2.4, -7]] },
  { place: 'the-toe', line: 'A perfectly ordinary hill', seconds: 3.8, stops: [[TOE.x, 3, TOE.z]] },
];
