import { DUSKQUILL_TALE } from '../duskquill.ts';
import {
  DOME_ROOM,
  GREAT_HALL,
  HEADS_STUDY,
  HIGH_STACKS,
  LEFT_OUT,
  LIBRARY,
  LOST_WING,
  SCHOOLROOM,
  SCRIPTORIUM,
  STILLROOM,
  UNDERCROFT,
} from '../insides/duskquillInsides.ts';
import { inRoom } from '../insides/index.ts';
import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { JETTY, LEVEL, onDuskquill, SHOP } from './duskquill/at.ts';

/**
 * The people of Duskquill and what they want (task 5.143). A place has been kept in the castle school
 * for a very long time, and nobody could say for whom, until a letter got up and went to look. Whoever
 * follows it is a student, however late, and learns three things that are of use with a rod. Then
 * there is one question more, and behind it a wing that everybody had agreed to forget.
 */
const { sand: SAND, yard: YARD } = LEVEL;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const by = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'far-isles',
  ...onDuskquill(x, z),
});
const within = (room: string, x: number, z: number, person: Omit<Person, 'y'>): Townsperson => ({
  y: 1,
  ...person,
  area: 'far-isles',
  ...inRoom(room, x, z),
});

export const LETTER = 'a-letter-on-foot';
const TALE = DUSKQUILL_TALE;
/** The riddle whose end opens the way into the Place Left Out. */
export const RIDDLE = 'what-the-plans-leave-out';
const THREE = 'two-of-them-are-lying';

