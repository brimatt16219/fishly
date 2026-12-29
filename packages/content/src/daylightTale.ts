import { DAYLIGHT } from './daylight.ts';
import { MINE_FLOOR } from './insides/daylightInsides.ts';
import { inRoom } from './insides/index.ts';
import { BRUSHWORK_AT } from './places/brushworkCove.ts';
import { onDaylight } from './places/oldDaylight/at.ts';
import { LEVEL } from './places/oldDaylight/shape.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from './types.ts';

/**
 * The people of Old Daylight who came after the first three (`daylightFolk.ts`), the tale
 * of the place, its errands, the deed for its rod and its secrets (task 5.69.4). The smiles
 * are the people's, never the beasts'. Every line must be true of the game, as in
 * `townsfolk.ts`.
 */
const { ground: Y, sand: SAND, shelf: HIGH } = LEVEL;

/** The hollow in the bank, the grass beside it where the egg lies, and the edge of the lake before it. */
const HOLLOW = DAYLIGHT.hollow;
const EGG_LIES = DAYLIGHT.egg;
const LAKE_EDGE = onDaylight(4.6, 18.2);
/** On the last grey sand, beside where the oldest stands in the surf. */
const BY_THE_SURF = onDaylight(57.2, 58);
/** Where the scholar of Brushwork Cove sees his one evening: on the grass, a little behind the bank. */
const HIS_EVENING = { ...onDaylight(1.4, 41.4), y: Y, turn: 180 } as const;

