import { FERRY_WAIT } from './deeds.ts';
import { onFen } from './fenTown.ts';
import { inRoom } from './insides/index.ts';
import { HAT_STAND } from './insides/tidyFlat.ts';
import { at } from './maps/quayPlaces.ts';
import { DECK, LAWN } from './maps/rows.ts';
import { onLegs } from './places/longLegs.ts';
import { LONG_BEAM_QUEST } from './townTales.ts';
import type { Quest, Townsperson } from './types.ts';

/**
 * The people who are taken along by boat (task 5.117.6), each with the place they want
 * to go to. Pim's ride is a step of the tale of Stormcrown (`stormTale.ts`), and the
 * Purser of the Overdue goes on a shoulder instead (`places/crews/people.ts`). The scholar
 * of Brushwork Cove goes to Old Daylight in an errand of that place (`daylightTale.ts`).
 * Gethin Slack has no ride yet.
 */

/** Where whoever leaves Lanternquay waits: at the end of the boatyard's pier, clear of its sign. */
export const QUAY_WAIT = { ...at.boatDock(-0.8, 3.7), y: DECK, turn: 160 } as const;
/** The water where whoever comes to Lanternquay gets out, between the old quay and the boatyard. */
export const QUAY_WATER = { ...at.pier(11, 13.6), reach: 16 } as const;
/** The bar where the door stands without a house. */
const BAR_WATER = { x: -153, z: 233.6, reach: 16 } as const;

/** How high over the deck the neck of each is as they sit (`rider-<id>`, `tools/models/passengers.py`). */
export const RIDER_NECKS: Readonly<Record<string, number>> = {
  cuthbert: 1.02,
  osbert: 1.02,
  win: 1.02,
  gentleman: 1.02,
  jasper: 1.02,
  wren: 0.52,
  pim: 0.82,
  posthaste: 0.42,
  'sedgewick-thrimble': 1.02,
};

/** Somebody with a small case. He never says who he is, and is about only when he wants to go. */
export const PASSENGERS: readonly Townsperson[] = [
  {
    id: 'gentleman',
    name: 'A Tidy Gentleman',
    role: 'With a small case',
    area: 'lanternquay',
    ...QUAY_WAIT,
    called: true,
    reach: 2.4,
    greeting: 'Would you mind whispering?',
    lines: [
      'I am told that you have a boat. Does it creak? Everything that I have been in so far has creaked.',
      'I do not care where, so long as nobody hums there. Long Legs, I thought. It stands well out of the water.',
      'You breathe rather loudly. I do not mean it unkindly. I have made a note of it.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain is the one thing that I do not mind. It says the same all night, and it does not want an answer.',
      },
      {
        when: { time: ['night'] },
        line: 'You are up, too? Then you will know. Everything is louder at night. It has less to do.',
      },
    ],
  },
];

const SOFTLY: Quest = {
  id: 'softly-please',
  name: 'Softly, Please',
  kind: 'errand',
  giver: 'cuthbert',
  // Once he is found far below, he is not here any more.
  needs: { level: 12, before: 'kindly-disregard' },
  ask: [
    'There is a gentleman on the pier, with a small case. He asked me to have the harbour stop. I said yes.',
    'I cannot do it. It LAPS. Would you take him over to Long Legs, before he asks me how far I have got?',
  ],
  replies: [
    {
      say: 'Who is he?',
      answer: 'He gave me a card. It says "Please". I turned it round. "Quietly".',
    },
    {
      say: 'What is wrong with the harbour?',
      answer:
        'The water, the gulls, the ropes and Hattie. He has written it down for me, by loudness.',
    },
  ],
  no: 'No. Quite. I shall go and hold the ropes still, then.',
  off: 'He heard THAT!',
  steps: [
    {
      goal: 'Take the tidy gentleman along by boat',
      waiting:
        'He stands at the end of the boatyard pier. Bring your boat in. On tiptoe, if it can.',
      task: {
        by: 'ride',
        person: 'gentleman',
        from: QUAY_WAIT,
        to: { ...onLegs(0, 39), reach: 20 },
        aboard: 'Take the gentleman to Long Legs, softly',
        fast: 'The WAKE, if you please. One can hear it from here.',
        says: [
          {
            at: 0.02,
            line: 'Row softly, please. If you do not row, then do softly whatever it is that you do.',
          },
          {
            at: 0.3,
            line: 'I had rooms by a clock once. Then I had rooms under a cushion. One hears it all the same.',
          },
          {
            at: 0.6,
            line: 'Listen. There. No, you have missed it. That was nothing. It was lovely.',
          },
          {
            at: 0.88,
            line: 'It stands on LEGS. Then the sea goes by underneath. It need not come in at all.',
          },
        ],
        reads: [
          'He steps over so lightly that the boat does not notice. He counts something into an envelope, and seals it.',
          'Then he puts his ear to a rope that goes down, and stays like that. "How deep is this?" he asks nobody.',
        ],
      },
    },
    {
      goal: 'Bring Cuthbert Pell the envelope',
      stands: [{ person: 'gentleman', ...onLegs(0.8, 26.2), y: 0.8, turn: 150 }],
      task: {
        by: 'talk',
        person: 'cuthbert',
        lines: [
          'It is the fare. To the coin. He has written out how he came to it, with a line for wear on the oars.',
          'And there is a card for me. "Thank you for nothing." ... I think that he means it. I shall frame it.',
        ],
      },
    },
  ],
  prize: { coins: 640, xp: 700 },
};