export const DUSKQUILL_FOLK: readonly Townsperson[] = [
  by(-8.4, 60.2, {
    id: 'bertram-wicket',
    name: 'Bertram Wicket',
    role: 'Porter of the castle',
    y: YARD,
    turn: 150,
    reach: 2.3,
    greeting: 'Name? No, let me look it up.',
    lines: [
      'Up through the court, over the lawn, and all the stairs there are. Then the great door. Then more stairs.',
      'The stairs inside go where they like. They never move with somebody on them. They were very well brought up.',
      'I have a list of everybody who ever came in. It is longer than the one of everybody who came out. They settle.',
      'If you hear somebody whisper behind the west range, that is nobody. That is the official answer. I wrote it.',
    ],
    says: [
      {
        when: { done: TALE },
        greet: 'Good day to you, graduate.',
        line: 'You need not wipe your feet any more. It is a privilege. Hardly anybody uses it.',
      },
      {
        when: { time: ['night'] },
        line: 'I count the windows at night. There is always one too many. It is never the same one.',
      },
    ],
  }),
  by(SHOP.x + 0.2, SHOP.z - 1.2, {
    id: 'letitia-bodkin',
    name: 'Letitia Bodkin',
    role: 'Robes, ink and sundries',
    y: SAND,
    turn: 0,
    reach: 2.3,
    greeting: 'Hold still. Arms out.',
    lines: [
      'Everything a student needs, and a good deal that they want. The second shelf is the better one.',
      'Ink by the bottle. From the river it is free, but then you have to like the colour of your sleeves.',
      'That rod has been through every class there is. It learns something each time. It cannot sell for toffee.',
      'I left school at nine. By the window. I still come up for the soup.',
    ],
    says: [
      {
        when: { done: LETTER },
        greet: 'It fits! I said so.',
        line: 'The pockets go all the way down. Do not put a fish in. I say it to everybody, and I have to.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain is bad for hats and good for people who sell them.',
      },
    ],
  }),
  within(HEADS_STUDY, 0, -5.4, {
    id: 'dame-hildegard-marl',
    name: 'Dame Hildegard Marl',
    role: 'Head of the school',
    turn: 0,
    reach: 2.9,
    greeting: 'You found the right stairs.',
    lines: [
      'We teach three things here. How to look, how to wait, and how to begin again. The rest is spelling.',
      'I have been Head for forty years. The chair was here first. We get on, because neither of us says so.',
      'The clock in the tank is a fish. Or the other way about. It is seven minutes slow, and very contented.',
      'Nobody has ever been sent away from here. Two were asked to stop singing.',
    ],
    says: [
      {
        when: { done: TALE },
        greet: 'Ah. My colleague.',
        line: 'You may ask me anything now. I still shall not know. But I will tell you so at once.',
      },
      {
        when: { doing: TALE },
        line: 'Take your time. The place has been kept since before I came. It will not get cold.',
      },
    ],
  }),
  within(SCRIPTORIUM, 3.6, -5, {
    id: 'philippa-quire',
    name: 'Philippa Quire',
    role: 'Teaches enchanting',
    turn: 30,
    reach: 2.2,
    greeting: 'Do not touch the - thank you.',
    lines: [
      'A sign is only a walk that somebody took once. Go the same way, and you come to the same place.',
      'The table does not mind day or night. It minds blots.',
      'The old stone under Tidelight Knoll whispers. Ours writes. I say nothing about which one can be read.',
      'There are eight things that nobody has written down yet. I know, because I have the paper for them.',
    ],
    says: [
      {
        when: { done: TALE },
        line: 'There is a higher lesson, at the slab by the door. It is the same thing, only from the other end.',
      },
      {
        when: { doing: TALE },
        line: 'You press too hard. Everybody does in the first year. The sign is not going to run away.',
      },
    ],
  }),
  within(STILLROOM, -1.8, -2.8, {
    id: 'bartholomew-scald',
    name: 'Bartholomew Scald',
    role: 'Teaches potions',
    turn: 20,
    reach: 2.2,
    greeting: 'Eyebrows? Both? In you come.',
    lines: [
      'Listen to it. It goes blup, and then blup-blup. When it goes quiet you are already outside.',
      'Everybody takes it off when it is right. Then it goes on, and is wrong. One lets go a little before.',
      'The copper one is the best tempered. The one on the left bites. Not hard.',
      'There is a stair behind the shelf, down to the lake. I rinse the kettles there. It has begun to glow.',
    ],
    says: [
      {
        when: { weather: ['fog'] },
        line: 'That outside is not mine. Mostly. If it smells of ginger, it is mine.',
      },
      {
        when: { done: THREE },
        greet: 'Two of them lie!',
        line: 'I have been thinking about it. The third one only never said anything. That is not the same as honest.',
      },
    ],
  }),
  within(DOME_ROOM, 9, 6.8, {
    id: 'selina-almagest',
    name: 'Selina Almagest',
    role: 'Teaches the stars',
    turn: 200,
    reach: 2.2,
    greeting: 'Mind the planets.',
    lines: [
      'They do not make pictures. We do. They are very patient about it.',
      'By day I sleep, or I polish. By night I do neither. If I yawn, it is not about you.',
      'The great one is yours to look through once you know what to look for. Before that it is only bright.',
      'Every night has other pictures. I have never seen the same one twice. I have seen one three times.',
    ],
    says: [
      {
        when: { time: ['day'] },
        line: 'By day they are all still up there. They only do not feel looked at.',
      },
      {
        when: { time: ['night'] },
        greet: 'Shh. It is on.',
        line: 'Down there they have lamps, so as not to see all this. I do not understand people.',
      },
    ],
  }),
  within(LIBRARY, 3.6, 4.4, {
    id: 'crispian-foxing',
    name: 'Crispian Foxing',
    role: 'Keeps the great library',
    turn: 200,
    reach: 2.2,
    greeting: 'May I help you? Quietly?',
    lines: [
      'Forty thousand books, and I have read the backs of all of them.',
      'Eugenia Vellum keeps the ones that one falls into. We only keep the ones that one falls asleep over.',
      'The door up there leads to the Stacks. The ones in there have not been sorted. They know, and are proud of it.',
      'If a book is warm, somebody has just read it. If it is wet, put it back and tell nobody.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain. Everybody brings their books back when it rains. Wet. (He opens a very large drawer of blotting paper.)',
      },
      {
        when: { done: RIDDLE },
        line: 'You have found something that is in none of my books. (He is quiet for a while.) How wide was the shelf?',
      },
    ],
  }),
];

/** At Letitia Bodkin's, and the glass in which one sees oneself. The slates of rods stand beside. */
export const DUSKQUILL_COUNTER = onDuskquill(SHOP.x, SHOP.z + 2.4);
export const DUSKQUILL_STAND = onDuskquill(SHOP.x + 3.4, SHOP.z + 2.2);
export const DUSKQUILL_MIRROR = onDuskquill(SHOP.x - 3.4, SHOP.z + 2.2);

/** On the cradle of the Place Left Out, whoever has found it. */
export const LEFT_OUT_STAND = inRoom(LEFT_OUT, 0, -1.2);

