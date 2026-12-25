import { DARK_LAMPS } from './choirQuarters.ts';
import { HIGH, LOW } from './insides/choirInsides.ts';
import { inRoom } from './insides/index.ts';
import { ORCHARD_AT as orchard } from './places/windfallOrchard.ts';
import type { Quest, QuestStep, Title } from './types.ts';

/**
 * What came to the Sunken Choir with its second half (task 5.25): the five dark lamps of
 * the Streets, four errands, and a round of the bells by boat. Its trial at the reel,
 * Cecily's long note, is a step of the main tale (`choirTale.ts`). Whatever leads into the
 * Streets says in its asking that they want brass.
 */

/** Two steps for each quarter: the reason, and the light. */
const quarter = (
  lamp: number,
  why: { goal: string; waiting: string; person: string; lines: readonly string[] },
  light: { goal: string; waiting: string; reads: readonly string[] },
): QuestStep[] => {
  const spot = DARK_LAMPS[lamp];
  if (!spot) throw new Error(`There is no lamp ${lamp}`);
  const { goal, waiting, person, lines } = why;
  return [
    { goal, waiting, task: { by: 'talk', person, lines } },
    {
      goal: light.goal,
      waiting: light.waiting,
      task: {
        by: 'find',
        label: 'Light the lamp',
        reach: 2,
        spots: [{ id: spot.id, ...inRoom('choir-streets', spot.x, spot.z), y: spot.y }],
        reads: light.reads,
      },
    },
  ];
};

const ROUND_LEVEL = 180;

