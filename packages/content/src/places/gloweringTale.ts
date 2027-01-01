import type { CaveId } from '../insides/gloweringDeep.ts';
import { inRoom } from '../insides/index.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { LEVEL, onGlowering } from './glowering/at.ts';

/**
 * The people of Glowering and what they want (task 5.143). From outside it is a cliff in a bad mood,
 * and nobody who lives there does anything about that: whoever is meant to come in comes in. Over the
 * sea cave stands the Pilot Light, and forty metres down lies its root, and between them is a quarrel.
 */
const { ledge: LEDGE } = LEVEL;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const by = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'far-isles',
  ...onGlowering(x, z),
});
const below = (room: CaveId, x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'far-isles',
  ...inRoom(room, x, z),
});

const TALE = 'for-better-or-worse';
const SECRET = 'lights-out';
const THOUGHTS = 'on-second-thoughts';
/** What the ladder and the lift ask for, once and for good. */
export const LADDER_FOUND = 'let-down-ladder';
export const LIFT_FOUND = 'last-lift-sent';

export const GLOWERING_FOLK: readonly Townsperson[] = [
  by(16, 71.7, {
    id: 'wendeline-murk',
    name: 'Wendeline Murk',
    role: 'Sells all but lamps',
    y: LEDGE,
    turn: 180,
    reach: 3.2,
    greeting: 'No. We have no lamps.',
    lines: [
      'A man came once to sell us lamps. He looked into the rock for a minute, and then he asked for a job.',
      'It only looks cross from outside. People row past, and that is how we like it. You did not row past.',
      'Do not touch the crystals? Who says so? Touch them. They have been waiting since before there were hands.',
      'Children here are not afraid of the dark. They have never met it. They are a little afraid of noon.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'Good evening. Bright, is it not?',
        line: 'At night the whole cave is violet and green, and my washing with it. I own nothing white. I think.',
      },
      {
        when: { weather: ['storm', 'rain'] },
        line: 'Go in, go in. There has been no weather down there since the roof was put on.',
      },
    ],
  }),
  below('glow-points', -14.4, 13.4, {
    id: 'orson-truckle',
    name: 'Orson Truckle',
    role: 'Keeps the points',
    y: 0,
    turn: 40,
    reach: 3.2,
    greeting: 'Left or right? No hurry.',
    lines: [
      'Two switches. One would have been enough to go round. But then where would be the thinking?',
      'Throw them before you get to them. Afterwards you only look at where you would have gone.',
      'The hole in the north? That is the Siding. It is wrong. I put up a sign that said so, and people went to look.',
      'I have never tipped a cart. I have thought about it twice, and the second time I thought better.',
    ],
    says: [
      {
        when: { done: THOUGHTS },
        greet: 'I threw one this morning.',
        line: 'Just like that. I did not think about it at all. I had to sit down for an hour afterwards.',
      },
      {
        when: { doing: THOUGHTS },
        line: 'I would have asked you something else, on reflection. No. No, it was the right thing. Go on.',
      },
    ],
  }),
  below('glow-garden', 20.6, 17.4, {
    id: 'primrose-greenaway',
    name: 'Primrose Greenaway',
    role: 'Does not weed',
    y: 0,
    turn: 330,
    reach: 3.2,
    greeting: 'Mind the small ones.',
    lines: [
      'Nobody planted it and nobody picks it. I am here to see to the second part.',
      'There is room in the bed for one of your own. Five days. You may talk to it. I do.',
      'Give it one colour a day, or none. It is not cross if you forget. It goes clear there, and that is pretty too.',
      'The moths? They are awake whenever you are. I think it is manners.',
    ],
    says: [
      {
        when: { weather: ['rain', 'fog'] },
        line: 'It rains, does it? Then the moss knew before you did. It has been standing up straight since breakfast.',
      },
      {
        when: { time: ['night'] },
        line: 'Is it night? Then it is their second breakfast. Look at them go.',
      },
    ],
  }),
  below('glow-nave', 9.4, 13.4, {
    id: 'cosmo-penhallow',
    name: 'Cosmo Penhallow',
    role: 'Listens to both sides',
    y: 0,
    turn: 210,
    reach: 3.2,
    greeting: 'Sh. She is saying something.',
    lines: [
      'It is no church. It only behaves like one. I have the key, and there is no door.',
      'Up there is the one that everybody sees from their boats. Far below is the other. One crystal, once.',
      'They have not spoken since the roof came down. They say all sorts of things to me instead.',
      'Put your ear to a column, and you hear the one above. For the one below you have to go below. It is only fair.',
    ],
    says: [
      {
        when: { done: TALE },
        greet: 'Listen. No, there is nothing.',
        line: 'They do not need me now. I sit here all the same. Somebody may row in who is cross with somebody.',
      },
      {
        when: { doing: TALE },
        line: 'I have waited forty years for them to make up. You need not run.',
      },
    ],
  }),
  below('glow-shallows', 30.4, 21.6, {
    id: 'idony-bray',
    name: 'Idony Bray',
    role: 'Has the rafts',
    y: 0,
    turn: 300,
    reach: 3.2,
    greeting: 'Speak up. No, do not.',
    lines: [
      'Through the Reach one goes quietly. Not that anything minds. It is just that you will notice you want to.',
      'Every step in that water shows. I have never once been able to surprise my sister.',
      'The lights that go about in it are fish. Which? If I knew that I would not be selling raft rides for nothing.',
      'Past the Reach it is all beams, and past the beams I have only been twice. I did not like to talk for a week.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        line: 'Is it blowing up there? The rafts know it. They pull at their ropes, and there is not a breath down here.',
      },
      {
        when: { time: ['night'] },
        line: 'People ask me the hour. I look at the water, and tell them that it is blue.',
      },
    ],
  }),
];