/** The letter that went to look for whoever it was for. */
const ON_FOOT: Quest = {
  id: LETTER,
  name: 'A Letter on Foot',
  kind: 'errand',
  giver: 'bertram-wicket',
  needs: { level: 60 },
  starts: {
    ...onDuskquill(JETTY.x + 6.2, JETTY.z - 9),
    reach: 2,
    use: 'Pick up the letter',
    sight: { kind: 'lights', ...onDuskquill(JETTY.x + 6.2, JETTY.z - 9), y: SAND + 0.5 },
  },
  ask: [
    'A letter stands on the sand, on two folded corners, out of breath. It has been all the way round the sea.',
    '"A place has been kept for you at Duskquill. Come as you are. You are a little late. Nobody minds."',
  ],
  steps: [
    {
      goal: 'Show the letter to the porter',
      hints: [
        "It has your name on it. It only looks as if it had been written over somebody else's.",
        'Up from the landing, along the lane, and to the gatehouse of the outer court.',
        'Bertram Wicket, under the gatehouse.',
      ],
      task: {
        by: 'talk',
        person: 'bertram-wicket',
        lines: [
          'So THAT is where it went. It has been gone since the spring before last. (He gives it a biscuit.)',
          'Then you are the one the place is for. We had begun to think it was the coat stand.',
          'Letitia left a gown for you. Ink blue. She had to guess. She never guesses wrong, it annoys everybody.',
        ],
      },
    },
  ],
  prize: { coins: 3_000, xp: 5_000 },
};

