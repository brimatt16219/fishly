import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { LEVEL, onRosewater, SPOTS } from './rosewater/at.ts';
import { ROSES, SHOP } from './rosewater/town.ts';

/**
 * The people of Rosewater and what they want (task 5.137). Every evening the room of rose glass
 * at the top of the Evenglass is lit, and its light lies on all the canals. The tale is about
 * that light: the glass has been washed pale, and it takes something of each of the three old
 * quarters to make it rose again.
 */
const { quay: Y, square: LOW } = LEVEL;
const EVENING = ['dusk', 'night'] as const;
const { tower, fountain } = SPOTS;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const by = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...onRosewater(x, z),
});

const TALE = 'a-light-for-the-canals';
const SECRET = 'what-the-water-shows';
const DANCE = 'the-other-ball';
const GUN = 'the-evening-gun';
/** The spot on the Mirror Square from where both halves of the tower are seen. */
const MIRROR = { x: fountain.x + 5, z: fountain.z + 9 } as const;
/** The middle of the Halfmoon Bridge, and how high one stands there. */
const BRIDGE = { x: 2, z: 34.5, y: 5 } as const;
export const ROSE_FOLK: readonly Townsperson[] = [
  by(-10.8, 82, {
    id: 'jessamy',
    name: 'Jessamy Wake',
    role: 'Boats and good advice',
    y: Y,
    turn: 20,
    reach: 2.4,
    greeting: 'Welcome to Rosewater!',
    lines: [
      'Walk where there is stone, and row where there is none. You cannot get lost. You can only get there later.',
      'The Halfmoon Bridge lets any mast by. Under the others you want a small boat, and a small hat.',
      'The Grand Canal goes round to the east. The quiet ones go everywhere else, and take their time about it.',
      'Come back at dusk, if you can. We have been looking at it all our lives, and we still stop rowing.',
    ],
    says: [
      {
        when: { time: ['dusk', 'night'] },
        greet: 'Look up. Now look down.',
        line: 'People ask which is the better one, the city up here or the one below. I say: whichever is not raining.',
      },
      {
        when: { weather: ['rain'] },
        line: 'In the rain the lower city goes out, all of it. It comes back. It has never once been late.',
      },
      {
        when: { done: TALE },
        line: 'I can see my own oars again after dark, and they are pink. I would not say so to the other boats.',
      },
    ],
  }),
  by(-30.8, -41.4, {
    id: 'ambrosine',
    name: 'Ambrosine Vesper',
    role: 'Keeper of the Evenglass',
    y: Y,
    turn: 55,
    reach: 2.5,
    greeting: 'You can hear it hum.',
    lines: [
      'Two hundred and eleven steps, one lamp, forty panes of rose glass. I count them every evening. It is company.',
      'The lamp is quite an ordinary one. It is the glass that does it, and then the water does it again.',
      'It was lit so that the boats would find their way home. They know the way by now. We light it all the same.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'Hush. Now.',
        line: 'There. Every window on the canal has gone quiet. It lasts for about as long as a held breath.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        line: 'In a storm I sit up with it. Not that it needs me. But one does not leave a light alone in a storm.',
      },
      {
        when: { done: TALE },
        greet: 'Forty out of forty.',
        line: 'Last night somebody rowed round the square three times, only to be in it. I put a little more oil in.',
      },
    ],
  }),
  by(31.8, 3, {
    id: 'corisande',
    name: 'Corisande Blow',
    role: 'Glass, and fish too',
    y: Y,
    turn: 10,
    reach: 2.6,
    greeting: 'Mind your sleeve, it is hot.',
    lines: [
      'Everything here was sand this morning. It is the same with people, only slower.',
      'I buy fish as well. They have the best colours in the city, and they never tell one how it is done.',
      'My grandmother made the panes of the Evenglass. She wrote down how. She did not write down where she put it.',
    ],
    says: [
      {
        when: { carrying: { special: 'any' } },
        line: 'Hold that one up to the light. No, higher. I could work for a year and not get that green.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain on the arcade and a fire inside. If anybody asks, I am far too busy to go home.',
      },
      {
        when: { done: TALE },
        line: 'I go and look at my pane every evening. One should not have a favourite. It is the third from the left.',
      },
    ],
  }),
  by(-22.6, -82.6, {
    id: 'philomel',
    name: 'Philomel Arbour',
    role: 'Gardens with a tide',
    y: Y,
    turn: 40,
    reach: 2.4,
    pose: 'works',
    greeting: 'Smell that. Go on.',
    lines: [
      'Three gardens, and I row from one to the next with the cuttings. The roses think that it is a grand tour.',
      'The wisteria was planted on the day that the first bridge was finished. They still lean on each other.',
      'Lilies will not be told where to grow. I put them there, and by morning they are here. I have stopped arguing.',
    ],
    says: [
      {
        when: { season: ['spring'] },
        line: 'In spring I hardly sleep. One of them might open, and I should have missed it.',
      },
      {
        when: { time: ['night'] },
        line: 'The white ones are for the night. Somebody has to be awake with the moths.',
      },
      {
        when: { done: SECRET },
        line: 'You have found my roses? I cut one every evening and let it go from the steps. They do get about.',
      },
    ],
  }),
  by(-1.6, -19.4, {
    id: 'coralie',
    name: 'Coralie Ripple',
    role: 'Upside down, eight',
    y: LOW,
    turn: 30,
    reach: 2.2,
    neck: 0.92,
    greeting: 'You are upside down!',
    lines: [
      'The girl down there has the same boots as me. I asked where she got them. She asked first.',
      'If you stand very still, you can see her tower. It is just like ours. She says that ours is the other one.',
      'I may play here as long as it does not go over my boots. It never has. It is a very polite sea.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'There is a window lit in the tower down there. Up here it is dark, that one. I counted. I counted twice!',
      },
      {
        when: { weather: ['rain'] },
        line: 'She goes to pieces when it rains. I wait. She always puts herself together again.',
      },
      {
        when: { done: DANCE },
        greet: 'I saw you dancing!',
        line: 'Both of you. She was better. Do not be sad, she has had more practice.',
      },
    ],
  }),
  by(33, 77.6, {
    id: 'hector',
    name: 'Hector Boom',
    role: 'Fires the evening gun',
    y: Y,
    turn: 25,
    reach: 2.4,
    greeting: 'Stand a little to the left.',
    lines: [
      'One shot at dusk, so that everybody looks up in time for the light. Forty years, and never a ball in it.',
      'It is quite a small gun. It has a big heart. I polish it with lemon.',
      'A gun ought to say something kind, and say it once. Then one goes in to supper.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'WHAT?',
        line: 'You have just missed it! Or you have not, and it is my ears. Either way: a very good evening.',
      },
      {
        when: { done: GUN },
        line: 'Sprats! Across the whole canal! I laughed so much that I had to sit down on the powder. It was quite safe.',
      },
    ],
  }),
];