/** The tale: two halves of one crystal, and forty metres of rock that have heard everything twice. */
const BETTER_OR_WORSE: Quest = {
  id: TALE,
  name: 'For Better or Worse',
  kind: 'chain',
  giver: 'cosmo-penhallow',
  needs: { level: 108 },
  soon: 'You would take sides. One does, at first. Come back in some levels, when you have been wrong more often.',
  ask: [
    'The one above and the one below were one. Then the roof came down, and each thinks that it was the other.',
    'I have carried messages for forty years. I leave out the worst. Perhaps that was the mistake. Would you try?',
  ],
  replies: [
    {
      say: 'What do they say?',
      answer:
        'The upper one: "You never look up." The lower one: "You never look down." And then a hum.',
    },
    {
      say: 'Who is right?',
      answer: 'I asked that once. Both of them went out for a week.',
    },
  ],
  no: 'That is wise. It is also what everybody has said, for a very long time.',
  steps: [
    {
      goal: 'Find what they wrote to each other',
      waiting:
        'They used to write. In the rock, one line each, wherever a crack went through to the other side.',
      hints: [
        'Three lines, in the caves at the top: two are scratched from above, and one has come up from below.',
        'One is in the Wet Curtain by the hearth, one at the head of the Well, one on the lawn of the Garden.',
        'The Curtain and the Garden have doors to the Nave, and the Well begins at its dark end.',
      ],
      task: {
        by: 'find',
        label: 'Read the line',
        reach: 2,
        spots: [
          { id: 'line-of-the-curtain', ...inRoom('glow-curtain', 17.4, 11.4), y: 1.2 },
          { id: 'line-of-the-well', ...inRoom('glow-well', -14, -19), y: 12 },
          { id: 'line-of-the-garden', ...inRoom('glow-garden', -13.4, -20.4), y: 5.4 },
        ],
        reads: [
          '"I can be seen from nine miles off. Nobody has ever asked me whether I am cold."',
          '"I have held you up all this time. You might say so. Once would do."',
          '"It was dark for a moment, and I reached down, and you were not there." It is scratched very small.',
        ],
      },
    },
    {
      goal: 'Ask Brother Gutter how long one can wait',
      waiting: 'So that is what they left out as well. Hm. Then I am not the only one.',
      hints: [
        'He has sat before one light for longer than most people have sat at all.',
        'Candlemouth lies in the south-west of the island. One sails in by the slit, or walks in by its door.',
        'Brother Gutter, by the great candle.',
      ],
      task: {
        by: 'talk',
        person: 'brother-gutter',
        lines: [
          'How long? (He looks at the candle.) Until it has burnt down to what one meant to say.',
          'People think that a light wants to be looked at. It wants to be looked at by somebody.',
        ],
      },
    },
    {
      goal: 'Ask Constance Sill what holds two ends',
      waiting:
        'Wax. He always says wax. He is not wrong. But I would ask somebody with a rope, too.',
      hints: [
        'Two sisters, one at the bottom of a lift and one at the top. They have not met on a working day for years.',
        'The Overlock lies in the east. Its tub goes up to an open lake.',
        'Constance Sill, at the wheel by the lake.',
      ],
      task: {
        by: 'talk',
        person: 'constance-sill',
        lines: [
          'Patience and I? A rope. When she lets go I pull, and when I let go she pulls. That is the whole of it.',
          'You do not have to see the other end. You only have to feel that it is not slack.',
        ],
      },
    },
    {
      goal: 'Bring light to a door under Glowering',
      waiting:
        'Not slack. (He writes it on his cuff.) Then show them that light still goes from one to the next.',
      hints: [
        'Touch a crystal on a pale ring, and it shines for a while. Light goes on from one to the next if it is near.',
        'The Garden has a chain of them, from the spring by the pond up to the lawn. Any way there will do.',
        'Begin at the light that never goes out, and touch every ring that lies within a dozen steps of the last.',
      ],
      task: { by: 'act', act: 'chain', count: 1 },
    },
    {
      goal: 'Fetch what was lost in the Wrong Siding',
      waiting:
        'There was a ring of stone that sat between them. It rolled off when the roof came down.',
      hints: [
        'Whatever rolls here ends up where the rails end. All of them.',
        'Get into the cart in the Points and throw both switches: the old rails, and then the hole.',
        'On the lump of opal in the Wrong Siding.',
      ],
      task: {
        by: 'find',
        label: 'Pick it up',
        reach: 2,
        spots: [{ id: 'ring-of-the-siding', ...inRoom('glow-siding', -7, -8), y: 1.6 }],
        reads: [
          'A collar of clear stone, as wide as a plate. One side is worn smooth from above. The other, from below.',
        ],
      },
    },
    {
      goal: 'Lay it at the root in the Last Light',
      waiting: 'You have it! Do not give it to me. I have carried enough. Take it down.',
      hints: [
        'Under everything, where all the colours come from.',
        'From the Crossed Beams a door opens to light alone. Stones of ice go out quickly, those of gold keep.',
        'So begin at the far end, with gold, and touch the ice last. Then to the isle in the middle of the last water.',
      ],
      task: {
        by: 'find',
        label: 'Lay down the ring',
        reach: 2.2,
        spots: [{ id: 'ring-at-the-root', ...inRoom('glow-last', 4.6, 2.6), y: 0 }],
        reads: [
          'It fits. Nothing happens. Then, a long way over you, something says "Oh", and all the curtains go green.',
          '"I can be cold, too," says the root. It takes a while until you notice that this is an invitation.',
        ],
      },
    },
    {
      goal: 'Go back to Cosmo Penhallow',
      task: {
        by: 'talk',
        person: 'cosmo-penhallow',
        lines: [
          'I heard it. The whole Nave heard it. And do you know what they are talking about? The weather. HER weather.',
          'Take this. They made it together, and could not agree on anything. Half of what it says is good for you.',
          'The other half is not. You will learn to tell them apart. One does, in time, or one gets very quick.',
        ],
      },
    },
  ],
  prize: { coins: 14_500, xp: 21_000, rod: 'for-better-or-worse-rod' },
};