/** The tale: a place kept for longer than anybody can remember, and what it was kept from. */
const A_PLACE: Quest = {
  id: TALE,
  name: 'A Place Is Kept',
  kind: 'chain',
  giver: 'bertram-wicket',
  needs: { level: 84, quests: [LETTER] },
  soon: 'You are on the list. The lessons are for whoever is a little further on. Some levels yet. No hurry.',
  ask: [
    'There is an empty chair in the Great Hall, and the table is laid there every day. By whom? Nobody.',
    'It is yours, it seems. Sit down in it. After that there are lessons. It is that sort of place.',
  ],
  replies: [
    {
      say: 'Am I not too old for school?',
      answer:
        'We have a student of eighty-one. She is doing very well. She has begun to pass notes.',
    },
    {
      say: 'Will there be a test?',
      answer: 'There is one. It is called the Long Question. It is quite short.',
    },
  ],
  no: 'It has waited this long. The soup, on the other hand, is today.',
  steps: [
    {
      goal: 'Find your place in the Great Hall',
      waiting:
        'In at the great door, and to the left, under the landing. You will know it by the spoon.',
      hints: [
        'Where everybody eats, there is one place where nobody does.',
        'The Great Hall lies off the Stairwell, on the ground floor, to the west.',
        'At the end of the nearest long table, towards the fire.',
      ],
      task: {
        by: 'find',
        label: 'Sit down',
        reach: 2,
        spots: [{ id: 'the-kept-place', ...inRoom(GREAT_HALL, 14.2, 0), y: 1 }],
        reads: [
          'A plate, a spoon, a folded napkin. On the back of the chair somebody has carved a name, and it is yours.',
          'The carving is very old. The soup is hot.',
        ],
      },
    },
    {
      goal: 'Gather what a student needs',
      waiting:
        'You will want chalk, a lid and a bit of sky. It is on the list. I only read it out.',
      hints: [
        'All three are to be had on this island, from people who do not work at the school.',
        'Chalk in the cove in the north-east, a lid on the crag in the south-west, and the sky on the flats.',
        'Tilda Thrimble in Brushwork Cove, Dorrit Hasp at Lodestone Rock, Sorrel Panning on Skyglass Flats.',
      ],
      task: {
        by: 'gather',
        parts: [
          {
            id: 'chalk',
            goal: 'Chalk from Tilda Thrimble',
            task: {
              by: 'talk',
              person: 'tilda-thrimble',
              lines: [
                'CHALK? The whole BEACH is chalk! Here. No, take the big one. It has half a snail in it.',
                'Is it for magic? Uncle says it is for bones. I think it is for both.',
              ],
            },
          },
          {
            id: 'lid',
            goal: 'A lid from Dorrit Hasp',
            task: {
              by: 'talk',
              person: 'dorrit-hasp',
              lines: [
                'For Bartholomew? Not iron, then, or you will never get it off my hill. Wood. Wood stays where it is put.',
                'Tell him it is the fourth. Tell him that a lid goes ON the kettle.',
              ],
            },
          },
          {
            id: 'sky',
            goal: 'A bit of sky from Sorrel Panning',
            task: {
              by: 'talk',
              person: 'sorrel',
              lines: [
                'A bit of it? You may have as much as you can carry. It is only that it stays here when one goes.',
                'Take a jar of the water. At night it still has the stars in it. I do not know how long. Look quickly.',
              ],
            },
          },
        ],
      },
    },
    {
      goal: 'Pass the lesson in enchanting',
      waiting:
        'Philippa Quire has the round room at the end of the Schoolroom. Do not touch the. She will tell you.',
      hints: [
        'One learns there how a sign is drawn, and it is only a walk.',
        'The Scriptorium lies at the far end of the Long Schoolroom, which is off the first landing.',
        'At the desk on the right, beside Philippa Quire.',
      ],
      task: { by: 'act', act: 'lesson-signs', count: 1 },
    },
    {
      goal: 'Pass the lesson in potions',
      waiting: 'Now the Stillroom. Take a hat that you do not like.',
      hints: [
        'Let go before it is right. It is the whole of it.',
        'The Stillroom lies behind the Great Hall, by the door beside the fire.',
        'At the middle kettle, beside Bartholomew Scald.',
      ],
      task: { by: 'act', act: 'lesson-kettle', count: 1 },
    },
    {
      goal: 'Pass the lesson in stars',
      waiting: 'And then right up to the top. Mind the stairs. Wait until they come to you.',
      hints: [
        'The picture may well stand on its head. So may whoever drew it.',
        'The Dome is over everything. A stair goes up from the High Stacks, and another from the Stairwell.',
        'At the desk on the right, beside Selina Almagest.',
      ],
      task: { by: 'act', act: 'lesson-stars', count: 1 },
    },
    {
      goal: 'Answer the Long Question',
      waiting: 'That was all three? Then she will want to see you. No, it does not hurt.',
      hints: [
        'What do they teach here? She says it to everybody who listens.',
        "The Head's study is behind a door that only one of the moving stairs goes to.",
        'Dame Hildegard Marl. How to look, how to wait, and how to begin again.',
      ],
      task: {
        by: 'persuade',
        person: 'dame-hildegard-marl',
        rounds: [
          {
            says: [
              'You see a dark shape under the water, and it is larger than your boat. What do you do first?',
            ],
            answers: [
              {
                id: 'cast',
                say: 'I cast.',
                answer:
                  'So does everybody. It has gone, you know. It went while you were getting up.',
              },
              {
                id: 'look',
                say: 'I look.',
                answer:
                  'Good. (She writes something.) Most people do not, until they have been asked.',
              },
              {
                id: 'row',
                say: 'I row.',
                answer:
                  'That is sensible. It is not the answer, but I should like you to go on doing it.',
              },
            ],
          },
          {
            says: [
              'It has seen you as well. Nothing happens. Nothing happens for a long time. And now?',
            ],
            answers: [
              {
                id: 'wait',
                say: 'I wait.',
                answer:
                  'How long? No, do not say. (She waits. So do you. The clock-fish goes round once.) Good.',
              },
              {
                id: 'louder',
                say: 'I tap on the water.',
                answer: 'Would you come, if somebody tapped on your roof? Well then.',
              },
              {
                id: 'home',
                say: 'I go home.',
                answer: 'You may. The soup is hot. But it was just about to turn round.',
              },
            ],
          },
          {
            says: [
              'It bites, and it is off with your line, your hook and your hat. That was the question.',
            ],
            answers: [
              {
                id: 'cry',
                say: 'I am very cross.',
                answer: 'For how long? An hour? That will do. And after the hour?',
              },
              {
                id: 'fault',
                say: 'It was the hook.',
                answer:
                  'It is always the hook. I have a drawer full of them, and not one has ever owned up.',
              },
              {
                id: 'again',
                say: 'I begin again.',
                answer: 'Yes. (She shuts the book.) That is the whole school. The rest is stairs.',
              },
            ],
          },
        ],
        lines: [
          'You have passed. There is a key that goes with it. It opens the old wing, behind the High Stacks.',
          'We shut it when I was a student. The books in there had begun to talk, and nobody liked what they said.',
          'I have wondered ever since what it was. I am the Head. I cannot very well go and listen. You can.',
        ],
      },
    },
    {
      goal: 'Listen to the books in the lost wing',
      waiting:
        'She gave you THAT key? Then I did not see you. Nobody is whispering. It is through the High Stacks.',
      hints: [
        'They do not whisper to be secret. They have only been alone for a long time.',
        'The way into the lost wing is a door in the High Stacks, on the west side.',
        'Three of them: two cases on the ground, and the lectern up on what is left of the gallery.',
      ],
      task: {
        by: 'find',
        label: 'Listen',
        reach: 2,
        spots: [
          { id: 'whisper-first', ...inRoom(LOST_WING, -4.4, 4.4), y: 1 },
          { id: 'whisper-second', ...inRoom(LOST_WING, 9, 1.6), y: 1 },
          { id: 'whisper-last', ...inRoom(LOST_WING, -16.4, -4.2), y: 3.6 },
        ],
        reads: [
          '"There was one who came late, and sat by the door, and nobody had kept a place for them."',
          '"They went away again, quite quietly. We saw it. We said so. We said so until they shut the door on us."',
          '"So we have laid the table since then. Every day. It might be that somebody came after all."',
        ],
      },
    },
    {
      goal: 'Tell Dame Hildegard what they said',
      waiting: 'So THEY lay the table. All these years. I had it down as mice.',
      hints: [
        'She has wondered about it for forty years.',
        'She sits in her study, off the Stairwell, by the upper of the moving stairs.',
        'Dame Hildegard Marl.',
      ],
      task: {
        by: 'talk',
        person: 'dame-hildegard-marl',
        lines: [
          '(She says nothing for a long time.) I was in that class. There was somebody by the door. I had forgotten it.',
          'They only wanted us to remember. And we locked them up for it. ... The wing stays open from today.',
          'This rod was theirs. It was left on the hook by the door. It forgets nothing it has once caught. Take it.',
        ],
      },
    },
  ],
  prize: { coins: 11_000, xp: 17_000, rod: 'as-i-recall-rod' },
};