/** Before Corisande Blow's counter, and the glass that hangs beside it. */
export const ROSE_COUNTER = onRosewater(SHOP.door.x, SHOP.door.z + 0.6);
export const ROSE_MIRROR = onRosewater(SHOP.x - 5, SHOP.door.z + 0.4);

/** The tale of the city: a light washed pale, and what it takes to make it rose again. */
const A_LIGHT_FOR_THE_CANALS: Quest = {
  id: TALE,
  name: 'A Light for the Canals',
  kind: 'chain',
  giver: 'ambrosine',
  needs: { level: 60 },
  soon: 'Come up and see me when you have been about the sea a little longer. It is a long stair for a short talk.',
  ask: [
    'Look at the third pane from the left. It has gone clear. The wind has washed the rose out of it.',
    'It is only one of forty. But there is a white stripe on the water now. Would you help me mend it?',
  ],
  replies: [
    {
      say: 'Would anybody notice?',
      answer: 'They have all noticed. They are too kind to say so. They row round it.',
    },
    {
      say: 'Who made the glass?',
      answer: "Corisande's grandmother. She made forty, and then she said that it was enough.",
    },
  ],
  no: 'Then I shall turn the lamp a little, so that the stripe falls on the garden. Roses do not mind.',
  steps: [
    {
      goal: 'Ask Corisande Blow for a pane of rose glass',
      waiting: 'Under the arcade on the Orange Quays, across the water. One sees the fire.',
      task: {
        by: 'talk',
        person: 'corisande',
        lines: [
          'One of HERS? I have looked for that recipe since I was twelve. (She takes down a very old glass jar.)',
          'It is in here. It was always in here. Everybody thought that it was a label. "White sand of the first ledge."',
          '"Something that has the evening in it. And ask the lamplighter for the flame." That is all? THAT is all?',
        ],
        replies: [
          {
            say: 'Which lamplighter?',
            answer: 'There was only ever one. He went along Ebb Street with a long pole.',
          },
          {
            say: 'Why not write down where?',
            answer: 'She did. On the jar. She must have thought that we would dust.',
          },
        ],
      },
    },
    {
      goal: 'Take white sand from the edge of the Lowering',
      waiting: 'The Lowering is where the city was cut. North-east, over the long bridge.',
      hints: [
        'The Lowering is the old quarry, north-east of the market.',
        'You need not go down into it. The sand lies along the edge.',
        'It is on the south side of the edge, between the pump and the bridge.',
      ],
      task: {
        by: 'find',
        label: 'Fill the jar',
        reach: 1.9,
        spots: [
          { id: 'white-sand', ...onRosewater(SPOTS.quarry.x - 9, SPOTS.quarry.z + 15), y: 2.2 },
        ],
        reads: [
          'It runs into the jar as if it had somewhere to be. In your hand it was grey. In the glass it is quite white.',
          'All of the city was cut out of this hole. There is a city, and there is where it was.',
        ],
      },
    },
    {
      goal: 'Catch 2 Eventides in the canals',
      waiting:
        '"Something that has the evening in it." I would ask the fish. They are down there with it all night.',
      hints: [
        'It is a fish of the canals, and as pink as the sky over them.',
        'It bites best at dusk, on a lugworm.',
        'Either water will do, the Grand Canal or the quiet ones.',
      ],
      task: { by: 'catch', count: 2, fish: 'eventide' },
    },
    {
      goal: 'Ask Maggie Sounder about the lamplighter',
      waiting:
        'Ebb Street, number seven. When the sea is out, there is a street. Her brother had the pole.',
      hints: [
        'Maggie Sounder keeps the Slack Tide, the inn on Ebb Street.',
        'The street is dry from seven to eleven, mornings and evenings.',
        'Number seven, with the lamp over the door.',
      ],
      task: {
        by: 'talk',
        person: 'maggie-sounder',
        lines: [
          'My brother lit the Evenglass, yes. First the street, and last of all the tower. Then he was late for supper.',
          'His flame? He never put it out. He gave it to me to hold for a minute. (She looks at the lamp on the bar.)',
          'It has been a long minute. Take a light from it. There will be just as much left. It is that sort of thing.',
        ],
      },
    },
    {
      goal: 'Ask Ottoline Strake for a very long rope',
      waiting:
        'And how does it get up there? It is a large pane. On Long Legs they know about ropes.',
      task: {
        by: 'talk',
        person: 'ottoline',
        lines: [
          'UP? We have only ever let things down. (She thinks.) It is the same rope. One stands at the other end of it.',
          'I shall pull. We can see the light from our beds, did you know? We never draw the curtains.',
        ],
      },
    },
    {
      goal: 'Bring it to the Evenglass, from 18:00',
      waiting:
        'Sand, evening, flame and rope. It weighs nothing at all, and I shall hold on to it with both hands.',
      task: {
        by: 'find',
        label: 'Tie on the pane',
        reach: 2.2,
        time: EVENING,
        spots: [{ id: 'the-hoist', ...onRosewater(tower.x + 7, tower.z + 1.6), y: Y }],
        reads: [
          'Corisande has walked over with it in her arms, still warm. Nobody says anything. The rope goes tight.',
          'Up it goes, past every window, and in each of them for a moment there is somebody with a pink face.',
        ],
      },
    },
    {
      goal: 'Keep still on the Halfmoon Bridge, from 18:00',
      waiting:
        'Do not stay down here with me. One sees it best from the Halfmoon Bridge. Go on, run!',
      task: {
        by: 'still',
        ...onRosewater(BRIDGE.x, BRIDGE.z),
        reach: 4,
        seconds: 15,
        time: EVENING,
        reads: [
          'It begins under the tower, and it comes down the canal towards you, over one boat after another.',
          'Then it has gone by, under the bridge and out to sea. The white stripe is not there any more.',
        ],
      },
    },
    {
      goal: 'Go back to Ambrosine Vesper',
      task: {
        by: 'talk',
        person: 'ambrosine',
        lines: [
          'You saw it from the bridge? What was it like? I am always up here. I have never once seen it from there.',
          'Then we shall take turns. You light, and I run.',
          'The rope came down with this: her other jar, and a rod in it. "One for each." She meant everybody, I think.',
        ],
      },
    },
  ],
  prize: { coins: 9_000, xp: 12_000, rod: 'one-for-each-rod' },
};