/** The secret: what is there when the light is not. */
const LIGHTS_OUT: Quest = {
  id: SECRET,
  name: 'Lights Out',
  kind: 'riddle',
  giver: 'cosmo-penhallow',
  needs: { level: 60 },
  starts: {
    ...inRoom('glow-egg', -6, 5),
    reach: 2,
    use: 'Read the shell',
    sight: { kind: 'lights', ...inRoom('glow-egg', -6, 5), y: 1.4 },
  },
  ask: [
    'On the inside of the shell, where it is grey, somebody small has written with a fingertip:',
    '"I am in every room here, and nobody has seen me. They all bring a light. Come and sit with me."',
  ],
  steps: [
    {
      goal: 'Sit with it behind the water',
      hidden: true,
      waiting: 'What is in every room, and goes when a light comes in?',
      hints: [
        'It is the dark. It is fond of quiet places, with one lamp at most, and that one a long way off.',
        'Where the water hangs like cloth, away from the hearth.',
        'In the west of the Wet Curtain. Keep still there.',
      ],
      task: {
        by: 'still',
        ...inRoom('glow-curtain', -22, 8),
        reach: 3.4,
        seconds: 10,
        reads: [
          'You sit. By and by the dark comes a little nearer, like a cat that has decided nothing yet.',
        ],
      },
    },
    {
      goal: 'Sit with it where one has to breathe in',
      hidden: true,
      waiting: 'It came as far as your knees. It would like somewhere smaller.',
      hints: [
        'The narrowest way there is under here, where one goes sideways.',
        'Between the Well and the Parlour.',
        'In the middle of the Breathe-In. Keep still there.',
      ],
      task: {
        by: 'still',
        ...inRoom('glow-breathe', 0, 0),
        reach: 4,
        seconds: 10,
        reads: [
          'It fits in here with you, just. It smells of rain and cupboards. You both breathe in.',
        ],
      },
    },
    {
      goal: 'Show it the last light',
      hidden: true,
      waiting:
        'It says that it has never been to the bottom. It is always too bright there. Would you go with it?',
      hints: [
        'It will not go into the light. But there is a place from which one looks down on it.',
        'The Last Light, by the door from the Beams, and then along the high way.',
        'On the lookout, right at the back. Keep still there.',
      ],
      task: {
        by: 'still',
        ...inRoom('glow-last', -9, -30.6),
        reach: 3.6,
        seconds: 16,
        reads: [
          'You look at the light together. "So that is what I am the other side of," it says. It does not sound sad.',
          'When you get up, there is something on your shoulders. It is hardly there. It keeps the glare off.',
        ],
      },
    },
  ],
  prize: { coins: 9_000, xp: 12_000 },
};