/** The riddle: whoever lays the four lines of it side by side knows that there is a room too few. */
const LEAVES_OUT: Quest = {
  id: RIDDLE,
  name: 'What the Plans Leave Out',
  kind: 'riddle',
  giver: 'crispian-foxing',
  needs: { level: 84, quests: [TALE] },
  starts: {
    ...inRoom(LIBRARY, 13, -2),
    reach: 2,
    use: 'Look at the plans',
    sight: { kind: 'lights', ...inRoom(LIBRARY, 13, -2), y: 2.2 },
  },
  ask: [
    'In the case lie the plans of the castle, all five floors. Somebody has counted the windows in pencil. Twice.',
    '"One more outside than in. Ask the bones, the fire, the ink and the brass. Then pull in that order."',
  ],
  steps: [
    {
      goal: 'Ask the bones, the fire, the ink and the brass',
      hidden: true,
      waiting:
        'Bones, fire, ink and brass. I have a book on each of them. None of them says anything.',
      hints: [
        'Each of them stands in another room of the castle, and each has a line scratched beside it.',
        'The bones stand where one learns, the fire where one eats, the ink where one enchants, the brass on top.',
        'The skeleton of the Schoolroom, the hearth of the Hall, a desk of the Scriptorium, the moons of the Dome.',
      ],
      task: {
        by: 'find',
        label: 'Read the scratches',
        reach: 2,
        spots: [
          { id: 'line-bones', ...inRoom(SCHOOLROOM, 9.2, -5), y: 1 },
          { id: 'line-fire', ...inRoom(GREAT_HALL, 17.4, -5.4), y: 1 },
          { id: 'line-ink', ...inRoom(SCRIPTORIUM, -4.8, -3), y: 1 },
          { id: 'line-brass', ...inRoom(DOME_ROOM, 7, -3.6), y: 1 },
        ],
        reads: [
          'Under the left foot of the skeleton: "First the one that has no title, for it is modest."',
          'In the soot: "Then the one that is upside down, for it is still looking." On the desk: "Then the red one."',
          'And on the smallest moon, hardly to be read: "And last the thin one, that nobody ever takes. Then push."',
        ],
      },
    },
    {
      goal: 'Pull the four books in their order',
      hidden: true,
      waiting: 'No title, upside down, red, thin. That is how most people choose, I am afraid.',
      hints: [
        'There is a place in the castle where nothing has been sorted. It would not be noticed there.',
        'In the High Stacks. First without a title, then upside down, then red, then thin.',
        'The one with no title in the south-west, upside down in the middle, red in the east, thin by the odd shelf.',
      ],
      task: {
        by: 'find',
        label: 'Pull the book',
        reach: 1.7,
        inOrder: true,
        spots: [
          { id: 'book-untitled', ...inRoom(HIGH_STACKS, -9.8, 7.2), y: 1 },
          { id: 'book-upside-down', ...inRoom(HIGH_STACKS, -4.6, 1.8), y: 1 },
          { id: 'book-red', ...inRoom(HIGH_STACKS, 10.6, 0.4), y: 1 },
          { id: 'book-thin', ...inRoom(HIGH_STACKS, 8.6, -7.6), y: 1 },
        ],
        reads: [
          'Something clicks, far in. The odd shelf by the north wall is a hand wide ajar, and it is bright behind.',
        ],
      },
    },
  ],
  prize: { coins: 9_000, xp: 12_000 },
};

