import { onCoral } from './coralTown.ts';
import { STEPS } from './maps/coralSteps.ts';
import { SHORT_TABLE } from './maps/coralTownThings.ts';
import { at } from './maps/quayPlaces.ts';
import { SAND } from './maps/rows.ts';
import type { Quest, Title } from './types.ts';

/**
 * The errands of the people who came to Lanternquay and Coral Steps as the two
 * were filled (task 5.115.2). The tale of each town comes later (5.117.1), and
 * nothing here gives it away: that all things on Coral Steps roll to the left is
 * seen by whoever helps Ondine, and nobody says why.
 */

const { step1: ONE } = STEPS;

const LANTERNQUAY_ERRANDS: readonly Quest[] = [
  {
    id: 'one-bed-too-many',
    name: 'One Bed Too Many',
    kind: 'errand',
    giver: 'bettany',
    needs: { level: 5 },
    ask: [
      'Three asked for a bed, so I made up four. I always do. And in the morning the fourth has not been slept in.',
      'It must be for SOMEBODY. Would you find out who? Begin with Octavia Bunting. She knows everything.',
    ],
    replies: [
      {
        say: 'You could make up three.',
        answer: 'I tried it, once. I lay awake all night, listening for whoever it was.',
      },
      {
        say: 'Perhaps it is for me.',
        answer: 'You can have one. This is ANOTHER one. I can tell by the pillow.',
      },
    ],
    no: 'No. It will keep. It has a hot brick in it.',
    off: 'It is a very GOOD bed!',
    steps: [
      {
        goal: 'Ask Octavia Bunting about the bed',
        waiting:
          'Octavia sits where the market street ends, on a chair of her own. She will know. She always does.',
        task: {
          by: 'talk',
          person: 'octavia',
          lines: [
            'Whom is it for? Easy. It is for ... it is for ... I do not know. I do not KNOW! Ask me again. Slowly.',
            'No, do not find out yet. Let me sit with it. ... Well. Look for whoever has a bed, and is not in it.',
            'There is a light in the hut by the harbour, very late. That is all I have. Oh, this is lovely.',
          ],
        },
      },
      {
        goal: "Look into the harbourmaster's hut at night",
        waiting:
          'Nobody yet? Try after dark. By day a person who has no bed looks like anybody else.',
        task: {
          by: 'visit',
          ...at.harbourmaster(-1.6, 2.6),
          reach: 2.2,
          time: ['night'],
          reads: [
            'Through the window: a bed, and in it a man with a trombone, his wife, and what may be a goose.',
            'In the chair beside it sits the harbourmaster, asleep, with his hat on. They must have asked nicely.',
          ],
        },
      },
      {
        goal: 'Talk to Cuthbert Pell behind his hut',
        waiting: 'The harbourmaster? He would only have had to ask! Have you told him so?',
        task: {
          by: 'talk',
          person: 'cuthbert',
          lines: [
            'They asked if there was a bed. There was. It was mine. What could I have said? ... That. Yes. I see.',
            'One for me? Made up already? And nobody would ask me for it? ... Would I have to ask for it?',
            'Tell her yes. It is the only thing I know how to say, but this time I mean it.',
          ],
        },
      },
      {
        goal: 'Tell Bettany whom the bed is for',
        task: {
          by: 'talk',
          person: 'bettany',
          lines: [
            'Cuthbert Pell! In a CHAIR! And every morning I have put that bed out like a cat.',
            'Then it is four who sleep here. Four, for certain. ... I had better go and make up the fifth.',
          ],
        },
      },
    ],
    prize: { coins: 260, xp: 320, bait: { id: 'lugworm', count: 15 } },
  },
  {
    id: 'a-card-for-linus',
    name: 'A Card for Linus',
    kind: 'errand',
    giver: 'cuthbert',
    needs: { level: 3 },
    ask: [
      'Linus Dockett asked if I would write him a card. I said yes. He asked if others might, and I said yes.',
      'Now I have promised him six, and I cannot go and ask people for things. They might ask for something back.',
      'Would you? Five will do. I shall write the last one myself. I know what to put.',
    ],
    replies: [
      {
        say: 'Is it his birthday?',
        answer: 'I do not think so. I think that it is only thirty years.',
      },
      {
        say: 'Can you not say no?',
        answer: 'I practise. It comes out as "Now?", and then people say yes.',
      },
    ],
    no: 'No. There, you see how easily it goes? Do it again, and I shall watch your mouth.',
    off: 'I told him SIX!',
    steps: [
      {
        goal: 'Get five people to write to Linus',
        waiting:
          'Bascombe, Petra, Pip, Morwen and Gideon. They are all kind. That is what frightens me.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'bascombe',
              goal: 'Ask Old Bascombe for a card',
              task: {
                by: 'talk',
                person: 'bascombe',
                lines: [
                  'Write to Linus? I see him every day. ... That will do. That is what I will put.',
                  '"I see you every day." There. It took me two pencils.',
                ],
              },
            },
            {
              id: 'petra',
              goal: 'Ask Petra Sallow for a card',
              task: {
                by: 'talk',
                person: 'petra',
                lines: [
                  'He always says that a bill would do. Well, he has owed me for a herring since May.',
                  'There. I have put "With love" at the bottom. He is still to pay it.',
                ],
              },
            },
            {
              id: 'pip',
              goal: 'Ask Pip for a card',
              task: {
                by: 'talk',
                person: 'pip',
                lines: [
                  'I can write LINUS. I have done it three times, to be sure that it gets there.',
                  'The rest is a drawing of him. That is the bag. No, THAT is the bag. That is his nose.',
                ],
              },
            },
            {
              id: 'morwen',
              goal: 'Ask Morwen Hale for a card',
              task: {
                by: 'talk',
                person: 'morwen',
                lines: [
                  'I have put, "Look up at nine." He will see what I mean, at nine.',
                  'One should never say everything in a letter. Then nobody goes outside.',
                ],
              },
            },
            {
              id: 'gideon',
              goal: 'Ask Gideon Burr for a card',
              task: {
                by: 'talk',
                person: 'gideon',
                lines: [
                  'I am no writer. ... Wait there. I will cut him one.',
                  'It is oak. It says nothing, and will still be saying it in a hundred years. Use both hands.',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Fetch the card that Cuthbert wrote',
        waiting: 'Five already? And nobody wanted a harbour for it?',
        task: {
          by: 'talk',
          person: 'cuthbert',
          lines: [
            'Five! And nobody wanted anything for it? ... Nobody. How do they live like that?',
            'Here is mine. It says "Yes." I thought about it for a long time. Would you take them round to him?',
          ],
        },
      },
      {
        goal: 'Take the six cards to Linus Dockett',
        waiting:
          'He is by the mailbox. Do not say what is in them. He will want to hold them up to the light.',
        task: {
          by: 'talk',
          person: 'linus',
          lines: [
            'For whom? There is a name on this. That is ... I know that name. It is on all six.',
            'Would you turn round a moment? ... There. The flag is up. Oh, look. There is something in the box.',
            'One is made of wood. One is a BILL. She remembered! Take this, please. I must sit down and be written to.',
          ],
        },
      },
    ],
    prize: { coins: 180, xp: 220, bait: { id: 'shore-shrimp', count: 10 } },
  },
];

const CORAL_ERRANDS: readonly Quest[] = [
  {
    id: 'uphill',
    name: 'Uphill',
    kind: 'errand',
    giver: 'ondine',
    needs: { level: 10, visited: 'coral-steps' },
    ask: [
      'My guests are to sleep with their heads uphill, and I no longer know which way that is. It moves.',
      'Put these three marbles down where I say, and watch them. Then ask around. SOMEBODY must know where up is.',
    ],
    replies: [
      {
        say: 'Up is that way. Look.',
        answer:
          'That is the STAIR. Anybody can see where the stair goes. I am speaking of a pillow.',
      },
      {
        say: 'Does it matter?',
        answer: 'Wake up once with your feet above your head, and then come and ask me that.',
      },
    ],
    no: 'Then they must go on by guesswork. Some have begun to turn in the night, like a compass.',
    off: 'Do not sleep DOWNHILL!',
    steps: [
      {
        goal: 'Put three marbles down round the inn',
        waiting:
          'One by the tub, one at the top of the stairs and one at the foot. Then stand back, and watch.',
        task: {
          by: 'find',
          label: 'Put a marble down',
          leaves: 'blue-marble',
          reach: 1.7,
          spots: [
            {
              id: 'tub',
              ...onCoral(-19.6, 10.4),
              y: ONE,
              tells: [
                'It rolls to the left, stops against nothing at all, and looks pleased with itself.',
              ],
            },
            {
              id: 'top',
              ...onCoral(-21.6, 8.6),
              y: ONE,
              tells: [
                'The stairs are right there. It does not so much as look at them. It rolls to the left.',
              ],
            },
            {
              id: 'foot',
              ...onCoral(-20.6, 21.8),
              y: SAND,
              tells: [
                'This is sand. The marble thinks about that for a while. Then, very slowly, to the left.',
              ],
            },
          ],
        },
      },
      {
        goal: 'Ask three people where uphill is',
        waiting:
          'To the left? All three of them? That is not UP, that is only a direction. Ask somebody.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'theodora',
              goal: 'Ask Theodora Plumb on the beach',
              task: {
                by: 'talk',
                person: 'theodora',
                lines: [
                  'Uphill, on a straight stair? There is none. If a marble rolls here, it is the sea, pulling.',
                  'Let them sleep with their heads away from it. I do. I have a very low opinion of it.',
                ],
              },
            },
            {
              id: 'corby',
              goal: 'Ask Corby Tull on the third step',
              task: {
                by: 'talk',
                person: 'corby',
                lines: [
                  'To the left, all of them? Then they have gone after mine. It has always been a bit of a leader.',
                  'I sleep with my head towards wherever it went. Then I am already going when I wake up.',
                ],
              },
            },
            {
              id: 'ilo',
              goal: 'Ask Keeper Ilo at the top',
              task: {
                by: 'talk',
                person: 'ilo',
                lines: [
                  'Someone slept here who ought to know. The pillow lies where it was left, at the east end.',
                  'I have never dared to try it. I have only noticed that there is just the one, and that it is stone.',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Tell Ondine where up is',
        task: {
          by: 'talk',
          person: 'ondine',
          lines: [
            'Away from the sea, after a marble, and to the east. That is three ways up, and a tub has two ends.',
            'Then they shall have a pillow at BOTH. Let them lie down first, and we shall see which way they wake.',
          ],
        },
      },
    ],
    prize: { coins: 520, xp: 560, bait: { id: 'glow-grub', count: 8 } },
  },
  {
    id: 'nearly',
    name: 'Nearly',
    kind: 'errand',
    giver: 'hilarion',
    needs: { level: 8, visited: 'coral-steps' },
    ask: [
      'There is post for up there, and I have taken it as far as I go. That is the bottom step, on the beach.',
      'It has a note on it. "Nearly." If you were to carry it the last bit, it would be as good as there.',
    ],
    replies: [
      {
        say: 'You have not carried it at all.',
        answer: 'I carried it DOWN to the bottom step. Somebody has to begin.',
      },
      {
        say: 'I am out of breath as it is.',
        answer:
          'Then lean here for a while. There is room. I have only ever met good people, leaning.',
      },
    ],
    no: 'That is what I say to it, every morning.',
    off: 'It is only the LAST bit!',
    steps: [
      {
        goal: 'Pick up the post at the foot of the stairs',
        waiting:
          'The very lowest step, on the beach. It has a string round it, so that it does not go up by itself.',
        task: {
          by: 'find',
          label: 'Pick up the post',
          model: 'nearly-post',
          reach: 1.7,
          spots: [{ id: 'step', ...onCoral(-22, 16.2), y: SAND, turn: 15 }],
          reads: [
            'Three letters with a string round them, and a note on top. "Nearly," it says, underlined twice.',
            'All three are in the same hand as the note.',
          ],
        },
      },
      {
        goal: 'Carry the post up the stair',
        waiting:
          'Septimus and Tobias, on the second step. And one goes to the TOP. Tell me about it, afterwards.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'septimus',
              goal: 'Take a letter to Septimus Rill',
              task: {
                by: 'talk',
                person: 'septimus',
                lines: [
                  'For me? "I can see your step from mine. It looks very nice. H. Stagg."',
                  'Well. It IS very nice. I had not looked at it for a while. Thank you. Ssh, now.',
                ],
              },
            },
            {
              id: 'tobias',
              goal: 'Take a letter to Tobias Wren',
              task: {
                by: 'talk',
                person: 'tobias',
                lines: [
                  '"I saw your picture from below. I took it for a window, and waved. H. Stagg."',
                  'He WAVED at it. Do you know what critics write? Not one of them has ever waved.',
                ],
              },
            },
            {
              id: 'ilo',
              goal: 'Take a letter to Keeper Ilo at the top',
              task: {
                by: 'talk',
                person: 'ilo',
                lines: [
                  'A letter, all the way up here. "Is it quiet, where you are? H. Stagg." And nothing else.',
                  'Tell him that it is. And tell him that there is a bench, and that nobody is on it.',
                ],
              },
            },
          ],
        },
      },
      {
        goal: 'Tell Hilarion that the post is there',
        task: {
          by: 'talk',
          person: 'hilarion',
          lines: [
            'Up? All of it? And there is a bench, you say. With nobody on it. ... Hm.',
            'While you were gone I went up a little way. Four steps. I only mention it. This is for your legs.',
          ],
        },
      },
    ],
    prize: { coins: 460, xp: 500, bait: { id: 'shore-shrimp', count: 20 } },
  },
  {
    id: 'a-short-leg',
    name: 'A Short Leg',
    kind: 'errand',
    giver: 'theodora',
    needs: { level: 9, visited: 'coral-steps' },
    ask: [
      'Across the stream, by the pink tree, two old men play at a table with one short leg. I have measured it.',
      'I cannot have that. Bring them something flat off the stair. The stair is straight, so it will be too.',
    ],
    replies: [
      {
        say: 'Have they complained?',
        answer: 'Not once. That is how far it has gone.',
      },
      {
        say: 'Could it be the ground?',
        answer: 'The ground is the STAIR. Go and wash your mouth out. Not with sea water.',
      },
    ],
    no: 'Then it will go on being short, and I shall go on knowing about it.',
    off: 'I can feel it from HERE!',
    steps: [
      {
        goal: 'Pick up flat chips of the stair',
        waiting:
          'One on the beach, one in the west of the first step and one in the east. One of them will fit.',
        task: {
          by: 'find',
          label: 'Pick up the chip',
          model: 'stair-chip',
          reach: 1.7,
          spots: [
            {
              id: 'beach',
              ...onCoral(-35.2, 19.4),
              y: SAND,
              turn: 30,
              tells: ['As thick as a loaf. That is for a table with no leg there at all.'],
            },
            {
              id: 'west',
              ...onCoral(-32, 8.4),
              y: ONE,
              turn: 110,
              tells: [
                'Thin, pale and even. You try a corner of it with your teeth. It is a biscuit.',
              ],
            },
            {
              id: 'east',
              ...onCoral(32, 11.6),
              y: ONE,
              turn: 200,
              tells: ['Flat, and two fingers thick. The stair might have had it ready.'],
            },
          ],
        },
      },
      {
        goal: 'Put a chip under the short leg',
        waiting:
          'The table by the pink tree, east of the stream. The leg is the one that is not long enough.',
        task: {
          by: 'find',
          label: 'Look under the table',
          reach: 2.2,
          spots: [{ id: 'table', ...onCoral(SHORT_TABLE.x, SHORT_TABLE.z), y: ONE }],
          reads: [
            'Eleven chips of the stair lie under there already, in a tidy pile. None of them is under the leg.',
            'On the topmost somebody has written: "Very kind of you. Please stop."',
          ],
        },
      },
      {
        goal: 'Tell Theodora about the chips',
        task: {
          by: 'talk',
          person: 'theodora',
          lines: [
            'ELEVEN? They took them out again? Then they WANT it to ... wait. It all slides to the one on the left.',
            'So it is always his turn. And the other has not had to think of a move since spring. They BOTH win.',
            'I shall have to write that down. "Crooked. Correct." I do not enjoy this at all. Here.',
          ],
        },
      },
    ],
    prize: { coins: 480, xp: 520, bait: { id: 'lugworm', count: 20 } },
  },
];

export const TOWN_ERRANDS: readonly Quest[] = [...LANTERNQUAY_ERRANDS, ...CORAL_ERRANDS];

export const TOWN_TITLES: readonly Title[] = [
  { id: 'fourth-bed', name: 'Expected', earn: { by: 'quest', quest: 'one-bed-too-many' } },
  { id: 'nearly-there', name: 'Nearly There', earn: { by: 'quest', quest: 'nearly' } },
  {
    id: 'crooked-correct',
    name: 'Crooked but Correct',
    earn: { by: 'quest', quest: 'a-short-leg' },
  },
];
