import { inRoom } from './insides/index.ts';
import { LOOKS } from './looks.ts';
import { above, type Isle, levelOf, seen } from './places/dangles/at.ts';
import type { Favour, JobTag } from './postTypes.ts';
import type { Knower, Walker, WalkerLeg, WalkerSpot } from './townTypes.ts';
import type { CharacterLook, Townsperson } from './types.ts';

/**
 * Who else lives in the Dangles (task 5.68.3), what its board asks for, and who goes about
 * there. Nobody who speaks stands on an isle that rises: those of Askew are at home. The
 * mailbox and the board are down on the float, where the post comes. Every line must be true
 * of the game, as in `townsfolk.ts`.
 */
const Y = levelOf('first');
/** A spot of an isle that never moves, from its middle as the first camera sees it. */
export const onIsle = (isle: Isle, right: number, away: number) => above(seen(isle, right, away));
const first = (right: number, away: number, turn = 0) => ({
  area: 'lanternquay' as const,
  ...onIsle('first', right, away),
  y: Y,
  turn: turn + 45,
  reach: 2.4,
});

/** The floor of the two rooms. */
export const HOOK_FLOOR = 1;
export const ASLANT_FLOOR = 1;

export const DANGLES_TOWNSFOLK: readonly Townsperson[] = [
  {
    id: 'gethin',
    name: 'Gethin Slack',
    role: 'At the Loose End',
    area: 'lanternquay',
    ...onIsle('loose', 0.2, 3.4),
    y: levelOf('loose'),
    turn: 45,
    reach: 2.4,
    greeting: 'Mind. That one is mine.',
    lines: [
      'That line has nothing on it. It had. A garden, a gate and a bench. I was across the way, for salt.',
      'It let go one evening. They do, now and then. There was a splash, a long time after.',
      'I hold on to the end of it. I do not pull. I only think that somebody should be there.',
    ],
    says: [
      {
        when: { done: 'let-go' },
        greet: 'Come in. By the gate.',
        line: 'It is still wet. I have hung the bench up to dry. The bean has come up again, on the other side.',
      },
      {
        when: { time: ['night'] },
        line: 'At night it hums a little lower than the others. I have got used to it. That is not the same as liking it.',
      },
    ],
  },
  {
    id: 'ophelia',
    name: 'Ophelia Gramm',
    role: 'Fish buyer',
    ...first(-11, 5.2, 10),
    greeting: 'Hold it out. Let go.',
    lines: [
      'I weigh a fish by letting go of it and counting. The longer I count, the higher we hang.',
      'I do catch them again. In the net. There is a net. People always look down and then at me.',
      'What comes from up here I pay for as they do below. A pound is a pound. It is only farther from the ground.',
    ],
    says: [
      {
        when: { carrying: { rarity: 'rare' } },
        line: 'That one I shall not drop. I can see from here that it is heavy. It has a heavy look.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'In a wind I count to three and it comes down on the second. I let you have the difference.',
      },
    ],
  },
  {
    id: 'florian',
    name: 'Florian Tugg',
    role: 'Rod maker',
    ...first(5.2, 9.8),
    greeting: 'What does a cloud use?',
    lines: [
      'All my life I have made rods, and all my life I have hung on one. I should like to see the other end.',
      'Counterweight does not mind the ends of the track. It has two of its own.',
      'Skyhook goes both ways. Now and then what comes up has another one behind it, holding on.',
    ],
    says: [
      {
        when: { rod: 'skyhook-rod' },
        line: 'Does it still draw upwards? Good. The day it stops, do not worry. The day it pulls, let go.',
      },
      {
        when: { done: 'one-fall-through-three' },
        line: 'One fall through three isles. I have drawn it on the bench, so that nobody can tell me I dreamt it.',
      },
    ],
  },
  {
    id: 'prudence',
    name: 'Prudence Ballast',
    role: 'Sells weight',
    ...first(-12.4, 0.2, -20),
    greeting: 'You are very light.',
    lines: [
      'Everybody up here should weigh a little more. I say so to be kind. I say it to thin people twice.',
      'A stone in each pocket, a stone in each boot, and one in the hat for balance. Then I sleep.',
      'Nobody has ever blown off. You see? That is the stones.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'Take this. TAKE it.',
        line: 'Hold it in both hands and stand by the hook. It is only a stone, but it is on your side.',
      },
      {
        when: { done: 'ballast-for-a-bride', days: 1 },
        line: 'She came down again after every dance. I counted. I may have wept a little. Tears are heavy, too.',
      },
    ],
  },
  {
    id: 'celestine',
    name: 'Celestine Whisk',
    role: 'Cook of cloud',
    ...first(-6.6, 3.2),
    greeting: 'Fresh this morning. Taste!',
    lines: [
      'Baked cloud. Boiled cloud. Cloud on toast. I go out at dawn with a bowl, and everybody sees me go.',
      'It must be beaten for eleven minutes, or it knows that it is weather.',
      '(She looks round.) It is eggs. It has always been eggs. The goose is in on it. Say nothing.',
    ],
    says: [
      {
        when: { time: ['dawn'] },
        greet: 'Off I go! With the bowl!',
        line: '(Louder.) To fetch the CLOUD! (Quietly.) The hens are behind the yellow house. Mind the step.',
      },
      {
        when: { weather: ['fog'] },
        line: 'They stand here in the middle of it, with their mouths open, and tell me that mine is better.',
      },
    ],
  },
  {
    // A goose, and no higher than a chair. She came for one night.
    id: 'stopover',
    name: 'Stopover',
    role: 'Goose, passing through',
    ...first(4.4, 3.4, -30),
    neck: 0.9,
    greeting: 'I cannot stay long.',
    lines: [
      'I am leaving in the morning. South. I have only put my feet down for a moment.',
      'Nine years, somebody said. It cannot be nine. I have not even unpacked.',
      'It was the wind, the first day. Then it was a Tuesday. One does not set out on a Tuesday.',
    ],
    says: [
      {
        when: { time: ['dawn'] },
        greet: 'Well! Off I go!',
        line: 'As soon as I have had something. It is a long way, on nothing. What does she have today? Cloud?',
      },
      {
        when: { done: 'three-pieces-of-luggage', days: 1 },
        line: 'All three are packed. So now I only have to wait for the morning. There seems to be one every day.',
      },
    ],
  },
  {
    id: 'evander',
    name: 'Evander Drop',
    role: 'Postman',
    ...first(3.2, -8.4),
    greeting: 'Down it goes. We hope.',
    lines: [
      'I go to the edge, look for an island and let go. It is very fast post. It is not always the right island.',
      'The box and the board hang down on the float, by the bobber. Nobody would post a letter upwards.',
      'I put a small stone in with each. Prudence gives me a price. If somebody has a bump, that was a birthday.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        line: 'Wind from the west. Today everything goes to the left-hand neighbour. They may talk to one another at last.',
      },
      {
        when: { done: 'the-one-reply', days: 1 },
        line: 'One reply. In all these years. I have had it framed. No, not THE reply. The stamp.',
      },
    ],
  },
  {
    id: 'lark',
    name: 'Lark Merriweather',
    role: 'Angler',
    ...first(4.6, 6.4),
    greeting: 'Shh. It is looking down.',
    lines: [
      'I like the ones that have never been up here. You lift them, and they see it all. Oh, that face.',
      'Set a pond over a pond, and fish where it comes down. What takes it has just been somewhere else.',
      'Three over one another is best. Sunny, then Askew, then the Drippings. It takes two tugs and good shoes.',
    ],
    says: [
      {
        when: { done: 'ballast-for-a-bride', days: 1 },
        line: 'We did not float off. Not one of us. The cake did, a little. I am so happy that I wear them still.',
      },
      {
        when: { time: ['night'] },
        line: 'At night they see the lamps down there and think that it is stars. I never tell them.',
      },
    ],
  },
  {
    id: 'cassius',
    name: 'Cassius Hammock',
    role: 'Innkeeper',
    ...first(-6.8, 9.4, -20),
    greeting: 'Both feet in, please.',
    lines: [
      'The Knotted Nap. A bed on two ropes, on an isle on one. It cannot fall out of step.',
      'Lie down once and it is yours, and you will wake here the next time you come.',
      'I tie everybody in. I tell them in the morning. They sleep so much better, not knowing.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        line: 'Tonight I tie two knots. The second is for me.',
      },
      {
        when: { been: 'lashings' },
        line: 'She lets them swing, at Lashings? Loose? (He has to hold on to a rope for a moment.)',
      },
    ],
  },
  {
    id: 'eudoxia',
    name: 'Eudoxia Loft',
    role: 'Knows it from above',
    ...first(12.4, -0.6, 25),
    greeting: 'I can see your house.',
    lines: [
      'From up here one understands people. They are round, they have a brim, and they turn to the sun.',
      'I had written it all down when somebody told me about hats. I have left it as it was. It still holds.',
      'Ask me what you have not done yet. I have watched you not do it.',
    ],
    says: [
      {
        when: { done: 'let-go' },
        line: 'A round green spot in the sea, for eleven years. I had it down as a hat. I have crossed it out.',
      },
      {
        when: { time: ['night'] },
        line: 'At night they put themselves out, one after another. The last one is always in the harbour, and waves.',
      },
    ],
  },
  {
    // In the hook itself, where the line comes in.
    id: 'altus',
    name: 'Keeper Altus',
    role: 'Keeper of the line',
    area: 'lanternquay',
    ...inRoom('dangles-hook', 1.9, 1.4),
    y: HOOK_FLOOR,
    turn: -30,
    reach: 2.4,
    greeting: 'Wipe your feet of the sea.',
    lines: [
      'People come and ask me where the gods are. (He points down.) They look at the floor, and thank me.',
      'It is quite logical. Up there somebody sits and waits for a bite. That is no god. That is a neighbour.',
      'Lay your ear against the line. It is not a hymn. I believe that they whistle.',
    ],
    says: [
      {
        when: { done: 'let-go', days: 1 },
        line: 'The low one hums right again. I had been singing along with it for years. Now I am the one who is flat.',
      },
      {
        when: { weather: ['storm'] },
        line: 'In a storm I put my hand on the line, and tell it that we are all here. I do not know who hears it.',
      },
    ],
  },
  {
    id: 'horace',
    name: 'Horace Level',
    role: 'At home in Askew',
    area: 'lanternquay',
    ...inRoom('dangles-aslant', -3, 0.6),
    y: ASLANT_FLOOR,
    turn: 30,
    reach: 2.2,
    greeting: 'Come in. Mind the window.',
    lines: [
      'It is the house that is wrong. We are quite straight. One must hold on to that, and to the table.',
      'The window is in the floor. One can fish out of it. She says not at meals.',
      'We have hung every picture straight. People come in, tilt their heads, and put them RIGHT.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'We sleep on the wardrobe. It was a very good wardrobe. It is an excellent bed.',
      },
      {
        when: { done: 'quite-crooked' },
        line: 'Nobody has touched them since. They come in, look, and hold on to the doorpost. It is wonderful.',
      },
    ],
  },
  {
    id: 'harriet',
    name: 'Harriet Level',
    role: 'Married to Horace',
    area: 'lanternquay',
    ...inRoom('dangles-aslant', -1.4, -2.4),
    y: ASLANT_FLOOR,
    turn: 0,
    reach: 2.2,
    greeting: 'Straight ahead. No, STRAIGHT.',
    lines: [
      'When it goes up we sit down. When it comes down we sit down. In between I dust the wall we walk on.',
      'I pour the tea beside the cup. It arrives. One only has to know her own house.',
      'He was hung straight by his mother, I always say. It is the rest of the world that lets go.',
    ],
    says: [
      {
        when: { done: 'quite-crooked', days: 1 },
        line: 'His aunt looks at me now. She never did before. I think that we might have got on.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'It rains in at the door and out at the window. I have never had such a clean floor.',
      },
    ],
  },
];

