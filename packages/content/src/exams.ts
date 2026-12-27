import { PAPER_WAYS } from './trials.ts';
import type { GatherPart, PaperMove, Quest, QuestTask, TrialTask } from './types.ts';

/**
 * An exam for each main rod (task 5.118.2): two small things on the water with that rod and
 * a trial at the reel with it in hand, as the shop sells it. Only whoever has the rod is
 * asked, nothing is locked behind it, and it pays a little and gilds the rod's mark in the
 * bag. A main rod that is added needs one: `checkTrials` says so.
 */

const { LIES_LOW, LEANS_LEFT, SWINGS, DRIFTS, TO_THE_EDGE, BETWEEN_DRUMS } = PAPER_WAYS;

type OnRod = Omit<Extract<QuestTask, { by: 'catch' }>, 'by' | 'rod'>;

interface Exam {
  rod: string;
  /** Its id is `exam-` and this. */
  id: string;
  name: string;
  giver: string;
  ask: readonly string[];
  first: OnRod & { goal: string };
  second: OnRod & { goal: string };
  waiting: string;
  goal: string;
  trial: Pick<TrialTask, 'rule' | 'lands' | 'path' | 'says' | 'lost' | 'lines'>;
  pays: readonly [coins: number, xp: number];
}

function exam({ rod, id, name, giver, ask, waiting, goal, trial, pays, ...tasks }: Exam): Quest {
  const part = (which: 'first' | 'second'): GatherPart => {
    const { goal: words, ...fish } = tasks[which];
    return { id: which, goal: words, task: { by: 'catch', ...fish, rod } };
  };
  return {
    id: `exam-${id}`,
    name,
    kind: 'exam',
    exams: rod,
    giver,
    ask,
    no: 'Then do not. It is as good a rod as it was before you asked.',
    steps: [
      {
        goal: 'Two small things, with that rod alone',
        waiting,
        task: { by: 'gather', parts: [part('first'), part('second')] },
      },
      { goal, task: { by: 'trial', person: giver, rod, ...trial } },
    ],
    prize: { coins: pays[0], xp: pays[1] },
  };
}

/** Always near the middle, and never quite at rest in it. */
const INSIDE: readonly PaperMove[] = [
  [0.6, 1.2, 0.3],
  [0.42, 1.4, 0.4],
  [0.66, 1.6, 0.2],
  [0.36, 1.7, 0.3],
  [0.54, 1.1, 0.5],
];