/** The errand of the Stillroom: three lights in the lake, and only one of them is a lamp. */
const LYING: Quest = {
  id: THREE,
  name: 'Two of Them Are Lying',
  kind: 'errand',
  giver: 'bartholomew-scald',
  needs: { level: 106, quests: [TALE] },
  soon: 'I have something for you about the lake. But for that one has to be able to stand still when it flashes.',
  ask: [
    'When I rinse the kettles, three lights come up in the lake. One is a lamp I dropped. The others say so too.',
    'I should like it back. Would you find out for me which? I have asked them. They all said yes.',
  ],
  no: 'I understand. They are very convincing.',
  steps: [
    {
      goal: 'Catch 4 Wickerlings in the Unlit Lake',
      waiting: 'The small ones carry the first light. They are easily led.',
      hints: [
        'They live where there is no lamp, and have never missed one.',
        'The Unlit Lake lies under the castle. Down from the Stairwell, or from the Stillroom.',
        'Any hour will do down there.',
      ],
      task: { by: 'catch', count: 4, fish: 'wickerling' },
    },
    {
      goal: 'Catch 2 False Lamps',
      waiting: 'Now the ones that do it on purpose. Do not believe them.',
      hints: [
        'They shine so that somebody comes and looks. It works.',
        'In the same lake, and under the Stairwell. They like the evening best.',
        'A glow grub flatters them.',
      ],
      task: { by: 'catch', count: 2, fish: 'false-lamp' },
    },
    {
      goal: 'Ask Sir Tancred about decoys',
      waiting:
        'Hm. Then the third one is it. Or the third one is better at it. Ask somebody who has been in a war.',
      hints: [
        'He has had more false alarms than anybody, and every one of them went into the hill.',
        'He stands on Lodestone Rock, in the south-west, and cannot get away.',
        'Sir Tancred Tinn.',
      ],
      task: {
        by: 'talk',
        person: 'sir-tancred',
        lines: [
          'Three lights? We had that. Two were the enemy. The third was my aunt, looking for the cat.',
          'One does not look at the light, you know. One looks at which of them is not trying. That one is true.',
        ],
      },
    },
    {
      goal: 'Go back to Bartholomew Scald',
      waiting: 'Well? Which?',
      task: {
        by: 'talk',
        person: 'bartholomew-scald',
        lines: [
          'The one that is not trying! (He leans over the water.) You. Yes, you. (Something goes out, and sulks.)',
          'There it is. My lamp. It has been lit for nine years. It never said a word. It is a good lamp.',
          'Take the rod I went after it with. It has learnt the trick from them. Two of them lie. You know that now.',
        ],
      },
    },
  ],
  prize: { coins: 12_500, xp: 18_000, rod: 'one-of-three-rod' },
};

export const DUSKQUILL_QUESTS: readonly Quest[] = [ON_FOOT, A_PLACE, LEAVES_OUT, LYING];