export const DANGLES_KNOWER: Knower = {
  town: 'the-dangles',
  person: 'eudoxia',
  dangers: [
    {
      line: 'Nobody falls off. I have watched. They come to the edge, they say oh, and they go home by the slide.',
    },
    {
      line: 'What rises comes down again, in three minutes. The rope on each isle leads to the Loose End.',
      until: { done: 'let-go' },
    },
    {
      line: 'Now and then something bites at the Loose End that is far too small for how it pulls. Go in company.',
    },
  ],
  left: {
    some: 'From up here I see all that you have left lying about. I have made a list. It has your hat on it.',
    none: 'Nothing. I have looked twice, and once with the glass. You are the tidiest dot in the sea.',
  },
  price: '{fish}? {coins} at a stall. From up here the coin and the fish are the same size.',
  empty: 'An empty bag. From above it looked like a hat. I shall have to write that down.',
};

// ---------------------------------------------------------------- what is asked for

const HERE = 'the-dangles';
export const DANGLES_JOBS: readonly JobTag[] = [
  {
    id: 'da-below',
    words: 'Land {n} fish from {x}',
    note: 'From below. I should like to see one that has not been told.',
    who: 'Lark Merriweather',
    ask: { by: 'catch', area: HERE, count: 14, waters: ['dripping-sea'] },
    minutes: 4,
  },
  {
    id: 'da-met',
    words: 'Land {n} fish from {x}',
    note: 'One isle over another. Then stand under it and be polite.',
    who: 'Hubert Barb',
    ask: { by: 'catch', area: HERE, count: 10, waters: ['met-waters', 'long-fall'] },
    minutes: 3,
  },
  {
    id: 'da-cloud',
    words: 'Land {n} fish from {x}',
    note: 'Out of the cloud. If it comes up dry, it was one of mine.',
    who: 'Celestine Whisk',
    ask: { by: 'catch', area: HERE, count: 11, waters: ['loose-cloud'] },
    minutes: 3,
  },
  {
    id: 'da-first',
    words: 'Land {n} fish from {x}',
    note: 'It wants stirring. I do not have a spoon that long.',
    who: 'Celestine Whisk',
    ask: { by: 'catch', area: HERE, count: 9, waters: ['first-pond'] },
    minutes: 4,
  },
  {
    id: 'da-clean',
    words: 'Land {n} fish here cleanly',
    note: 'No jerking, please. We hang on one of those.',
    who: 'Keeper Altus',
    ask: { by: 'catch', area: HERE, count: 9, clean: true },
    minutes: 4,
  },
  {
    id: 'da-uncommon',
    words: 'Land {n} Uncommon or rarer here',
    note: 'I have dropped all the common ones by now.',
    who: 'Ophelia Gramm',
    ask: { by: 'catch', area: HERE, count: 6, rarity: 'uncommon' },
    minutes: 4,
  },
  {
    id: 'da-night',
    words: 'Land {n} fish here at night',
    note: 'So that I can log something. It has been a quiet year.',
    who: 'Aloysius Tether',
    ask: { by: 'catch', area: HERE, count: 9, time: ['night'] },
    minutes: 4,
  },
  {
    id: 'da-show',
    words: 'Show a Rare fish of these waters',
    note: 'From above, please. That is how I know them.',
    who: 'Eudoxia Loft',
    ask: { by: 'show', wants: { area: HERE, rarity: 'rare' } },
    minutes: 3,
  },
  {
    id: 'da-bring',
    words: 'Bring {n} {x}',
    note: 'They burst when one lets go. It saves me the counting.',
    who: 'Ophelia Gramm',
    ask: { by: 'bring', fish: ['plumpdrop'], count: 4 },
    minutes: 3,
  },
  {
    id: 'da-stone',
    words: 'Take a stone to {x}',
    note: 'They looked thin to me yesterday. It is from the heart.',
    who: 'Prudence Ballast',
    ask: { by: 'meet', people: ['evander', 'lark', 'florian'] },
    minutes: 1.5,
  },
  {
    id: 'da-word',
    words: 'Tell {x} that the hook is good',
    note: 'It is a perfectly good hook. One cannot say it too often.',
    who: 'Hubert Barb',
    ask: { by: 'meet', people: ['aloysius', 'altus', 'cassius'] },
    minutes: 1.5,
  },
  {
    id: 'da-parcel',
    words: 'Take a parcel to {x}',
    note: 'I would drop it. It says THIS WAY UP, and I took it to heart.',
    who: 'Evander Drop',
    ask: { by: 'carry' },
    minutes: 0,
  },
];

