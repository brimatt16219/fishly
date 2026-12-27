import { onCrown } from './places/stormcrown/at.ts';
import { BENCH, EYE } from './places/stormcrown/eye.ts';
import { LEVEL } from './places/stormcrown/shape.ts';
import type { HiddenPlace, Townsperson } from './types.ts';

const { quay: QUAY, town: TOWN, five: TOP, three: DECK, strand: STRAND, eye: GREEN } = LEVEL;

/** The first ten people of the Stormcrown Isles. Every line must be true of the game, as in `townsfolk.ts`. */
export const STORM_FOLK: readonly Townsperson[] = [
  {
    // Whoever walks the wall meets her, and she says what the waves do.
    id: 'hepzibah',
    name: 'Hepzibah Knell',
    role: 'Bell-ringer',
    area: 'lanternquay',
    ...onCrown(-9.6, 185.6),
    y: TOWN,
    turn: 20,
    reach: 2.6,
    greeting: 'Four. Do not talk. Five.',
    lines: [
      'Seven waves to a set, and I have never lost count. I should rather like to know what it is like.',
      'Six are only waves. The seventh goes over the Terraces, and leaves things in the basins. For a minute.',
      'Look at the water before you cast. Where it is gold and jumps about, something better has come in.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'Hold on to your hat.',
        line: 'A real one, on top of ours. Today the seventh climbs two steps higher, and fills the great basins.',
      },
      {
        when: { rank: { crew: 'wall-watch', least: 5 } },
        greet: 'Dry! Six. Seven.',
        line: 'You are Dry. I say it to the wall sometimes, when it is late. It has always liked to hear of one.',
      },
      {
        when: { done: 'somebody-sat-here', days: 1 },
        greet: 'Four. Or was it five?',
        line: 'I lost count again this morning. On purpose. Do not tell anybody. It is like taking off a shoe.',
      },
      {
        when: { met: 'long' },
        line: 'You were gone for a great many sevens. I know how many, and I shall not say. It would only sound cross.',
      },
    ],
    after: {
      quest: 'ringing-in',
      line: 'You ring it well. A little early. Everybody is a little early.',
    },
  },
  {
    id: 'constance-ells',
    name: 'Constance Ells',
    role: 'Measures the crown',
    area: 'lanternquay',
    ...onCrown(4.6, 126.6),
    y: TOWN,
    turn: 10,
    reach: 2.6,
    greeting: 'Would you hold this end?',
    lines: [
      'A crown fell into the sea, still spinning. The storm is its spin. That is all that anybody knows.',
      'Too small for a giant, and too big for a king. So people stop asking. I never did see why.',
      'I measure it once a year. It is a finger smaller. I have not told anybody whose finger.',
    ],
    says: [
      {
        when: { done: 'somebody-sat-here' },
        line: 'I have stopped measuring. One does not go round a person with a string while they are resting.',
      },
      {
        when: { number: { of: 'level', least: 180 } },
        line: 'You have the look of somebody who has been somewhere since. Is it round as well, where you go now?',
      },
    ],
  },
  {
    id: 'tabitha',
    name: 'Tabitha Slicker',
    role: 'Tailor of oilskins',
    area: 'lanternquay',
    ...onCrown(28.8, 128.6),
    y: TOWN,
    turn: -28,
    reach: 2.6,
    greeting: 'You will be wanting yellow.',
    lines: [
      'Oilskins for the Terraces, the Market and the strand. Glass clogs as well for the wood on the Kiln Isle.',
      'Without them you may run in and look. Then a wave puts you down at our stairs. It does not mean to be rude.',
      'I should like to sew something with FRILLS. Once. Nobody here has the weather for it.',
    ],
    says: [
      {
        when: { done: 'ringing-in' },
        greet: 'Turn round. Yes. That is a hem.',
        line: 'It fits. I leave a little room in all of them. People come here thin and find out about Magnus and his soup.',
      },
      {
        when: { weather: ['clear'] },
        line: 'They say that it is sunny out at sea. I have a drawer for that. There is one ribbon in it.',
      },
    ],
  },
  {
    id: 'magnus',
    name: 'Magnus Squall',
    role: 'Buys fish',
    area: 'lanternquay',
    ...onCrown(6.8, 136.8),
    y: TOWN,
    turn: 0,
    reach: 2.8,
    greeting: 'FISH! Sorry. FISH?',
    lines: [
      'I BUY FISH! Sorry. One has to talk over the wind. I KNOW THAT THERE IS NONE HERE! SORRY!',
      'My wife says that I whisper in my sleep. SHE HAS TOLD EVERYBODY!',
      'I pay what they pay on every island. I only say it LOUDER.',
    ],
    says: [
      {
        when: { carrying: { area: 'stormcrown-isles', rarity: 'epic' } },
        greet: '...',
        line: '(He opens his mouth, and looks at what is in your bag, and shuts it again.) Oh, he says, quite softly.',
      },
      {
        when: { time: ['night'] },
        line: 'I AM KEEPING MY VOICE DOWN! IT IS NIGHT!',
      },
    ],
  },
  {
    id: 'alaric',
    name: 'Alaric Tine',
    role: 'Rod maker',
    area: 'lanternquay',
    ...onCrown(27.2, 113.4),
    y: TOWN,
    turn: -20,
    reach: 2.6,
    greeting: 'A little further off, please.',
    lines: [
      'I test every rod by holding it up. Eleven times it has worked. I still have both of my eyebrows.',
      'The long one in the rack was a splinter of the crown. It hums before a storm. So it hums all day.',
      'A fish that comes up on it wears the lightning, now and then. They look rather pleased about it.',
    ],
    says: [
      {
        when: { rod: 'crown-prong-rod' },
        greet: 'Point it DOWN in the street!',
        line: 'It likes you. It has stopped humming. With the last one it hummed until he put it back.',
      },
      {
        when: { weather: ['storm'] },
        line: 'Twelve would be a nice number. No. No, I promised Orla. Hold this. No, do not hold it. Look at it.',
      },
    ],
  },
  {
    // Always dry. She sits on the wall of the quay, and goes round nothing.
    id: 'never',
    says: [
      {
        when: { weather: ['storm'] },
        line: '(She yawns. A drop that was coming down thinks better of it.)',
      },
      {
        when: { done: 'has-anybody-asked' },
        line: '(She moves over by the width of one cat, which leaves room for one person.)',
      },
    ],
    name: 'Never',
    role: 'Cat',
    area: 'lanternquay',
    ...onCrown(21.6, 144.4),
    y: TOWN,
    turn: 30,
    reach: 2.4,
    neck: 0.62,
    greeting: '...',
    lines: [
      '(A cat. It is raining. She is quite dry.)',
      '(She looks at you, and then at your hood, and then at you again. She is waiting for something.)',
      '(You go once round her. There is no wet spot on her anywhere, and none under her.)',
    ],
    after: {
      quest: 'has-anybody-asked',
      line: '(She moves over by one paw. It is dry there too.)',
    },
  },
  {
    id: 'rafe',
    name: 'Rafe Grapnel',
    role: 'Wrecker, the honest twin',
    area: 'lanternquay',
    ...onCrown(-116.8, -105.6),
    y: TOP,
    turn: 60,
    reach: 2.6,
    greeting: 'Before you ask: the honest one.',
    lines: [
      'What the waves bring in, we hang up, and whoever lost it may have it back. Nobody ever comes. It is wet here.',
      'I am the honest one. My brother will tell you that he is. That is how you can tell.',
      'Lean on the rail and cast straight down. It is the wild sea there. Nothing in it has ever been told to wait.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'At night I write down what he sells, and in the morning I row it back.',
      },
      {
        when: { carrying: { fish: 'porthole-grouper' } },
        greet: 'I KNOW that window.',
        line: 'That is off the Obliging Harriet. I hung up her other eleven. Ask it whether the captain is still cross.',
      },
    ],
  },
  {
    id: 'rolf',
    name: 'Rolf Grapnel',
    role: 'Wrecker, the honest twin',
    area: 'lanternquay',
    ...onCrown(-73, -109.4),
    y: DECK,
    turn: 0,
    reach: 2.6,
    greeting: 'I am the honest one.',
    lines: [
      'I am the honest one. It is the only lie I tell, and I do enjoy it so.',
      'My brother came up there, and I came down here. We have not agreed on a deck since we were four.',
      'All of it fell off ships by itself. Most of it. Some of it I looked at for a long time first.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'Half price after dark. You cannot see what is wrong with it, so that is fair.',
      },
      {
        when: { weather: ['storm'] },
        line: 'Lovely morning for it. Three hats, a drawer and half of a piano, and it is not even noon.',
      },
    ],
  },
  {
    id: 'orla',
    name: 'Orla Cullet',
    role: 'Gathers glass',
    area: 'lanternquay',
    ...onCrown(-13.4, -100.6),
    y: STRAND,
    turn: 30,
    reach: 2.6,
    greeting: 'Mind your toes. It is hot.',
    lines: [
      'Lightning comes down in the sand, and that is a tree. One for each time. I did not plant any of them.',
      'After a strike the pool on top is awake for a minute. Things come up in it that were not there. I have looked.',
      'The pool on top has eight beads. Light them all with fish, and the next one comes up Thunderlit.',
      'I sleep in my clogs. One learns to. I cannot dance in anything else any more, and I have tried.',
    ],
    says: [
      {
        when: { done: 'glass-for-clogs' },
        greet: 'Listen to you! CLINK, clink.',
        line: 'Now it goes round you. It sniffs at you, and goes round. The first time one never forgets.',
      },
      {
        when: { carrying: { fish: 'filament' } },
        greet: 'Is that a light in your bag?',
        line: 'I read by one of those, all last winter. It never once asked what the book was about.',
      },
    ],
  },
  {
    // Six. After the tale he has his shadow, on the one island where there are any.
    id: 'pim',
    travels: true,
    name: 'Pim',
    role: 'Is six',
    area: 'lanternquay',
    ...onCrown(9.4, 151.6),
    y: QUAY,
    turn: 40,
    reach: 2.4,
    neck: 0.86,
    greeting: 'Is yours with you?',
    lines: [
      'I have never seen a shadow. They told me that one follows you. Is it behind you NOW?',
      'There are none here. You need a sun. We have lamps, but then you have FOUR, and that does not count.',
      'In the middle there is one! A sun! You can see it from the wall, on the water. It is as big as a town.',
    ],
    says: [
      {
        when: { number: { of: 'level', least: 180 } },
        line: 'You are the biggest person I have ever seen, and I have seen Magnus.',
      },
      {
        when: { done: 'somebody-sat-here' },
        greet: 'Shh! It is lying down!',
        line: 'It does EVERYTHING that I do! I sat down, and it sat down. I said sorry, and it let me go first.',
      },
    ],
    later: { quest: 'somebody-sat-here', ...onCrown(4.4, -18.6), y: GREEN, turn: 30 },
  },
];