export const DAYLIGHT_MORE_FOLK: readonly Townsperson[] = [
  {
    // The keeper of the shrine. There is no shrine: there is a broom.
    id: 'honor',
    name: 'Honor Hush',
    role: 'Keeper of the ring',
    area: 'lanternquay',
    ...onDaylight(8.4, 36.4),
    y: Y,
    turn: 200,
    reach: 2.5,
    greeting: 'Softly. There.',
    lines: [
      'They are not worshipped. People ask me that. They are thanked. It takes about as long.',
      'Thirteen hollows, and I sweep them all. One of them never needs it, and I sweep it longest.',
      'When they breathe in, hold yours. When they let go, let go. It cannot be done wrong.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'Now. Go and stand.',
        line: 'The low hollow, on this side of the water. You need bring nothing. Nobody has ever brought anything.',
      },
      {
        when: { time: ['night'] },
        line: 'On a night like this I leave the lamps out. It would be like holding a candle up to somebody kind.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        line: 'It never blows out. I asked myself that for a year, in every storm. Now I only turn up my collar.',
      },
      {
        when: { done: 'the-thirteenth-place', days: 1 },
        line: 'I sweep thirteen, and now thirteen need it. There is down in the last one. I leave a little in.',
      },
    ],
  },
  {
    id: 'osgood',
    name: 'Osgood Brimley',
    role: 'Holds the hats',
    area: 'lanternquay',
    ...onDaylight(-22.4, 59.2),
    y: Y,
    turn: 40,
    reach: 2.4,
    greeting: 'May I take that?',
    lines: [
      'When twelve of them breathe out at once, no hat has ever stayed on. So somebody holds the hats.',
      'I have forty-one. Nine people live here. I do not ask. People come back for a hat, or they do not.',
      'One can tell a great deal about somebody from the inside of their hat. I never would.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'Hats! Hats, please!',
        line: 'You may keep yours, if you hold it. But then you will be holding a hat, and not your breath.',
      },
      {
        when: { weather: ['wind'] },
        line: 'This is only wind. One can hold on in wind. It is when it is WARM that you should let go of the brim.',
      },
      {
        when: { done: 'three-hats', days: 1 },
        line: 'The straw one has been fetched. She did not say who she was. She said that it smelt of ferns now.',
      },
    ],
  },
  {
    id: 'lavinia',
    name: 'Lavinia Shin',
    role: 'Painter',
    area: 'lanternquay',
    ...onDaylight(-7.2, 75.4),
    y: Y,
    turn: 200,
    reach: 2.4,
    greeting: 'Do not move! Oh. You.',
    pose: 'works',
    lines: [
      'I came to paint one. I began with the left front leg. That was twelve hundred paintings ago.',
      'People ask when I shall do the rest. I ask them whether they have LOOKED at the leg.',
      'It is never the same leg. It is always the same leg. I have sold none of them. I have offered none.',
    ],
    says: [
      {
        when: { time: ['dawn', 'dusk'] },
        greet: 'The LIGHT! Quick!',
        line: 'It goes up the leg from the foot. For as long as it takes to say so, the knee is gold. There. Gone.',
      },
      {
        when: { weather: ['rain', 'fog'] },
        line: 'I paint on. It runs. Four hundred and twelve to four hundred and thirty are mostly weather.',
      },
      {
        when: { done: 'one-leg-more', days: 1 },
        line: 'I have hung the twelve hundred and first the other way about, so that it can see the others.',
      },
    ],
  },
  {
    id: 'gwendolen',
    name: 'Gwendolen Down',
    role: 'Nurse of eggs',
    area: 'lanternquay',
    ...onDaylight(-5.6, 38.6),
    y: Y,
    turn: 160,
    reach: 2.4,
    greeting: 'Warm hands? Show me.',
    lines: [
      'You turn them a quarter in the morning and a quarter at night. You do not tell them which quarter.',
      'The nests are in the deep of the ferns, on the left. They do sit on them. I only see to the draughts.',
      'I sing to them. It does nothing at all. I have tried it without, and that did nothing either.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'The light does it, not I. On a full night I can take my shawl off. I put it over the smallest.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Each has a wing over it by now, or a chin. Go and see, if you like. Then come away again, quietly.',
      },
      {
        when: { done: 'the-thirteenth-place' },
        line: 'It eats ferns. It eats everything, but it LOOKS for ferns. I have let my shawl go. It was a good shawl.',
      },
    ],
  },
  {
    // Who has the amber, and what is made of it.
    id: 'cornelius',
    name: 'Cornelius Setting',
    role: 'Amber and rods',
    area: 'lanternquay',
    ...onDaylight(20.4, 70.6),
    y: Y,
    turn: 0,
    reach: 2.4,
    greeting: 'Hold it to the light.',
    lines: [
      'It drips through the roof of the old mine, the light, and sets. I pick up what falls. I break nothing off.',
      'Each jar is one year. This one is from before there were jars. I had to put it into a jar afterwards.',
      'The bent one stays where you leave it. The fly is a real one. It has been about to land for a long time.',
    ],
    says: [
      {
        when: { rod: 'amberline-rod' },
        line: 'It is warm, is it not? People think that it is their hand. Put it down, and pick it up tomorrow.',
      },
      {
        when: { time: ['dusk'] },
        line: 'I put the lids on for the ring. Otherwise they all glow at once, and it looks like showing off.',
      },
      {
        when: { carrying: { special: 'coat' } },
        line: 'Somebody has a fish with a coat on. If it should ever be amber, look right through it. There is more.',
      },
    ],
  },
  {
    // No longer than a hand. She has the surveyor's other hat, on a stick, and counts herself.
    id: 'greatness',
    name: 'Her Greatness',
    role: 'Flyer, a hand long',
    area: 'lanternquay',
    ...onDaylight(14.4, 46.8),
    y: Y,
    turn: 10,
    reach: 1.9,
    neck: 1.12,
    greeting: 'Down here. Lower.',
    lines: [
      'There are THIRTEEN of us. He always says twelve. He counts from the ground up, and stops too early.',
      'I have been flown over by the others, and I can tell you: from above, everybody is about my size.',
      'I do not carry passengers. I have been asked. By a beetle. I said that I would have to think about it.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'Is my place free?',
        line: 'I breathe on it too. From here. Look at the lake, about the middle. That small bright bit is mine.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'I am not holding on. I am holding the hat DOWN. It would be lost without me. So would he.',
      },
      {
        when: { done: 'and-one-more', days: 1 },
        line: 'It is on the first page! THIRTEEN! He wrote it in pencil, but he pressed quite hard!',
      },
    ],
  },
];