const IN_PERSON: Quest = {
  id: 'no-in-person',
  name: 'No, in Person',
  kind: 'errand',
  giver: 'cuthbert',
  needs: { level: 14, quests: [LONG_BEAM_QUEST] },
  ask: [
    'Somebody has asked for a berth here, for good, with nobody in the next one. By letter. I said yes.',
    'I can say no now. I have done it twice. But one cannot do it by letter. It would only come out as "Now".',
    'The address is a door on Gullwing Bar. Would you take me? I shall have to practise the whole way.',
  ],
  replies: [
    { say: 'You could say it to me first.', answer: 'N... n... nice of you to offer.' },
    {
      say: 'A door on a sandbar?',
      answer: 'It says: "Knock softly." I thought that was the name of the house.',
    },
  ],
  no: 'No! ... There, YOU can do it. How do you hold your mouth?',
  off: 'I had nearly SAID it!',
  steps: [
    {
      goal: 'Take Cuthbert Pell along by boat',
      waiting:
        'I am ready. I have my hat on. Is it the big one that is yours? No? I shall not say anything.',
      task: {
        by: 'ride',
        person: 'cuthbert',
        from: QUAY_WAIT,
        to: BAR_WATER,
        aboard: 'Take Cuthbert Pell to Gullwing Bar',
        fast: 'I would say "not so fast". I would. I am working up to it.',
        says: [
          {
            at: 0.02,
            line: 'N. That is how it begins. One puts the tongue there, and then one must not lose heart.',
          },
          {
            at: 0.25,
            line: 'A gull wants to sit on the boat. ... It is sitting on the boat. That one did not count.',
          },
          {
            at: 0.5,
            line: 'No, thank you. No, I am afraid not. NO. Was that too much? I am so sorry. No, I am not!',
          },
          {
            at: 0.85,
            line: 'There is the door. There is no house. That is all right. I need only the door.',
          },
        ],
        reads: [
          'Cuthbert climbs out, pulls his jacket straight, and knocks. Softly. The door is not locked.',
          '"I shall go in," he says. "If I wait to be asked, I shall say yes."',
        ],
      },
    },
    {
      goal: 'Go in after him',
      waiting: 'He is behind the door. One hears nothing at all.',
      stands: [
        {
          person: 'cuthbert',
          ...inRoom('tidy-flat', HAT_STAND.x + 1.1, HAT_STAND.z + 0.9),
          y: 1,
          turn: -130,
        },
      ],
      task: {
        by: 'talk',
        person: 'cuthbert',
        lines: [
          'He is out. There is only his hat stand. So I took my hat off to it, and I said it. No. Just like that.',
          'It took it very well. I think that I shall say it to the umbrellas too. They need not think it is catching.',
          'You go on ahead, I shall walk about in here and refuse things. Somebody will be sailing back. Oh, and here.',
        ],
      },
    },
  ],
  prize: { coins: 700, xp: 760, bait: { id: 'silver-minnow', count: 8 } },
};

/** Where Wren comes to lie, at the very end of the old quay. */
const QUAY_END = { ...at.pier(-1.1, 19.2), y: 0.8, turn: 160 } as const;

