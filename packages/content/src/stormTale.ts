import { onCrown } from './places/stormcrown/at.ts';
import { BENCH, EYE } from './places/stormcrown/eye.ts';
import { LEVEL } from './places/stormcrown/shape.ts';
import { STORM_ERRAND_TITLES, STORM_ERRANDS } from './stormErrands.ts';
import type { Quest, Title } from './types.ts';

const { town: TOWN, one: ONE, three: THREE, five: TOP } = LEVEL;
/** Before the worn half of the bench. */
const WORN = onCrown(BENCH.x - 0.6, BENCH.z + 1);

/** Where Pim sits down while his player looks round in the Eye, and where he stays afterwards (`stormFolk.ts`). */
const PIM_BY_THE_BENCH = {
  person: 'pim',
  ...onCrown(4.4, -18.6),
  y: BENCH.y,
  turn: 30,
} as const;

/**
 * The quests of the Stormcrown Isles (task 5.22): the ways to its two pieces of gear
 * without a coin, its tale, and the errand about a cat. Every step can be done at any
 * time: what comes with the seventh wave or a strike comes again in under two minutes.
 */
export const STORM_QUESTS: readonly Quest[] = [
  {
    id: 'ringing-in',
    name: 'Ringing It In',
    kind: 'errand',
    giver: 'hepzibah',
    needs: { visited: 'stormcrown-isles' },
    ask: [
      'My arm is tired. The count is never tired. But the arm has been at it since my mother.',
      'Ring the seventh in for me. Twenty of them. Not the sixth, and not when it is long over. WITH it.',
      'Fish from the wall in between. Tabitha owes me a set of oilskins, and yellow was never my colour.',
    ],
    replies: [
      {
        say: 'How shall I know the seventh?',
        answer:
          'There is a white line far out, and then a bell in you somewhere. Ring that one, and then this one.',
      },
      {
        say: 'What if I ring at the wrong time?',
        answer:
          'Then people look up, and nothing comes. They will be very nice about it. That is the worst part.',
      },
    ],
    no: 'Then I shall do it with the other arm. Three. Four.',
    steps: [
      {
        goal: 'Ring the bell with the seventh wave',
        waiting: 'Not to me. To the bell. Look out to sea, and count.',
        task: { by: 'storm', what: 'toll', count: 20 },
      },
      {
        goal: 'Tell Hepzibah that all twenty were in time',
        task: {
          by: 'talk',
          person: 'hepzibah',
          lines: [
            'I know that they were. I stood here and counted. I cannot help it.',
            'It was very quiet, not ringing. I heard a gull. Here are the oilskins. Now you may go where it is wet.',
          ],
        },
      },
    ],
    prize: { coins: 6_000, xp: 9_000, gear: 'oilskins' },
  },
  {
    id: 'glass-for-clogs',
    name: 'Twelve Hot Splinters',
    kind: 'errand',
    giver: 'orla',
    needs: { visited: 'stormcrown-isles', level: 135 },
    soon: 'I need somebody with quick fingers. You have nice ones. Come back when they have had more practice.',
    ask: [
      'You are not going up there in THOSE. It comes down through your hat and goes out by your boots.',
      'Clogs are blown from what it leaves. Each time it strikes, a splinter flies down here onto the strand.',
      'One for each strike, while it still glows. I need twelve for a pair. Somebody has large feet.',
    ],
    replies: [
      {
        say: 'Is it not hot?',
        answer: 'Very. Pick it up at the end that is not. You will know which that was.',
      },
      {
        say: 'How will I see it?',
        answer: 'It glows. And I shall say "There!" I always say "There!" I cannot help it.',
      },
    ],
    no: 'Then stay on the strand. It is a nice strand. It is black, but it means well.',
    steps: [
      {
        goal: 'Pick up a splinter after each strike',
        waiting: 'It lies where it glows. Before the next one comes down, or the sand has it.',
        task: { by: 'storm', what: 'glass', count: 12 },
      },
      {
        goal: 'Bring the splinters to Orla Cullet',
        task: {
          by: 'talk',
          person: 'orla',
          lines: [
            '(She blows, and turns, and blows. It takes no longer than putting on a pair.) Mind. They are still thinking.',
            'There. Now it will look for a way down, and it will not be you. Walk about! CLINK! Oh, that is a good pair.',
          ],
        },
      },
    ],
    prize: { coins: 8_000, xp: 12_000, gear: 'glass-clogs' },
  },
  {
    id: 'somebody-sat-here',
    name: 'Somebody Sat Here',
    kind: 'main',
    giver: 'constance-ells',
    needs: { level: 135, visited: 'stormcrown-isles' },
    soon: 'I shall want somebody for the other end of a string. Not today. It is a longer walk than it looks.',
    ask: [
      'It is a finger smaller. I have measured it every year for thirty years, and this year it is a finger smaller.',
      'Either the string has grown, or it is closing. I need to know which, and I cannot be at both ends.',
      'Would you hold the string? At five of the points. You will need oilskins for most of it. I shall shout.',
    ],
    replies: [
      {
        say: 'Whose crown is it?',
        answer:
          'You are the first who has asked that since I came. Hold the string, and then let us ask.',
      },
      {
        say: 'What if it closes?',
        answer: 'Then we are all of us inside a ring, dear, and somebody will want it back on.',
      },
    ],
    no: 'Of course. I shall tie it to the cat again.',
    off: 'Come BACK and pull it TIGHT!',
    steps: [
      {
        goal: 'Hold the string at five points of the crown',
        waiting:
          'By the wall, by the low step, up on the high isle, and at both ends of the Market. Then we have it.',
        task: {
          by: 'find',
          label: 'Hold the string',
          reach: 2.6,
          spots: [
            { id: 'by-the-wall', ...onCrown(-46.4, 171), y: TOWN },
            { id: 'low-step', ...onCrown(-148.6, 116.4), y: ONE },
            { id: 'high-isle', ...onCrown(-165.4, -5), y: THREE },
            { id: 'market-west', ...onCrown(-120.8, -110.6), y: TOP },
            { id: 'market-east', ...onCrown(-67.6, -111), y: THREE },
          ],
          reads: [
            'You hold the string. Far off somebody shouts a number, and then, after a while, another one.',
            'The fifth time she does not shout at all. The string goes slack, and you hear a pencil break.',
          ],
        },
      },
      {
        goal: 'Ask three people whose crown it is',
        waiting:
          'Somebody who knows sizes. Somebody who has looked at everything that was ever lost. And somebody loud.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'size',
              goal: 'Ask Ottmar Lasting, up in the Boot',
              task: {
                by: 'talk',
                person: 'ottmar',
                lines: [
                  'Heads are not my end. But a stick is a stick. (He measures your string, and then he measures it again.)',
                  "It is a small size. It is a CHILD'S size, of somebody whose boot I should have to build a town in.",
                ],
              },
            },
            {
              id: 'lost',
              goal: 'Ask Rafe Grapnel, up in the Market',
              task: {
                by: 'talk',
                person: 'rafe',
                lines: [
                  'It is not on our list. Everything is on our list. So it was never lost. Somebody has put it down.',
                  'My brother says that it is his. So that is one person fewer.',
                ],
              },
            },
            {
              id: 'loud',
              goal: 'Ask Magnus Squall',
              task: {
                by: 'talk',
                person: 'magnus',
                lines: [
                  'WHOSE IS IT! Sorry. I shout that at it every night from the wall. WHOSE ARE YOU!',
                  "Once it stopped. Only for a moment. As one does when one hears one's name. I went home quite quickly.",
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Ride out three sevenths on the Terraces',
        waiting:
          "A child's? Then it is not closing. It is curling up. Go and stand in it, and tell me if it pulls or pushes.",
        task: { by: 'storm', what: 'wave', count: 3 },
      },
      {
        goal: 'Tell Constance how the wave felt',
        task: {
          by: 'talk',
          person: 'constance-ells',
          lines: [
            'Six times it hurries, and the seventh time it lets go? That is no spin. That is somebody breathing.',
            'Nobody has been to look in the middle, because it is nice there, and we did not trust that.',
            'Take Pim. He has stood on the quay in his good boots since you came. Somebody has told him about shadows.',
          ],
        },
      },
      {
        goal: 'Take Pim into the Eye by boat',
        waiting:
          'In from the east, where the ring is open. He gets sick if one goes round and round.',
        task: {
          by: 'ride',
          person: 'pim',
          from: { ...onCrown(9.4, 151.6), y: 0.75, turn: 40 },
          to: { ...onCrown(EYE.x + 30, EYE.z + 4), reach: 14 },
          aboard: 'Take Pim into the Eye, from the east',
          fast: 'I am NOT sick. I am only looking at the floor.',
          says: [
            {
              at: 0.02,
              line: 'These are my good boots. If there is a monster, it is not to think that I came as I am.',
            },
            {
              at: 0.35,
              line: 'Mother counts to seven, and then she holds on to me. Who is holding on to HER now?',
            },
            {
              at: 0.7,
              line: 'It is all going round. Is it going round, or are we? Do not say. I want to guess.',
            },
          ],
          reads: [
            'The rain stops as if somebody had shut a door on it. It is warm. The water is blue, and lies quite still.',
            'Pim looks down over the side for a long time. "There is one," he whispers. "It is IN the BOAT with us."',
          ],
        },
      },
      {
        goal: 'Find out who else has been here',
        stands: [PIM_BY_THE_BENCH],
        hidden: true,
        waiting:
          'On the little green one, I should think. Where would you sit down, if you were tired of it?',
        task: {
          by: 'find',
          label: 'Look at the bench',
          reach: 2,
          spots: [{ id: 'the-bench', ...onCrown(BENCH.x, BENCH.z + 0.9), y: BENCH.y }],
          reads: [
            'A bench for two, facing the water. One half of it is worn as smooth as a spoon. The other half is quite new.',
            'Pim sits down on the grass beside it, and not on it. "That one is somebody\'s," he says.',
          ],
        },
      },
      {
        goal: 'Keep still by it for a whole round of waves',
        stands: [PIM_BY_THE_BENCH],
        waiting: 'All seven, mind. One cannot get to know anybody in three.',
        task: {
          by: 'still',
          ...WORN,
          reach: 2.4,
          seconds: 100,
          reads: [
            'Six go by, far out. You feel them in the wood. The seventh begins, and comes up, and does not break.',
            'All round the ring the storm lies down, slowly, one side after the other, as a large dog does beside a chair.',
            'You do not look round. After a while something breathes out, and it is not Pim, and it is not you.',
          ],
        },
      },
      {
        goal: 'Ask Hepzibah what she heard',
        stands: [PIM_BY_THE_BENCH],
        waiting:
          'I was at the other end of the string. It went warm in my hand. Hepzibah was on the wall, ask her!',
        task: {
          by: 'talk',
          person: 'hepzibah',
          lines: [
            'Six. And then... (She looks at the rope in her hand as if somebody else had put it there.) I do not know.',
            'I LOST COUNT. Oh. So that is what it is like. It is like being let out early.',
            'It has begun again since. But softer, do you hear? As one goes about when somebody is asleep in the house.',
            'Take this. My grandfather cut it, to count on. I find that I would just as soon listen.',
          ],
        },
      },
    ],
    prize: { coins: 70_000, xp: 60_000, rod: 'count-of-seven-rod' },
    leaves: [
      {
        id: 'cup-for-one',
        ...onCrown(BENCH.x - 0.6, BENCH.z),
        y: BENCH.y + 0.52,
        turn: 20,
        model: 'eye-cup',
      },
      {
        id: 'cup-for-the-other',
        ...onCrown(BENCH.x + 0.6, BENCH.z),
        y: BENCH.y + 0.52,
        turn: -30,
        model: 'eye-cup',
      },
    ],
  },
  {
    id: 'has-anybody-asked',
    name: 'Did Anybody Ask Her?',
    kind: 'errand',
    giver: 'tabitha',
    needs: { level: 135, visited: 'stormcrown-isles' },
    soon: 'There is a matter of trade that I want kept quiet. Come back when you are a bit more waterproof.',
    ask: [
      'That cat is DRY. Look at her. She has sat out there for nine years without a stitch on, and she is dry.',
      'If that gets about I can shut the shop. Find out how she does it. Ask everybody. But quietly.',
    ],
    no: 'Quite right. It is none of our business. It is entirely MINE, though.',
    steps: [
      {
        goal: 'Ask about the cat, quietly',
        waiting:
          'Orla has walked past her for years. Alaric has the shop across. And Magnus... oh dear. Quietly.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'orla',
              goal: 'Ask Orla Cullet',
              task: {
                by: 'talk',
                person: 'orla',
                lines: [
                  'The lightning goes round her too. Without clogs. I have thought about it, and then I stopped.',
                ],
              },
            },
            {
              id: 'alaric',
              goal: 'Ask Alaric Tine',
              task: {
                by: 'talk',
                person: 'alaric',
                lines: [
                  'I held a rod over her once. The drops went to the left. There was no wind. I apologised to her.',
                ],
              },
            },
            {
              id: 'magnus',
              goal: 'Ask Magnus Squall, quietly',
              task: {
                by: 'talk',
                person: 'magnus',
                lines: [
                  'THE CAT? HOW DOES SHE STAY DRY? I DO NOT KNOW! HAS ANYBODY ASKED THE CAT? Sorry. Has anybody?',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Ask the cat',
        waiting:
          'Everybody heard. The whole harbour heard. Well then. Ask her. Nobody else has, it seems.',
        task: {
          by: 'talk',
          person: 'never',
          lines: [
            '"Nine years," says the cat. "I thought that somebody would never ask. It is what I am called after."',
            '"I go between them. There is a great deal of room between drops. People will always walk straight INTO rain."',
            '"Sit down here for a while. Do not think of your hat."',
          ],
        },
      },
      {
        goal: 'Sit with her, and do not think of your hat',
        waiting: 'She is SHOWING you? Then what are you doing here with me? Go and sit!',
        task: {
          by: 'still',
          ...onCrown(20, 145),
          reach: 2.6,
          seconds: 30,
          reads: [
            'You think of your hat. You are wet. You think of it a little less, and you are a little less wet.',
            'Then for the length of a breath there is only room, and drops standing about in it. The cat nods.',
          ],
        },
      },
      {
        goal: 'Tell Tabitha how it is done',
        task: {
          by: 'talk',
          person: 'tabitha',
          lines: [
            'BETWEEN them? One has only to not think of a hat? (She sits down on a bale, and begins to laugh.)',
            'I am safe, then. Nobody in this town will ever manage that. Nobody has thought of anything ELSE since 1702.',
            'She has sent you this. It was lying on my counter, dry. It changes with the weather. So does she, I suppose.',
          ],
        },
      },
    ],
    prize: { coins: 9_000, xp: 14_000, rod: 'weatherwise-rod' },
  },
  ...STORM_ERRANDS,
];

/** The deed for the Crown Prong, which stands with the others in `deeds.ts`. */
export const PRONG_DEED: Quest = {
  id: 'hold-it-up',
  name: 'Hold It Up',
  kind: 'deed',
  opens: 'crown-prong-rod',
  stands: { ...onCrown(23, 116.8), y: TOWN, turn: 40 },
  giver: 'alaric',
  needs: { level: 150, visited: 'stormcrown-isles' },
  ask: [
    'It hums. It has a point, and it is gold, and it hums. I have never dared to hold THAT one up.',
    "It wants to be struck. Once. Then it is a rod, and until then it is a piece of somebody's hat.",
    'Take it to the wood on the Kiln Isle. In CLOGS. Stand by the tree that crackles, and hold it up, and wait.',
  ],
  replies: [
    {
      say: 'Which tree?',
      answer:
        'It sparks at the tips for a while before. Five of them are tall enough. They take turns.',
    },
    {
      say: 'Will it hurt?',
      answer:
        'It tickles. Everything tastes of spoons until supper. In clogs, I mean. Do wear the clogs.',
    },
  ],
  no: 'No. I say that too, every morning.',
  off: 'CLOGS!',
  steps: [
    {
      goal: 'Stand by the glass tree that is struck',
      waiting: 'The one that sparks at its tips. By it, not under the next one. And hold it UP.',
      task: { by: 'storm', what: 'struck', count: 1 },
    },
    {
      goal: 'Bring it back to Alaric Tine',
      task: {
        by: 'talk',
        person: 'alaric',
        lines: [
          'It has stopped humming. (He takes it, gives it back at once, and shakes his hand.) Out LOUD, I mean.',
          'Twelve! That counts as twelve! I was very nearly there! Look at your eyebrows. Both of them! Well done.',
          'It is a rod. It has a price, which I am sorry about. One does not get gold like that off a tree.',
        ],
      },
    },
  ],
  prize: { coins: 12_000, xp: 20_000 },
};

export const STORM_TITLES: readonly Title[] = [
  { id: 'sat-with-it', name: 'Good Company', earn: { by: 'quest', quest: 'somebody-sat-here' } },
  { id: 'counted-to-seven', name: 'Counted to Seven', earn: { by: 'quest', quest: 'ringing-in' } },
  { id: 'stormproof', name: 'Stormproof', earn: { by: 'page', area: 'stormcrown-isles' } },
  ...STORM_ERRAND_TITLES,
];
