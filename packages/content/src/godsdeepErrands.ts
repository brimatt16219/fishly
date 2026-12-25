import { HIGH, LOW } from './insides/godsdeepInsides.ts';
import { HEM } from './insides/godsdeepLater.ts';
import { inRoom } from './insides/index.ts';
import { onSoundings } from './places/godsdeep/at.ts';
import { BOOK, CAGE, SOUNDINGS } from './places/godsdeep/index.ts';
import type { PaperMove, Quest, QuestSpot, Title } from './types.ts';

/**
 * What came to the Godsdeep with its second round: the wrinkle that is a draught, a coin
 * that is heard at last, the rivet that is always left over, a trial at the reel, a rope
 * laid once round the town by boat, and the one quest of Osgood Wakeling. Nobody in it is
 * wicked. One of them is tired.
 */

const { deck: DECK, step: STEP } = SOUNDINGS;

const at = (
  id: string,
  room: string,
  x: number,
  z: number,
  y: number,
  ...tells: string[]
): QuestSpot => ({ id, ...inRoom(room, x, z), y, ...(tells.length > 0 && { tells }) });

/** It lies where it is while he breathes in, two seconds in every four, and turns over between. */
const TURNS_OVER: readonly PaperMove[] = [
  [0.62, 1.3, 0.8],
  [0.77, 0.3, 1.1],
  [0.62, 0.5],
  [0.3, 1.4, 0.7],
  [0.16, 0.3, 1.1],
  [0.3, 0.5],
  [0.72, 1.5, 0.7],
  [0.87, 0.3, 1.1],
  [0.72, 0.5],
  [0.44, 1.3, 0.8],
  [0.29, 0.3, 1.1],
  [0.44, 0.5],
];