export const DAYLIGHT_QUESTS: readonly Quest[] = [
  {
    id: 'the-thirteenth-place',
    name: 'The Thirteenth Place',
    kind: 'main',
    giver: 'hannibal',
    needs: { level: 140, visited: 'old-daylight' },
    soon: 'There is something in the bank that I have never written down. Come back when you have seen more of the sea.',
    ask: [
      'Come and look at something. No, not up. Everybody looks up. There, in the bank, on this side of the lake.',
      'Thirteen hollows, trodden by feet. I have written down twelve beasts. In forty years I have not asked.',
      'I am a surveyor. I measure what is there. What would you make of one that is not?',
    ],
    replies: [
      {
        say: 'Why have you never asked?',
        answer:
          'Because then I should have had to leave the first page. And because I was afraid of the answer.',
      },
      {
        say: 'Perhaps you miscounted?',
        answer:
          'Thirteen, eleven hundred times. I should have been so glad to get fourteen, just once.',
      },
    ],
    no: 'No. Quite. It has waited for a while. So have I. Neither of us is in the way.',
    off: 'Mind the edge! It is deep!',
    steps: [
      {
        goal: 'Stand in the thirteenth hollow in the evening',
        waiting:
          'When the light goes down, at about seven. The low hollow, on this side of the lake. Stay until it is over.',
        task: { by: 'ring', count: 1, ever: true },
      },
      {
        goal: 'Ask Honor Hush whose place it was',
        waiting:
          'It went out as far as the first stone tree? I saw it from here. Tell Honor. She sweeps it.',
        task: {
          by: 'talk',
          person: 'honor',
          lines: [
            'You stood in it, and it was full. I had to sit down on my broom. It has not gone so far in my time.',
            'Somebody stood there once. She went, and the others left it free. They do not close up. Look at them.',
            'There is a door in the cliff behind the lake, where the light drips through and sets. Go to the end.',
          ],
        },
      },
      {
        goal: 'Go to the last wall of the Honey Mine',
        waiting:
          'Behind the lake, at the foot of the cliff. Two posts and a lamp. Go right to the end of it.',
        task: {
          by: 'find',
          label: 'Hold up your light',
          reach: 2.4,
          spots: [{ id: 'last-wall', ...inRoom('last-wall', 0, -3.2), y: MINE_FLOOR }],
          reads: [
            'You hold the light up, and it goes in, and in. Somebody is standing there. All of her.',
            'She is as tall as the oldest. Her head is not towards the lake. She was looking out, and calling.',
            'The late ones, out in the grey. She had gone to fetch them in. She had got as far as this.',
          ],
        },
      },
      {
        goal: 'See what lies at her feet',
        waiting: 'And beside her? You did look? You looked UP, did you not. Everybody does.',
        task: {
          by: 'find',
          label: 'Pick it up',
          model: 'day-egg',
          reach: 1.7,
          spots: [{ id: 'cold-egg', ...inRoom('last-wall', 2.7, -2.4), y: MINE_FLOOR, turn: 30 }],
          reads: [
            'An egg, as large as your two arms can hold. It is not of stone. It is only very cold.',
            'As you lift it something in it moves over, as one does for somebody who is getting in.',
          ],
        },
      },
      {
        goal: 'Show Gwendolen Down the egg',
        waiting:
          'An EGG? Do not give it to me! I shall drop it! I shall MEASURE it! Take it to Gwendolen!',
        task: {
          by: 'talk',
          person: 'gwendolen',
          lines: [
            'Give it here. No, do not. You are warmer. Oh, you poor cold thing. You have been waiting for a lift.',
            'I can turn it, and I can sing. It wants more than that. It wants what all the others had.',
            'Lay it in the grass by the empty place, close to the water. Then stand there. Three evenings, I should say.',
          ],
        },
      },
      {
        goal: 'Lay the egg beside the thirteenth hollow',
        waiting:
          'In the grass, on the left of the hollow. Not IN it. One of them might be polite and step aside.',
        task: {
          by: 'find',
          label: 'Lay it in the grass',
          reach: 2.2,
          spots: [{ id: 'egg-in-grass', ...EGG_LIES, y: Y, turn: 20 }],
          reads: [
            'You lay it down. Gwendolen puts her shawl round it. From the camp somebody brings you a mug of tea.',
            '"I shall take that," says Osgood, and holds out his hand for your hat, whether you have one on or not.',
          ],
        },
      },
      {
        goal: 'Breathe with the ring on three evenings',
        waiting:
          'Any three. It is an egg, it has no diary. Osgood has your hat. There will be tea.',
        task: { by: 'ring', count: 3 },
      },
      {
        goal: 'Ask Honor about the one that looks away',
        waiting:
          'Three. Gwendolen says that it kicks. And have you seen Old Gable? It never looks at the egg. It looks out.',
        task: {
          by: 'talk',
          person: 'honor',
          lines: [
            'You have noticed. Eleven look at the light. The oldest has always stood the other way about.',
            'Every night it goes down to the sea, as far as the last grey sand. There it stops, one step short.',
            'It would like to see what has become of the world, I think. And it would have to leave the light behind.',
            'Unless somebody carried some. Take a lamp to the edge of the lake. You need not ask it. It lets you.',
          ],
        },
      },
      {
        goal: 'Fill a lamp at the edge of the lake',
        waiting:
          'At the water, by the hollow. There is a lamp there for it. Honor has thought of everything.',
        task: {
          by: 'find',
          label: 'Fill the lamp',
          model: 'day-lake-lamp',
          reach: 2.2,
          spots: [{ id: 'lamp-at-lake', ...LAKE_EDGE, y: Y, turn: 0 }],
          reads: [
            'You dip it in. It comes out full and does not spill. It weighs nothing, and is warm through the glass.',
            'Some way off a head as large as a boat has turned. It is not looking at you. It is looking at the lamp.',
          ],
        },
      },
      {
        goal: 'Walk to the sea beside Old Gable, by night',
        waiting:
          'When the ring is over, before it leaves: be at its side. It goes slowly. Stay near, and stay until it stands.',
        task: { by: 'walk' },
      },
      {
        goal: 'Stand by it for a while',
        waiting:
          'Do not come back yet! It is OUT there! I can see it from here! Go and stand with it!',
        task: {
          by: 'still',
          ...BY_THE_SURF,
          reach: 6,
          seconds: 20,
          time: ['night', 'dawn'],
          reads: [
            'Out here there is only the surf. It is very dark, and it is not all dark. Far off somebody is lighting a lamp.',
            'It goes round. It comes back. So there is a world, and somebody is keeping a light in it.',
            'You stand there for a long time. Then something very large lets out its breath, as one does on a doorstep.',
          ],
        },
      },
      {
        goal: 'Go back to the egg',
        waiting:
          'Green, all the way down to the sand! And Gwendolen wants you. At once. She did not whisper.',
        task: {
          by: 'find',
          label: 'Look under the shawl',
          reach: 2.2,
          spots: [{ id: 'egg-opens', ...EGG_LIES, y: Y, turn: 20 }],
          reads: [
            'There is a hole in it. In the hole there is an eye, and the eye has seen you.',
            'It takes a while. Nobody helps, and everybody is there. Then the shawl gets up, and falls over, and gets up.',
          ],
        },
      },
      {
        goal: 'Be there when the ring is full once more',
        waiting:
          'It is no higher than my knee. I have measured my knee. You will want to be there this evening. In the hollow.',
        task: { by: 'ring', count: 1 },
      },
      {
        goal: 'Tell Hannibal Chayne how many there are',
        task: {
          by: 'talk',
          person: 'hannibal',
          lines: [
            'I saw. They moved up. After all this time they moved up a little on both sides, and made room for one more.',
            'So there is a place for you in the hollow as well, whenever you like. It is a wide hollow.',
            '(He turns over the first page. The next one is empty. He looks at it for some time, and is very happy.)',
          ],
        },
      },
    ],
    prize: { coins: 70_000, xp: 60_000, rod: 'elder-rod' },
  },
  {
    id: 'one-leg-more',
    name: 'One Leg More',
    kind: 'chain',
    giver: 'lavinia',
    needs: { visited: 'old-daylight' },
    ask: [
      'Twelve hundred. This morning I put the last one with the others, and I thought: something is missing.',
      'It is not the beast. I know what you were going to say. It is that it stands so WELL. Nobody else can.',
      'I want to paint one that does not know how to stand. Have you got a minute? And a left leg?',
    ],
    steps: [
      {
        goal: 'Wash the brushes in the grey pool',
        waiting:
          'In the GREY pool, out beyond the line. In the lake they would come out cleaner than I like.',
        task: {
          by: 'find',
          label: 'Wash the brushes',
          reach: 3,
          spots: [{ id: 'grey-pool', ...onDaylight(73, 17), y: Y }],
          reads: [
            'Twelve hundred paintings come out of them, all of one brown. The pool is a leg now, for a little while.',
          ],
        },
      },
      {
        goal: 'Stand for Lavinia, and do not move',
        waiting:
          'Here, before the easel. Like one who has been there for ever. No. Like one who has NOT.',
        task: {
          by: 'still',
          ...onDaylight(-9.8, 77.2),
          reach: 2.4,
          seconds: 25,
          reads: [
            '"Weight on the other one," says Lavinia. "Other one. Yours. Good. Oh, look at that. It has a KNEE."',
            'It takes as long as a kettle. Your foot goes to sleep, and she says that this is the best part.',
          ],
        },
      },
      {
        goal: 'Ask her whether one may look',
        task: {
          by: 'talk',
          person: 'lavinia',
          lines: [
            'There. That is you. That is as much of you as I shall ever need.',
            'It leans. Do you see? It is just about to go somewhere. Twelve hundred of them, and not one was about to.',
            'I may do another. Not today. One does not want to become known for people.',
          ],
        },
      },
    ],
    prize: { coins: 16_000, xp: 14_000, bait: { id: 'amber-fly', count: 15 } },
  },
  {
    id: 'a-quieter-kettle',
    name: 'A Quieter Kettle',
    kind: 'errand',
    giver: 'mabel',
    ask: [
      'It has begun to sing, dear. The red one. Only a little, at the very end. But all twelve turn round.',
      'I snatch it off before it can. That is no life, for me or for a kettle. It wants something on its spout.',
      'Osgood has a hat that nobody has asked for since I came. Would you? I cannot leave it alone with the fire.',
    ],
    steps: [
      {
        goal: 'Ask Osgood Brimley for a hat',
        waiting:
          'He is before the third tent, dear, with the hats. The brown felt one. He knows which.',
        task: {
          by: 'talk',
          person: 'osgood',
          lines: [
            'For a kettle. (He is quiet for a moment.) It has a very good head, that kettle. I have often thought so.',
            'This one. It was left on a wet evening, and nobody came. It is a kind hat. Pull it well down.',
          ],
        },
      },
      {
        goal: 'Put it on the kettle',
        waiting:
          'Is it on? Do not burn yourself. Put it on as you would for a child, and tuck in the spout.',
        task: {
          by: 'find',
          label: 'Put the hat on',
          leaves: 'day-kettle-hat',
          reach: 2.4,
          spots: [{ id: 'on-the-kettle', ...onDaylight(6.8, 59.4), y: Y, turn: 20 }],
          reads: [
            'You pull it well down. The kettle comes to the boil, and draws breath, and says: "Mf."',
            'Out by the lake something the size of a house goes on eating.',
          ],
        },
      },
      {
        goal: 'Tell Mabel Canvas what it says now',
        task: {
          by: 'talk',
          person: 'mabel',
          lines: [
            '"Mf"? Is that all? Oh, that is a weight off my ears.',
            'I shall say good morning to it. One does, once they have a hat on.',
          ],
        },
      },
    ],
    prize: { coins: 4_000, xp: 6_000 },
  },
  {
    id: 'three-hats',
    name: 'Three Hats',
    kind: 'errand',
    giver: 'osgood',
    ask: [
      'Forty-one, I tell people. It is thirty-eight. There. Now somebody knows.',
      'Three went last week, when they breathed out. I had my arms full. I saw them go, and could not wave.',
      'They will be out in the grey, among the stone. A hat goes as far as the warm wind does, and lies down.',
    ],
    steps: [
      {
        goal: 'Find the three hats in the stone wood',
        waiting:
          'On the left of the camp, out in the grey. Straw, felt, and one with a feather. Do not wear them.',
        task: {
          by: 'find',
          label: 'Pick up the hat',
          model: 'day-hat',
          reach: 2.2,
          spots: [
            {
              id: 'straw',
              ...onDaylight(-47.6, 66.4),
              y: Y,
              turn: 30,
              tells: ['Straw. It smells of ferns.'],
            },
            {
              id: 'felt',
              ...onDaylight(-69.9, 50.8),
              y: Y,
              turn: 140,
              tells: ['Felt. There is a name in it, and it is "Hat".'],
            },
            {
              id: 'feather',
              ...onDaylight(-88.6, 41.4),
              y: Y,
              turn: 250,
              tells: [
                'The feather is as long as your arm. Nobody has made up their mind about that feather.',
              ],
            },
          ],
        },
      },
      {
        goal: 'Bring them to Osgood Brimley',
        task: {
          by: 'talk',
          person: 'osgood',
          lines: [
            'All three. Give me the straw one first. She worries.',
            'Forty-one. (He counts them again, under his breath, and it comes out right.) Now I can say it aloud.',
          ],
        },
      },
    ],
    prize: { coins: 5_000, xp: 6_500 },
  },
  {
    id: 'and-one-more',
    name: 'And One More',
    kind: 'errand',
    giver: 'greatness',
    ask: [
      'He has written "twelve". I have sat on that hat for nine years and read it over his shoulder. TWELVE.',
      'I have told him. He says: yes, yes, and gives me a crumb. A crumb! As if one could be bought! It was good.',
      'He would listen to you. You are large. Say that he has to measure everybody. EVERYBODY.',
    ],
    steps: [
      {
        goal: 'Tell Hannibal Chayne that one is missing',
        waiting:
          'He is right THERE. Under the other hat. Speak up, he is a little deaf in the feet.',
        task: {
          by: 'talk',
          person: 'hannibal',
          lines: [
            'One missing? From the twelve? My dear friend. Who says so? ... Ah. I see. Does she.',
            'I have never measured her. That is true. It is also a mistake, in a survey. Hold the end of this.',
            'Four and a half inches. With the crest. Tell her: with the crest.',
          ],
        },
      },
      {
        goal: 'Tell her how large she is',
        task: {
          by: 'talk',
          person: 'greatness',
          lines: [
            'FOUR and a HALF! With the CREST! (She has to sit down. She is sitting already. She sits down again.)',
            'I knew. I always knew. But it is another thing to have it from a surveyor.',
          ],
        },
      },
    ],
    prize: { coins: 3_500, xp: 5_000 },
  },
  {
    // The scholar's one evening. He has had their bones for a lifetime, and has never seen one.
    id: 'of-this-year',
    name: 'Of This Year',
    kind: 'errand',
    giver: 'gwendolen',
    needs: { visited: 'old-daylight' },
    ask: [
      'This was in the ferns by the nests. A tooth. A small one. They lose them, you know, and grow the next.',
      'There is a man on Brushwork Cove who digs for those. He writes to Hannibal. He thinks that they are all old.',
      'Would you take it to him? Do not explain. Let him hold it. It is still quite clean.',
    ],
    replies: [
      { say: 'Whose is it?', answer: 'Somebody who is eating very carefully this week.' },
      {
        say: 'Has he never been here?',
        answer:
          'He says that he would not like to intrude. On whom, I asked. He did not write back.',
      },
    ],
    no: 'Then I shall keep it in my apron. It is no weight. It is about as heavy as a spoon.',
    steps: [
      {
        goal: 'Bring the tooth to Sedgewick Thrimble',
        waiting:
          'On Brushwork Cove, behind the long table. The careful one. Wait until he sits down.',
        task: {
          by: 'talk',
          person: 'sedgewick-thrimble',
          lines: [
            'A tooth. Very fine. Who has cleaned it? There is no chalk in it at all. There is not even ...',
            '(He turns it over. He holds it to his ear, and then to his cheek.) This is of this year.',
            'I have a hat somewhere. I should like to go there. Only for the one evening. Would you ask your boat?',
          ],
        },
      },
      {
        goal: 'Take Sedgewick Thrimble along by boat',
        waiting: 'He is on the beach of his cove, by the jetty, with his hat on.',
        task: {
          by: 'ride',
          person: 'sedgewick-thrimble',
          from: { x: BRUSHWORK_AT.x + 3.4, y: 0.6, z: BRUSHWORK_AT.z + 11.4, turn: 20 },
          to: { ...onDaylight(2, 101), reach: 16 },
          aboard: 'Take Sedgewick Thrimble to Old Daylight',
          fast: 'Softly! There is a ... no. There is only me. Do go on.',
          says: [
            {
              at: 0.02,
              line: 'I have brought a brush. I do not know what for. One feels undressed without a brush.',
            },
            {
              at: 0.3,
              line: 'I gave one of them five legs once. In a paper. I do hope that nobody there has read it.',
            },
            {
              at: 0.6,
              line: 'I always thought that they would be the colour of chalk. Is that not silly? They were never chalk.',
            },
            {
              at: 0.88,
              line: 'It is going grey. And there, in the middle, is it not. Somebody has left a lamp on.',
            },
          ],
          reads: [
            'He climbs out, and stops. In the sand before the jetty is a footprint. He walks all the way round it.',
          ],
        },
      },
      {
        goal: 'Keep still beside him at dusk',
        waiting:
          'He is on the grass before the lake, dear, with his hat in his hands. Go and stand by him.',
        stands: [{ person: 'sedgewick-thrimble', ...HIS_EVENING }],
        task: {
          by: 'still',
          x: HIS_EVENING.x,
          z: HIS_EVENING.z,
          reach: 3.2,
          seconds: 20,
          time: ['dusk'],
          reads: [
            'The ground shakes a little. You wait for him to say something. He has opened his mouth for it.',
            'He does not say anything. After a while he puts the brush away, in the pocket farthest down.',
          ],
        },
      },
      {
        goal: 'Look in on Sedgewick Thrimble at home',
        waiting:
          'Somebody took him back over. He thanked them, I am told, by shaking hands with the boat.',
        task: {
          by: 'talk',
          person: 'sedgewick-thrimble',
          lines: [
            '(He says nothing. He goes along the long table, as far as the neck, and stands before it.)',
            '(He takes one bone, and turns it round, and lays it down a finger farther to the left.)',
            '(Then he pushes something over to you, sits down, and looks at it until his tea is cold.)',
          ],
        },
      },
    ],
    prize: { coins: 6_000, xp: 8_000, bait: { id: 'amber-fly', count: 8 } },
  },
];