/** The secret: at night a window is lit in the tower in the water, and dark in the other. */
const WHAT_THE_WATER_SHOWS: Quest = {
  id: SECRET,
  name: 'What the Water Shows',
  kind: 'riddle',
  giver: 'coralie',
  needs: { level: 25 },
  starts: {
    ...onRosewater(MIRROR.x, MIRROR.z),
    reach: 2,
    time: ['night'],
    sight: { kind: 'lights', ...onRosewater(MIRROR.x, MIRROR.z), y: LOW + 0.5 },
  },
  ask: [
    'In the water at your feet stands the tower, and one of its windows is lit. Up in the air that one is dark.',
    'Somebody leans out, down there, and lets a rose fall. It falls up. It comes to rest against your boot.',
  ],
  steps: [
    {
      goal: 'Follow the roses, the way that water goes',
      hidden: true,
      waiting:
        'She has thrown more than one! Water goes down to the sea. So where would a rose have been first?',
      hints: [
        'Four roses lie by the water. It comes from the north here, and ends in the sea.',
        'It begins in the Garden Islets, in the north, and it ends near the landing, in the south.',
        'The west garden, the quay beside the hall, the terrace over the Grand Canal, the steps by the landing.',
      ],
      task: {
        by: 'find',
        label: 'Pick up the rose',
        reach: 1.9,
        inOrder: true,
        spots: [ROSES[2], ROSES[3], ROSES[1], ROSES[0]].map(({ x, z, y }, i) => ({
          id: `rose-${i + 1}`,
          ...onRosewater(x, z),
          y,
        })),
        reads: [
          'Each has a thread tied round its stem, and the threads are one thread. You wind it up as you go.',
          'At the end of it hangs a very small key, for nothing that you have ever seen.',
        ],
      },
    },
    {
      goal: 'Go back, and wait',
      hidden: true,
      waiting:
        'It is her key! You have to give it back. How do you give something to somebody down there?',
      hints: [
        'Go back to where you saw the window.',
        'Stand on the Mirror Square, between the fountain and the south-east corner, by night.',
        'Keep quite still. She comes when the water is quiet.',
      ],
      task: {
        by: 'still',
        ...onRosewater(MIRROR.x, MIRROR.z),
        reach: 2.6,
        seconds: 15,
        time: ['night'],
        reads: [
          'The rings run out. You let the key go, and a hand that is not yours catches it.',
          'In the tower below a door opens. When you look down again, your reflection is wearing something. So are you.',
        ],
      },
    },
  ],
  prize: { coins: 3_000, xp: 3_500 },
};

