import { inRoom } from './insides/index.ts';
import { onCrown } from './places/stormcrown/at.ts';
import { LEVEL } from './places/stormcrown/shape.ts';
import type { HiddenPlace, PaperMove, Quest, Title } from './types.ts';

const { town: TOWN } = LEVEL;
/** The floor of every room. */
const FLOOR = 1;

/** Up into the wind and back, never for long on one side: whoever leans too far has it at their back. */
const INTO_THE_WIND: readonly PaperMove[] = [
  [0.62, 1.5, 0.5],
  [0.4, 1.8, 0.4],
  [0.68, 2, 0.5],
  [0.5, 1.5, 0.6],
  [0.32, 1.6, 0.3],
  [0.58, 1.9, 0.4],
];

/** What came to Lee Harbour with its second half (task 5.22): its trial, a chain and two errands. */
export const STORM_ERRANDS: readonly Quest[] = [
  {
    id: 'lean-on-it',
    name: 'Lean on It',
    kind: 'errand',
    giver: 'ivo',
    needs: { level: 135, visited: 'stormcrown-isles' },
    soon: 'You are still far too cheerful for this. Come back when more has gone wrong.',
    ask: [
      'I have not begun, but I practise. A paper fish, on a string, in this. It is every bit as bad as it sounds.',
      'There is a gust every few breaths. Let go in one, and it takes your bar out to sea. I have watched it.',
      'So one leans on it. It is the only thing in this town that will hold a person up. Will you try?',
    ],
    replies: [
      {
        say: 'How do I lean?',
        answer: 'Hold. As it comes, hold, and do not let go until it has. It cannot last. It does.',
      },
      {
        say: 'Could it get any worse?',
        answer: 'Oh, yes. There might be somebody watching. There will be. I shall be.',
      },
    ],
    no: 'I understand completely. I should not have asked. It has made things a little worse.',
    off: 'LEAN!',
    steps: [
      {
        goal: 'Bring it in, and hold in every gust',
        task: {
          by: 'trial',
          person: 'ivo',
          rule: { by: 'gusts', every: 2.6, lasts: 0.8, speed: 0.55, costs: 0.12 },
          lands: 14,
          path: INTO_THE_WIND,
          says: [
            'Four puffs count it in. While all four stand there it blows: hold, and your bar leans on it and stays.',
            'Let go in a gust, and the bar is off to the left, and some of the catch with it. In between, just fish.',
          ],
          lost: 'There it goes. Well, now you know. Hold as it comes. Not after. Everybody does after.',
          lines: [
            'You held. All of it. I have only ever seen the wall do that.',
            'Now I have nothing left to say to you, and it is my turn, and I still have not begun. So it DID get worse.',
          ],
        },
      },
    ],
    prize: { coins: 9_000, xp: 14_000 },
  },
  {
    id: 'against-the-letter',
    name: 'Against the Letter',
    kind: 'errand',
    giver: 'dilys-gust',
    needs: { level: 135, visited: 'stormcrown-isles' },
    soon: 'You would be blown off the first corner. Come back when there is a bit more of you.',
    ask: [
      'If I throw a letter upwind here, it goes once round the whole crown and comes back to me. Every time.',
      'I always wanted to know whether a boat could do it. Eight gates of buoys, round the outside. WITH the storm.',
      'You set off at the first gate, off the end of the wall, and come home through it. I shall throw.',
    ],
    replies: [
      {
        say: 'In which boat?',
        answer:
          'In your own. The letter knows how fast each of them can go. It is a very fair letter.',
      },
      { say: 'Who is it to?', answer: 'Me. I do write to myself. The post is excellent.' },
    ],
    no: 'Then I shall go on losing to it by myself.',
    steps: [
      {
        goal: 'Sail round the crown in a fair time',
        waiting:
          'Off the end of the wall, between the gold buoy and the red one. Then keep the crown on your right.',
        task: { by: 'sail', course: 'ring', within: 'fair' },
      },
      {
        goal: 'Tell Dilys Gust who was first',
        task: {
          by: 'talk',
          person: 'dilys-gust',
          lines: [
            'You! By a nose! It came round the corner, and there you were, and it did not know where to look.',
            'It says "Dear Dilys, I am sorry that I am late." It has never had to say that before.',
          ],
        },
      },
    ],
    prize: { coins: 9_000, xp: 14_000 },
  },
  {
    id: 'before-it-lands',
    name: 'Before It Lands',
    kind: 'errand',
    giver: 'dilys-gust',
    needs: { quests: ['against-the-letter'] },
    ask: [
      'It wants to try again. It has been practising. I found it on the roof this morning, all out of breath.',
      'Close in along the buoys, and never let go of the wind. A swift round, this time. I shall throw it properly.',
    ],
    no: 'I shall tell it that you are afraid. No, I shall not. It would never let me hear the end of it.',
    steps: [
      {
        goal: 'Sail round the crown in a swift time',
        waiting:
          'It is up there, stretching. Close in along the gold ones, and do not brake for anybody.',
        task: { by: 'sail', course: 'ring', within: 'swift' },
      },
      {
        goal: 'Tell Dilys Gust that it has landed',
        task: {
          by: 'talk',
          person: 'dilys-gust',
          lines: [
            'You were home before it had LANDED. I had to stand there with my hand out. So did you. It was lovely.',
            'It has asked to be posted the ordinary way from now on. Second class. I think that it needs a rest.',
          ],
        },
      },
    ],
    prize: { coins: 14_000, xp: 20_000 },
  },
  {
    id: 'one-in-five',
    name: 'One in Five',
    kind: 'errand',
    giver: 'rolf',
    needs: { level: 135, visited: 'stormcrown-isles' },
    soon: 'I would tell you something. But you look like somebody who believes things. Come back when you do less.',
    ask: [
      "I have hidden my brother's book, with everything in it that was ever lost. I shall say five things about it.",
      'ONE of them is true. I hardly slept. It is on the Terraces or in the Eye. It is NOT in Lee Harbour.',
      'It is on the Kiln Isle. It is here in the Market. And it is on the same island as a cat. There. That is five.',
    ],
    replies: [
      {
        say: 'Which one is true?',
        answer: 'The one that you like least. That is lie number six, and it does not count.',
      },
      {
        say: 'Why is one of them true?',
        answer: 'My brother bet that I could not. I have never felt so ill in my life.',
      },
    ],
    no: 'Quite right. I would not trust me either. That one was free, and it was true. Oh no.',
    steps: [
      {
        goal: 'Tell Rafe which of the five is true',
        waiting:
          'Go to my brother. He writes down who believes what. He is upstairs. That is really where he is.',
        task: {
          by: 'persuade',
          person: 'rafe',
          rounds: [
            {
              says: [
                'Five sentences, and only one of them true. Take each, say that it is so, and count. Well? Which one?',
              ],
              answers: [
                {
                  id: 'far',
                  say: 'The Terraces or the Eye',
                  answer:
                    'Then it is not in Lee Harbour, and that is true as well. Two. He never manages two.',
                },
                {
                  id: 'not-harbour',
                  say: 'Not in Lee Harbour',
                  answer:
                    'Then it is somewhere else, and he has named everywhere else. That makes another. Two.',
                },
                {
                  id: 'kiln',
                  say: 'On the Kiln Isle',
                  answer:
                    'If it is there, then it is not in Lee Harbour, and he has told the truth twice. Him?',
                },
                {
                  id: 'market',
                  say: 'Here in the Market',
                  answer:
                    'I have looked. And it would make two of them true. He would have had to lie down.',
                },
                {
                  id: 'cat',
                  say: 'On the island of a cat',
                  answer:
                    'One, and only one. There is one cat, and she lives in Lee Harbour. So it is there.',
                },
              ],
            },
          ],
          lines: [
            'So he can do it. (He writes it down.) "Told the truth. Once. Before witnesses."',
            'It is somewhere dry, then, or he would have had to say "wet". And only one thing there is dry.',
          ],
        },
      },
      {
        goal: 'Look for the book by the one dry thing',
        waiting:
          'In Lee Harbour. The driest thing in Lee Harbour. She has been sitting there for nine years.',
        task: {
          by: 'find',
          label: 'Ask her to get up',
          reach: 1.8,
          spots: [{ id: 'under-never', ...onCrown(20.2, 145.4), y: TOWN }],
          reads: [
            '"I wondered when," says the cat, and moves over by exactly one book. It is quite warm, and quite dry.',
          ],
        },
      },
      {
        goal: 'Bring Rafe his book',
        waiting:
          'You have it? Then I never said anything. I was asleep. Take it upstairs, before I hide it again.',
        task: {
          by: 'talk',
          person: 'rafe',
          lines: [
            'All there. Even the page with the things that I lost myself. (He shuts that one quickly.)',
            'He has written something in it. "This is the best brother that I have." Hm. Lie or true? I have only the one.',
          ],
        },
      },
      {
        goal: 'Tell Rolf that the bet is lost',
        task: {
          by: 'talk',
          person: 'rolf',
          lines: [
            'So I told the truth, and somebody BELIEVED it. It went all down my back. I shall never do it again.',
            'I enjoyed it very much, and you are not my friend, and do not come back. There. Now I feel better.',
          ],
        },
      },
    ],
    prize: { coins: 11_000, xp: 16_000 },
  },
  {
    id: 'frills',
    name: 'Frills',
    kind: 'errand',
    giver: 'tabitha',
    needs: { quests: ['has-anybody-asked'] },
    ask: [
      'Forty years, and all of it yellow, with a flap. I should like ONCE to sew something with frills on it.',
      'Nobody here has the weather for it. A frill would last until the corner. Find me somebody who could wear one.',
      'Ask about. And you never saw what is under this hem. That is a private frill.',
    ],
    replies: [
      {
        say: 'What are frills for?',
        answer: 'NOTHING. That is what is so lovely. Everything in this town is for something.',
      },
      {
        say: 'Could you not wear it?',
        answer: 'Under the hem, where nobody looks. I should like somebody to look.',
      },
    ],
    no: 'No. No, it was silly. Hand me the yellow.',
    steps: [
      {
        goal: 'Ask who could wear a frill here',
        waiting:
          "Hugh sees people without their coats on. Constance has everybody's measure. And Magnus... well.",
        task: {
          by: 'gather',
          parts: [
            {
              id: 'hugh',
              goal: 'Ask Hugh Battens',
              task: {
                by: 'talk',
                person: 'hugh',
                lines: [
                  'A frill? It would have to be screwed down. There was one on my best chair. In the room, there.',
                ],
              },
            },
            {
              id: 'constance',
              goal: 'Ask Constance Ells',
              task: {
                by: 'talk',
                person: 'constance-ells',
                lines: [
                  'It would need a person who never goes out. We have one. I measured the door. She fits.',
                ],
              },
            },
            {
              id: 'magnus',
              goal: 'Ask Magnus Squall',
              task: {
                by: 'talk',
                person: 'magnus',
                lines: [
                  'FRILLS! Sorry. No. (He looks at his sleeves for a while.) What colour would they be?',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Ask Osanna, in the Candle Room',
        waiting:
          'Never goes out? OSANNA! In the house at the west end, with the candle. Of course! There is no wind in there!',
        task: {
          by: 'talk',
          person: 'osanna',
          lines: [
            'For me? But who would see it? ... The candle would see it. It has only ever seen this.',
            'I should like one that goes all the way round. If it is no trouble. I have thought about it for eleven years.',
          ],
        },
      },
      {
        goal: 'Cut the frill off the best chair in the inn',
        waiting:
          'I have thread, and I have her measure. I have no FRILL. Hugh said something about a chair. Take scissors.',
        task: {
          by: 'find',
          label: 'Cut off the frill',
          reach: 1.7,
          spots: [{ id: 'chair-frill', ...inRoom('battened-room', 3.7, -2.1), y: FLOOR }],
          reads: [
            'It goes round the back, where nobody has looked since it was screwed down. Four metres of it, quite clean.',
          ],
        },
      },
      {
        goal: 'Bring Tabitha the frill',
        task: {
          by: 'talk',
          person: 'tabitha',
          lines: [
            '(She says nothing. She sews. It takes a while, and somebody else has to mind the shop. It is you.)',
            'There. It is of no use at all. It is the best thing I have ever made. Take it to her, and mind the CORNER.',
          ],
        },
      },
      {
        goal: 'Bring Osanna what Tabitha has sewn',
        waiting: 'Go BETWEEN the drops! Somebody told me how!',
        task: {
          by: 'talk',
          person: 'osanna',
          lines: [
            '(She turns round once, and all the frills go out, and the flame leans over to look, and stands up again.)',
            'I went to the window in it. Somebody on the quay waved. I had quite forgotten that it goes both ways.',
            'Tell her that it moves when I breathe out. So now I do.',
          ],
        },
      },
    ],
    prize: { coins: 10_000, xp: 15_000 },
  },
  {
    id: 'the-finger',
    name: 'The Finger',
    kind: 'errand',
    giver: 'constance-ells',
    needs: { quests: ['somebody-sat-here', 'frills'] },
    ask: [
      'It is a finger smaller. I did not say WHOSE finger. Nobody asked me, and I was a little frightened.',
      'It is not a metre and not an inch. It is one finger, laid across. Somebody has taken it in by hand.',
      'There is a door under the wall. The sea stands in it. After each seventh it is sucked dry, for a few breaths.',
    ],
    replies: [
      {
        say: 'What is behind the door?',
        answer:
          'The inside of the rim, I should think. Nobody has seen it. One does not turn round in the doorway.',
      },
      {
        say: 'How do I get out again?',
        answer: 'It opens from within whenever you like. It is only shy of being pushed.',
      },
    ],
    no: 'No. I have not gone either. I have stood there with my hand out for eleven years.',
    off: 'Count! And then PULL!',
    steps: [
      {
        goal: 'After a seventh, go in under the breakwater',
        waiting:
          'At the west end of the quay, down by the water. Wait for the seventh, and pull at once.',
        task: {
          by: 'find',
          label: 'Look at the lining',
          reach: 1.8,
          spots: [{ id: 'the-lining', ...inRoom('under-the-wall', 0, -1.8), y: FLOOR }],
          reads: [
            'The crown is lined with red felt, as high as a house. It is folded over by one finger, and sewn. By hand.',
            'The stitches are as long as your arm. There is a frill along the edge, a little crooked, and a name tape.',
          ],
        },
      },
      {
        goal: 'Ask Tabitha about a fold like that',
        waiting:
          'Sewn? Folded over, and SEWN? Then do not ask me. I only measure. Ask somebody who sews.',
        task: {
          by: 'talk',
          person: 'tabitha',
          lines: [
            'One finger, folded and not cut? That is a TUCK, dear. One does that for a child. So that it fits today.',
            'And one never cuts it off. It is left in there, for letting out again. That is what a tuck is FOR.',
          ],
        },
      },
      {
        goal: 'Tell Constance what a tuck is for',
        task: {
          by: 'talk',
          person: 'constance-ells',
          lines: [
            'So it is not closing. Somebody has taken it in, a finger, so that it will not slip down over her ears.',
            'And has left room. For next year. (She rolls up her string, very slowly, right to the end.)',
            'It is the finger of whoever was sewing. She laid it across, as one does. I have been measuring a MOTHER.',
          ],
        },
      },
    ],
    prize: { coins: 16_000, xp: 24_000 },
  },
];

/** What is behind the door that is dry for a few seconds. */
export const STORM_WITHIN_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'under-the-seventh',
    island: 'stormcrown-isles',
    name: 'Under the seventh',
    hint: 'A door that is only one for a moment. Count, then pull.',
    label: 'Look at the back of it',
    ...inRoom('under-the-wall', -3.8, -0.3),
    y: FLOOR,
    reach: 1.5,
    lines: [
      'A stone of the crown from behind. The claws that hold it are thick as masts, and polished.',
      'Behind the lowest, quite small, is scratched: IF FOUND, PLEASE GIVE BACK. The rest is under the felt.',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
];

export const STORM_ERRAND_TITLES: readonly Title[] = [
  { id: 'taken-in', name: 'Taken In', earn: { by: 'quest', quest: 'the-finger' } },
  {
    id: 'before-the-post',
    name: 'Before the Post',
    earn: { by: 'quest', quest: 'before-it-lands' },
  },
];