/** The deed for Amberline, which stands with the others in `deeds.ts`. */
export const AMBERLINE_DEED: Quest = {
  id: 'the-last-piece',
  name: 'The Last Piece',
  kind: 'deed',
  opens: 'amberline-rod',
  stands: { ...onDaylight(23.2, 72), y: Y, turn: -30 },
  giver: 'cornelius',
  needs: { level: 150, visited: 'old-daylight' },
  ask: [
    'It is nearly done. From the grip to here one piece fits the next. Then there is a gap, as wide as a thumb.',
    'I have tried every jar. It wants a piece that nobody has yet. It drips where they breathe, in its own time.',
    'Seven evenings in the empty place, I should say, all told. If you have stood there before, that counts.',
  ],
  replies: [
    {
      say: 'Do they have to be in a row?',
      answer:
        'In a row? What for? Nothing here has been in a row since the beginning of the world.',
    },
    {
      say: 'Can a friend stand there with me?',
      answer:
        'As many as you like. It is a wide hollow. But each of you has evenings of their own.',
    },
  ],
  no: 'Then not. The gap is a nice gap. I have grown quite used to looking through it.',
  off: 'Any evening! It does not go off!',
  steps: [
    {
      goal: 'Stand in the ring on seven evenings in all',
      waiting:
        'Seven, all told. They do not run out, and nobody counts but you. And I. And they, I suppose.',
      task: { by: 'ring', count: 7, ever: true },
    },
    {
      goal: 'Look what is lying in the hollow',
      waiting:
        'It will be where you stood. It is not large. It looks like a drop that has thought better of it.',
      task: {
        by: 'find',
        label: 'Pick it up',
        model: 'day-amber-drop',
        reach: 2.4,
        spots: [{ id: 'last-drop', x: HOLLOW.x, z: HOLLOW.z, y: Y, turn: 0 }],
        reads: [
          'A drop of amber as wide as your thumb, still warm. There is something in it, very small and quite plain.',
          'It is the ring. Twelve of them, and on the near side, between two, somebody with their hands at their sides.',
        ],
      },
    },
    {
      goal: 'Take it to Cornelius Setting',
      task: {
        by: 'talk',
        person: 'cornelius',
        lines: [
          '(He does not use glue. He holds it to the gap and waits, and there is no gap.)',
          'Do not look for yourself in it when you fish. You are there. You were holding your breath.',
          'It has a price, now that it is whole. I am sorry. The jars do not pay for themselves.',
        ],
      },
    },
  ],
  prize: { coins: 8_000, xp: 16_000 },
};