/** What there is to come across by oneself. */
export const STORM_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'a-crown-for-a-mouse',
    island: 'stormcrown-isles',
    name: 'A crown for a mouse',
    hint: 'It fell off somebody very small, and was hung up to dry.',
    label: 'Look at it closely',
    ...onCrown(-119.6, -101.6),
    y: TOP,
    reach: 1.6,
    lines: [
      'A crown of eleven points, all of them bent outwards. It would fit on your thumb.',
      'Under it is a ticket in very small writing: MENDED. PAID. TO GO WITH THE BOOT.',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
  {
    id: 'the-point-that-hums',
    island: 'stormcrown-isles',
    name: 'The point that hums',
    hint: 'Ten of them only ring. One knows a tune from somewhere warm.',
    label: 'Put an ear to the gold',
    ...onCrown(-149, 113),
    y: LEVEL.one,
    reach: 2,
    lines: [
      'All the others only ring. This one goes up two, and down one, and waits, and does it again.',
      'You know it. They play it on Coral Steps, on cups, when somebody is late for supper.',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
  {
    id: 'every-hat-there-is',
    island: 'stormcrown-isles',
    name: 'Every hat there is',
    hint: 'What the wind takes in town has to come down somewhere.',
    label: 'Count the hats',
    ...onCrown(-157, -39.4),
    y: TOP,
    reach: 2,
    lines: [
      'Forty-one hats, in a heap behind a slab, out of the wind. The lowest ones have grass in them.',
      'On top lies one with a ribbon, quite new. It is still turning, very slowly, as if it had only just sat down.',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
  {
    id: 'both-halves-of-a-bench',
    island: 'stormcrown-isles',
    name: 'Room for two',
    hint: 'Where there is no weather, somebody has sat down to rest.',
    label: 'Read what is cut in it',
    // In its back, so that it does not stand before what the tale has one look at from the front.
    ...onCrown(BENCH.x, BENCH.z - 1.3),
    y: BENCH.y,
    reach: 1.5,
    lines: [
      'It has been cut into the back with a small knife, by somebody who had time: BACK SOON.',
      'Somebody else has cut a line under it for each year. You stop counting when they go over the edge.',
    ],
    prize: { coins: 6_000, xp: 8_000 },
  },
];