type Asked = Omit<Favour, 'who'>;
export const DANGLES_FAVOURS: readonly Asked[] = [
  {
    id: 'fv-celestine-toast',
    person: 'celestine',
    words: 'Take cloud on toast to {x}',
    note: 'Quickly. It sinks in.',
    thanks: 'What did they say? "Light"? Ha. Eggs, I tell you.',
    ask: { by: 'meet', people: ['hubert', 'aloysius'] },
    minutes: 1.5,
  },
  {
    id: 'fv-lark-face',
    person: 'lark',
    words: 'Land {n} fish from {x}',
    note: 'And hold it up for a moment before you put it away.',
    thanks: 'Did it look? They all look. It never gets old.',
    ask: { by: 'catch', area: HERE, count: 3, waters: ['loose-cloud'] },
    minutes: 2,
  },
  {
    id: 'fv-stopover-wave',
    person: 'stopover',
    words: 'Wave to Stopover',
    note: 'I am practising. For the morning.',
    thanks: 'That was very moving. I shall do it like that. Tomorrow.',
    ask: { by: 'emote', emote: 'wave', person: 'stopover' },
    minutes: 1,
  },
];

// ---------------------------------------------------------------- who goes about

const look = (change: Partial<CharacterLook>): CharacterLook => ({
  ...LOOKS.starting,
  hat: 'none',
  back: 'none',
  ...change,
});
const on = (right: number, away: number): WalkerSpot => {
  const { x, z } = seen('first', right, away);
  return [x, z, Y];
};
const runs = (way: readonly WalkerSpot[], thing?: WalkerLeg['with']): WalkerLeg[] =>
  way.map((to) => ({ to, ...(thing && { with: thing }) }));

