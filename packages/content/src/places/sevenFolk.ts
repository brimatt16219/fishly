import { SAND } from '../maps/rows.ts';
import type { HiddenPlace, Quest, QuestStep, Townsperson } from '../types.ts';
import {
  atSupper,
  onRock,
  SEVEN_AT,
  SEVEN_BOAT_FROM,
  SEVEN_NETS,
  SEVEN_QUEST,
  SEVEN_RAFT_Y,
} from './sevenAlone.ts';

/**
 * The seven castaways of Seven Alone. Each is quite sure to be the only one,
 * and too polite to mention the others, so none of them ever says "they" of a
 * neighbour before the post has come. Once the last letter is home they stand
 * round one table, for that player and for good (`later`).
 */

/** How near a letter has to come down to be in the net, in metres. */
export const SEVEN_NET_REACH = 1.7;

const at = (index: number, out: number, on: number) => {
  const { x, z } = onRock(index, out, on);
  return {
    area: 'lanternquay' as const,
    x: Math.round((SEVEN_AT.x + x) * 100) / 100,
    z: Math.round((SEVEN_AT.z + z) * 100) / 100,
    y: SAND,
    later: { quest: SEVEN_QUEST, ...atSupper(index), y: SEVEN_RAFT_Y },
  };
};

export const SEVEN_FOLK: readonly Townsperson[] = [
  {
    id: 'wilfred',
    name: 'Wilfred Quayle',
    role: 'Quite alone',
    ...at(0, -1.4, -0.2),
    turn: 45,
    reach: 2.3,
    greeting: 'Goodness. A person.',
    lines: [
      'I have been alone here for eleven months. I mention it only because there is nobody to mention it to.',
      'I laid out a word for passing ships. HELP seemed rather forward, so I put PERHAPS.',
      'Is that singing? No. I thought not. One does not like to ask.',
      'The fishing is good, they say. I say. There is no they.',
    ],
    after: {
      quest: SEVEN_QUEST,
      line: 'Eleven months, and the others have been here for eleven months as well. What a small sea it is.',
    },
    says: [
      {
        when: { met: 'first' },
        greet: 'I did not see you either.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'When it rains I hear six other people being rained on. That is the palm, I expect.',
      },
      {
        when: { done: SEVEN_QUEST, days: 2 },
        line: 'We have agreed to be alone on Mondays. It would be a pity to forget how.',
      },
      {
        when: { done: SEVEN_QUEST, time: ['night'] },
        greet: 'Nobody has sat down yet.',
      },
    ],
  },
  {
    id: 'constance',
    name: 'Constance Merle',
    role: 'Quite alone',
    ...at(1, -0.8, -0.6),
    turn: 40,
    reach: 2.3,
    greeting: 'La, la... oh. Excuse me.',
    lines: [
      'I sing to keep myself company. It answers a little lower than I sing, which I put down to the damp.',
      'I am all by myself. If I had a neighbour I should know, for I would have to return the cup.',
      'It is a very good echo. Last week it knew the second verse before I did.',
    ],
    after: {
      quest: SEVEN_QUEST,
      line: 'Jorum says that I come in early. I have asked him to be late, and now it is perfect.',
    },
    says: [
      {
        when: { weather: ['fog'] },
        line: 'In fog the echo asks if I am still there. I think that is rather forward of it.',
      },
      {
        when: { been: 'whistling-arches' },
        line: 'You have heard those arches hum? Which note? No, do not tell me. I should only have to answer.',
      },
      {
        when: { time: ['night'] },
        greet: 'Hush. It sings the low part.',
      },
    ],
  },
  {
    id: 'jorum',
    name: 'Jorum Pike',
    role: 'Quite alone',
    ...at(2, -0.9, 0.4),
    turn: 45,
    reach: 2.3,
    pose: 'sits',
    neck: 1.02,
    greeting: 'Hm, hm, hmmm. Hm?',
    lines: [
      'There is a tune in my head that comes from the left. I have had it since I landed. I hum along.',
      'I had a barrel of biscuits. I have eaten the one, and I sit on the other. It is a system.',
      'Quiet out here. You could hear a neighbour drop a pin, if you had the one or the other.',
    ],
    after: {
      quest: SEVEN_QUEST,
      line: 'So she was not in my head. I had made such a comfortable place for her there.',
    },
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        line: 'In a wind the tune blows past me and I have to hum it to the right, for whoever is not there.',
      },
      {
        when: { carrying: { fish: 'second-voice' } },
        line: 'You have something in your bag that is humming after me. Leave it be. It will get to the end.',
      },
      {
        when: { time: ['dawn'] },
        line: 'She is not up yet. The tune, I mean. The tune is not up yet.',
      },
    ],
  },
  {
    id: 'dilys',
    name: 'Dilys Ounce',
    role: 'Quite alone',
    ...at(3, -0.9, -0.9),
    turn: 40,
    reach: 2.3,
    greeting: 'You are early. Or it is.',
    lines: [
      'Tea is at four. There are two cups, because one of them might break.',
      'I sit there and I say, will you have another? And I say, I could not possibly. It passes the time.',
      'I am by myself, so nobody is late. I do still look at the water at five past.',
    ],
    after: {
      quest: SEVEN_QUEST,
      line: 'Seven for tea! I had two cups. It turns out that everybody else had one.',
    },
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'The other cup has gone cold.',
      },
      {
        when: { done: 'supper-for-six' },
        line: 'Somebody laid for six, on Lanternquay? And came? All of them? I should like to have seen that.',
      },
      {
        when: { friend: true },
        line: 'There are two of you. No, stay there, both of you. I only want to look at it for a moment.',
      },
    ],
  },
  {
    id: 'ferris',
    name: 'Captain Booth',
    role: 'Quite alone',
    ...at(4, -0.4, -2.5),
    turn: 45,
    reach: 2.3,
    greeting: 'Who gave you leave to land?',
    lines: [
      'I command this vessel. She is a rock, and she has never once been off her course.',
      'No crew. I give the order and I carry it out, and I have had to speak to myself about the salute.',
      'Behind those leaves is nothing. That is an official nothing. You may walk past it.',
    ],
    after: {
      quest: SEVEN_QUEST,
      line: 'I have a crew of six. I gave them an order, and they asked me why. It was a great moment.',
    },
    says: [
      {
        when: { been: 'seven-seats' },
        line: 'You looked behind the leaves. Hm. Then you know. I count the oars at night. It is always seven.',
      },
      {
        when: { weather: ['storm'] },
        greet: 'Steady as she stands!',
      },
      {
        when: { time: ['night'] },
        line: 'I take the first watch, and the second. For the third I wake myself, and I am never pleased.',
      },
    ],
  },
  {
    id: 'nib',
    name: 'Nib',
    role: 'Quite alone',
    ...at(5, -0.2, 0.1),
    turn: 45,
    reach: 2.3,
    greeting: 'You did not see me!',
    lines: [
      'I am hiding. I have been hiding since March. I am very, very good at it.',
      'Nobody is looking, because there is nobody. But that is just what somebody would want me to think.',
      'I come out to eat. That is allowed. I shout PAUSE first.',
    ],
    after: {
      quest: SEVEN_QUEST,
      line: 'We played again and I had to be the one who looks. I found them in one go. They are SO bad at it.',
    },
    says: [
      {
        when: { weather: ['fog'] },
        greet: 'Fog is CHEATING.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I count lamps. There are six that are not mine. I count them quietly.',
      },
      {
        when: { been: 'long-legs' },
        line: 'Midge has a HOLE? Of her own? I have a whole rock, but you cannot look down it.',
      },
    ],
  },
  {
    id: 'ignace',
    name: 'Professor Holm',
    role: 'Quite alone',
    ...at(6, -0.9, 0.2),
    turn: 45,
    reach: 2.3,
    pose: 'works',
    greeting: 'Stand still. You may be light.',
    lines: [
      'I have shown that these rocks are empty. I have shown it six times, once for each.',
      'There are six mirages about. They wave, they sing, one of them lays a table. Mirages are like that.',
      'The nearest looks back at me through its fingers. I have written NO, and underlined it.',
    ],
    after: {
      quest: SEVEN_QUEST,
      line: 'I was wrong six times running. No other man in my field has a row like it.',
    },
    says: [
      {
        when: { been: 'skyglass-flats' },
        line: 'You have been where the sky lies on its back? Then you will know how little can be relied on.',
      },
      {
        when: { weather: ['fog'] },
        line: 'Not one mirage today. It proves them. What is really there does not mind a little fog.',
      },
      {
        when: { done: SEVEN_QUEST, days: 2 },
        line: 'I have begun to doubt the seventh rock. There is only my own word for it.',
      },
    ],
  },
];