/** What the ones below do all night, and nobody up here has ever been asked to. */
const THE_OTHER_BALL: Quest = {
  id: DANCE,
  name: 'The Other Ball',
  kind: 'riddle',
  giver: 'coralie',
  needs: { level: 78, quests: [SECRET] },
  soon: 'She says that you are nearly tall enough. I do not know for what. She only smiles.',
  ask: [
    'They have a ball down there! Every night! You can see the lamps go round, if you lie on your tummy.',
    'I am not allowed, I am eight. But she held up a card, the wrong way round, and it had YOUR name on it.',
  ],
  no: 'You have been ASKED! By somebody from the CEILING!',
  steps: [
    {
      goal: 'Learn the figure from the lamps on the water',
      hidden: true,
      waiting: 'It goes round and round. But she said that the first step is the hard one.',
      hints: [
        'Four floats of light lie on the Mirror Square, one to each side of the fountain. A waltz turns to the right.',
        'Begin where the sun comes up, and go round as a clock does.',
        'East, south, west, north. The fountain stands in the middle.',
      ],
      task: {
        by: 'find',
        label: 'Take a step',
        reach: 1.7,
        inOrder: true,
        spots: [
          [7.4, 0],
          [0, 7.4],
          [-7.4, 0],
          [0, -7.4],
        ].map(([x = 0, z = 0], i) => ({
          id: `step-${i + 1}`,
          ...onRosewater(fountain.x + x, fountain.z + z),
          y: LOW,
        })),
        reads: [
          'One, two, three. One, two, three. The water has begun to turn with you, very slowly.',
          'You stop. The water does not.',
        ],
      },
    },
    {
      goal: 'Dance on the Mirror Square by night',
      waiting: 'Now with music! There is music. You have to put your ear quite near.',
      hints: [
        'It is one of the emotes.',
        'Anywhere near the fountain will do, once it is night.',
        'Stand on the Mirror Square by night and dance.',
      ],
      task: {
        by: 'emote',
        emote: 'dance',
        ...onRosewater(MIRROR.x, MIRROR.z),
        reach: 8,
        time: ['night'],
        reads: [
          'You dance, and somebody dances with you, heel to heel. The lights of the tower go by, and go by again.',
          'When it is over she lets go of your hand. The water goes on turning, as if it were not tired yet.',
        ],
      },
    },
    {
      goal: 'Tell Coralie Ripple how it was',
      waiting: 'What was it LIKE?',
      task: {
        by: 'talk',
        person: 'coralie',
        lines: [
          'I saw it! You went round and round, and all the fish came to look, and then they went round too.',
          'She has left you this. She says that whatever you ask to dance with it cannot say no.',
        ],
      },
    },
  ],
  prize: { coins: 9_000, xp: 14_000, rod: 'slow-waltz-rod' },
};