export const CHOIR_ERRANDS: readonly Quest[] = [
  {
    id: 'who-put-out-the-lamps',
    name: 'Who Put Out the Lamps',
    kind: 'chain',
    giver: 'lambert',
    needs: { level: 185, visited: 'sunken-choir' },
    soon: 'I would ask you something. But it is a long way down, and you still float. Come back when you do not.',
    ask: [
      'My bottles come back up. Every one: "not known here". Nobody is known here. It is too DARK to read a door.',
      'There were five lamps in the Streets, one to a quarter. Somebody has put them out. All five, I ask you.',
      'Would you find out who, and light them again? One needs brass for the Streets. I have only a cork.',
    ],
    replies: [
      {
        say: 'Where do I get brass?',
        answer:
          'Leopold sells it, behind me. Or Gervase, below, will cast one round you for eight fish.',
      },
      {
        say: 'Who would do that?',
        answer: 'Somebody with a very good reason. I only hope that it is the SAME somebody.',
      },
    ],
    no: 'Then I shall go on throwing. One of them has to be for somebody.',
    off: 'Mind the dark! And the bottles!',
    steps: [
      ...quarter(
        0,
        {
          goal: 'Ask Number Nine about the high street',
          waiting:
            'Begin where the houses do. There is one householder that I know of. He writes to me.',
          person: 'number-nine',
          lines: [
            'The lamp? I did that. With it lit, people could read my number. And then they KNOCKED.',
            'It is a small house. They wanted to come in. ... I suppose that Number Eight cannot find me either. Hm.',
          ],
        },
        {
          goal: 'Light the lamp of the high street',
          waiting: 'So it was him? And the other four as well? No? Well, light that one first.',
          reads: [
            'It takes at once, as if it had only been waiting to be asked. A door mat comes into view. It says NO.',
          ],
        },
      ),
      ...quarter(
        1,
        {
          goal: 'Ask Eustace Mopp about the cistern',
          waiting:
            'By the cistern everything is wet. I know somebody who minds that sort of thing.',
          person: 'mopp',
          lines: [
            'By lamplight one sees how WET it is. I was up all night. In the dark it is as good as dry.',
            'You think that I should look? (He holds on to his mop.) Then light it. I shall come when I am ready.',
          ],
        },
        {
          goal: 'Light the lamp by the cistern',
          waiting: 'It is down the steps at the end of the high street. Mind, they are wet.',
          reads: [
            'The whole floor shines like a table laid for four hundred. Far off you hear somebody say: "Oh."',
          ],
        },
      ),
      ...quarter(
        2,
        {
          goal: "Ask Drusilla Keel about Baker's Row",
          waiting: "Baker's Row looks up at the boats. Ask the one who weeps over them.",
          person: 'keel',
          lines: [
            'They saw it from above. They steered BY it. Eleven came down, one after another, to a baker.',
            'So I put it out. They came all the same. They only came down in the dark. ... Light it. Please.',
          ],
        },
        {
          goal: "Light the lamp of Baker's Row, in the east",
          waiting:
            'The east lane lies dry as long as the high voices sing... no. The low ones? One of them.',
          reads: [
            'Over the roofs, very high up, a small dark leaf turns a little, and comes no nearer. Good.',
          ],
        },
      ),
      ...quarter(
        3,
        {
          goal: 'Ask Honora Cushing about Washing End',
          waiting: 'There is an inn down there. She puts everything to bed. I should ask her.',
          person: 'honora',
          lines: [
            'It looked so TIRED, dear. It had been up for four hundred years. I turned it down, and tucked it in.',
            'Is it morning already? Then you may wake it. Gently. Say its name first. It is called Lamp.',
          ],
        },
        {
          goal: 'Light the lamp of Washing End, in the west',
          waiting:
            'In the west lane, by the washing. It is dry there when it is not dry in the east.',
          reads: [
            '"Lamp," you say. It stretches, all the way up the street, and somebody has taken the pegs in.',
          ],
        },
      ),
      ...quarter(
        4,
        {
          goal: 'Ask Cyril Round about the last lamp',
          waiting:
            'That leaves the one by the back door of the Foundry. There is always a draught there.',
          person: 'cyril',
          lines: [
            'Between two songs we all breathe in. Four hundred of us. It was only a small flame. It came IN.',
            'Nobody liked to say so. Cecily hiccupped light for a week. Would you? We shall breathe the other way.',
          ],
        },
        {
          goal: 'Light the lamp by the back door, in the west',
          waiting: 'It is at the far end of the west lane, in the corner. Wait until that is dry.',
          reads: [
            'It leans towards the Nave, and back. Four hundred people are being very careful with their noses.',
            'From here you can see all five. It is a street now. At its end somebody small begins to read the doors.',
          ],
        },
      ),
      {
        goal: 'Tell Lambert Flask who it was',
        waiting: 'Five lamps? I can see it from here! The water has a floor!',
        task: {
          by: 'talk',
          person: 'lambert',
          lines: [
            'FIVE people? And each of them did it out of kindness? Or shyness, or a cold. Well, I never.',
            'I had written a very sharp letter. (He puts the cork back in.) I shall send them the rum.',
          ],
        },
      },
    ],
    prize: { coins: 24_000, xp: 32_000 },
  },
  {
    id: 'just-leaving',
    name: 'Just Leaving',
    kind: 'errand',
    giver: 'margery',
    needs: { level: 180, visited: 'sunken-choir' },
    soon: 'I would ask you, but I shall be gone by then. Come back in a little while. I may just still be here.',
    ask: [
      "I cannot go without my son's boat. It is what I came for. It is down there somewhere, on a cradle.",
      'I did look. That is, I meant to. But they were in the middle of a verse, and one does not walk past.',
      'Any suit will do for it, dear. Would you ask? I have my coat on.',
    ],
    replies: [
      {
        say: 'What is it called?',
        answer: 'The Crumb. He was always going to be a baker, you see.',
      },
      {
        say: 'Since eleven years?',
        answer: 'Is it? I have only just put my bags down. No. I have not even done that.',
      },
    ],
    no: 'No, no. I shall go myself. Directly. After this bit.',
    off: 'Then I am off! Any moment!',
    steps: [
      {
        goal: 'Ask Drusilla Keel about the Crumb',
        waiting: 'In the Dry Dock they will know. I believe somebody down there cries over them.',
        task: {
          by: 'talk',
          person: 'keel',
          lines: [
            'The Crumb! She has been dry for eleven years. She has asked after nobody. That is how I know that she minds.',
            'On the cradle in the east, by the lamp. There is something under the seat. I never looked. It is PRIVATE.',
          ],
        },
      },
      {
        goal: 'Look under the seat of the Crumb',
        waiting: 'I can almost see it from here. No, that is a gull.',
        task: {
          by: 'find',
          label: 'Look under the seat',
          reach: 2,
          spots: [{ id: 'the-crumb', ...inRoom('choir-dock', 16.6, 10.4), y: LOW }],
          reads: [
            'A tin. In it is half a loaf, as hard as a brick, and a slip of paper: MUM, IF YOU COME FOR HER, DO NOT.',
            'On the back: I NEVER LIKED THE SEA. I AM ALL RIGHT. STAY AS LONG AS THE SINGING IS NICE.',
          ],
        },
      },
      {
        goal: 'Bring Margery what was under the seat',
        waiting: 'Is she dry? Has somebody been airing her?',
        task: {
          by: 'talk',
          person: 'margery',
          lines: [
            '(She reads both sides.) He knew. He knew the whole time. I need not have packed at all.',
            'Then I CAN go. That makes it quite different. I only want to know how the verse ends. Would you listen?',
          ],
        },
      },
      {
        goal: 'Hear how the verse ends, in the Nave',
        waiting:
          'It ends when the water moves, I am told. I have always been just on the point of leaving.',
        task: { by: 'song', room: 'choir-nave', count: 1 },
      },
      {
        goal: 'Tell Margery how the verse ends',
        waiting: 'Did it? What did it do? Did they all come in together?',
        task: {
          by: 'talk',
          person: 'margery',
          lines: [
            'They all breathe IN? That is the end? But that is not an end at all. That is somebody about to begin.',
            'Well! Then I had better sit down. (She puts down one bag. It takes a while. Then she puts down the other.)',
          ],
        },
      },
    ],
    prize: { coins: 10_000, xp: 15_000 },
  },
  {
    id: 'number-eight',
    name: 'Number Eight',
    kind: 'errand',
    giver: 'number-nine',
    needs: { level: 185, visited: 'sunken-choir' },
    soon: 'I ask only people who look as if they could knock LOUDLY. Come back when you have grown a little.',
    ask: [
      'There it is again. Mmmmmm. Day and night! It is Number Eight. It can only be Number Eight.',
      'I set out to tell him so, in the spring. I have come as far as this. Would you go on ahead?',
      'His door is in one of the lanes. Each is a street for one song, and a pond for the other.',
    ],
    replies: [
      {
        say: 'I hear nothing.',
        answer: 'You are standing in FRONT of it. Come round to my side. No, that is the wall.',
      },
      { say: 'What shall I say to him?', answer: 'That I am a patient person. And then shout.' },
    ],
    no: 'Then I shall go myself. You may still catch me up. Any time this month.',
    steps: [
      {
        goal: 'Read the doors in both lanes',
        waiting: 'Seven is on the one side, and he must be on the other. Knock LOUDLY.',
        task: {
          by: 'find',
          label: 'Read the door',
          reach: 2,
          spots: [
            {
              id: 'number-seven',
              ...inRoom('choir-streets', -37.4, 9.6),
              y: LOW,
              tells: [
                '"7. NO HAWKERS, NO BOTTLES. IF IT IS ABOUT THE HUM: IT IS NOT US. TRY NINE."',
              ],
            },
            {
              id: 'number-eight',
              ...inRoom('choir-streets', 37.4, 9.6),
              y: LOW,
              tells: [
                '"8. MOVED. IT WAS THE HUM. HE IS A DEAR, BUT HE IS A B FLAT, AND HE DOES NOT KNOW."',
              ],
            },
          ],
          reads: [
            'Both doors say the same, then. You look back along the street. Mmmmmm, it goes. Mmmmmm.',
          ],
        },
      },
      {
        goal: 'Ask Ludovic Stopp about a B flat',
        waiting: 'Well? Was he in? Did you SHOUT? ... Why do you look at me like that?',
        task: {
          by: 'talk',
          person: 'stopp',
          lines: [
            'A shell is a horn. Whoever lives in one hums. They never notice. Do not tell him that it is a noise.',
            'It is not a noise. It is the best B flat in the city. We TUNE by him. Has nobody ever said so?',
          ],
        },
      },
      {
        goal: 'Break it gently to Number Nine',
        waiting: 'You have found something out. I can see it by your hat.',
        task: {
          by: 'persuade',
          person: 'number-nine',
          rounds: [
            {
              says: ['So he has moved out. Ha! Then why do I still hear it? Tell me THAT.'],
              answers: [
                {
                  id: 'its-you',
                  say: 'It is you. You hum.',
                  answer:
                    'I? HUM? (The door shuts. After a while it opens again.) What were you going to say?',
                },
                {
                  id: 'when-in',
                  say: 'When do you hear it best?',
                  answer:
                    'Indoors. Right at the back, where it goes round. It is louder there than anywhere. ... Oh.',
                },
                {
                  id: 'pipes',
                  say: 'It will be the pipes.',
                  answer:
                    'I have no pipes. I have one room, and it goes round and round. Try again.',
                },
              ],
            },
            {
              says: [
                '(Very small, from inside:) Have I been the noise? All these years? And he has MOVED?',
              ],
              answers: [
                {
                  id: 'not-loud',
                  say: 'It is not very loud.',
                  answer:
                    'That is what one says to somebody who is loud. (The door mat is pulled in.)',
                },
                {
                  id: 'stop',
                  say: 'You could try to stop.',
                  answer: 'I am holding my breath. ... Mmmmmm. It is no good. It is the house.',
                },
                {
                  id: 'tune',
                  say: 'They all tune by you.',
                  answer:
                    'By me? The whole city? (Two eyes come out, one after the other.) What am I, then?',
                },
              ],
            },
          ],
          lines: [
            'A B flat! I shall have it put on the door. Under the 9. (He hums it, on purpose, for the first time.)',
            'Write to Number Eight, would you? Say that he may come back. Say that he is sharp, but that I forgive him.',
          ],
        },
      },
    ],
    prize: { coins: 11_000, xp: 16_000 },
  },
  {
    id: 'autumn-two-jars',
    name: 'Autumn, Two Jars',
    kind: 'errand',
    giver: 'gasp',
    needs: { level: 180, visited: 'sunken-choir' },
    soon: 'I do not send anybody for autumn who still puffs on the stairs. Come back with a little more wind.',
    ask: [
      'I am nearly out of autumn. I have a customer below who opens a jar at every bed. She will have nothing else.',
      'One cannot fill it here. It is always the same season here: wet. Two jars. Go where the leaves come down.',
      'Hold it open, stand quite still, and let it come in by itself. If you chase it, you get October.',
    ],
    replies: [
      {
        say: 'Where do leaves come down?',
        answer:
          'In the Windfall Orchard, all year round. One jar under the trees, and one down by the water.',
      },
      {
        say: 'What is wrong with October?',
        answer: 'Nothing. It is only a great deal of October, in a small jar.',
      },
    ],
    no: 'Then she will have to have spring. They will all be up at five.',
    off: 'And keep the lid on it!',
    steps: [
      {
        goal: 'Stand still with a jar in the Windfall Orchard',
        waiting: 'The orchard. Under a tree, and by the water. And stand STILL.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'apples',
              goal: 'Fill one under the trees',
              task: {
                by: 'still',
                x: orchard.x - 1,
                z: orchard.z + 9,
                reach: 4,
                seconds: 20,
                reads: [
                  'It smells of apples, wet string and somebody having gone indoors. You put the lid on.',
                ],
              },
            },
            {
              id: 'mist',
              goal: 'Fill one where the boats land',
              task: {
                by: 'still',
                x: orchard.x + 4,
                z: orchard.z + 25,
                reach: 4,
                seconds: 20,
                reads: ['Mist, a little smoke, and one leaf, which was quick. You put the lid on.'],
              },
            },
          ],
        },
      },
      {
        goal: 'Take the jars down to Honora Cushing',
        waiting:
          'Not to me! I only sell it. She is in the Dry Dock, behind the stern with the lit windows.',
        task: {
          by: 'talk',
          person: 'honora',
          lines: [
            '(She opens one by a finger, and shuts it again.) Oh, that is a good year. Smell the ladder in it.',
            'They are all captains, dear. They dream of the sea all night, and wake up tired. So I give them an orchard.',
          ],
        },
      },
      {
        goal: 'Tell Augustin Gasp that she has it',
        waiting: 'Did she sniff it? Did she say anything about the leaf?',
        task: {
          by: 'talk',
          person: 'gasp',
          lines: [
            'A good year! She said that? (He writes "a good year" on six empty jars, and holds one out to you.)',
            'Take a breath out of this. On the house. ... That was yours, from before. I thought that you might miss it.',
          ],
        },
      },
    ],
    prize: { coins: 10_000, xp: 15_000 },
  },
  {
    id: 'both-ends-of-a-note',
    name: 'Both Ends of a Note',
    kind: 'errand',
    giver: 'cyril',
    needs: { quests: ['the-missing-note'] },
    ask: [
      'Quick, she has it. We have held it since we were six. I have never once HEARD it. I am always in it.',
      'I should like to stand at the back, once, with her, and listen. But then who is holding it?',
      'It wants two others. One with a voice, and one... I do not know. Something that does not get tired. AAAAH.',
    ],
    replies: [
      {
        say: 'Could I hold it?',
        answer: 'You did! It was lovely! We had soup! We forgot to listen!',
      },
      {
        say: 'Why not stop for a moment?',
        answer: '(Both of them look at you. It is a very long moment.)',
      },
    ],
    no: 'No. It was only a thought. AAAAAAH.',
    steps: [
      {
        goal: 'Ask Avis Treble to hold one end',
        waiting: 'Somebody with a voice. There is one at the pool who sings at fish.',
        task: {
          by: 'talk',
          person: 'avis',
          lines: [
            'One note? For how long? I can do it until something bites. ... Then you will have to see that nothing does.',
          ],
        },
      },
      {
        goal: 'Ask Gervase for something that rings on',
        waiting: 'And something that does not get tired. Would he have a bell for it?',
        task: {
          by: 'talk',
          person: 'gervase',
          lines: [
            'Their note? It is in the drawer. I cast it when they were six, for the day when one of them caught a cold.',
            'Hang it by the south door, where the sound turns round. Do not strike it. Ask it.',
          ],
        },
      },
      {
        goal: 'Hang the small bell by the south door',
        waiting: 'By the door to the Dry Dock. Everything that is sung ends up there.',
        task: {
          by: 'find',
          label: 'Hang up the bell',
          reach: 2,
          leaves: 'choir-round-bell',
          spots: [{ id: 'south-door', ...inRoom('choir-nave', -2.4, 14.6), y: HIGH }],
          reads: [
            'You ask it. It thinks, and then it is simply there, like a lamp in the next room. Avis comes in above it.',
            'Up at the north end two people stop, both at once, for the first time in their lives. Nothing falls down.',
          ],
        },
      },
      {
        goal: 'Ask Cecily what it sounds like',
        waiting:
          '(He is not singing. He stands there with his mouth open, and points at his sister.)',
        task: {
          by: 'talk',
          person: 'cecily',
          lines: [
            'It is ONE. I always thought that one could hear the join! Where he stops, and I begin. There is none.',
            'We have been so careful about the join. (She takes a breath, and does not use it for anything at all.)',
          ],
        },
      },
      {
        goal: 'Ask Cyril what it sounds like',
        waiting: 'Go and ask her first. No. Ask me. No, her.',
        task: {
          by: 'talk',
          person: 'cyril',
          lines: [
            'Like us. (He listens for a while longer.) I had thought that it would be sadder.',
            'We shall take it back now. It was very nice. But she has begun to talk, and she has thirty years of it.',
          ],
        },
      },
    ],
    prize: { coins: 12_000, xp: 18_000 },
  },
  {
    id: 'on-one-breath',
    name: 'On One Breath',
    kind: 'errand',
    giver: 'gasp',
    needs: { level: ROUND_LEVEL, visited: 'sunken-choir' },
    ask: [
      'How long is a breath? Nobody knows. One always stops too soon. I should like to measure one, a proper one.',
      'You sail once round the bells, on the outside. I breathe in at the first gate, and hold it. That is all.',
      'You need no suit for it. But keep out of the whirlpools: if the water draws you, it was the water that sailed.',
    ],
    replies: [
      {
        say: 'In which boat?',
        answer: 'In your own. I know how fast each of them goes, and I breathe in to suit.',
      },
      {
        say: 'And if I am slow?',
        answer: 'Then I go purple. It is a nice purple. We should have to begin again.',
      },
    ],
    no: 'Then I shall go on guessing. (He breathes out. It takes some time.)',
    steps: [
      {
        goal: 'Sail round the bells in a fair time',
        waiting:
          'Straight out from the quay, between the gold buoy and the blue. Then keep the Spire on your right.',
        task: { by: 'sail', course: 'bells', within: 'fair' },
      },
      {
        goal: 'Tell Augustin Gasp that he may breathe',
        waiting: 'Mmmf.',
        task: {
          by: 'talk',
          person: 'gasp',
          lines: [
            "(He lets it go. It blows Lambert's hat off.) So THAT is a breath! It is a good deal longer than I sell them.",
            'I saw the most beautiful colours. I shall have to put the price up. No. I shall have to use larger jars.',
          ],
        },
      },
    ],
    prize: { coins: 9_000, xp: 14_000 },
  },
  {
    id: 'half-a-breath',
    name: 'With Some Left Over',
    kind: 'errand',
    giver: 'gasp',
    needs: { quests: ['on-one-breath'] },
    ask: [
      'I have been thinking. I came out of that with nothing left. One should have a little over, to say thank you.',
      'Once more. A swift round. Close in along the gold ones. What is left goes into a jar, with your name on.',
    ],
    no: 'No hurry. I have only just got my own colour back.',
    steps: [
      {
        goal: 'Sail round the bells in a swift time',
        waiting: 'Close in along the gold ones. But not so close that the water takes an interest.',
        task: { by: 'sail', course: 'bells', within: 'swift' },
      },
      {
        goal: 'Tell Augustin Gasp that it is done',
        waiting: 'Mmmf?',
        task: {
          by: 'talk',
          person: 'gasp',
          lines: [
            'Thank you. There! I had just enough left to say it. (He puts the lid on a jar, quickly, and holds it up.)',
            'It has your name on it. It is not for sale. Somebody will be glad of it, some day, at the bottom of something.',
          ],
        },
      },
    ],
    prize: { coins: 14_000, xp: 20_000 },
  },
];

export const CHOIR_ERRAND_TITLES: readonly Title[] = [
  {
    id: 'left-a-light-on',
    name: 'Left a Light On',
    earn: { by: 'quest', quest: 'who-put-out-the-lamps' },
  },
  { id: 'breath-to-spare', name: 'Breath to Spare', earn: { by: 'quest', quest: 'half-a-breath' } },
];