/** The errand of the points: somebody who has thought about one switch for thirty years. */
const SECOND_THOUGHTS: Quest = {
  id: THOUGHTS,
  name: 'On Second Thoughts',
  kind: 'errand',
  giver: 'orson-truckle',
  needs: { level: 90 },
  soon: 'I would like to ask you something. I am not sure yet. Come back in a few levels, and I may be.',
  ask: [
    'Thirty years ago I sent a cart to the right. Ever since I have wondered what was on the left. It is my trade.',
    'Would you see how other people decide? I want to throw one of these without lying awake over it.',
  ],
  no: 'No. Yes. You see, that was quick. How did you do that?',
  steps: [
    {
      goal: 'Ask Primrose Greenaway how she decides',
      waiting:
        'Begin with her. She has a whole garden, and does nothing about it. That takes nerve.',
      hints: [
        "She stands where one may grow one crystal of one's own.",
        'In the Unpicked Garden. It has a door in the Prickles, and one to the Nave.',
        'Primrose Greenaway, by the bed.',
      ],
      task: {
        by: 'talk',
        person: 'primrose-greenaway',
        lines: [
          'Decide? I look at it until I would rather do something else. Then I do that, and it has grown.',
          'Tell him that nothing here has ever grown in the wrong place. It is only the wrong place until it has.',
        ],
      },
    },
    {
      goal: 'Catch 3 fish in the Wrong Siding',
      waiting: 'I am writing that down. And now go to the left for me. All the way, please.',
      hints: [
        'It is the one cave that one gets to by going wrong twice.',
        'Get into the cart in the Points. Throw the switch to the old rails, and the next to the hole.',
        'In the small water by the opal, where the rails end. There is a crawl back out.',
      ],
      task: { by: 'catch', count: 3, area: 'far-isles', habitat: 'siding-water' },
    },
    {
      goal: 'Ask Petronel Dripping about being wrong',
      waiting:
        'So THAT is on the left. Fish. Thirty years, and it was fish. I had thought of so much worse.',
      hints: [
        'She sells glass in the dark, and tells nobody which colour does what.',
        'In the first hall of Candlemouth, in the south-west of the island.',
        'Petronel Dripping, by the drip.',
      ],
      task: {
        by: 'talk',
        person: 'petronel',
        lines: [
          'Wrong? Every day until ten, dear. After that I have got into it.',
          'What does he want, a certificate? One slips, one is cross, and being cross one gets twice as much done.',
        ],
      },
    },
    {
      goal: 'Go back to Orson Truckle',
      task: {
        by: 'talk',
        person: 'orson-truckle',
        lines: [
          'One slips, and one is cross, and then it goes. (He puts his hand on the lever.) And then it goes.',
          'I bought this the day after, and always thought I would give it back. I shall not think about it.',
          'There. It is yours. Quick, before I have a second... no. It is yours.',
        ],
      },
    },
  ],
  prize: { coins: 10_000, xp: 14_500, rod: 'on-second-thoughts-rod' },
};

