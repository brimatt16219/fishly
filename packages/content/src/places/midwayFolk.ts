import { LAWN } from '../maps/rows.ts';
import type { Townsperson } from '../types.ts';
import { LONG_LEGS_AT, LONG_LEGS_DECKS } from './longLegs.ts';
import { MOTHWICK_AT } from './mothwickWood.ts';
import { ORCHARD_AT } from './windfallOrchard.ts';

/** Somebody at a spot round the middle of their own place. */
const at = (middle: { x: number; z: number }, x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((middle.x + x) * 100) / 100,
  z: Math.round((middle.z + z) * 100) / 100,
});

/** The people of the small places, who are townsfolk like all others (`townsfolk.ts`). */
export const ISLES_FOLK: readonly Townsperson[] = [
  // ------------------------------------------------------------ Windfall Orchard
  {
    id: 'damaris',
    name: 'Damaris Pomeroy',
    role: 'Orchard keeper',
    // Between the press and the path up from the dock.
    ...at(ORCHARD_AT, -5.2, 9.4),
    y: LAWN,
    turn: 50,
    reach: 2.2,
    greeting: 'Mind your head. It is ripe.',
    lines: [
      'Nobody picks here. We shake a tree, the stream takes what falls, and the fish take it from the stream.',
      'They are fussy eaters. Apples bring up one lot, pears another, and plums bring up what lives at the bottom.',
      'You have about a minute. Then the fruit is gone, and the tree wants a rest.',
      'The old one in the middle bears a bit of everything. By the seventh shake at the latest it drops gold.',
      'Nothing happens here at night. Do not come after nine. If you do, hold your rod with both hands.',
    ],
    after: {
      quest: 'what-fell-today',
      line: 'The stream has been asking after you. It does that by going round your ankles twice.',
    },
    says: [
      {
        when: { season: ['autumn'] },
        greet: 'Everybody ducks in autumn.',
        line: 'Gideon Burr made me a shelf, and never wrote a word with it. I put it up. It is for the letter.',
      },
      {
        when: { season: ['winter'] },
        line: 'They bear in winter too. I do not ask them how. I asked once, and they went very quiet.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'Wind does not count. What the wind shakes down is between the wind and Tib.',
      },
      {
        when: { done: 'what-fell-today', days: 2 },
        line: 'My book has a new column: who comes up twice. So far it is all Rudds. They have no shame.',
      },
    ],
  },
  {
    id: 'tib',
    name: 'Tib',
    role: 'Finder of windfalls',
    // By the bank under the bend apple, where the path comes past.
    ...at(ORCHARD_AT, 1.4, 12.6),
    y: LAWN,
    turn: 40,
    reach: 2.2,
    greeting: 'That one was MINE.',
    lines: [
      'I am only allowed what falls. So I stand where it falls.',
      "Whatever anybody shakes down is everybody's. That is the rule. I made it up, but it is the rule.",
      'After nine the trees have EYES, and the fish bite back. Till four. Damaris says it is nothing.',
      'There is a brass cup up at the spring. It is older than Damaris, and nobody is allowed to say how old that is.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'It is raining LUNCH!',
        line: 'Nobody shook it, so nobody can say whose it is. So it is mine. I am on my ninth.',
      },
      {
        when: { time: ['day'] },
        line: 'Midge wrote and asked for an apple. I put one in the letter. Most of one. All right, the middle.',
      },
      {
        when: { time: ['night'] },
        line: 'I sleep under the pear tree. You would be surprised how often that is a mistake.',
      },
      {
        when: { holding: { special: 'any' } },
        greet: 'Did that FALL?',
        line: 'If it fell, it is mine. That is the rule. Did it fall? Are you sure? Did it not even slip?',
      },
    ],
  },
  // ------------------------------------------------------------ Long Legs
  {
    id: 'ottoline',
    name: 'Ottoline Strake',
    role: 'Winch-master',
    // On the floor, a step from the winch at its edge.
    ...at(LONG_LEGS_AT, 3.7, 13.7),
    y: LONG_LEGS_DECKS.main,
    turn: 55,
    reach: 2.2,
    greeting: 'Mind your fingers on that rope.',
    lines: [
      'Four winches, three hooks to a rope. Hang your own traps on them. They keep till you haul them up.',
      'The top hook gets what your line gets. The other two get what nobody ever hooked, and it looks at you.',
      'What sits at the end of the long rope can be heavy. A Wicker Pot lets go of it. A Slatted Pot does not.',
      'We built out here because the anchor would not come up. That was my great-grandfather. It still has not.',
    ],
    after: {
      quest: 'the-long-rope',
      line: 'They ask after you down there. I do not know how I know that. It comes up the rope.',
    },
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'Lean with it. Not against.',
        line: 'In a blow the whole village leans. Do not lean the other way. It takes it personally.',
      },
      {
        when: { been: 'raftmarket' },
        line: 'Osric Lash asked to see our anchor rope. He looked at the knot for an hour, and then he wept a little.',
      },
      {
        when: { carrying: { area: 'pot-luck' } },
        line: 'You have something from the deep hooks there. Do not give it a name. They come up by themselves after that.',
      },
      {
        when: { time: ['night'] },
        line: 'At night the ropes creak in turn, one, two, three, four. It is when I hear five that I put my boots on.',
      },
    ],
  },
  {
    id: 'abel',
    name: 'Abel Creel',
    role: 'Trap weaver',
    // Before his shed in the yard.
    ...at(LONG_LEGS_AT, 17.4, 4.3),
    y: LONG_LEGS_DECKS.main,
    turn: 45,
    reach: 2.2,
    pose: 'works',
    neck: 1.02,
    greeting: 'Under, over, under, ow.',
    lines: [
      'A trap is a house with one good idea. They come in because it is nice, and then it is still nice.',
      'You can make your own at any workbench. Mine are better, but do not let that stop you.',
      'Lift one trap and you get the next place for it back. I have seen people forget that for years.',
    ],
    after: {
      quest: 'something-to-put-in-it',
      line: 'How is she holding? If a withy pops, turn that side to the wall. That is what I do.',
    },
    says: [
      {
        when: { weather: ['rain'] },
        line: 'Withies like the wet. I do not, but nobody asked me. I am only the one who weaves them.',
      },
      {
        when: { time: ['night'] },
        line: 'I can do this with my eyes shut. The trouble is that I then do. Look at that lid. Look at it.',
      },
      {
        when: { number: { of: 'lost', least: 20 } },
        line: '{n} have got off your line. Nothing has ever got out of a basket of mine. I say it kindly.',
      },
      {
        when: { season: ['spring'] },
        line: 'New withies, this time of year. They still think they are going to be trees. I let them down gently.',
      },
    ],
  },
  {
    id: 'una',
    name: 'Una Halyard',
    role: 'Fish buyer',
    // Behind her counter.
    ...at(LONG_LEGS_AT, 5.8, 3.5),
    y: LONG_LEGS_DECKS.main + 0.1,
    turn: 20,
    reach: 2.7,
    greeting: 'Fresh? Fresher than you are.',
    lines: [
      'I pay what they pay on Lanternquay, and you save yourself the walk. There is no walk.',
      'Rods are at this end, bait is in the barrel. The cat is not for sale. The cat has been asked.',
      'Fish through the hole in the floor if it rains. Everybody does. It is the best seat in the village.',
    ],
    says: [
      {
        when: { done: 'supper-for-six' },
        line: "You caught the sprats for Petra's supper? I am the sister! I had four. I told her they were a little dry.",
      },
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Get under! Bring the rain, do.',
        line: 'When it blows in we put the good rug over the hole. Then we remember, and somebody goes to look for Midge.',
      },
      {
        when: { carrying: { special: 'any' } },
        line: 'One of those in your bag has dressed for the occasion. I pay more for that sort. I should keep it, myself.',
      },
      {
        when: { time: ['night'] },
        line: 'The cat goes down the steps at night, and comes back up in the morning, dry. I have never asked.',
      },
    ],
  },
  {
    id: 'midge',
    name: 'Midge',
    role: 'Looks after the hole',
    // At its corner, looking down.
    ...at(LONG_LEGS_AT, -5.7, 12.5),
    y: LONG_LEGS_DECKS.main,
    turn: 135,
    reach: 2.2,
    pose: 'sits',
    neck: 0.74,
    greeting: 'Mind the hole! It is mine.',
    lines: [
      'You can fish down it, but you have to say what you see. Yesterday I saw a boot, going up.',
      'My gran says the long rope goes to the bottom. I asked what the bottom is on.',
      'When you go up the stairs and over the bridge and down the other stairs, you are back. I have checked.',
    ],
    says: [
      {
        when: { time: ['day'] },
        line: 'If you fell in, would you rather know how deep it is, or not?',
        replies: [
          {
            say: 'I would want to know.',
            answer: 'So would I! Gran says that is why I am on a string.',
          },
          { say: 'I would rather not fall in.', answer: 'That was not one of the answers.' },
          { say: 'I have no time for this.', answer: 'You would have. On the way down.' },
        ],
        off: 'It was only a QUESTION!',
      },
      {
        when: { time: ['night'] },
        greet: 'It is deeper at night.',
        line: 'At night you can see a star in it, right at the bottom. It might be a fish. I waved, in case.',
      },
      {
        when: { time: ['dusk', 'dawn'] },
        line: 'Tib sent me an apple core in a letter. I planted it in the hole. It went all the way down.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain is only the sky trying to go down my hole. I let it.',
      },
      {
        when: { done: 'long-service' },
        line: 'I salute the perch, Sundays. Philippa says that somebody has to be saluted, and I said ME, and she did.',
      },
      { when: { holding: { special: 'any' } }, greet: 'Say what you see! It is a RULE!' },
    ],
  },
  // ------------------------------------------------------------ Mothwick Wood
  {
    id: 'eudora',
    name: 'Eudora Wane',
    role: 'Keeper of the lamps',
    // Before her door, by the stand of nets.
    ...at(MOTHWICK_AT, -7.0, -8.6),
    y: LAWN,
    turn: 45,
    reach: 2.3,
    greeting: 'Shh. That one is thinking.',
    lines: [
      'I hang the lamps and they come to look. Nobody has ever told me what they think it is.',
      'They fly by night, and a few by day. Wait by a lamp till one comes round, then swing. Do not chase.',
      'Five colours, and each has a fish down there that would rather have it than anything.',
      'Miss, and they take themselves off to another lamp. I would, too.',
    ],
    after: {
      quest: 'five-colours',
      line: 'They still settle on your sleeve, have you noticed? You must have started to look like a lamp.',
    },
    says: [
      { when: { time: ['dusk'] }, greet: 'Not yet... not yet... now.' },
      {
        when: { time: ['day'] },
        line: 'By day they sleep on the bark and look like bark. I say good morning to most of the tree, to be safe.',
      },
      {
        when: { weather: ['clear'] },
        line: 'Morwen Hale posted me four moths from her lamp, in a matchbox. Two of them were mine.',
      },
      {
        when: { weather: ['stars'] },
        greet: 'They have all stopped to look.',
        line: 'Every one of them is facing up. It must be like hearing your own name in a crowd.',
      },
      {
        when: { friend: true },
        line: 'One of you hold the lamp still, and the other hold still. No, the other way about. No. You had it right.',
      },
    ],
  },
];