/** Five who go about First Bite, by the rules of `walkers.ts`. */
export const DANGLES_WALKERS: readonly Walker[] = [
  {
    // One hand on the hook whenever there is any to be had. It is a long way round.
    id: 'holds-the-hook',
    town: 'the-dangles',
    speed: 0.8,
    look: look({
      build: 'slim',
      hairStyle: 'short',
      hair: 0x8a8a90,
      face: 'moody',
      topStyle: 'raincoat',
      top: 0x5c7ca4,
      bottom: 0x2f3a52,
      shoeStyle: 'boots',
    }),
    day: [
      {
        from: 0,
        there: [on(-3, 0.6)],
        round: [
          ...runs([on(-2.2, -2.4), on(1.4, -3)]),
          { act: 'stand', seconds: 6, turn: 45 },
          ...runs([on(-2.2, -2.4), on(-3, 0.6)]),
          { act: 'look', seconds: 8, turn: 225 },
        ],
      },
    ],
  },
  {
    // Sweeps the cloud off the way up from the stage. It comes back.
    id: 'sweeps-cloud',
    town: 'the-dangles',
    speed: 0.9,
    look: look({
      build: 'round',
      hairStyle: 'bun',
      hair: 0xd8d4cc,
      face: 'smile',
      topStyle: 'tee',
      top: 0xd8483a,
      bottomStyle: 'longskirt',
      bottom: 0xf4ead0,
      shoeStyle: 'clogs',
    }),
    day: [
      { from: 0, there: [on(-7, -6.4)], away: true },
      {
        from: 6,
        there: [on(-3.6, -6.4), on(-1.2, -7.4)],
        with: 'broom',
        round: [
          { act: 'sweep', seconds: 12, turn: 45, with: 'broom' },
          ...runs([on(-1, -10)], 'broom'),
          { act: 'sweep', seconds: 14, turn: 90, with: 'broom' },
          ...runs([on(1.2, -11.6)], 'broom'),
          { act: 'look', seconds: 5, turn: 45, with: 'broom' },
          ...runs([on(-1.2, -7.4)], 'broom'),
        ],
      },
      { from: 20.5, there: [on(-3.6, -6.4), on(-7, -6.4)], with: 'broom', away: true },
    ],
  },
  {
    // Has a kite, and it hangs down. Runs all the same.
    id: 'kite-below',
    town: 'the-dangles',
    speed: 2.1,
    size: 0.66,
    look: look({
      build: 'slim',
      hairStyle: 'tufts',
      hair: 0xc8642c,
      face: 'grin',
      topStyle: 'tee',
      top: 0xffd84a,
      bottom: 0x3c8cac,
    }),
    day: [
      { from: 0, there: [on(9, -5.8)], away: true },
      {
        from: 8,
        there: [on(6, -5.6), on(6, -1.8)],
        round: [
          ...runs([on(5.6, 0.8), on(12, 3.6)]),
          { act: 'look', seconds: 7, turn: 100 },
          ...runs([on(5.6, 0.8), on(6, -1.8)]),
          { act: 'hop', seconds: 3, turn: 45 },
        ],
      },
      { from: 18.6, there: [on(6, -1.8), on(6, -5.6), on(9, -5.8)], away: true },
    ],
  },
  {
    // Carries stones for Prudence, one basket at a time, and is the only one here who never sways.
    id: 'carries-stones',
    town: 'the-dangles',
    speed: 0.6,
    spare: true,
    look: look({
      build: 'broad',
      hairStyle: 'short',
      hair: 0x2c2420,
      beard: 'full',
      face: 'calm',
      topStyle: 'tee',
      top: 0x6f7c8a,
      bottom: 0x3f2d26,
      shoeStyle: 'boots',
    }),
    day: [
      {
        from: 0,
        there: [on(-11.4, 1.4)],
        with: 'stones',
        round: [
          { act: 'lift', seconds: 8, turn: 300, with: 'stones' },
          ...runs([on(-7.6, 0.4), on(-4.6, -2.4)], 'stones'),
          { act: 'offer', seconds: 6, turn: 45, with: 'stones' },
          ...runs([on(-7.6, 0.4), on(-11.4, 1.4)], 'stones'),
        ],
      },
    ],
  },
  {
    // Stands at the back by night with a lamp, in case one of them should look down.
    id: 'lamp-for-them',
    town: 'the-dangles',
    speed: 0.8,
    spare: true,
    look: look({
      build: 'lean',
      hairStyle: 'long',
      hair: 0x4c2c1c,
      face: 'sleepy',
      topStyle: 'raincoat',
      top: 0x7a4f9a,
      bottom: 0x2c2440,
    }),
    day: [
      { from: 0, there: [on(10.6, 2.8)], rests: { act: 'look', turn: 225 } },
      { from: 5.5, there: [on(6, -1.8), on(6, -5.6), on(9, -5.8)], away: true },
      {
        from: 18.5,
        there: [on(6, -5.6), on(6, -1.8), on(10.6, 2.8)],
        rests: { act: 'look', turn: 225 },
      },
    ],
  },
];