export const GLOWERING_QUESTS: readonly Quest[] = [BETTER_OR_WORSE, LIGHTS_OUT, SECOND_THOUGHTS];

export const GLOWERING_HIDDEN: readonly HiddenPlace[] = [
  {
    id: LADDER_FOUND,
    island: 'glowering',
    name: 'A ladder, let down',
    hint: 'Something in the Shallows would go up, if it were let down.',
    label: 'Let down the ladder',
    ...inRoom('glow-shallows', -36.6, 17.2),
    y: 0,
    reach: 2.2,
    lines: [
      'You pull at the peg. The ladder comes down all at once, stops a hand above your hat, and apologises.',
      'At the top there is a hatch, and daylight in the cracks. It stays open now, for you, from both ends.',
    ],
    prize: { coins: 1_600, xp: 2_200 },
  },
  {
    id: LIFT_FOUND,
    island: 'glowering',
    name: 'The brake at the bottom',
    hint: 'A cage at the landing, and its brake a long way down.',
    label: 'Take off the brake',
    ...inRoom('glow-last', 34.6, 8),
    y: 0,
    reach: 2.2,
    lines: [
      'It takes both hands. Far above you a chain begins to run, and goes on running for rather a long time.',
      'And then a cage stands there, with a bench in it. From now on it knows you, up and down.',
    ],
    prize: { coins: 2_400, xp: 3_200 },
  },
  {
    id: 'the-other-glove',
    island: 'glowering',
    name: 'The other one',
    hint: 'Behind the fall somebody has waited for a hand.',
    label: 'Look at the nail',
    ...inRoom('glow-curtain', 18.6, 14.2),
    y: 1.2,
    reach: 1.9,
    lines: [
      'One glove hangs on a nail by the hearth. A slate: "If you have found the other one, it is YOURS now."',
      'Behind the slate are eleven gloves. All of them are left ones. Somebody has been very honest here.',
    ],
    prize: { coins: 1_800, xp: 2_400, bait: { id: 'glow-grub', count: 15 } },
  },
  {
    id: 'the-smallest-parlour',
    island: 'glowering',
    name: 'Somebody is at home',
    hint: "In the Parlour there is a door that comes up to one's ankle.",
    label: 'Knock',
    ...inRoom('glow-parlour', 29.6, 2.6),
    y: 0,
    reach: 1.9,
    lines: [
      'In the foot of a mushroom there is a door, and a mat before it as large as a stamp. It says "Wipe them."',
      'You knock with one finger. A very small light goes on. It waits a while, politely, and then goes off again.',
    ],
    prize: { coins: 2_000, xp: 2_600 },
  },
];
