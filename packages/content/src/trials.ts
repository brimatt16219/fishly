import type { PaperMove, Quest, Rod } from './types.ts';

/**
 * The trials at the reel, one in each large town (task 5.118.2), and the four rods of the
 * old towns that only a quest gives (5.119.1). Swelter's is the first step of Let It Drum
 * (`swelterTale.ts`). What a rule means: `trialTypes.ts`.
 *
 * The rods are meant for the tales of their towns (5.117.1), which are not built. Until
 * they are, whoever passes the trial of the town has its rod.
 *
 * `trials.test.ts` in shared has a stand-in who keeps to each rule bring every one in, and
 * one who does not lose it.
 */

/** Asleep by the wall while nobody may press, and then to and fro. */
const LIES_LOW: readonly PaperMove[] = [
  [0.16, 1.2, 4.6],
  [0.42, 1.5, 0.4],
  [0.26, 1.2, 0.3],
  [0.6, 1.8, 0.5],
  [0.36, 1.4, 0.3],
  [0.7, 1.8, 0.4],
  [0.3, 1.8, 0.3],
];
/** It leans over beyond the middle for long, and would love to be followed there. */
const LEANS_LEFT: readonly PaperMove[] = [
  [0.38, 0.8, 0.3],
  [0.58, 1.1, 1.6],
  [0.24, 1.5, 0.4],
  [0.59, 1.4, 1.7],
  [0.45, 0.8, 0.2],
  [0.58, 0.9, 1.6],
  [0.16, 1.8, 0.4],
];
/** Long even swings. */
const SWINGS: readonly PaperMove[] = [
  [0.62, 1.4, 0.5],
  [0.34, 1.9, 0.5],
  [0.7, 2.1, 0.6],
  [0.45, 1.6, 0.4],
  [0.28, 1.5, 0.5],
  [0.55, 1.7, 0.4],
];
/** It darts out and is back at once, all along a slow way. Whoever darts after it is too quick. */
const DRIFTS: readonly PaperMove[] = [
  [0.62, 1.6, 0.3],
  [0.76, 0.35, 0.15],
  [0.6, 0.4, 0.5],
  [0.46, 0.35, 0.15],
  [0.58, 0.4, 0.4],
  [0.42, 1.8, 0.3],
  [0.28, 0.35, 0.15],
  [0.42, 0.4, 0.5],
  [0.56, 0.35, 0.15],
  [0.44, 0.4, 0.4],
];
/** Right out to where the plates begin to slide. */
const TO_THE_EDGE: readonly PaperMove[] = [
  [0.72, 1.6, 0.5],
  [0.5, 1.2, 0.3],
  [0.24, 1.6, 0.5],
  [0.52, 1.3, 0.3],
  [0.78, 1.7, 0.6],
  [0.3, 2, 0.4],
];
/** At rest as the drumming begins, two seconds in every four, and then a start that nobody should follow. */
const BETWEEN_DRUMS: readonly PaperMove[] = [
  [0.6, 1.4, 0.7],
  [0.74, 0.3, 1.1],
  [0.6, 0.5],
  [0.36, 1.4, 0.7],
  [0.22, 0.3, 1.1],
  [0.36, 0.5],
  [0.68, 1.4, 0.7],
  [0.82, 0.3, 1.1],
  [0.68, 0.5],
  [0.42, 1.4, 0.7],
  [0.28, 0.3, 1.1],
  [0.42, 0.5],
];
export const PAPER_WAYS = {
  LIES_LOW,
  LEANS_LEFT,
  SWINGS,
  DRIFTS,
  TO_THE_EDGE,
  BETWEEN_DRUMS,
} as const;