/** Hector Boom has had an idea, and nobody to tell it to. */
const THE_EVENING_GUN: Quest = {
  id: GUN,
  name: 'The Evening Gun',
  kind: 'errand',
  giver: 'hector',
  needs: { level: 70 },
  soon: 'I have had an idea. But it wants somebody with a steady hand. Look in again, when you have landed a few more.',
  ask: [
    'Forty years I fired it with nothing in it. Last night a sprat jumped in. You never saw such a surprised gull.',
    'Now I cannot stop thinking. What if one did it on purpose? They go home by air, so to speak. Bring me some.',
  ],
  replies: [
    {
      say: 'Does it hurt them?',
      answer: 'It is a very soft gun. The one last night came round again, and stood in line.',
    },
    {
      say: 'What does one shoot at?',
      answer: 'Something bigger, that will not listen. It is not a wound. It is an argument.',
    },
  ],
  no: 'You are quite right. It is a silly idea. (He looks at the sea.) It went such a long way, though.',
  steps: [
    {
      goal: 'Land 8 fish in the quiet canals',
      waiting: 'Any will do, as long as they are from here. The gun is particular about strangers.',
      task: { by: 'catch', count: 8, area: 'midway-isles', habitat: 'quiet-canals' },
    },
    {
      goal: 'Wave from the end of the Orange Quay at dusk',
      waiting:
        'Go out to the end of the jetty at dusk and wave, so that I know that nobody is standing there.',
      hints: [
        'The jetty is right below the gun, to the south.',
        'It has to be dusk, from 18:00.',
        'Wave is among the emotes.',
      ],
      task: {
        by: 'emote',
        emote: 'wave',
        ...onRosewater(24, 94),
        reach: 4,
        time: ['dusk'],
        reads: [
          'You wave. There is a small, kind bang. Eight sprats go over your head in a row, like geese.',
          'Far out something large puts its head out of the water, and looks thoughtful.',
        ],
      },
    },
    {
      goal: 'Go back to Hector Boom',
      task: {
        by: 'talk',
        person: 'hector',
        lines: [
          'Did you SEE? It listened! I have not been so happy since they gave me the lemon.',
          'The gun has a little one. I learned on it. It wants to see the world, and I want to hear about it.',
          'It only takes small, plain ones. I would not want you to load a friend.',
        ],
      },
    },
  ],
  prize: { coins: 8_000, xp: 12_000, rod: 'evening-gun-rod' },
};

export const ROSE_QUESTS: readonly Quest[] = [
  A_LIGHT_FOR_THE_CANALS,
  WHAT_THE_WATER_SHOWS,
  THE_OTHER_BALL,
  THE_EVENING_GUN,
];