const KEEPS_STILL: Quest = {
  id: 'it-keeps-still',
  name: 'It Keeps Still',
  kind: 'errand',
  giver: 'wren',
  needs: { level: 20, visited: 'lashings' },
  ask: [
    'I have never slept on anything that keeps still. Tully says that whole towns do it, every night, on purpose.',
    'I have put my things in a sock. There is an inn on Lanternquay. Would you take me? Only for the one night.',
  ],
  replies: [
    { say: 'You may not like it.', answer: 'That is what they said about soup.' },
    {
      say: 'Does anybody know?',
      answer: 'I have told everybody. They held on to me a bit, and then they let go.',
    },
  ],
  no: 'All right. I shall lie down here and hold my breath. That is nearly it.',
  off: 'I had packed the SOCK!',
  steps: [
    {
      goal: 'Take Wren Orlop along by boat',
      waiting: 'I am by the empty berth. I am the one with the sock.',
      task: {
        by: 'ride',
        person: 'wren',
        from: { x: -678.6, y: 0.8, z: 345.3, turn: 40 },
        to: QUAY_WATER,
        aboard: 'Take Wren Orlop to Lanternquay',
        fast: 'FASTER! I mean, I am holding on. But faster.',
        says: [
          {
            at: 0.02,
            line: 'You have only the ONE ship? And if it goes under, which one do you step over to?',
          },
          {
            at: 0.3,
            line: 'It is all sea here. Nobody has tied anything to it. How does it know where to stop?',
          },
          {
            at: 0.6,
            line: 'What do people do on land when they are thinking? Here one goes a bit up, and a bit down.',
          },
          {
            at: 0.9,
            line: 'Is that it? It is not moving. No, it really is not. Is it holding its breath as well?',
          },
        ],
        reads: [
          'Wren puts one foot on the island, and waits for it to come up. It does not. She falls over.',
          '"It is broken," she says from down there, and puts her hand flat on it. "It is quite hard. Where is the inn?"',
        ],
      },
    },
    {
      goal: 'Ask Bettany Cope for a bed for Wren',
      waiting: 'I shall stay lying here a little. It is easier if I do not look at it.',
      stands: [{ person: 'wren', ...at.boatDock(-2.8, -3), y: LAWN, turn: 10 }],
      task: {
        by: 'talk',
        person: 'bettany',
        lines: [
          'A bed that keeps still? They all do, here. I have had complaints about them creaking, but never about that.',
          'She can have the one by the window. I shall tuck her in on both sides, in case she rolls out of habit.',
        ],
      },
    },
    {
      goal: 'Look for Wren in the night',
      waiting:
        'Bettany says that the bed is made, and empty. It has not even been warm. She cannot be far.',
      stands: [{ person: 'wren', ...QUAY_END }],
      task: {
        by: 'visit',
        x: QUAY_END.x,
        z: QUAY_END.z - 0.6,
        reach: 2.6,
        time: ['night'],
        reads: [
          'At the very end of the old quay, where it stands farthest out, somebody lies on their back, under a sock.',
          '"Shh," says Wren. "Lie down flat, and wait. ... There. A finger wide. It DOES move. It is only shy."',
        ],
      },
    },
    {
      goal: 'Hear how Wren slept',
      waiting: 'She is still lying at the end of the old quay, and holds on to it with one hand.',
      stands: [{ person: 'wren', ...QUAY_END }],
      task: {
        by: 'talk',
        person: 'wren',
        lines: [
          'That bed was so quiet that I heard my own ears. How does anybody sleep, when nothing says that it is there?',
          'I am going home on the next thing that rocks. I shall tell them. A whole TOWN of it. Nobody will believe me.',
          'This is for the way. I had it in the sock. It is what the sock was for.',
        ],
      },
    },
  ],
  prize: { coins: 900, xp: 1_000, bait: { id: 'glow-grub', count: 10 } },
};

const LATE_POST: Quest = {
  id: 'a-hundred-years-late',
  name: 'A Hundred Years Late',
  kind: 'errand',
  giver: 'osbert',
  needs: { level: 40, visited: 'mistmere-fen', quests: ['return-to-sender'] },
  ask: [
    'There was one more, right at the bottom of the bag. "The Ferryman, on the Far Side." It has no number.',
    'My great-grandfather could not deliver it. He had no boat. The ferryman was out, you see. With the boat.',
    'I can punt, but not that far. If the bell rings, would you take me? I want to hand it over MYSELF.',
  ],
  replies: [
    {
      say: 'What is in it?',
      answer: 'One does not ask that. ... It is thin. I should say: a yes or a no.',
    },
    {
      say: 'He will not be there.',
      answer: 'People are always in when it is a hundred years late. It would be rude not to.',
    },
  ],
  no: 'No, no. It is only a hundred years. It is not yet URGENT.',
  off: 'It has a STAMP on it!',
  steps: [
    {
      goal: 'Take Osbert Quagg along by boat',
      waiting:
        'I am by the landing, with the bag. It has only the one in it. It has never been so heavy.',
      task: {
        by: 'ride',
        person: 'osbert',
        from: { ...onFen(FERRY_WAIT.x - 13.4, FERRY_WAIT.z - 11.8), y: 0.6, turn: 60 },
        to: { ...onFen(104, 70), reach: 12 },
        aboard: 'To the old punt, while the bell rings',
        bell: 0,
        fast: 'Mind the BAG! He has waited so long, he can wait until it is dry.',
        says: [
          {
            at: 0.02,
            line: 'Between the lamps, and then straight on. It says so on the back. It is his own hand.',
          },
          {
            at: 0.35,
            line: 'I ought to wear the cap. Then again, he never saw the cap. It is a new cap. It is sixty.',
          },
          {
            at: 0.7,
            line: 'There is the punt. If nobody has rung the bell, then nobody is in. I shall wait. I am a postman.',
          },
        ],
        reads: [
          '"Post!" says Osbert, and holds it out over the empty punt. It is taken. One hears it being opened, slowly.',
          'Then somebody laughs, quite low, as one laughs who has known it all along. The punt rocks. "Yes," it says.',
        ],
      },
    },
    {
      goal: 'Ask Osbert how it was',
      waiting: 'He has sat down beside the landing, and has taken his cap off.',
      stands: [
        { person: 'osbert', ...onFen(FERRY_WAIT.x - 13.4, FERRY_WAIT.z - 11.8), y: 0.6, turn: 60 },
      ],
      task: {
        by: 'talk',
        person: 'osbert',
        lines: [
          'He SIGNED for it. Look. The ink is quite wet. It is the only signature I have had in eighteen years.',
          'It was from her. "Shall I keep your supper warm?" He is going home to see. That is what post is FOR.',
          'And the bag is empty. I have never seen the bottom of it. There is a button there. It must be yours.',
        ],
      },
    },
  ],
  prize: { coins: 1_800, xp: 2_100, bait: { id: 'glow-grub', count: 12 } },
};