export const TRIALS: readonly Quest[] = [
  {
    id: 'hands-in-your-pockets',
    name: 'Hands in Your Pockets',
    kind: 'errand',
    giver: 'bascombe',
    needs: { level: 9 },
    soon: 'Your hands are too quick. I can hear them from here. Come back when they have caught a bit more.',
    ask: [
      'Everybody pulls. A fish so much as looks at them, and they pull. I did it for twenty years.',
      'I have one here out of an old tide table, on a string. I pull it, you bring it in. There is one rule.',
      'It costs nothing, and you may be as bad at it as you like. I was. I have nowhere to be.',
    ],
    replies: [
      {
        say: 'A fish of paper?',
        answer:
          'Neaps, mostly, and a bit of August. It has never got away with anything in its life.',
      },
      {
        say: 'Who had the rod before?',
        answer:
          'Morwen. She put it down one evening and said it was for the next one. She did not say next what.',
      },
    ],
    no: 'As you like. It keeps. It is flat.',
    off: 'It is only PAPER!',
    steps: [
      {
        goal: 'Do not press for the first five seconds',
        task: {
          by: 'trial',
          person: 'bascombe',
          rule: { by: 'handsOff', seconds: 5 },
          lands: 16,
          path: LIES_LOW,
          says: [
            'It will go down to the left and lie there. So will your bar. LET it. Five seconds, no pressing at all.',
            'Then it gets up, and you may do as you please.',
          ],
          lost: 'You pulled. They all do. Hands in your pockets, count to five, and then we will see.',
          lines: [
            'There. Did you feel that? It came to YOU. Took me until I was forty.',
            'Morwen left a rod with me for whoever would learn it. It likes to leave a light on for people.',
          ],
        },
      },
    ],
    prize: { coins: 220, xp: 320, rod: 'latelight-rod' },
  },
  {
    id: 'as-things-roll',
    name: 'As Things Roll',
    kind: 'errand',
    giver: 'corin',
    needs: { level: 19, visited: 'coral-steps' },
    soon: 'I have a cup here on a pole. You would spill it. Come back when you spill less.',
    ask: [
      'Everything on these steps goes to the left. My plane does. My lunch does. So I tried a fish.',
      'Paper, but it knows the way. Keep your bar in the left half with it, and it comes in like soup.',
      'Follow it to the right and you have nothing in your hand. Try it as often as you please.',
    ],
    replies: [
      {
        say: 'Why to the left?',
        answer: 'I am a joiner. I only know that it is not my joints. I have been over every one.',
      },
      {
        say: 'What is the cup for?',
        answer:
          'Soup, once. Now it is for whatever you put in it. It has got very fond of being full.',
      },
    ],
    no: 'Then mind the bucket on your way. No, your other left.',
    off: 'It will only roll BACK!',
    steps: [
      {
        goal: 'Keep the bar in the left half',
        task: {
          by: 'trial',
          person: 'corin',
          rule: { by: 'half', most: 0.5 },
          lands: 16,
          path: LEANS_LEFT,
          says: [
            'The middle of your bar stays left of the middle. Past the post nothing counts, though you be right on it.',
            'When the fish leans over, reach for it with the edge. Do not go along.',
          ],
          lost: 'You went along with it. It is what it wants. Reach, and stay at home.',
          lines: [
            'Clean as a dovetail. You may have the cup. It is on a pole already. I had a slow week.',
            'Seven of them went under with the old kitchen. This is the eighth. Feed it, and it says thank you.',
          ],
        },
      },
    ],
    prize: { coins: 700, xp: 900, rod: 'eighth-cup-rod' },
  },
  {
    id: 'every-other-second',
    name: 'Every Other Second',
    kind: 'errand',
    giver: 'wick',
    needs: { level: 42, visited: 'mistmere-fen' },
    soon: 'Somebody left a reed here for you. Not yet, they said. I did not see who. Nobody was there.',
    ask: [
      'On a night with mist I see the pole in my hand every other second. In between I go by what it was doing.',
      'It is most of lamplighting, that. I can show you, with a fish out of the almanac and one lamp.',
      'There is a reed behind my door for whoever manages. It was left. I looked round, and nobody was there.',
    ],
    replies: [
      {
        say: 'Nobody at all?',
        answer:
          'A girl laughed. But that was the week before last, and the reed came on Thursday. So, no.',
      },
      {
        say: 'What if I miss it?',
        answer: 'Then it is a fish of paper that got away. I iron it, and we begin again.',
      },
    ],
    no: 'It has stood there a while. It drips a bit. It is no trouble.',
    off: 'I shall leave the lamp ON!',
    steps: [
      {
        goal: 'Bring it in, seeing every other second',
        task: {
          by: 'trial',
          person: 'wick',
          rule: { by: 'blind', seconds: 1 },
          lands: 15,
          path: SWINGS,
          says: [
            'One second there is your bar, and one second there is not. It has not gone anywhere. Nor have you.',
            'Watch the fish. The fish you can always see. That is how it is with fish.',
          ],
          lost: 'You stopped, when it went dark. Do not stop. Go on doing what you were doing.',
          lines: [
            'You see? No. But you see.',
            'Here is the reed. It is wet at the end you hold, every morning. It borrows its strength from the bait.',
            'If you meet whoever lent it, say that it was in good hands. I would say it myself, but I have met nobody.',
          ],
        },
      },
    ],
    prize: { coins: 2_000, xp: 2_600, rod: 'borrowed-reed-rod' },
  },
  {
    id: 'when-the-hammer-falls',
    name: 'When the Hammer Falls',
    kind: 'errand',
    giver: 'ysolt',
    needs: { level: 80, visited: 'emberjaw-caldera' },
    soon: 'I have a rod on the wall with a bell on it. It is for somebody with better timing than you have today.',
    ask: [
      'A smith who holds on when the hammer falls has a short career. I tell it to all of them. Then I show them.',
      'You hold the line, I hold the hammer. When it falls, let go. Then take hold again. That is all there is.',
      'The fish is paper. The hammer is not. Nobody has ever lost anything by it but the fish.',
    ],
    replies: [
      {
        say: 'Will it not wake him?',
        answer: 'It is what he sleeps to. It is when I stop that he turns over.',
      },
      {
        say: 'What happened to the short ones?',
        answer:
          'They keep bees now, mostly. It is a good trade. You may hold on to a bee for as long as you like.',
      },
    ],
    no: 'Wise. Come back when you are less wise.',
    off: 'Mind your FINGERS!',
    steps: [
      {
        goal: 'Let go each time the hammer falls',
        task: {
          by: 'trial',
          person: 'ysolt',
          rule: { by: 'hammer', every: 2.5, window: 0.1, costs: 0.2 },
          lands: 16,
          path: SWINGS,
          says: [
            'Count the hammers under your bar. One, two, three, and on the fourth it falls. Have nothing in your hand.',
            'Hold on, and it takes a fifth of what you had. I shall not say sorry. I shall say one, two, three.',
          ],
          lost: 'You held on. They do. It is a good quality, everywhere but here.',
          lines: [
            'Now you could work here. No, I am not asking. I am saying that you still could.',
            'Take this off my wall. It has a hammer on it the size of a spoon. It has put bigger things to sleep.',
          ],
        },
      },
    ],
    prize: { coins: 6_000, xp: 6_500, rod: 'snooze-rod' },
  },
  {
    id: 'no-hook-at-all',
    name: 'No Hook at All',
    kind: 'errand',
    giver: 'dagny',
    needs: { level: 100, visited: 'frostspire-reach' },
    soon: 'You come across the ice like a cupboard. Come again when I do not hear you first.',
    ask: [
      'There is something in the middle that does not come. I do not think that it is shy. I think we are loud.',
      'So I practise. A paper fish, and a line with no hook. It stays on only for as long as one is gentle.',
      'It is dull to watch and it does not hurt. Would you like to?',
    ],
    replies: [
      {
        say: 'And if I am not gentle?',
        answer:
          'Nothing. That is the trouble with it. Nothing at all happens, and then it is over.',
      },
      {
        say: 'Is there really something there?',
        answer: 'In the middle? I say good morning to it. One does not do that to nothing.',
      },
    ],
    no: 'That was gently said, at least.',
    off: 'QUIETLY!',
    steps: [
      {
        goal: 'Bring it in with a slow, gentle bar',
        task: {
          by: 'trial',
          person: 'dagny',
          rule: { by: 'gentle', speed: 0.3 },
          lands: 14,
          path: DRIFTS,
          says: [
            'It only comes nearer while your bar goes slowly. When it goes dull, you are too quick, and nothing counts.',
            'Many small touches. As if it were asleep, and you were not sure whose it was.',
          ],
          lost: 'It let go. No, it was not you. Yes, it was. Smaller touches.',
          lines: [
            'I did not hear a thing. That is the nicest that I can say about anybody.',
            'Good morning, I said to the middle just now. And I thought ... no. But I thought it.',
          ],
        },
      },
    ],
    prize: { coins: 9_000, xp: 9_000 },
  },
  {
    id: 'a-steady-tray',
    name: 'A Steady Tray',
    kind: 'errand',
    giver: 'nettie',
    needs: { level: 45, visited: 'lashings' },
    soon: 'I want somebody to carry for me one day. Not with those elbows. No offence to your elbows.',
    ask: [
      'Twelve plates, up a ladder, on a ring that rolls. The last one who carried for me is upstairs now, haunting.',
      'We do it with a rod first. The plates are painted and so is the fish. Bring them up, and do not touch a wall.',
      'Do it as often as you want. I shall be peeling. I am always peeling.',
    ],
    replies: [
      {
        say: 'What became of the plates?',
        answer:
          'Eleven came down again. He is very sorry about the other. He says so every night, at two.',
      },
      {
        say: 'Why no walls?',
        answer: 'Because they stop, dear, and the plates do not.',
      },
    ],
    no: 'Sensible. Take a potato.',
    off: 'Mind the STEP!',
    steps: [
      {
        goal: 'Bring up twelve plates, and touch no end',
        task: {
          by: 'trial',
          person: 'nettie',
          rule: { by: 'ends', plates: 12 },
          lands: 18,
          path: TO_THE_EDGE,
          says: [
            'Your bar is the tray. If it touches either end, that is a wall, and there go my plates, all of them.',
            'You have a breath at the start to get it off the floor. Then it is you and the tray.',
          ],
          lost: 'That was a wall. Do not look at me. I heard it. They are painted, I shall paint more.',
          lines: [
            'Twelve! Count them. No, let ME count them, it is so seldom that I may.',
            'You can carry for me any time. Alive, for preference. They tip better.',
          ],
        },
      },
    ],
    prize: { coins: 1_800, xp: 2_200 },
  },
];