export const EXAMS: readonly Quest[] = [
  exam({
    rod: 'driftwood-rod',
    id: 'driftwood',
    name: 'A Stick, but Mine',
    giver: 'pip',
    ask: [
      'You still have your first one! Everybody throws theirs away, and I find them. I have eleven.',
      'Grandad does exams. I do them too now. Mine is for sticks. It is VERY hard. Do you want to?',
    ],
    first: { goal: 'Land 3 fish on the Driftwood', count: 3 },
    second: { goal: 'And one of them cleanly', count: 1, clean: true },
    waiting: 'On the STICK. If you use a proper rod it does not count. I can tell. I have eleven.',
    goal: 'Hold the Driftwood away from both ends',
    trial: {
      rule: { by: 'ends', plates: 6 },
      lands: 12,
      path: SWINGS,
      says: [
        'I drew the fish. Those are the walls. Do not bump the walls, or I have to say FAILED. I do not want to.',
      ],
      lost: 'You bumped it. I am not going to say it. ... Failed. Sorry! Again?',
      lines: [
        'PASSED! I have made a gold star for it. It is a yellow star. It is gold if you squint.',
      ],
    },
    pays: [30, 60],
  }),
  exam({
    rod: 'quayside-rod',
    id: 'quayside',
    name: 'The Harbour Standard',
    giver: 'ambrose',
    ask: [
      'The Quayside! Straight ash. People take it for granted, and it has never once complained of it.',
      'There used to be an examination for it, with a certificate. I am told that it was mostly about patience.',
    ],
    first: { goal: 'Land 4 fish cleanly on the Quayside', count: 4, clean: true },
    second: { goal: 'Land 2 Uncommon fish or better on it', count: 2, rarity: 'uncommon' },
    waiting: 'On the Quayside, if you please. It is an examination of the two of you.',
    goal: 'Do not press for the first three seconds',
    trial: {
      rule: { by: 'handsOff', seconds: 3 },
      lands: 14,
      path: LIES_LOW,
      says: [
        'The rule is from the old paper: "The candidate shall for three seconds do nothing, and do it well."',
      ],
      lost: 'You did something. It is so easily done. The paper allows as many attempts as there are fish.',
      lines: [
        'Passed, with nothing done to perfection. I shall gild the mark myself. I have the leaf in a drawer.',
      ],
    },
    pays: [60, 120],
  }),
  exam({
    rod: 'lamplighter-rod',
    id: 'lamplighter',
    name: 'Forty Years of Evenings',
    giver: 'amos',
    ask: [
      'How does she go, my old pole? No, do not tell me. Show me. An evening is what she is for.',
      'I never had an exam. I had forty years. But I can make it shorter for you.',
    ],
    first: { goal: 'Land 3 fish on it at dusk', count: 3, time: ['dusk'] },
    second: { goal: 'Land 3 fish on it by night', count: 3, time: ['night'] },
    waiting:
      'At dusk, and then in the dark. Anybody can do it by day. By day there is nothing to do.',
    goal: 'Bring it in while the light comes and goes',
    trial: {
      rule: { by: 'blind', seconds: 1 },
      lands: 14,
      path: SWINGS,
      says: [
        'A lamp in a wind: there, and gone, and there. You will not see your bar when it is gone. Go on regardless.',
      ],
      lost: 'You waited for the light. You ARE the light. That is the whole of the trade.',
      lines: [
        'That is it. That is forty years. I shall put a bit of gold on her. She will pretend not to notice.',
      ],
    },
    pays: [150, 260],
  }),
  exam({
    rod: 'stairwright-rod',
    id: 'stairwright',
    name: 'Every Joint',
    giver: 'corin',
    ask: [
      'You have it still. Good. Then you may help me see whether it was glued right. I lie awake.',
      'It wants a clean hand and a slow one. If a joint is loose, we shall hear it.',
    ],
    first: { goal: 'Land 5 fish cleanly on the Stairwright', count: 5, clean: true },
    second: { goal: 'Land a Rare fish or better on it', count: 1, rarity: 'rare' },
    waiting: 'Cleanly. A joint does not mind weight. It minds being jerked. So do I.',
    goal: 'Bring it in with a slow bar',
    trial: {
      rule: { by: 'gentle', speed: 0.34 },
      lands: 14,
      path: DRIFTS,
      says: [
        'Slowly, and listen. When the bar goes dull you are too quick, and I hear nothing but you.',
      ],
      lost: 'Too quick. I heard the reel, and the sea, and my own teeth. Again, slowly.',
      lines: [
        'Not a creak. I shall sleep tonight. Here, it gets the gold pin. I make one of those a year.',
      ],
    },
    pays: [350, 550],
  }),
  exam({
    rod: 'reefheart-rod',
    id: 'reefheart',
    name: 'How It Is Growing',
    giver: 'odalys',
    ask: [
      'Hold still. Not you, the rod. Oh, it is doing WELL. You talk to it, do you not? One can tell.',
      'I look at everything that I had a hand in, once a year. Will you let me see how it holds itself?',
    ],
    first: { goal: 'Land 5 fish on it off Coral Steps', count: 5, area: 'coral-steps' },
    second: { goal: 'Land a Rare fish or better on it', count: 1, rarity: 'rare' },
    waiting: 'In its own water, please. It sulks elsewhere. You must have noticed.',
    goal: 'Keep to the left, as all things here grow',
    trial: {
      rule: { by: 'half', most: 0.52 },
      lands: 16,
      path: LEANS_LEFT,
      says: [
        'Coral leans where the water leans. Here that is left. Stay on that half, and reach over with the edge.',
      ],
      lost: 'You pulled it over. It does not like the other side. It says there is nothing there.',
      lines: [
        'Look, a new bud, just now, there! Gold. I have never had a gold one. It must be you.',
      ],
    },
    pays: [600, 900],
  }),
  exam({
    rod: 'ferrypole-rod',
    id: 'ferrypole',
    name: 'All the Way Across',
    giver: 'jory',
    ask: [
      'A ferry pole has one job, and that is to be stood still with. People think it is the pushing.',
      'Father had every ferryman do it before he let them have passengers. Would you?',
    ],
    first: { goal: 'Land 6 fish on it in Mistmere', count: 6, area: 'mistmere-fen' },
    second: { goal: 'Land 3 fish cleanly in fog', count: 3, clean: true, weather: ['fog'] },
    waiting: 'When it is foggy, for the second. You will not have long to wait. This is Mistmere.',
    goal: 'Hold still whenever I knock on the boat',
    trial: {
      rule: { by: 'still', seconds: 2, within: 0.1 },
      lands: 16,
      path: BETWEEN_DRUMS,
      says: [
        'When I knock, it is a wave going under us. Leave your bar where it is until I stop. Then go on.',
      ],
      lost: 'We are all in the water now. All eleven passengers, and a goat. Never mind. Again.',
      lines: [
        'Dry feet, all of them. Even the goat. Father gave a gold nail for that. So shall I.',
      ],
    },
    pays: [1_400, 2_000],
  }),
  exam({
    rod: 'moonrake-rod',
    id: 'moonrake',
    name: 'They Laughed at Us',
    giver: 'jory',
    ask: [
      'They still laugh, you know, on the other islands. "Did you get it?" they say. "The moon?"',
      'There were three of them who raked for it, that night, and they set each other a test. I know how it went.',
    ],
    first: { goal: 'Land 6 fish on the Moonrake by night', count: 6, time: ['night'] },
    second: { goal: 'Land an Epic fish or better on it', count: 1, rarity: 'epic' },
    waiting: 'At night, naturally. By day one would only be raking.',
    goal: 'Rake on while the moon is behind a cloud',
    trial: {
      rule: { by: 'blind', seconds: 1.4 },
      lands: 16,
      path: SWINGS,
      says: [
        'The moon goes in, and your bar goes with it. It is longer than you think. Keep raking.',
      ],
      lost: 'You waited for it to come out. That is what the others did. They never got it either.',
      lines: [
        'And did you get it? You DID. Look, there is a bit of it stuck to the tines. It is quite yellow.',
      ],
    },
    pays: [3_000, 3_800],
  }),
  exam({
    rod: 'cradlerail-rod',
    id: 'cradlerail',
    name: 'Without Waking Him',
    giver: 'barnaby',
    ask: [
      'That is one bar of his cradle, that is. I would know it anywhere. I sang to it before I sang to him.',
      'There is a way to hold it. Mother showed me. You must never, ever let it knock against the side.',
    ],
    first: { goal: 'Land 5 fish cleanly on the Cradlerail', count: 5, clean: true },
    second: { goal: 'Land an Epic fish or better on it', count: 1, rarity: 'epic' },
    waiting: 'Cleanly. Gently. If he turns over, it was not us.',
    goal: 'Rock it, and touch neither side',
    trial: {
      rule: { by: 'ends', plates: 12 },
      lands: 20,
      path: TO_THE_EDGE,
      says: [
        'Out to one side, and out to the other, and never a knock. Rock along if you like. It likes that.',
      ],
      lost: 'KNOCK. Shh. Shh. Did he ...? No. He is still off. We had better do that again.',
      lines: [
        'Not a sound. I nearly went off myself. I have put a gold ring on it, where Mother had her thumb.',
      ],
    },
    pays: [5_000, 5_500],
  }),
  exam({
    rod: 'hundredheat-rod',
    id: 'hundredheat',
    name: 'The Hundred and First',
    giver: 'ysolt',
    ask: [
      'I had that rod in the fire a hundred times. It has been in YOUR hands since. Show me.',
      'There is one more heat in it. We do not need the fire for that. We need the hammer.',
    ],
    first: {
      goal: 'Land 6 fish on it off Emberjaw',
      count: 6,
      area: 'emberjaw-caldera',
    },
    second: { goal: 'Land an Epic fish or better on it', count: 1, rarity: 'epic' },
    waiting: 'His water, that rod, your hand. It is a short list. I can say it again.',
    goal: 'Let go each time the hammer falls',
    trial: {
      rule: { by: 'hammer', every: 2, window: 0.1, costs: 0.2 },
      lands: 20,
      path: SWINGS,
      says: [
        'Quicker than the first time. You are supposed to be better. One, two, three, and open your hand.',
      ],
      lost: 'You held on. A hundred heats, and THEN you hold on. Again.',
      lines: [
        'There. A hundred and one. It rings right now. I have let some gold run into the mark.',
      ],
    },
    pays: [8_000, 9_000],
  }),
  exam({
    rod: 'slowfrost-rod',
    id: 'slowfrost',
    name: 'Slower Than That',
    giver: 'halvard',
    ask: [
      'You did not let go. I remember. Now comes the other half, which is not to hold on too hard.',
      'Frost never hurried in its life, and look how far it gets. I should like to see you do it like that.',
    ],
    first: { goal: 'Land 6 fish on it off Frostspire', count: 6, area: 'frostspire-reach' },
    second: { goal: 'Land 5 fish cleanly on the Slowfrost', count: 5, clean: true },
    waiting: 'Up here, where it is at home. Somewhere warm it only looks offended.',
    goal: 'Bring it in as slowly as frost',
    trial: {
      rule: { by: 'gentle', speed: 0.26 },
      lands: 18,
      path: DRIFTS,
      says: [
        'Slowly. No, slower. When the bar goes dull, you have hurried, and it does not count for anything.',
      ],
      lost: 'You hurried. I have seen glaciers do it better. To be fair, they train.',
      lines: [
        'That was nearly nothing at all. That was perfect. I have set some gold in it. It will show in time.',
      ],
    },
    pays: [12_000, 12_000],
  }),
  exam({
    rod: 'jury-rig-rod',
    id: 'jury-rig',
    name: 'It Has Not Come Undone',
    giver: 'tully',
    ask: [
      'It is still in one piece. In seven. I look at it every time you go by, and I say nothing.',
      'I want to see it work. All of it, one after another, and none of them letting go of the next.',
    ],
    first: { goal: 'Land 7 fish on it at Lashings', count: 7, area: 'lashings' },
    second: { goal: 'Land 3 fish cleanly on the Jury Rig', count: 3, clean: true },
    waiting: 'Seven, so that each has had its turn. The spare leg sulks if it is left out.',
    goal: 'Keep still each time it creaks',
    trial: {
      rule: { by: 'still', seconds: 1.6, within: 0.1 },
      lands: 20,
      path: BETWEEN_DRUMS,
      says: [
        'When it creaks, keep still and let it think. Then go after it again. That is all there is to rope.',
      ],
      lost: 'There. Something let go. Only a little. No, do not say what you would mend it with.',
      lines: [
        'Seven of them, and not one looked down. I have put a gold whipping on the end. Now it is an end.',
      ],
    },
    pays: [12_000, 12_000],
  }),
  exam({
    rod: 'rainstick-rod',
    id: 'rainstick',
    name: 'Nobody Shaking It',
    giver: 'calliope',
    ask: [
      'It has a whole rain in it now. I hear it when you go by. The last of it is still falling.',
      'I have only ever wanted to hear one that nobody is shaking. You could be nobody. For half a minute?',
    ],
    first: { goal: 'Land 6 fish on it off Swelter', count: 6, area: 'swelter' },
    second: { goal: 'Land 5 fish cleanly on the Rainstick', count: 5, clean: true },
    waiting: 'Off Swelter, with the stick. You will hear when it is content. It goes quiet.',
    goal: 'Hold it still each time it drums',
    trial: {
      rule: { by: 'still', seconds: 2, within: 0.08 },
      lands: 20,
      path: BETWEEN_DRUMS,
      says: [
        'When it drums, stay as you are. Not stiff. Only not going anywhere. Then the fish, and then again.',
      ],
      lost: 'You shook it. A little. It was lovely, but it was you.',
      lines: [
        '... There. Did you hear? Nobody. That was nobody at all. Let me put some gold where your hand was not.',
      ],
    },
    pays: [12_000, 12_000],
  }),
  exam({
    rod: 'crown-prong-rod',
    id: 'crown-prong',
    name: 'Not Holding On',
    giver: 'alaric',
    ask: [
      'Eleven times I have been struck, and I learned one thing, and it is not eyebrows. One must not hold on.',
      'It comes, and you let go, and it is through. You hold on, and it stays for supper. Show me that you know when.',
    ],
    first: { goal: 'Land 6 fish on it in the storm', count: 6, area: 'stormcrown-isles' },
    second: { goal: 'Land 5 fish cleanly on the Prong', count: 5, clean: true },
    waiting:
      'Out there, with the Prong. It hums when you do it right. It hums when you do not, too, but lower.',
    goal: 'Let go each time it strikes',
    trial: {
      rule: { by: 'hammer', every: 2.3, window: 0.09, costs: 0.2 },
      lands: 20,
      path: SWINGS,
      says: [
        'I say FLASH, and you open your hand, and I say nothing, and you close it. FLASH. Like that.',
      ],
      lost: 'You held on. I saw your hair. Shake it out, and once more.',
      lines: [
        'There! Straight through, and not one hair. I have let some gold run into the grip, where it went by.',
      ],
    },
    pays: [14_000, 15_000],
  }),
  exam({
    rod: 'amberline-rod',
    id: 'amberline',
    name: 'Nearly Landed',
    giver: 'cornelius',
    ask: [
      'There is a fly in the handle. It has been about to land since before the hills. Have you thought about how?',
      'It does not try. That is all. Whoever tries shakes. I should like to see you not try, for half a minute.',
    ],
    first: { goal: 'Land 6 fish on it at Old Daylight', count: 6, area: 'old-daylight' },
    second: { goal: 'Land 5 fish cleanly on Amberline', count: 5, clean: true },
    waiting:
      'By the lake, with the amber one. It gets warmer when you leave it be. You will feel it.',
    goal: 'Hold it still each time it sets',
    trial: {
      rule: { by: 'still', seconds: 2, within: 0.08 },
      lands: 20,
      path: BETWEEN_DRUMS,
      says: [
        'I say SET, and you stay where you are. As a fly does. Then I say nothing, and you go on.',
      ],
      lost: 'You thought about it. I saw you think. Think about soup, and once more.',
      lines: [
        'There. For a moment one could have put a lid on you. I have let a little gold run in, behind the fly.',
      ],
    },
    pays: [14_000, 15_000],
  }),
  exam({
    rod: 'rose-window-rod',
    id: 'rose-window',
    name: 'Not a Fingerprint',
    giver: 'stopp',
    ask: [
      'It is glass. People hold it as if it were glass, and that is why it breaks. One holds it as one holds a note.',
      'Never at the ends. A note that is pushed to its end cracks, and so does this. Stay in the middle of yourself.',
    ],
    first: { goal: 'Land 8 fish on it in the Sunken Choir', count: 8, area: 'sunken-choir' },
    second: { goal: 'Land 6 fish cleanly on the Window', count: 6, clean: true },
    waiting: 'It rings when you set it down. That is a good sign. If it tinkles, that is not.',
    goal: 'Bring it in without touching either end',
    trial: {
      rule: { by: 'ends', plates: 4 },
      lands: 18,
      path: INSIDE,
      says: [
        'I have put my best cups at both ends. Touch neither of them. They were a present, from me.',
      ],
      lost: 'That was the blue one. I have others. I have fewer others. Again.',
      lines: [
        'Not a chip. (He breathes out.) I have run gold down the leads, so that people see where to hold it.',
      ],
    },
    pays: [18_000, 20_000],
  }),
  exam({
    rod: 'skyhook-rod',
    id: 'skyhook',
    name: 'Up to the Point',
    giver: 'florian',
    ask: [
      'You feel it? It is drawn upwards, all day. Most people lean on it. One should lean with it.',
      'I knock as they do it, up there: a tug, and a rest. You press on the tug. Not before.',
    ],
    first: { goal: 'Land 8 fish on it at the Dangles', count: 8, area: 'the-dangles' },
    second: { goal: 'Land 6 fish cleanly on Skyhook', count: 6, clean: true },
    waiting: 'Hang it up when you rest it. It does not like to lie down. It never learned.',
    goal: 'Press as each tug comes',
    trial: {
      rule: { by: 'hammer', every: 2.5, window: 0.09, costs: 0.2 },
      lands: 20,
      path: BETWEEN_DRUMS,
      says: [
        'I knock, you press. If the cups jump, that was me. If the isle jumps, that was not me.',
      ],
      lost: 'Too soon. That is what they all say about us, up there, I expect. Once more.',
      lines: [
        'On the tug, every one. I have let a bit of evening into the bend, where it catches on things.',
      ],
    },
    pays: [18_000, 20_000],
  }),
  exam({
    rod: 'night-light-rod',
    id: 'night-light',
    name: 'Without Waking Anybody',
    giver: 'plumb',
    ask: [
      'It is lit. Now, can you reel with it so that it does not swing? A light that swings wakes people.',
      'I do not mean fast. I mean level. I have a paper fish, and a bell. I should like not to hear the bell.',
    ],
    first: { goal: 'Land 8 fish on it in the Godsdeep', count: 8, area: 'godsdeep' },
    second: { goal: 'Land 6 fish cleanly on the Night Light', count: 6, clean: true },
    waiting: 'Hold it upright when you set it down. No. A little more. No. Never mind, it knows.',
    goal: 'Bring it in without one jerk',
    trial: {
      rule: { by: 'gentle', speed: 0.24 },
      lands: 18,
      path: DRIFTS,
      says: ['Slowly up, and slowly down, as one closes a door behind which somebody is sleeping.'],
      lost: 'Ting. That was the bell. Nobody woke, this time. Again.',
      lines: [
        '(You both listen. There is no bell. He lets go of his breath.) It hung straight all the way.',
      ],
    },
    pays: [24_000, 26_000],
  }),
];