export const GODSDEEP_ERRANDS: readonly Quest[] = [
  {
    id: 'a-wrinkle',
    name: 'A Wrinkle',
    kind: 'errand',
    giver: 'thomasina',
    needs: { level: 235, visited: 'godsdeep' },
    soon: 'I would send you for something, but you still toss in your sleep. I can tell. Come back heavier.',
    ask: [
      'There is a wrinkle. Not in here! I have been over these with a spirit level. It is farther DOWN.',
      'I feel it through the floor, every night. Somebody lies badly tucked in, and there is a draught at the feet.',
      'Would you go and see to it? You will want a pressure suit. And warm hands. One never tucks with cold hands.',
    ],
    replies: [
      {
        say: 'Whose feet?',
        answer:
          'I have never asked. They must be a good size. It takes the draught a minute to come round.',
      },
      {
        say: 'Is it so bad, a draught?',
        answer: 'It makes one CROSS, dear. Everything down there is cross. Ask any fish.',
      },
    ],
    no: 'Then I shall lie awake and think about it. I am quite good at that.',
    off: 'Hospital corners! If you can!',
    steps: [
      {
        goal: 'Find where the cold comes from',
        waiting:
          'Behind that long table, I should think, at the far end. One feels it in the ankles.',
        task: {
          by: 'visit',
          ...inRoom('deep-draught', 0, -4),
          reach: 15,
          reads: [
            'The edge of a blanket, as high as a house, and it does not quite reach the floor. It blows.',
            'It was tucked in once, with five pins. They have all worked loose. The fish here are in a temper.',
          ],
        },
      },
      {
        goal: 'Push the five pins home',
        waiting:
          'Five? Then somebody knew what they were doing. One in the middle, and work outwards.',
        task: {
          by: 'find',
          label: 'Push the pin home',
          model: 'deep-pin-out',
          leaves: 'deep-pin-in',
          reach: 2.2,
          spots: HEM.pins.map(({ id, x, z }) => at(id, 'deep-draught', x, z, LOW)),
          reads: [
            'It stops. You had not noticed how loud it was. Far off, something as large as a hill pulls up its feet.',
            'The water lies flat, and a fish yawns. At the end one corner is still loose, for whoever likes them wild.',
          ],
        },
      },
      {
        goal: 'Tell Thomasina that it is smooth',
        waiting: 'Do not tell me yet. Let me feel for it first.',
        task: {
          by: 'talk',
          person: 'thomasina',
          lines: [
            '(She lies down flat on the floor, and shuts her eyes.) Oh. Oh, that is LEVEL. Who taught you to tuck?',
            'You know, I think that is all it ever was. One lies there for years, and it is only the feet.',
          ],
        },
      },
    ],
    prize: { coins: 14_000, xp: 20_000 },
  },
  {
    id: 'the-first-coin',
    name: 'The First Coin',
    kind: 'errand',
    giver: 'jot',
    needs: { level: 235, visited: 'godsdeep' },
    soon: 'I only want somebody who can go right down, and you cannot yet. I am still counting anyway.',
    ask: [
      'I dropped the first one when I was five. It has not landed yet. I have listened ALL the time. Nearly.',
      'Would you go and see where they have got to? If one is stuck, you could just give it a push.',
      'You need a suit. I asked Dorothea if she does them in my size. She said that she would count to it.',
    ],
    replies: [
      {
        say: 'How many have you dropped?',
        answer: 'Four hundred and twelve. It is all my pocket money. It is a very good hobby.',
      },
      {
        say: 'Perhaps there is no bottom.',
        answer: 'Then I would have heard it NOT land. That sounds different.',
      },
    ],
    no: 'All right. Can you go and be somewhere else, then? You are quite loud.',
    off: 'Listen for it! It is copper!',
    steps: [
      {
        goal: 'Ask Abner Weir whether he ever heard a coin',
        waiting: 'Mr Weir has been right down. Ask him. He has to tell the truth, it is his job.',
        task: {
          by: 'talk',
          person: 'weir',
          lines: [
            'Not one. And I looked, I will be honest. Four hundred coins, and I had no drink in those days.',
            'If I drop a coin, and it makes no sound, then I know where it is. It is in my pocket. He wears a COAT.',
          ],
        },
      },
      {
        goal: 'Look for the coins in the fold of a coat',
        waiting: 'A coat? Whose coat? Is it a big one?',
        task: {
          by: 'find',
          label: 'Feel in the wool',
          reach: 1.7,
          spots: [
            at(
              'by-the-seam',
              'deep-fold',
              -5.4,
              1.4,
              LOW,
              'Lint. It is the size of a sheep. It may be a sheep.',
            ),
            at(
              'by-the-cushion',
              'deep-fold',
              5.6,
              2.2,
              LOW,
              'A bus ticket of some kind, for a tide.',
            ),
            at(
              'in-the-corner',
              'deep-fold',
              -2.6,
              -3.6,
              LOW,
              'Here! They lie in a heap, all of them, on wool as deep as your arm.',
            ),
          ],
          reads: [
            'Four hundred and twelve coppers. The oldest lies at the very bottom, quite green. No wonder. It is WOOL.',
            'You take the green one along. The others look comfortable.',
          ],
        },
      },
      {
        goal: 'Drop the first coin into a dish',
        waiting: 'I am still listening. You do not have to say anything. I will know.',
        task: {
          by: 'find',
          label: 'Drop the coin',
          reach: 2.4,
          spots: [at('the-dish', 'deep-table', -10, -10, HIGH)],
          reads: [
            'TINK. It rolls round the rim, and round, and round, faster and faster, and lies down.',
            'All along the table they have stopped chewing. Then, politely, somebody claps with one claw.',
          ],
        },
      },
      {
        goal: 'Ask Jot whether he heard it',
        waiting: 'Ssh. Ssh! Something is about to...',
        task: {
          by: 'talk',
          person: 'jot',
          lines: [
            'TINK! And then wurra-wurra-wurra-wurr! I heard it! Four years and a bit! That is how deep it is!',
            'I have told Mr Nought. He is writing it down. He says that nobody ever gave him one in years before.',
          ],
        },
      },
    ],
    prize: { coins: 13_000, xp: 19_000 },
  },
  {
    id: 'one-rivet-left-over',
    name: 'One Rivet Left Over',
    kind: 'errand',
    giver: 'rivett',
    needs: { quests: ['the-first-coin'] },
    ask: [
      'There it is again. One left over. (She smiles. It is not quite the same smile.) Forty suits, and I counted.',
      'It is not out of a suit. So it is out of something ELSE. And people walk about on this town, you know.',
      'I cannot go round looking. They would ask why. Would you? It is a hole about so big, and I do hope, a dry one.',
    ],
    replies: [
      {
        say: 'How long has this gone on?',
        answer:
          'Eleven years. I thought that it was a gift. One does like to be good at something.',
      },
      {
        say: 'You always smile about it.',
        answer: 'Well, dear, what would YOU do?',
      },
    ],
    no: 'No. Better not to know. (She smiles.)',
    off: 'And nobody is to run!',
    steps: [
      {
        goal: 'Look for a hole the size of a rivet',
        waiting:
          'Anything that is riveted. There is a winch, a book on a stand, and... oh, dear. The cage.',
        task: {
          by: 'find',
          label: 'Look for a hole',
          reach: 2.4,
          spots: [
            {
              id: 'the-winch',
              ...onSoundings(-10.8, 3.6),
              y: DECK,
              tells: ['All there. Somebody has oiled each of them, and given them names.'],
            },
            {
              id: 'the-book',
              ...onSoundings(BOOK.x - 2, BOOK.z + 0.6),
              y: STEP,
              tells: [
                'There is a hole. There is a pencil in it. So THAT is where it went, on Tuesday.',
              ],
            },
            {
              id: 'the-cage',
              ...onSoundings(CAGE.x + 1.4, CAGE.z - 2),
              y: DECK,
              tells: [
                'Here one is missing, at the very top. In its place there is a knot. It is a lovely knot.',
              ],
            },
          ],
          reads: [
            'You have been down in that cage. You look at the knot for rather a long time. It holds. It is only a knot.',
          ],
        },
      },
      {
        goal: 'Ask Ezra Bight about the knot',
        waiting: 'A knot? In my CAGE? Who... no. There is only one person here who ties like that.',
        task: {
          by: 'talk',
          person: 'bight',
          lines: [
            'That one? I did that. A rivet had dropped out, eleven years ago. I put a knot in until she had time.',
            'And then she always smiled so. I did not like to say. I have tied it afresh on every Sunday since.',
          ],
        },
      },
      {
        goal: 'Drive the rivet home in the cage',
        waiting: 'Every Sunday? For eleven YEARS? ... Here. Take the hammer. Softly.',
        task: {
          by: 'find',
          label: 'Drive it home',
          reach: 2.4,
          spots: [{ id: 'the-hole', ...onSoundings(CAGE.x + 1.4, CAGE.z - 2), y: DECK }],
          reads: [
            'Tock. It fits as if it had only been out for lunch. You leave the knot on. It looks well there.',
          ],
        },
      },
      {
        goal: 'Tell Dorothea that none is left over',
        waiting: 'I have not counted yet. I wanted somebody to be here.',
        task: {
          by: 'talk',
          person: 'rivett',
          lines: [
            '(She counts them in, and out.) None. NONE over. (She does not smile at all. Then, slowly, all of her does.)',
            'He asked whether I should like the rope that it was tied with. On a Sunday. I said that I had time.',
          ],
        },
      },
    ],
    prize: { coins: 13_000, xp: 19_000 },
  },
  {
    id: 'without-waking-it',
    name: 'Without Waking It',
    kind: 'errand',
    giver: 'caspar',
    needs: { level: 238, visited: 'godsdeep' },
    soon: 'You breathe too loudly for this. It is not a reproach. It goes away at about level 238.',
    ask: [
      '(He whispers.) I have one here that is asleep. It is paper. I should like to see it landed, and still asleep.',
      'While somebody breathes in, down there, everything lies still. So must you. As he breathes out, you may reel.',
      'If you wake it, nothing happens. It only looks at you. I have been looked at. I do not recommend it.',
    ],
    replies: [
      {
        say: 'It is paper. It cannot wake.',
        answer: '(He puts his hand over where its ears would be.)',
      },
      {
        say: 'What if I sneeze?',
        answer: '(He looks at you as one looks at a man who has asked about fire on a hay cart.)',
      },
    ],
    no: '(He nods, and goes on not fishing.)',
    steps: [
      {
        goal: 'Land it, and hold still as he breathes in',
        task: {
          by: 'trial',
          person: 'caspar',
          rule: { by: 'still', seconds: 2, within: 0.1 },
          lands: 17,
          path: TURNS_OVER,
          says: [
            'You will see him breathe in. Leave your bar where it is until it is over. Then go on, but nicely.',
          ],
          lost: '(It has opened one eye.) There, there. It was nothing. ... Now. Again.',
          lines: [
            '(He lays it in a drawer, and shuts it without a sound.) It never knew. It will think that it dreamt you.',
            'Fourteen years I waited to see that. I could fall asleep myself. (He yawns with his mouth shut.)',
          ],
        },
      },
    ],
    prize: { coins: 12_000, xp: 18_000 },
  },
  {
    id: 'once-round-soundings',
    name: 'Once Round, Please',
    kind: 'errand',
    giver: 'bight',
    needs: { level: 235, visited: 'godsdeep' },
    ask: [
      'Clement knows how deep it is, and it is wrong. But nobody ever asked how far ROUND it is. That one stays put.',
      'You take the end of a rope, and sail once round the town, and bring it back to me. I pay it out behind you.',
      'It is a long rope, and does not like to float for long. If you dawdle, it goes to see what is down there.',
    ],
    replies: [
      {
        say: 'Which way round?',
        answer: 'West about, and north. With the lay of the rope. The other way, and it untwists.',
      },
      {
        say: 'Do I need a suit?',
        answer: 'No. You need a boat. If you need the suit, you have done it wrong.',
      },
    ],
    no: 'No. It has waited since before the town. It will be exactly as far tomorrow.',
    steps: [
      {
        goal: 'Sail round Soundings in a fair time',
        waiting:
          'Out from the dock and between the two floats, rope and flag. Then keep the town on your right.',
        task: { by: 'sail', course: 'rope', within: 'fair' },
      },
      {
        goal: 'Bring Ezra Bight the end of the rope',
        waiting: 'Have you got it? The END of it? People do bring me the middle.',
        task: {
          by: 'talk',
          person: 'bight',
          lines: [
            '(He ties the two ends together, and looks at the knot as if it had said something.) There. That is a town.',
            'I measured it. Clement measured it. After LUNCH, he measured it. It was the same! He had to sit down.',
          ],
        },
      },
    ],
    prize: { coins: 11_000, xp: 16_000 },
  },
  {
    id: 'before-it-sinks',
    name: 'Before It Sinks',
    kind: 'errand',
    giver: 'bight',
    needs: { quests: ['once-round-soundings'] },
    ask: [
      'Could you do it once more, but dry? I should like one rope in this town that has never been wet. Just one.',
      'You would have to be swift. It lies on top for about as long as a biscuit does. Close along the rope floats.',
    ],
    no: 'No matter. I have forty wet ones. One gets fond of them.',
    steps: [
      {
        goal: 'Sail round Soundings in a swift time',
        waiting: 'As long as a biscuit does. In tea. Not a hard one.',
        task: { by: 'sail', course: 'rope', within: 'swift' },
      },
      {
        goal: 'Bring Ezra Bight the dry rope',
        waiting: 'Do not put it down! Do not put it down anywhere!',
        task: {
          by: 'talk',
          person: 'bight',
          lines: [
            'Dry. All of it. (He holds it against his cheek.) I had no idea that they were so light. Poor things.',
            'I shall not use it. It holds up nothing. It is only for having. ... Do you want to hold it for a moment?',
          ],
        },
      },
    ],
    prize: { coins: 16_000, xp: 22_000 },
  },
  {
    id: 'kindly-disregard',
    name: 'Kindly Disregard',
    kind: 'chain',
    giver: 'wilhelmina',
    needs: { quests: ['how-deep-is-it'] },
    ask: [
      'I let down forty letters this morning, and forty-one came up. I did count. The last one is not mine.',
      'It is addressed "To the Occupant". That is him, is it not? But somebody else has WRITTEN it. From below.',
      'It is still on the hook. I have not liked to read it by myself. It has an extremely tidy hand.',
    ],
    replies: [
      {
        say: 'Who lives down there?',
        answer:
          'I should have said: one very large person, and a crab. Neither of them owns a ruler.',
      },
      { say: 'Is it an angry letter?', answer: 'Worse. It is a patient one.' },
    ],
    no: 'Then I shall put it back on the hook, face down. Nobody has seen it.',
    off: 'Read it quietly!',
    steps: [
      {
        goal: 'Read the letter on the hook',
        waiting: 'There, on the line by the edge. Do take the corner. It is folded so nicely.',
        task: {
          by: 'find',
          label: 'Read the letter',
          model: 'sound-letter',
          reach: 2.2,
          spots: [{ id: 'on-the-hook', ...onSoundings(-1.6, 9.6), y: DECK }],
          reads: [
            '"To the Occupant. Sir. You breathe. I should be obliged if you would stop. This is my fortieth letter."',
            '"I see no other way now than to cut your line. Kindly do not get up. O. Wakeling, No. 8, the Dormitory."',
          ],
        },
      },
      {
        goal: 'Knock at Number Eight, past the Dormitory',
        waiting:
          'Cut the LINE? But then he would have nothing to wait for. He would stand UP. We live on him!',
        task: {
          by: 'visit',
          ...inRoom('deep-eight', 0, 0),
          reach: 4.6,
          reads: [
            'Nobody is in. The bed is made so tightly that it hums. It was never slept in. There is wool, in jars, by size.',
            'Four notes hang in a row: THE LIGHT. THE DRIPPING. THE BELL. THE SNORING. And a hook, for shears. Empty.',
          ],
        },
      },
      {
        goal: 'Look into his four complaints, and the line',
        waiting:
          'If it were me, I should want each of them answered. In order. With a reason. And then a cup of something.',
        task: {
          by: 'find',
          label: 'Look closely',
          reach: 2.2,
          spots: [
            at(
              'the-light',
              'deep-ledge',
              -8,
              -16.2,
              HIGH,
              'The light: a very small fish sleeps against the glass, on the side that shines. It has a blanket of weed.',
            ),
            at(
              'the-dripping',
              'deep-table',
              9,
              -9.8,
              HIGH,
              'The dripping: a shrimp no longer than a nail stands under it with its mouth open. It is its supper.',
            ),
            at(
              'the-bell',
              'deep-ledge',
              -30,
              -11.6,
              HIGH,
              'The bell: it hangs on the cage, and rings each time that somebody has come back up. Up there they count.',
            ),
            at(
              'the-snoring',
              'deep-dormitory',
              -6,
              -2.4,
              LOW,
              'The snoring: one of them stops. The other six lie quite still, and listen, until it goes on. Then so do they.',
            ),
            at(
              'the-line',
              'deep-bed',
              16.4,
              -11.6,
              HIGH,
              'The great line goes up a hand, and down a hand. He holds it in his sleep. Nobody else is watching it.',
            ),
          ],
          reads: [
            'That makes five answers. He sits at the Bedside, by the last lamp, with the shears on his knees.',
          ],
        },
      },
      {
        goal: 'Talk Osgood Wakeling round, at the Bedside',
        waiting:
          'Be nice to him. He writes "kindly" twice. People who write it twice are at the end of their rope.',
        task: {
          by: 'persuade',
          person: 'wakeling',
          rounds: [
            {
              says: [
                'You have come about my letter. That is civil. Do sit. I shall take notes. First: the LIGHT. It is never off.',
              ],
              answers: [
                {
                  id: 'curtain',
                  say: 'You could draw a curtain.',
                  answer:
                    'I have drawn eleven. I shall make a note of it. "Suggests: curtain." Is there anything else?',
                },
                {
                  id: 'small-fish',
                  say: 'Somebody small sleeps by it.',
                  answer:
                    'By it? Because of it? (He writes that down, crosses out LIGHT, and writes: "is needed".)',
                },
                {
                  id: 'broken',
                  say: 'It must be broken.',
                  answer:
                    'It has worked without a fault for eleven years. That is precisely the complaint.',
                },
              ],
            },
            {
              says: [
                'Second: the DRIPPING. Every nine seconds. I have come to wait for it. One should not wait for a drip.',
              ],
              answers: [
                {
                  id: 'wet',
                  say: 'It is the sea. It is wet.',
                  answer:
                    'I had noticed that, thank you. It was in the third letter, under "Also".',
                },
                {
                  id: 'pail',
                  say: 'Put something under it.',
                  answer:
                    'Then it goes "tonk". (He shuts his eyes for a moment.) I have tried felt. It went "tuff".',
                },
                {
                  id: 'supper',
                  say: "It is somebody's supper.",
                  answer:
                    'Every nine... it EATS every nine seconds? And I wrote that it should cease. Oh, dear me.',
                },
              ],
            },
            {
              says: [
                'Third: the BELL. It rings at any hour. There is no list. I asked for a list.',
              ],
              answers: [
                {
                  id: 'came-back',
                  say: 'It means that one came back.',
                  answer:
                    'Each time? Then all those nights... (He counts on his fingers.) They ALL came back? Well. Good.',
                },
                {
                  id: 'muffle',
                  say: 'We could wrap it in wool.',
                  answer:
                    'That is kind. I have wrapped myself in wool. It is the same bell, only farther off, and sadder.',
                },
                {
                  id: 'get-used',
                  say: 'One gets used to bells.',
                  answer: 'I shall put that beside the curtain. It is getting quite full there.',
                },
              ],
            },
            {
              says: [
                'Fourth: the SNORING. There are seven of them. I have written to each by name. I gave them names.',
              ],
              answers: [
                {
                  id: 'wake-them',
                  say: 'Then wake them up.',
                  answer:
                    'Wake somebody? ON PURPOSE? (He has to put down his pencil. It is a while before he takes it up.)',
                },
                {
                  id: 'listen',
                  say: 'They listen for each other.',
                  answer:
                    'So if one of them were to stop... somebody would notice. (Quite softly.) That must be very pleasant.',
                },
                {
                  id: 'louder',
                  say: 'You could snore louder.',
                  answer:
                    'One has to be asleep for it. That is the snag. I have thought it through from both ends.',
                },
              ],
            },
            {
              says: [
                'Then it is only HIM. I would cut the line, and he would go home to bed. As anybody would. Is that so wrong?',
              ],
              answers: [
                {
                  id: 'stands-up',
                  say: 'He would stand up. All of him.',
                  answer:
                    'With the islands on... I see. I had not gone into that. But SOMEBODY must watch it, or he never rests.',
                },
                {
                  id: 'watch-it',
                  say: 'You are awake. Watch it for him.',
                  answer:
                    'I? Hold it for him? So that he... (He looks at the shears, and then, for a long time, at the line.)',
                },
                {
                  id: 'leave',
                  say: 'You could move somewhere quieter.',
                  answer:
                    'This IS somewhere quieter. I have a list of the others. I shall read it to you. It takes until Thursday.',
                },
              ],
            },
          ],
          lines: [
            '(You talk for hours. He writes it all down. When the pencil is used up, he lays one finger on the line.)',
            'Like this? It is quite warm. Up, and down. Up... I should like it noted that this is not at all what I had...',
          ],
        },
      },
      {
        goal: 'Lay a blanket over his knees',
        waiting: 'And? What does he say? Is he cross? Is he still WRITING?',
        task: {
          by: 'find',
          label: 'Lay the blanket over him',
          leaves: 'deep-knee-rug',
          reach: 2.8,
          spots: [{ ...at('his-knees', 'deep-bed', 29.4, -13.6, HIGH), turn: -50 }],
          reads: [
            'He is asleep, in the middle of a word. The great hand has let go a little, for the first time in years.',
            'And once, very far off, somebody sings a verse that you do not know. There is no complaint about it.',
          ],
        },
      },
      {
        goal: 'Tell Wilhelmina Drop how it ended',
        waiting: 'I have had the line up twice. There is something on it. I waited for you.',
        task: {
          by: 'talk',
          person: 'wilhelmina',
          lines: [
            'This came up just now. It is his hand, but it goes downhill. "To the Occupant. Kindly disregard the above."',
            'And under it, in very large, very careful letters, somebody has put: THANK YOU. SLEEP WELL. And a comma.',
          ],
        },
      },
    ],
    prize: { coins: 38_000, xp: 46_000 },
  },
];

export const GODSDEEP_ERRAND_TITLES: readonly Title[] = [
  {
    id: 'noted-with-thanks',
    name: 'Noted, with Thanks',
    earn: { by: 'quest', quest: 'kindly-disregard' },
  },
  { id: 'dry-end', name: 'The Dry End', earn: { by: 'quest', quest: 'before-it-sinks' } },
];