export const ROSE_RODS: readonly Rod[] = [
  {
    id: 'one-for-each-rod',
    name: 'One for Each',
    description: 'A rose of glass on a long stem. What it has, it likes to hand round.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 190_000,
    level: 60,
    stats: { lure: 68, luck: 156, control: 27, calm: 30, strength: 14_000 },
    gives: { gifts: { every: 6, radius: 25, rarest: 'rare', most: 4 } },
    effect: { kind: 'glint', colors: [0xffffff, 0xffc2d4, 0xf08aa8], rate: 3, burst: 16 },
  },
  // Out of the arcade, for whoever would sooner have the chest than the fish.
  {
    id: 'finders-keepers-rod',
    name: 'Finders Keepers',
    description: 'It has a magnet, a spare hook and no manners. Fish are what is left over.',
    path: 'sidegrade',
    soldIn: 'midway-isles',
    price: 210_000,
    level: 55,
    stats: { lure: 58, luck: 70, control: 26, calm: 24, strength: 11_000 },
    gives: {
      finds: {
        every: 8,
        bottle: 0.2,
        chest: 0.1,
        coins: { crate: { least: 90, most: 240 }, chest: { least: 1_100, most: 2_600 } },
      },
    },
    effect: { kind: 'glint', colors: [0xfff4c0, 0xf2c14e, 0xb8842c], rate: 2, burst: 14 },
  },
  // From the ball in the other city.
  {
    id: 'slow-waltz-rod',
    name: 'The Slow Waltz',
    description: 'It turns, and the water turns with it. Whatever it asks to dance cannot say no.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 420_000,
    level: 78,
    stats: { lure: 80, luck: 222, control: 30, calm: 32, strength: 30_000 },
    gives: {
      // What the water draws in is not always alone.
      second: 0.25,
      moments: [{ kind: 'whirl', holds: 3.6, turns: 3.2, seconds: 1.7, pulls: 0.34 }],
    },
    effect: { kind: 'bubbles', colors: [0xffffff, 0xbfeee4, 0xffb8cc], rate: 4, burst: 16 },
  },
  {
    id: 'evening-gun-rod',
    name: 'The Evening Gun',
    description:
      'The little one of a small gun. It takes plain small fish, and makes a point with them.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 260_000,
    level: 70,
    stats: { lure: 69, luck: 184, control: 27, calm: 28, strength: 22_000 },
    gives: {
      moments: [{ kind: 'shots', aims: 1.6, most: 3, seconds: 1.8, stops: 0.8 }],
    },
    effect: { kind: 'embers', colors: [0xffffff, 0xd8dce4, 0xffb070], rate: 2, burst: 16 },
  },
];

/** Where the rod of the arcade is for sale. */
export const ROSE_STAND = onRosewater(SHOP.x + 6.4, SHOP.door.z + 0.8);

export const ROSE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-gilt-rose',
    island: 'rosewater',
    name: 'Coins in the fountain',
    hint: 'People throw things in. People also drop things.',
    label: 'Look into the fountain',
    ...onRosewater(fountain.x - 4.6, fountain.z + 1),
    y: LOW,
    reach: 1.8,
    lines: [
      'Coins, a ring, a button, and a tooth in a twist of paper: "For the fish. I have others."',
      'Between them lies one that nobody has thrown. It fell off the rose. The rose does not seem to miss it.',
    ],
    prize: { coins: 700, xp: 800, bait: { id: 'silver-minnow', count: 10 } },
  },
  {
    id: 'the-two-chairs',
    island: 'rosewater',
    name: 'Two chairs and a view',
    hint: 'The white temple was built for two who were never on time.',
    label: 'Look under the bench',
    ...onRosewater(9.5, -87),
    y: Y,
    reach: 1.8,
    lines: [
      'Scratched under the edge, in one hand: "I waited until four." And in another: "I came at five."',
      'Then forty more lines, and on the last of them both have written at once, over each other: "HERE."',
    ],
    prize: { coins: 800, xp: 900 },
  },
  {
    id: 'the-boat-cat',
    island: 'rosewater',
    name: 'A cat with a berth',
    hint: 'On the terrace over the Grand Canal somebody pays no rent.',
    label: 'Look behind the wisteria',
    ...onRosewater(30.4, 37),
    y: Y,
    reach: 1.8,
    lines: [
      'A cushion, a saucer and a small mooring ring, polished by an ear. The cushion is warm.',
      'Beside it lies the rent, in full: a feather, a very good stone, and a bait box that somebody has missed.',
    ],
    prize: { coins: 700, xp: 800, bait: { id: 'glow-grub', count: 12 } },
  },
];
