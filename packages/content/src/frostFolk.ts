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
    lines: [
      'The Slowfrost freezes what is on it. Stay on the fish. Come off it, and it thaws faster than it froze.',
      'With a Sledge Runner in your hand the hole you fish through never skins over. That is all it knows.',
      'My best wants half of our page in your book first. I do not sell it to people I would worry about.',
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