/** A letter into the net of a rock, counted from 1, and what Wilfred says to somebody who asks meanwhile. */
const post = (rock: number, goal: string, waiting: string): QuestStep => {
  const net = SEVEN_NETS[rock - 1];
  if (!net) throw new Error(`No net by rock ${rock}`);
  return {
    goal,
    waiting,
    task: {
      by: 'post',
      x: Math.round((SEVEN_AT.x + net.x) * 100) / 100,
      z: Math.round((SEVEN_AT.z + net.z) * 100) / 100,
      reach: SEVEN_NET_REACH,
    },
  };
};

export const SEVEN_QUESTS: readonly Quest[] = [
  {
    id: SEVEN_QUEST,
    name: 'To Whom It May Concern',
    kind: 'chain',
    giver: 'wilfred',
    ask: [
      'There is nobody here but me. I have looked. One does not like to look twice, it seems like prying.',
      'I have written a letter, to whom it may concern. You have a rod. If it came down in that net, over there...',
    ],
    no: 'Quite right. One should not write to strangers. Least of all if there are none.',
    // From the first letter on somebody has laid a plank, and may be standing on the far side of it.
    keepsFrom: 1,
    steps: [
      post(
        2,
        "Cast Wilfred's letter into the next net",
        'The net by the next palm along. I put it down to chance that there is a net.',
      ),
      {
        goal: 'See if it concerned anybody',
        waiting: 'No answer. Though there is now a plank. I have decided not to remark on it.',
        task: {
          by: 'talk',
          person: 'constance',
          lines: [
            '"To whom it may concern." It may! I am so concerned. I had no idea. I have only waved to him twice.',
            'The plank was just lying about. Now, this one is for my echo. It is a thank-you. It is overdue.',
          ],
        },
      },
      post(
        3,
        "Cast Constance's letter to her echo",
        'I have had no answer. I am not disappointed. I only mention it.',
      ),
      {
        goal: 'Ask whether the echo had its letter',
        waiting:
          'Do you hear that? It has stopped in the middle. I hope that nothing is the matter.',
        task: {
          by: 'talk',
          person: 'jorum',
          lines: [
            '"Dear echo." Hm! I always took her for something I remembered. She comes in a bit early, tell her.',
            'I have a word for the next one along. Two cups on a table, every day. I want to know who the other is for.',
          ],
        },
      },
      post(
        4,
        "Cast Jorum's question to the next rock",
        'If there were somebody, and I say if, I would not want to be the last to know.',
      ),
      {
        goal: 'Find out whom the other cup is for',
        waiting: 'I have put on my other collar. For no reason.',
        task: {
          by: 'talk',
          person: 'dilys',
          lines: [
            '"Who is the other cup for?" The cheek of it! Well. Him, I suppose. He has only ever had to ask.',
            'There is a captain on the next one. I believe that I am under his command. Ask him if he takes sugar.',
          ],
        },
      },
      post(
        5,
        'Cast the matter of the sugar on',
        'It has gone round the corner, has it? Then I shall look the other way, to be fair.',
      ),
      {
        goal: 'Get word from the captain',
        waiting: 'I should not worry about an answer. I did not worry about one all morning.',
        task: {
          by: 'talk',
          person: 'ferris',
          lines: [
            'A despatch! "Sugar?" Captains take none. ... Two. Put down two.',
            'There is a small one on the next rock who has been hiding since March. Send word. They have won.',
          ],
        },
      },
      post(
        6,
        "Cast the captain's word to the next rock",
        'I thought I heard somebody shout an order. I have tidied the crate, in case it was meant for me.',
      ),
      {
        goal: 'Tell whoever is hiding that they won',
        waiting: 'I have counted the palms. There are seven. I had never liked to say.',
        task: {
          by: 'talk',
          person: 'nib',
          lines: [
            'I WON? I knew it! Nobody even came near! I was behind the palm. It is not a very thick palm.',
            'The last one looks at me through a brass thing and writes NO. Here. I have drawn him a YES.',
          ],
        },
      },
      post(
        7,
        'Cast a YES to the last rock',
        'It must be nearly round by now. I mean, if it were going round.',
      ),
      {
        goal: 'See what the YES has done',
        waiting: 'Somebody over there has just sat down very suddenly.',
        task: {
          by: 'talk',
          person: 'ignace',
          lines: [
            'This is a drawing of a YES. It is signed. One cannot get round a signature. Hm.',
            'Then I have been rude to six people. Would you send the first of them my regrets? He is that way.',
          ],
        },
      },
      post(
        1,
        "Cast the professor's regrets home",
        'There is a net beside my rock, too. I have often wondered what I was thinking of.',
      ),
      {
        goal: 'Tell Wilfred whom it concerned',
        task: {
          by: 'talk',
          person: 'wilfred',
          lines: [
            'Six of them. Fancy. I would have shaved. Do you know, I had an idea all along, but one does not say.',
            'There is a raft in the middle now, so that nobody need be the host. Come to supper. Everybody is.',
            'Take this one. It was the first I wrote, and I never sent it. It only says: is anybody there?',
          ],
        },
      },
    ],
    prize: { coins: 650, xp: 900, bait: { id: 'shore-shrimp', count: 12 } },
  },
];

export const SEVEN_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'seven-seats',
    island: 'seven-alone',
    name: 'A boat with seven seats',
    hint: 'Seven people, each here alone. How did they come?',
    label: 'Look behind the leaves',
    x: Math.round((SEVEN_AT.x + SEVEN_BOAT_FROM.x) * 100) / 100,
    z: Math.round((SEVEN_AT.z + SEVEN_BOAT_FROM.z) * 100) / 100,
    y: SAND,
    reach: 1.9,
    lines: [
      "A ship's boat, dry and sound, with seven oars, and seven names on seven seats. They all came in her.",
      'Under the last seat somebody has cut: NOBODY SPOKE ON THE WAY. AFTER THAT IT SEEMED TOO LATE TO BEGIN.',
    ],
    prize: { coins: 350, xp: 300, bait: { id: 'silver-minnow', count: 8 } },
  },
];