/** What a piece of Ysolt's does: once in a fight, and the fish has a nap. */
const SNOOZES = { beat: { every: 5, window: 0.14, seconds: 0, once: true, sleeps: 2.5 } } as const;

/** Sidegrades, each: what stands under `gives` is what they are for. */
export const TRIAL_RODS: readonly Rod[] = [
  {
    id: 'latelight-rod',
    name: 'Latelight',
    description: 'It leaves a light on wherever you did well, in case somebody else comes late.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 4_500,
    level: 9,
    stats: { lure: 18, luck: 22, control: 11, calm: 11, strength: 700 },
    gives: { leaves: { every: 1, seconds: 60, radius: 3, wait: 0.9 } },
  },
  {
    id: 'eighth-cup-rod',
    name: 'Eighth Cup',
    description:
      'Seven went under. This one is thirsty for all of them, and it never forgets a favour.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 14_000,
    level: 19,
    stats: { lure: 28, luck: 42, control: 14, calm: 15, strength: 2_000 },
    gives: { cup: { fish: 8, heavier: 2.6 } },
    effect: { kind: 'drip', colors: [0xffffff, 0xffb8a8, 0x6fd3d6], rate: 0.6, burst: 7 },
  },
  {
    id: 'borrowed-reed-rod',
    name: 'Borrowed Reed',
    description: 'It has nothing of its own. Whatever is on the hook, it is that, and it means it.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 80_000,
    level: 42,
    stats: { lure: 44, luck: 92, control: 22, calm: 22, strength: 4_500 },
    gives: {
      byBait: {
        coat: { coats: 1.15 },
        luck: { strength: 4, heavier: 1.25 },
        lure: { stats: { lure: 24 } },
        steady: { stats: { control: 5, calm: 5 } },
        plain: { bait: { kept: 0.3, stronger: 1 } },
      },
    },
    effect: { kind: 'glint', colors: [0xe8fff4, 0x9ad8a0, 0xbfe8e0], rate: 0.9, burst: 9 },
  },
  {
    id: 'snooze-rod',
    name: 'Snooze',
    description:
      'Hit it once, as it strikes, and the fish has five more minutes. Everybody needs them.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 380_000,
    level: 80,
    heatproof: true,
    stats: { lure: 60, luck: 172, control: 28, calm: 28, strength: 24_000 },
    gives: SNOOZES,
    effect: { kind: 'embers', colors: [0xffffff, 0xffd070, 0xf08a3c], rate: 1.4, burst: 12 },
  },
];