export const DAYLIGHT_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'a-stone-mouthful',
    island: 'old-daylight',
    name: 'A stone mouthful',
    hint: 'One who came too late still has its supper in its mouth.',
    label: 'Breathe on the fern',
    ...onDaylight(-98.4, 48.4),
    y: Y,
    reach: 2.6,
    lines: [
      'It lay down with its head towards the light, and it had a fern in its mouth. Both are stone.',
      'You breathe on it, not very hard. One leaf of it is green. You did not think that it would be.',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
  {
    id: 'one-going-out',
    island: 'old-daylight',
    name: 'One going out',
    hint: 'All tracks here come in. Look at the sand by the bay.',
    label: 'Look at the footprint',
    ...onDaylight(55.6, 63.4),
    y: SAND,
    reach: 2.2,
    lines: [
      'A footprint as large as a table, pressed deep, and older than the sand that is in it.',
      'Every other one on this island comes in from the sea. This one is going out, and it was in a hurry.',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
  {
    id: 'not-a-leg',
    island: 'old-daylight',
    name: 'Not a leg',
    hint: 'There is one canvas in the camp that is turned to the wall.',
    label: 'Turn it round',
    ...onDaylight(-15.6, 74.6),
    y: Y,
    reach: 1.9,
    lines: [
      'Behind her tent stands one canvas with its face to the cloth. It is not a leg.',
      'It is an eye, as large as the canvas, and in the eye, very small, somebody with a brush, looking up.',
      'You turn it back. She has written on the frame: NOT FINISHED. It is, though.',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
  {
    id: 'thirteen-pegs',
    island: 'old-daylight',
    name: 'Thirteen pegs',
    hint: 'Six tents, and every one has twelve pegs. Count again.',
    label: 'Count the pegs',
    ...onDaylight(-14.6, 52.4),
    y: Y,
    reach: 2,
    lines: [
      'Twelve pegs, as every tent here has. And one more, that holds nothing, with a bit of red wool round it.',
      'Mabel puts it in each spring. "One never knows, dear," she says, "who might still be coming."',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
  {
    id: 'where-greatness-sleeps',
    island: 'old-daylight',
    name: 'Where greatness sleeps',
    hint: 'High up, somebody has a nest the size of a cup.',
    label: 'Look into the cup',
    ...onDaylight(1.8, -40.4),
    y: HIGH,
    reach: 2,
    lines: [
      'On the ledge, between two nests as large as rooms, stands a teacup. It is lined with grey wool.',
      'In it is one crumb, being kept. And from here one looks down on everybody, just as she says.',
    ],
    prize: { coins: 5_000, xp: 6_000 },
  },
  {
    id: 'all-in-one-line',
    island: 'old-daylight',
    name: 'All in one line',
    hint: 'Out in the stone wood, at night, with your back to the sea.',
    label: 'Look towards the lake',
    ...onDaylight(-109.4, 38.6),
    y: Y,
    reach: 2.6,
    hours: {
      from: 20.4,
      to: 24,
      else: 'Grey stone, lying about, no two of them alike. There is nothing to it. Not now.',
    },
    lines: [
      'With the light behind them the stone ones have edges, and from here every edge meets the next.',
      'They are not lying about. They were walking one behind another, the small ones in the middle.',
      'The first of them is only forty steps from where it is green.',
    ],
    prize: { coins: 6_000, xp: 8_000 },
  },
];

export const DAYLIGHT_TITLES: readonly Title[] = [
  { id: 'made-room', name: 'Made Room', earn: { by: 'quest', quest: 'the-thirteenth-place' } },
  { id: 'daylit', name: 'Daylit', earn: { by: 'page', area: 'old-daylight' } },
];