/** The landing under the leaf, where Win gets out. */
const UNDER_THE_LEAF = { x: 492, z: -818 } as const;

const DRY_MINUTE: Quest = {
  id: 'one-dry-minute',
  name: 'One Dry Minute',
  kind: 'errand',
  giver: 'win',
  needs: { level: 95, quests: ['about-to-stop'], visited: 'swelter' },
  ask: [
    'Swelter! You have been? Is it true that it stops there? Four times a DAY? And starts again, but still?',
    'I have said that it is about to stop for eleven years. I should like to be there once when I am right.',
  ],
  replies: [
    {
      say: 'It rains harder there.',
      answer: 'Of course. It has more to get done before it stops.',
    },
    {
      say: 'Will Alder come?',
      answer: 'He says that somebody has to stay here and be right in the meantime.',
    },
  ],
  no: 'Another time, then. It will not stop WITHOUT me. ... Will it?',
  off: 'I shall bring my OWN umbrella!',
  steps: [
    {
      goal: 'Take Win Puddock along by boat',
      waiting: 'I am down at the landing. I have packed for sunshine. It is a very small bag.',
      task: {
        by: 'ride',
        person: 'win',
        from: { x: -273.4, y: 0.7, z: 152.4, turn: 30 },
        to: { ...UNDER_THE_LEAF, z: -812, reach: 16 },
        aboard: 'Take Win Puddock to Swelter',
        fast: 'Not so fast! We shall arrive before it has stopped!',
        says: [
          {
            at: 0.02,
            line: 'Look, it has stopped already! No, that is only us, going away from it. It feels the same.',
          },
          {
            at: 0.3,
            line: "What does one DO, when it is dry? With one's hands, I mean. I have always had an umbrella.",
          },
          {
            at: 0.6,
            line: 'It is getting warm. I shall not take the coat off. It would only be the shock.',
          },
          {
            at: 0.88,
            line: 'Such a lot of green. Somebody must have been watering it. I LIKE them already.',
          },
        ],
        reads: [
          '"Two minutes," says Win on the landing, looks up into the leaves, and takes hold of her hat.',
        ],
      },
    },
    {
      goal: 'Wait with her until no rain falls',
      waiting: 'Two minutes. I would not even open that if I were you.',
      stands: [{ person: 'win', x: 494.4, y: 0.5, z: -825.6, turn: 10 }],
      task: {
        by: 'visit',
        x: 494.4,
        z: -825.2,
        reach: 5,
        dry: true,
        reads: [
          'A last drop falls from the leaf. Then none does. Win holds out her hand, and looks at it. It is dry.',
          '"There," she says quite softly. "I SAID so." For a whole minute she does not say anything else at all.',
        ],
      },
    },
    {
      goal: 'Ask Win Puddock how it is',
      waiting: 'She stands on the landing with her face up, and will not hear of shade.',
      stands: [{ person: 'win', x: 494.4, y: 0.5, z: -825.6, turn: 10 }],
      task: {
        by: 'talk',
        person: 'win',
        lines: [
          'I was right. For one minute. It is very quiet, being right. Did you notice? There is no patter to it at all.',
          'It will begin again soon, I should think. Any minute. ... Oh dear. That is what Alder says.',
          'I shall go home. Somebody has to tell the fish. Here, I packed too much. It is all for sunshine.',
        ],
      },
    },
  ],
  prize: { coins: 5_000, xp: 6_000, bait: { id: 'nectar-drop', count: 10 } },
};

export const RIDE_QUESTS: readonly Quest[] = [
  SOFTLY,
  IN_PERSON,
  KEEPS_STILL,
  LATE_POST,
  DRY_MINUTE,
];
