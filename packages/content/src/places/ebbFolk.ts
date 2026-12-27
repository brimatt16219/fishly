import { inRoom } from '../insides/index.ts';
import { SLACK_FLOOR } from '../insides/slackTide.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { EBB_AT, EBB_HEIGHTS, EBB_LAMPS } from './ebbStreet.ts';

/**
 * Who is left at Ebb Street: a postwoman with three letters for people who have moved,
 * and the landlady of an inn that opens when the sea does.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((EBB_AT.x + x) * 100) / 100,
  z: Math.round((EBB_AT.z + z) * 100) / 100,
});
const { rim: RIM, floor: FLOOR } = EBB_HEIGHTS;
const POST = 'three-for-ebb-street';
const LAMPS = 'the-way-he-went-home';

export const EBB_FOLK: readonly Townsperson[] = [
  {
    id: 'flora-frank',
    name: 'Flora Frank',
    role: 'Postwoman',
    ...at(-3.4, 14.4),
    y: RIM,
    turn: 20,
    reach: 2.3,
    greeting: 'Mind the hours!',
    lines: [
      'The street is there from seven until eleven, mornings and evenings. It says so on the dial.',
      'The bell rings an hour before the sea comes back, and again when you should have listened to it.',
      'Nobody drowns here. It puts you down at the head of the stairs, like a parcel. I have been delivered twice.',
      'They built the wall to keep the sea out. It is an excellent wall. The sea has been kept in by it ever since.',
      'Cast from the wall while it goes or comes. Being on the way makes a fish hungry.',
    ],
    after: {
      quest: POST,
      line: 'My bag is empty. Do you know what that is, an empty bag? It is a whole career, that is.',
    },
    says: [
      {
        when: { done: LAMPS },
        line: 'I saw the five lamps go up, one after another, the way he used to do it. I had to sit down on the cart.',
      },
      {
        when: { friend: true },
        line: 'Two of you? There are ten tubs, and each keeps something for each of you. No need to be polite about it.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain. As if it made any difference to that street.',
      },
    ],
  },
  {
    id: 'maggie-sounder',
    name: 'Maggie Sounder',
    role: 'Keeps the Slack Tide',
    area: 'lanternquay',
    ...inRoom('slack-tide', -2.6, -2.7),
    y: SLACK_FLOOR,
    turn: 0,
    reach: 2.7,
    greeting: 'We are open. For now.',
    lines: [
      'Open twice a day, from seven to eleven. Between times I polish. The glasses have never been so clean.',
      'If the bell rings and you have not finished, sit. It is dry in here, and the door lets you out at any time.',
      'That is the cellar, there in the corner. It was a cellar. Now it is more of a neighbour.',
      'Everybody moved up the hill. Then the hill was let to somebody else. I said that I would mind the street.',
    ],
    after: {
      quest: LAMPS,
      line: 'I look out now, and there he goes, lamp by lamp. It is only the lamps. But they go in the right order.',
    },
    says: [
      {
        when: { done: POST },
        greet: 'Here is the post!',
        line: 'I read it again last night. She has put the kettle on, she says. Forty years. It will have boiled dry.',
      },
      {
        when: { carrying: { fish: 'sitting-tenant' } },
        line: 'You have got HIM? He has not paid since before the sea came. Do ask him about it.',
      },
    ],
  },
];

export const EBB_QUESTS: readonly Quest[] = [
  {
    id: POST,
    name: 'Three for Ebb Street',
    kind: 'errand',
    giver: 'flora-frank',
    ask: [
      'I have had three letters for this street for forty years. The sea was in when I came.',
      'I may not throw them away, and I may no longer use the stairs. It is my knees. Would you?',
      'Numbers one, three and nine. Through the door, and do not read them. Well. One of them is a postcard.',
    ],
    replies: [
      {
        say: 'Does anybody live there?',
        answer: 'No. But that is not for the post to say.',
      },
      {
        say: 'When is there a street?',
        answer:
          'From seven to eleven, and from seven to eleven. It is the easiest timetable that I have ever had.',
      },
    ],
    no: 'Quite right, it is wet. They have waited for forty years, and they will wait until tea.',
    steps: [
      {
        goal: 'Post the letters at numbers 1, 3 and 9',
        waiting:
          'Down either stair, while the sea is out. The numbers are over the doors. Any tide will do.',
        task: {
          by: 'find',
          label: 'Post the letter',
          reach: 1.7,
          spots: [
            { id: 'number-one', ...at(-12.9, -7.5), y: FLOOR, turn: 0 },
            { id: 'number-three', ...at(-7.9, -7.5), y: FLOOR, turn: 0 },
            { id: 'number-nine', ...at(7.1, -7.5), y: FLOOR, turn: 0 },
          ],
          reads: [
            'Each of them falls on a mat, on the other side, with the sound that letters make.',
            'On the last door hangs a card: "Gone up the hill. Ask at the Slack Tide." That is number seven, and lit.',
          ],
        },
      },
      {
        goal: 'Ask at the Slack Tide, at number 7',
        waiting:
          'Number seven has a lamp over the door. It always had, and one could always find it.',
        task: {
          by: 'talk',
          person: 'maggie-sounder',
          lines: [
            'The post? The POST? (She puts down a glass, for once.) Give me that card.',
            '"Dear all, we have found a house. Come up when you have finished your drinks. The kettle is on."',
            'Well. I have not finished. Somebody has to be here if they come back down for their tubs.',
          ],
          replies: [
            {
              say: 'What is in the tubs?',
              answer: 'Flowers, once. Now each keeps the best of what swam by, on every tide.',
            },
            {
              say: 'Forty years for a drink?',
              answer: 'It is a large glass, and I do not like to be hurried.',
            },
          ],
        },
      },
      {
        goal: 'Land three fish out of the stone tubs',
        waiting: 'Only while the street is dry. Each tub keeps one for you on every tide.',
        task: { by: 'catch', count: 3, area: 'midway-isles', habitat: 'kept-tub' },
      },
      {
        goal: 'Tell Flora Frank that the post has come',
        task: {
          by: 'talk',
          person: 'flora-frank',
          lines: [
            'All three? And she was in? She was IN. I always said that there was somebody in.',
            'They went up the hill, she kept the street, and I kept the letters. So much trouble.',
            'Here. It is the pay for a second round, with forty years on it. And give me your hand. Delivered.',
          ],
        },
      },
    ],
    prize: { coins: 2000, xp: 2200, bait: { id: 'silver-minnow', count: 12 } },
  },
  {
    id: LAMPS,
    name: 'The Way He Went Home',
    kind: 'errand',
    giver: 'maggie-sounder',
    needs: { quests: [POST] },
    soon: 'Ask me about the lamps when you have seen to the post. One thing after another.',
    ask: [
      'The five lamps burn low. My brother was the lamplighter, and turned them up each evening on his way home.',
      'Always in the same order. One out of its turn, and they all go down again. He was particular.',
      'I never went with him. But he made a rhyme of it, and I wrote it on the slate, there on the left.',
    ],
    no: 'Another evening, then. They have burnt low for so long that they no longer mind.',
    steps: [
      {
        goal: 'Read the slate in the Slack Tide',
        waiting: 'On the wall to your left as you come in. No, to my right. The slate.',
        task: {
          by: 'visit',
          ...inRoom('slack-tide', -4.8, 0.7),
          reach: 1.6,
          reads: [
            '"First by the gate, where the moon comes in. Then all down the street, to the baker at number one."',
            '"Then the middle, as one does. Then back a lamp, for my hat. Last by my sister, and good night."',
          ],
        },
      },
      {
        goal: 'Turn up the five lamps as the rhyme says',
        waiting:
          'The gate is at one end, and number one at the other. A hat is always one lamp back, towards number one.',
        hidden: true,
        hints: [
          'The gate is at one end, and number one at the other. So he crossed the whole street to begin with.',
          'The middle one is before number five. A hat is one lamp back, towards number one.',
          'Gate, then number one, then the middle, then one back, and last the one by my door. He was particular.',
        ],
        task: {
          by: 'find',
          label: 'Turn up the lamp',
          leaves: 'ebb-lamp-lit',
          reach: 1.7,
          inOrder: true,
          spots: [4, 0, 2, 1, 3].map((i) => ({
            id: `lamp-${i + 1}`,
            ...at(EBB_LAMPS[i]?.x ?? 0, EBB_LAMPS[i]?.z ?? 0),
            y: FLOOR,
            turn: 0,
          })),
          reads: [
            'The fifth goes up, and all of them with it. For a moment there is somebody with a long pole.',
            'It is only the shadow of a lamp. It lifts its hat, all the same.',
          ],
        },
      },
      {
        goal: 'Go back to Maggie Sounder',
        task: {
          by: 'talk',
          person: 'maggie-sounder',
          lines: [
            'I saw. (She has turned all her glasses to the window, so that each has a lamp in it.)',
            'That is him all over. Eleven steps too many, and all for a hat.',
            'He would have stood you something. As he is not here, I shall, and it goes on his slate.',
          ],
        },
      },
    ],
    prize: { coins: 2400, xp: 2600, bait: { id: 'glow-grub', count: 14 } },
  },
];

export const EBB_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-timetable',
    island: 'ebb-street',
    name: 'The 9:14',
    hint: 'There is a stop in the street. One might look up what stops.',
    label: 'Read the timetable',
    ...at(11.2, 4.3),
    y: FLOOR,
    reach: 1.5,
    lines: [
      '"To the Hill, 9:14." There is only the one. Under it somebody has scratched: "Late."',
      'And under that, each a little greener than the one before: "Still late." "Still late."',
      'Behind the board is a purse with the fare in it, for whoever loses patience first.',
    ],
    prize: { coins: 800, xp: 900, bait: { id: 'glow-grub', count: 10 } },
  },
  {
    id: 'under-the-mat',
    island: 'ebb-street',
    name: 'The key of number five',
    hint: 'Number five gets no post. The key is where every key is.',
    label: 'Look under the mat',
    ...at(-2.9, -7.5),
    y: FLOOR,
    reach: 1.4,
    lines: [
      'There is a key under it, and under the key a note: "Not today, thank you."',
      'It fits. Behind the door is a wall, with a very good painting of a hall, and somebody just leaving it.',
      'On the painted table lies something that is not painted.',
    ],
    prize: { coins: 900, xp: 1000, bait: { id: 'silver-minnow', count: 10 } },
  },
];