export const DUSKQUILL_RODS: readonly Rod[] = [
  // It has been through every class there is.
  {
    id: 'eternal-student-rod',
    name: 'Eternal Student',
    description:
      'It writes everything down. It has learnt a great deal, and never yet sold a thing.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 440_000,
    level: 84,
    stats: { lure: 84, luck: 190, control: 31, calm: 32, strength: 38_000 },
    gives: {
      xp: 1.9,
      heavier: 0.7,
      moments: [{ kind: 'lines', holds: 0.9, count: 4, slips: 0.8, seconds: 1.5, stops: 0.8 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0x9fb4ea, 0x343a66], rate: 2, burst: 14 },
  },
  // It hung by the door for a very long time.
  {
    id: 'as-i-recall-rod',
    name: 'As I Recall',
    description: 'It forgets nothing it has once caught. Now and then it goes and fetches it.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 590_000,
    level: 84,
    stats: { lure: 80, luck: 236, control: 31, calm: 32, strength: 50_000 },
    gives: {
      heavier: 1.12,
      recalls: { chance: 0.12, of: ['rare', 'epic'] },
      moments: [{ kind: 'echo', lags: 0.8, seconds: 0.45 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xdff0ff, 0x94a6d6], rate: 2, burst: 14 },
  },
  // Two of them lie. It has never said which.
  {
    id: 'one-of-three-rod',
    name: 'One of Three',
    description: 'Three lamps at the tip, and two of them are lying. The fish knows which. Ask it.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 780_000,
    level: 106,
    stats: { lure: 82, luck: 254, control: 33, calm: 33, strength: 76_000 },
    gives: {
      heavier: 1.25,
      moments: [{ kind: 'three', every: 4.4, warns: 1.6, seconds: 2, costs: 0.4, stops: 0.9 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffcf6a, 0x6ee0d0], rate: 2, burst: 14 },
  },
  // It was left out of the plans, so that nobody would wish for it.
  {
    id: 'wishful-thinking-rod',
    name: 'Wishful Thinking',
    description:
      'Hold on to a fish, and a star comes down to look. Now and then one brings a relic.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 2_400_000,
    level: 124,
    stats: { lure: 90, luck: 312, control: 33, calm: 34, strength: 145_000 },
    gives: {
      heavier: 1.95,
      second: 0.12,
      relics: 1.5,
      moments: [
        {
          kind: 'stars',
          holds: 1.4,
          drops: 0.7,
          stays: 1.6,
          count: 3,
          near: 0.05,
          far: 0.18,
          seconds: 0.65,
          stops: 0.9,
        },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe49a, 0x7a8cf0], rate: 4, burst: 16 },
  },
];

export const DUSKQUILL_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-notes-under-the-desk',
    island: 'duskquill',
    name: 'Passed along',
    hint: 'What a class says when nobody at the front is looking.',
    label: 'Look under the desk',
    ...inRoom(SCHOOLROOM, -7.6, 2.3),
    y: 1,
    reach: 1.7,
    lines: [
      'Four hundred folded notes, the oldest quite brown: "Is it nearly over?" And under it: "No." "And now?"',
      'The newest is still damp: "Is it nearly over?" And below, in another hand: "I hope not."',
    ],
    prize: { coins: 2_000, xp: 2_600 },
  },
  {
    id: 'the-rinsed-cup',
    island: 'duskquill',
    name: 'Do not drink',
    hint: 'Somebody rinses more than kettles down there.',
    label: 'Look into the boat',
    ...inRoom(UNDERCROFT, 1.6, 9.8),
    y: 1,
    reach: 1.9,
    lines: [
      'In the boat stands a cup on a saucer, and in the cup a very small fish, asleep. It glows a little.',
      'A label hangs on the handle: "Tuesday\'s. Turned out friendly. Do NOT drink. He knows his name now."',
    ],
    prize: { coins: 2_200, xp: 2_800, bait: { id: 'glow-grub', count: 15 } },
  },
  {
    id: 'the-window-too-many',
    island: 'duskquill',
    name: 'One too many',
    hint: 'The porter counts them. Somebody waves.',
    label: 'Look up',
    ...onDuskquill(-1.4, -12),
    y: LEVEL.lawn,
    reach: 2.2,
    lines: [
      'You count the windows of the east range from the lawn, and there is one too many, quite high up.',
      'You wave. After a moment somebody in there waves back, politely, and draws the curtain.',
    ],
    prize: { coins: 2_100, xp: 2_700 },
  },
];
