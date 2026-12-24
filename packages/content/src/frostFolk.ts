import { FROST_FLOOR } from './insides/frostInsides.ts';
import { inRoom } from './insides/index.ts';
import { byRibs, LEVEL, onBoot, onHand, onReach } from './places/frostspireReach/at.ts';
import type { Townsperson } from './types.ts';

const { welt: WELT, top: TOP, arm1: ONE, arm3: WRIST } = LEVEL;

/** Where Perrin Thole stands in his ice, which the page draws and melts. */
export const PERRIN_AT = { ...onReach(-64.6, -31.8), y: ONE, turn: 40 } as const;
/** The quest that thaws him, and the step of it that does. */
export const THAW = { quest: 'the-last-forty-steps', step: 4, seconds: 12 } as const;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const at = (spot: { x: number; z: number }, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...spot,
});

/**
 * The people of Frostspire Reach: a town in a boot, and a party that went up
 * and stopped, one at each hut, each of whom speaks of the next. Every line
 * must be true of the game, as in `townsfolk.ts`.
 */
export const FROST_FOLK: readonly Townsperson[] = [
  at(inRoom('heel-shop', -2.1, -2.9), {
    id: 'ottmar',
    name: 'Ottmar Lasting',
    role: 'Cobbler and mayor',
    y: FROST_FLOOR,
    turn: 14,
    reach: 2.8,
    greeting: 'Wipe your feet. It is a boot.',
    pose: 'works',
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        line: 'Hear that? Not a draught. I did the seams in here myself, all of them, twice.',
      },
      {
        when: { done: 'a-lace-for-the-boot', days: 2 },
        line: 'Two days, and the knot has not moved. I went out to look at it by lamplight. Do not say so.',
      },
      {
        when: { carrying: { fish: 'lone-mitten' } },
        line: 'That is one mitten. Do NOT ask me to do the other. I am boots. People have to know where they stand.',
      },
      {
        when: { met: 'long' },
        greet: 'Show me your soles.',
        line: 'You have been walking about somewhere else. I can hear it. Somebody has let you have rubber.',
        replies: [
          {
            say: 'I missed your boots.',
            answer: 'Naturally. One does not know what one has on until one has not.',
          },
          {
            say: 'Rubber is very good.',
            answer: 'It is waterproof, and it squeaks. So is a frog, and so does it.',
          },
        ],
      },
    ],
    lines: [
      'My mother mended it, and her mother did. He will want it back one day, and he will find it whole.',
      'He took it off to climb, we think. You do not take a boot off for something you will be long about.',
      'Nobody has found the other. Nobody has found his head, either. Dagny says that he is looking away.',
    ],
    after: {
      quest: 'a-lace-for-the-boot',
      line: 'I went out this morning and gave it a pull. It holds. Then I had to sit down for a bit.',
    },
  }),
  at(onBoot(-8.9, 24.3), {
    id: 'sunniva',
    name: 'Sunniva Prill',
    role: 'Coat seller',
    y: WELT,
    turn: 45 + 24,
    reach: 2.6,
    greeting: 'Is it me, or is it hot?',
    says: [
      {
        when: { season: ['summer'] },
        greet: 'Now you know.',
        line: 'Summer. For once everybody else looks as I feel. I sold one coat this week, and to a cat.',
      },
      {
        when: { time: ['night'] },
        line: 'I sleep on the shelf outside. They found me with snow on me once and made such a fuss.',
      },
      {
        when: { done: 'three-warm-things' },
        line: "That is one of Ivar's. I am not hurt. It is very well made. I am a little hurt.",
      },
      {
        when: { carrying: { fish: 'muffler-shark' } },
        line: 'It has a scarf on, in the WATER. And they tell me that I am the odd one here.',
      },
    ],
    lines: [
      'Felt for the Shin Road and the lake. Down for his arm and his hand. Once it is yours it is yours for good.',
      'You need not buy the first. Forty tufts out of the water by the floes, and any workbench, and there you are.',
      'I have not worn a coat in eleven years. I stand near them, and that is quite enough.',
    ],
  }),
  at(onBoot(6.3, 24.9), {
    id: 'halvard',
    name: 'Halvard Brim',
    role: 'Rod maker',
    y: WELT,
    turn: 45 - 12,
    reach: 2.2,
    greeting: 'They do not bite. Yet.',
    says: [
      {
        when: { rod: 'slowfrost-rod' },
        greet: 'Do not breathe on it.',
        line: 'There it goes with you. I said that I would not worry. I have been out to look for you twice.',
      },
      {
        when: { done: 'do-not-let-go', days: 2 },
        line: 'Does the line on your hand ache before snow? Mine does. It is always going to snow. It always aches.',
      },
      {
        when: { rod: 'fortieth-step-rod' },
        line: 'I know that one. I walked over it for years on my way to the doors. It is better than mine. Hm.',
      },
      {
        when: { rod: 'driftwood-rod' },
        line: 'Is that a stick? Do not look at the others, any of you. Turn round. You are far too young.',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: '{n} have got away from you, they say. I would not call that losing. I would call it practising being generous.',
      },
    ],
    lines: [
      'The Slowfrost freezes what is on it. Stay on the fish. Come off it, and it thaws faster than it froze.',
      'With a Sledge Runner in your hand the hole you fish through never skins over. That is all it knows.',
      'My best wants half of our page in your book, and a hand that does not let go. I will tell you about the hand.',
    ],
  }),
  at(onBoot(0.1, 22.3), {
    id: 'runa',
    name: 'Runa Fennick',
    role: 'Fish buyer',
    y: WELT,
    turn: 45,
    reach: 3,
    greeting: 'Fresh is not a word we use.',
    says: [
      {
        when: { carrying: { special: 'shiny' } },
        greet: 'Oh. OH. Hm. No.',
        line: 'It is hardly shiny at all, that one. I would be doing you a kindness. I have already got my purse out.',
      },
      {
        when: { weather: ['storm'] },
        line: 'In weather like this I pay exactly what I pay in any other. I only shout it.',
      },
      {
        when: { carrying: { fish: 'slowthaw' } },
        line: 'That one is still in its ice. I can wait. It can wait. Which of us three is in a hurry?',
      },
      {
        when: { number: { of: 'landed', least: 1000 } },
        line: '{n} fish. I have been told. I would like it noted that I bought the cold ones.',
      },
    ],
    lines: [
      'I pay what everybody pays. The scales froze at a figure in my favour, so I do not use the scales.',
      'A Slowthaw is worth the same in the ice as out of it. People do ask.',
      'If you find a left ski, do not bring it to me. I have a wall of them.',
    ],
  }),
  at(onBoot(-2.6, -10.8), {
    id: 'eskil',
    name: 'Eskil',
    role: 'Is seven',
    y: TOP,
    turn: 45 + 10,
    reach: 2,
    greeting: 'He MOVED. I have proof.',
    says: [
      {
        when: { time: ['night'] },
        greet: 'I am NOT up late!',
        line: 'I am allowed. It is nearly morning if you count from the wrong end.',
      },
      {
        when: { done: 'chalk-marks', days: 2 },
        line: 'I say good night to him now. I do it loudly, because of how far up his ears must be.',
      },
      {
        when: { been: 'emberjaw-caldera' },
        line: 'You have seen ANOTHER one? With a FACE? Is he big? Is he bigger than mine? Do not tell me.',
      },
      {
        when: { holding: { fish: 'lone-mitten' } },
        line: 'That is my mitten! No. Mine has a thumb on the other side. But it could be its FRIEND.',
      },
      {
        when: { holding: { fish: 'lake-fawn' } },
        line: 'It has ANTLERS. Little ones. Does its mother know that you have it? Did you ASK?',
      },
    ],
    lines: [
      'I did a line in chalk at midwinter where his ankle was. It is not where the line is now. LOOK.',
      'Everybody says that chalk runs. Chalk does not run UP.',
      'When I am big I am going to go and ask him. I will need a very long ladder.',
    ],
    after: {
      quest: 'chalk-marks',
      line: 'I have not told the grown-ups that it is breathing. They would only put a blanket on it.',
    },
  }),
  at(onReach(65.4, 17), {
    id: 'wenke',
    name: 'Wenke Strand',
    role: 'Climber, first hut',
    y: TOP,
    turn: 40,
    reach: 2.2,
    greeting: 'Kettle is on. Sit.',
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        line: 'Anselm is shouting something. It is either help or kelp. I have shouted yes, to be on the safe side.',
      },
      {
        when: { time: ['dawn'] },
        greet: 'First cup is yours.',
        line: 'At this hour there are four lights over there, if one squints. I count them. It is not that I worry.',
      },
      {
        when: { done: 'the-last-forty-steps', days: 1 },
        line: 'All five of us had supper on the pillar. Nobody could think of what to say. It was wonderful.',
      },
      {
        when: { owns: 'lit-antlers' },
        line: 'I saw it bow, from my door, with all your lamps in it. The kettle boiled dry. I have never let it do that.',
      },
      {
        when: { met: 'long' },
        line: 'You were a while. I am a good one to say that. I have been up here for twenty years, for a boot.',
      },
    ],
    lines: [
      'There were five of us. We were going to go up in a day and light his lamp. That was a while ago.',
      'I stopped here to see to my boot. Anselm went on ahead, to the hut on the pillar. He is probably fine.',
      'From my door on it is cold. Not cold as in a cold day. Cold as in a wall. Have a coat, or be quick.',
    ],
    after: {
      quest: 'three-kettles',
      line: 'I have been over to Anselm and back before the tea was cold. I had forgotten that it is only a bridge.',
    },
  }),
  at(onReach(34.4, 20.8), {
    id: 'anselm',
    name: 'Anselm Crook',
    role: 'Climber, second hut',
    y: TOP,
    turn: 50,
    reach: 2.2,
    greeting: 'Mind the edge. Everybody does.',
    says: [
      {
        when: { season: ['spring'] },
        line: 'I have flowers. I did not plant them. I believe they are only getting their breath back as well.',
      },
      {
        when: { weather: ['fog'] },
        greet: 'Who is there? Me?',
        line: 'I cannot see the edge today, so I have not moved since breakfast. The edge has not either, I hope.',
      },
      {
        when: { done: 'three-kettles', days: 1 },
        line: 'At seven we all take the lids off. One cannot hear it. But one knows. It is the best part of the day.',
      },
    ],
    lines: [
      'I am only getting my breath back. Tove went on. She has the hut on the far side, where it is flat.',
      'Let your line down over the rope, either side. It is a long way to the water, and a longer one for the fish.',
      'At two in the night and half past one in the day it goes white. Then you walk from flag to flag.',
    ],
  }),
  at(onReach(-3, 17.2), {
    id: 'tove',
    name: 'Tove Latch',
    role: 'Climber, third hut',
    y: TOP,
    turn: 40,
    reach: 2.2,
    greeting: 'Is Anselm still sitting there?',
    says: [
      {
        when: { done: 'the-last-forty-steps' },
        greet: 'He WAVED!',
        line: 'I saw it. Right through the snow. I waved back with both arms, and fell off my own step.',
      },
      {
        when: { time: ['night'] },
        line: 'By night I look for a light up there. I have found nine. They were stars. I have written down which.',
      },
      {
        when: { carrying: { fish: 'left-ski' } },
        line: 'A left one. I had one like that. No, truly: I HAD one like that. Where did you say it was swimming?',
      },
    ],
    lines: [
      'I sent Perrin on with the good brazier. He said he would light it at the top of the first shelf and wave.',
      'I have been watching for it. It is very hard to see somebody wave in the snow.',
      'The lake is just past the crest. Rub it with your sleeve. You have never seen so much looking back at you.',
    ],
  }),
  at(byRibs(8.6, 23.4), {
    id: 'dagny',
    name: 'Dagny Ringe',
    role: 'Listens to the ice',
    y: TOP,
    turn: 45 + 190,
    reach: 2.4,
    greeting: 'Ssh. It is telling me its age.',
    pose: 'works',
    says: [
      {
        when: { weather: ['storm'] },
        line: 'It does not mind the wind. It minds hammers, and children with skates, and being called flat.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: "You have been where they ring for people. Did anybody answer? Here one has to put one's ear down for it.",
      },
      {
        when: { done: 'how-old-is-your-ice', days: 2 },
        line: 'I hummed it the whole tune. There was a pause, and then, from below, the first line again. It liked it.',
      },
      {
        when: { friend: true },
        greet: 'Four feet. Two shy.',
        line: "There are two of you. One of you walks as if the ice were somebody's floor. I like that one.",
      },
    ],
    lines: [
      'Rub a window and look first. Slivers, a shape, or a pane gone dark. Then saw, near what you would like.',
      'Light falls down a new hole, and whatever is nearest comes to see. A hole is good for six fish.',
      'There is something in the middle that does not come. It has never come. I say good morning to it.',
    ],
    after: {
      quest: 'how-old-is-your-ice',
      line: 'It sang yesterday, and something under it hummed the second part. I have written down the date.',
    },
  }),
  at(PERRIN_AT, {
    id: 'perrin',
    name: 'Perrin Thole',
    role: 'Climber, in the ice',
    y: ONE,
    turn: 40,
    reach: 2.4,
    greeting: 'Mm! Mm mm mm!',
    says: [
      {
        when: { done: 'the-last-forty-steps', days: 1 },
        line: 'I waved, by the way. Up there, when it was lit. My arm had been ready for so long that it nearly went off.',
      },
      {
        when: { done: 'the-last-forty-steps', weather: ['storm', 'wind'] },
        greet: 'Refreshing!',
        line: 'Do you know, I had missed weather. One hears of it, in there, but it is not the same.',
      },
    ],
    lines: ['Mm. Mmm mm. (There is a good deal of ice between you and what he is saying.)'],
    after: {
      quest: 'the-last-forty-steps',
      line: 'It is only my legs now. I could be out of it by noon, but I have got used to not deciding anything.',
    },
  }),
  at(inRoom('marrow-market', -5.6, -0.6), {
    id: 'ivar',
    name: 'Ivar Combe',
    role: 'Bone carver',
    y: FROST_FLOOR,
    turn: 30,
    reach: 2.8,
    greeting: 'Nothing he would miss.',
    pose: 'works',
    says: [
      {
        when: { carrying: { fish: 'funny-bone' } },
        line: 'Do not hold it by the elbow. Too late. It will pass. Everybody does that once.',
      },
      {
        when: { done: 'what-the-marrow-hums', days: 1 },
        line: 'It went up twice in the night, all by itself. I think that he has found out what it is for.',
      },
      {
        when: { carrying: { fish: 'honeycomb-shrimp' } },
        line: 'It has drawn that on its own back, and got every corner right. I measured. I had to go and sit down.',
      },
    ],
    lines: [
      'We take what has come loose, and we ask first. Nobody has ever said no. That is not the same as yes.',
      'The bath is that way. Fish in it or sit in it, but not both. The well is the other way, and has no bottom.',
      'The cells hum, all day long. If you stand at the stone they do it slowly, and only for you.',
    ],
    after: {
      quest: 'three-warm-things',
      line: 'It suits you. You look like something that ought to be put down gently.',
    },
  }),
  at(inRoom('greenheart', 3.2, 2.8), {
    id: 'solveig',
    name: 'Solveig Tansy',
    role: 'Gardener',
    y: FROST_FLOOR,
    turn: 10,
    reach: 2.6,
    greeting: 'Shoes off, if you like.',
    says: [
      {
        when: { done: 'something-green', days: 2 },
        line: 'Eleven a minute this morning. I sang something. I will not say what, it was silly, and it liked it.',
      },
      {
        when: { weather: ['storm'] },
        greet: 'Come in, you are blue.',
        line: 'Is it bad out? I would not know. The oranges lean a little to one side when it is.',
      },
      {
        when: { been: 'emberjaw-caldera' },
        line: 'You know another who is asleep? Is somebody watering him? Tell them slowly, and round the edges.',
      },
      {
        when: { carrying: { fish: 'bathhouse-newt' } },
        line: 'It has a towel. I am so glad that somebody down there is looking after them.',
      },
    ],
    lines: [
      'It beats about nine times a minute. When I came it was eight. I have not done anything but water it.',
      'The oranges were here before me. He must have had one in his pocket.',
      'People come in to get warm, and forget where they were going. I put a rug over them.',
    ],
    after: {
      quest: 'something-green',
      line: 'Those three are out now all day and all night. I think that they can tell he is asleep and not the other thing.',
    },
  }),
  at(onHand(13.2, 22.6), {
    id: 'hjalmar',
    name: 'Old Hjalmar Vane',
    role: 'Climber, last camp',
    y: WRIST,
    turn: 45 + 20,
    reach: 2.4,
    greeting: 'I am just about to go.',
    says: [
      {
        when: { rod: 'fortieth-step-rod' },
        greet: 'It suits your hand.',
        line: 'You hold it lower than I did. Better. I always thought that the fish could see me being nervous.',
      },
      {
        when: { weather: ['storm'] },
        line: 'Not today, naturally. In this wind it would be fifty steps at the least.',
      },
      {
        when: { done: 'the-last-forty-steps', days: 3 },
        line: 'I have begun a new thing. I count the steps DOWN. There are thirty-nine. Do not ask me where the other goes.',
      },
      {
        when: { carrying: { fish: 'the-sky-he-meant' } },
        line: 'So that is it. Let me look for a moment. No, do not say anything. That is it. Thank you.',
      },
    ],
    lines: [
      'Forty steps, from this stone to the pool. I have counted them. I counted them from here.',
      'Every fish landed anywhere on him is a drop of oil in it. When it is full, somebody climbs up and lights it.',
      'I had a rod. It got away from me on the lake, the first winter, and it lies there in the ice by the doors.',
      'Something flashes far off to the south-east. I count until the bang. It has not come nearer in twenty years.',
    ],
    after: {
      quest: 'the-last-forty-steps',
      line: 'I go up there every evening now. It is forty-one. There is one more than one thinks, and it is the good one.',
    },
  }),
];
