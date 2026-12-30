import { ENGINE_FLOOR, ENGINE_ROOM } from '../insides/glassEngine.ts';
import { inRoom } from '../insides/index.ts';
import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { LEVEL, onBurnishaw, SPOTS } from './burnishaw/at.ts';
import { COURTESY, STOPS, type StopId } from './burnishaw/shape.ts';
import { SHOP } from './burnishaw/town.ts';

/**
 * The people of Burnishaw and what they want (task 5.138). The great crane has not stopped in a
 * hundred years, but once in every round it stumbles, for as long as one blinks: a tooth is
 * missing from a wheel. The tale is about that tooth, and each of the three old places has some
 * part of it.
 */
const { quay: Y, up: UP } = LEVEL;
const { crane, clock, engine } = SPOTS;
const EVENING = ['dusk', 'night'] as const;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const by = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...onBurnishaw(x, z),
});

const TALE = 'one-tooth-short';
const SECRET = 'the-sixth-stop';
const STEAM = 'a-full-head';
const PARCELS = 'not-known-here';
/** Under the clock tower, where it is heard best. */
const UNDER_CLOCK = { x: clock.x + 6.4, z: clock.z + 5.4 } as const;

export const BURNISHAW_FOLK: readonly Townsperson[] = [
  by(-25.4, 61.4, {
    id: 'pippa-callow',
    name: 'Pippa Callow',
    role: 'Meets the boats',
    y: Y,
    turn: 20,
    reach: 2.4,
    greeting: 'Mind the paint. It is still wet.',
    lines: [
      'The train is free, and so are the lifts. The view is free as well. We are not at all sure how we live.',
      'Everything here goes by the big clock. You cannot be late: whatever you have missed comes round again.',
      'With a mast you sail up to the bridge and wait for the bell. Without one you duck, and wave.',
      'Three things here are asleep until somebody pulls them. We leave it to visitors. It makes their day.',
    ],
    says: [
      {
        when: { time: EVENING },
        greet: 'There. They are on.',
        line: 'Four thousand and six lamps. We counted them once, and had to begin again because somebody hung up a new one.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain is good for it. It is the only time that all of the brass gets polished on one day.',
      },
      {
        when: { done: TALE },
        line: 'I set my watch by the crane now. I used to set it by the crane and add a blink.',
      },
    ],
  }),
  by(crane.x - 6.4, crane.z + 8.6, {
    id: 'thaddeus',
    name: 'Thaddeus Ratchet',
    role: 'Winds Grand Patience',
    y: Y,
    turn: 30,
    reach: 2.5,
    greeting: 'She heard you coming.',
    lines: [
      'One hundred and twelve turns of the key, every morning. Then I have my egg. She does the rest until tomorrow.',
      'She takes the ship out, has a good look at her, and puts her back. It is how one keeps a thing: by looking.',
      'No, there is nothing wrong with the ship. There never has been. That is because of the looking.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        line: 'In a wind she sings, very low. I hum the other part. We have never had a complaint.',
      },
      {
        when: { done: TALE },
        greet: 'Listen. ... You see?',
        line: 'Nothing! Not a thing! I stood here the whole night and listened to nothing at all. It was beautiful.',
      },
    ],
  }),
  by(SHOP.x + 4.4, SHOP.z - 3, {
    id: 'araminta',
    name: 'Araminta Spindle',
    role: 'Rods and brass by weight',
    y: Y,
    turn: 70,
    reach: 2.6,
    greeting: 'Everything here comes apart.',
    lines: [
      'That is how one knows that it is well made. What cannot be taken to pieces has something to hide.',
      'I buy fish too. A fish is the only thing in the harbour that I have never found the screws of.',
      'I polish the scales before I weigh, never after. One wants to be fair to both sides.',
    ],
    says: [
      {
        when: { carrying: { special: 'any' } },
        line: 'What a finish! Is that lacquer? No. It grew like that? Then I shall go home early today.',
      },
      {
        when: { done: TALE },
        line: 'The ninety-sixth tooth is mine. You cannot see it from here. I know exactly when it goes by, though.',
      },
    ],
  }),
  by(clock.x + 6.2, clock.z + 9.4, {
    id: 'bartle-tock',
    name: 'Bartle Tock',
    role: 'Keeper of the hours',
    y: UP,
    turn: 40,
    reach: 2.4,
    greeting: 'You are exactly on time.',
    lines: [
      'I say that to everybody. It has been true every time. Whatever o’clock it is when you come, it is that.',
      'It has four faces, so that it can see all of us. It is polite, and looks a little past you.',
      'People ask whether it is not loud. It is only loud twelve times. In between it is the quietest place here.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'At midnight it strikes twelve. Then it takes a breath, as if it had something else to say. It never has.',
      },
      {
        when: { done: SECRET },
        line: 'Thirteen, you say? I was asleep. I am always asleep for that one. I think that it waits until I am.',
      },
    ],
  }),
  by(COURTESY.x - 12.4, COURTESY.z + 4, {
    id: 'goodwin-latch',
    name: 'Goodwin Latch',
    role: 'Minds the bridge',
    y: Y,
    turn: 35,
    reach: 2.4,
    greeting: 'After you. No, after YOU.',
    lines: [
      'She goes up for anything with a mast. One rings, one waits, one says good day. It costs nobody a thing.',
      'She has never come down on a boat, and she has never gone up with a guest. She counts us first.',
      'My father minded her with his hat in his hand. I have a hook for the hat. That is progress.',
    ],
    says: [
      {
        when: { weather: ['fog'] },
        line: 'In fog I ring for everybody, to be on the safe side. Yesterday I let through a very surprised swan.',
      },
      {
        when: { done: PARCELS },
        line: 'They aim beside me now, and wave. I rather miss it. Would you throw something? Only a small one.',
      },
    ],
  }),
  {
    ...inRoom(ENGINE_ROOM, -6.9, -3.4),
    area: 'lanternquay',
    id: 'fernanda-dew',
    name: 'Fernanda Dew',
    role: 'Waters the palms',
    y: ENGINE_FLOOR,
    turn: 40,
    reach: 2.5,
    greeting: 'Warm in here, is it not?',
    lines: [
      'They built the engine first, and it was warm. So somebody put a palm beside it. Now there are tea tables.',
      'The water comes in from the Basin, cools the engine, and goes out again. Some of the fish come twice a day.',
      'The big wheel turns the crane, and the small one turns the big one. What turns the small one? Good manners.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Listen to it on the glass! This is the very best weather for a palm. She thinks that it is applause.',
      },
      {
        when: { done: STEAM },
        line: 'The needle has been to the star, they say. I was at my watering. I did wonder why the leaves clapped.',
      },
    ],
  },
  by(6.4, -58.6, {
    id: 'dot-ember',
    name: 'Dot Ember',
    role: 'Counts the trains, nine',
    y: UP,
    turn: 15,
    reach: 2.2,
    neck: 0.92,
    greeting: 'Four hundred and eleven!',
    lines: [
      'The green one is first, and the blue one is first too, because it goes round. I have thought about it a lot.',
      'If you wave, the driver whistles. If you do not wave, he whistles as well. But it is not the same whistle.',
      'It stops here, at the Line, Brass Row, the Landing and the Long Quay. That is five. I have five fingers!',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'At night I count the bells from my bed. Five stops, so five bells. And then there is one more. Every night.',
      },
      {
        when: { done: SECRET },
        greet: 'SIX! I SAID SO!',
        line: 'You have the cap! Did you see it? Was it nice there? You need not tell me. I shall go myself when I am ten.',
      },
    ],
  }),
];

/** Before Araminta Spindle's counter, and the glass that hangs beside it. */
export const BURNISHAW_COUNTER = onBurnishaw(SHOP.door.x, SHOP.door.z - 2.4);
export const BURNISHAW_MIRROR = onBurnishaw(SHOP.door.x, SHOP.door.z - 5.4);
/** Where her rods stand for sale. */
export const BURNISHAW_STAND = onBurnishaw(56.8, 13.6);

/** The tale: a crane that stumbles once a round, and the smallest part of it. */
const ONE_TOOTH_SHORT: Quest = {
  id: TALE,
  name: 'One Tooth Short',
  kind: 'chain',
  giver: 'thaddeus',
  needs: { level: 66 },
  soon: 'Do you hear it? No? Come back when you have listened to a few more fish. It is a question of ears.',
  ask: [
    'There! Just then. Once in every round she stumbles, for as long as one blinks. Nobody else has ever noticed.',
    'Ninety-six teeth on the great wheel, and one of them is gone. I am too old to climb in. Would you help me?',
  ],
  replies: [
    {
      say: 'Is it dangerous?',
      answer: 'Not at all. It is only a pity. One should not leave a thing at ninety-five.',
    },
    {
      say: 'How long has it been gone?',
      answer: 'Since the spring that I began here. I thought it was me.',
    },
  ],
  no: 'Quite right, it is a very small thing. (He listens.) There. ... I shall just hum over it.',
  steps: [
    {
      goal: 'Ask Araminta Spindle to make a tooth',
      waiting:
        'Under the arcade of Brass Row, on the east side. You will see yourself in the door.',
      task: {
        by: 'talk',
        person: 'araminta',
        lines: [
          'A tooth of Grand Patience? I would give my good hammer for it! I mean that I would use my good hammer.',
          'But brass alone will not do. It wants the right shape, metal that has been round the world, and a cool head.',
          'For the shape go to somebody who draws a thing until it fits. There is only one of those. She is never done.',
        ],
        replies: [
          {
            say: 'What metal has been so far?',
            answer:
              'Something that thousands of people have held. It learns to be patient that way.',
          },
          {
            say: 'And the cool head?',
            answer: 'Yours, I hope. Mine is on fire twice a week.',
          },
        ],
      },
    },
    {
      goal: 'Ask Lavinia Almost for a drawing of it',
      waiting:
        'Over the gangway in the west, on the island that is not finished. She has a plan for everything.',
      task: {
        by: 'talk',
        person: 'lavinia-almost',
        lines: [
          'One tooth? A whole thing, that small? I could FINISH that. I have never finished anything on a Tuesday.',
          '(She draws a line, looks at it for a while, and puts down the pencil.) Take it. Quickly. Before I add to it.',
        ],
      },
    },
    {
      goal: 'Ask Bernard Points for nine old pennies',
      waiting:
        'Metal that has been in a great many hands. Now, who here has ever taken money for anything?',
      hints: [
        'The first railway here cost ninepence.',
        'It still runs, round the rock in the north-east.',
        'Bernard Points stands at its landing.',
      ],
      task: {
        by: 'talk',
        person: 'bernard-points',
        lines: [
          'The first nine that we ever took. They are in this tin. I have been keeping them for something important.',
          'I thought that it would be a statue of me. But a tooth in HER? They will go round and round. They like that.',
        ],
      },
    },
    {
      goal: 'Catch 3 Rivet Rudds',
      waiting:
        'And for the fitting I would ask the fish. They sit in rows, and never a hair out of line.',
      hints: [
        'They live in the Basin, and outside the quay as well.',
        'Any bait will do, and shore shrimp best.',
        'Stand on Patience Quay and cast into the Basin beside you, by day.',
      ],
      task: { by: 'catch', count: 3, fish: 'rivet-rudd' },
    },
    {
      goal: 'Ask Effie Gasket how to keep the damp out',
      waiting:
        'It must not rust. Somebody in the yard in the south-east thinks about water all day long.',
      task: {
        by: 'talk',
        person: 'effie',
        lines: [
          'In the open AIR? Over the SEA? With SPRAY? (She sits down.) And nobody has painted it?',
          'Take my tin. Three coats, and one more for me. It is what I have on the inside of my hat.',
        ],
      },
    },
    {
      goal: 'Pour the tooth at the old boiler, from 18:00',
      waiting:
        'Araminta lights the small furnace by the old boiler when the day gets cooler. Bring all of it along.',
      hints: [
        'It is a boiler of copper on Patience Quay, at the corner west of the crane.',
        'The lift to the Upstairs is not far from it.',
        'It is lit at dusk and by night.',
      ],
      task: {
        by: 'find',
        label: 'Pour it',
        reach: 2.4,
        time: EVENING,
        spots: [{ id: 'the-furnace', ...onBurnishaw(-36.4, -15.6), y: Y }],
        reads: [
          'Nine small kings look up at you, and then they are one small sun. It runs into its shape as if it lived there.',
          'Araminta says nothing. She blows on it twice, as one does with soup, and gives it to you. It is still warm.',
        ],
      },
    },
    {
      goal: 'Keep still under the clock for a while',
      waiting:
        'It is in! She turned her head to look at me. Now go up to the clock and listen. Up there one hears everything.',
      hints: [
        'The clock tower stands at the end of the court, in the Upstairs.',
        'A lift goes up from Patience Quay, and so do two stairs.',
        'Stand still at the foot of it, on the side of the fountain.',
      ],
      task: {
        by: 'still',
        ...onBurnishaw(UNDER_CLOCK.x, UNDER_CLOCK.z),
        reach: 3,
        seconds: 15,
        reads: [
          'The clock, the lifts, the little trains, and under all of them a slow, deep, even step.',
          'You wait for the stumble. You go on waiting. All over the harbour people look up, and do not know why.',
        ],
      },
    },
    {
      goal: 'Go back to Thaddeus Ratchet',
      task: {
        by: 'talk',
        person: 'thaddeus',
        lines: [
          'Ninety-six. (He takes off his cap, and then does not know what to do with it.) So it was not me.',
          'Take this. It has a ring that closes, as she does it: one, and one, and one. You need only be on the dot.',
          'And if you miss, it comes round again. Everything here does.',
        ],
      },
    },
  ],
  prize: { coins: 9_000, xp: 12_500, rod: 'on-the-dot-rod' },
};

const platform = (id: StopId): { x: number; z: number } => {
  const stop = STOPS.find((one) => one.id === id);
  if (!stop) throw new Error(`No stop ${id}`);
  const [ox, oz] = stop.out;
  // Beside the bench, out of the way of whoever gets off.
  return onBurnishaw(stop.x + ox * 2.4 + oz * 3, stop.z + oz * 2.4 - ox * 3);
};

/** The secret: five stops, and six bells by night. */
const THE_SIXTH_STOP: Quest = {
  id: SECRET,
  name: 'The Sixth Stop',
  kind: 'riddle',
  giver: 'dot-ember',
  needs: { level: 25 },
  starts: {
    ...onBurnishaw(18.4, -57.6),
    reach: 2.2,
    time: ['night'],
    sight: { kind: 'lights', ...onBurnishaw(18.4, -57.6), y: UP + 0.8 },
  },
  ask: [
    'On the edge of the platform lies a ticket. There is no price on it, and no place. It has five little squares.',
    'One of them is punched. As you pick it up, a bell rings somewhere along the line. There is no train.',
  ],
  steps: [
    {
      goal: 'Punch the ticket, the way the train goes',
      hidden: true,
      waiting:
        'Five squares! And one is done. That is easy, you only have to ride along. I would, but it is past my bedtime.',
      hints: [
        'At each of the other four stops hangs a small brass punch. Take them in the order that the train does.',
        'From the Upstairs it goes to the Ninepenny Line, then to Brass Row, the Landing and the Long Quay.',
        'The punch hangs at the end of the platform. Get off, use it, and take the next train or the lift.',
      ],
      task: {
        by: 'find',
        label: 'Punch the ticket',
        reach: 1.9,
        inOrder: true,
        spots: (['line', 'pint', 'south', 'half'] as const).map((id) => ({
          id: `punch-${id}`,
          ...platform(id),
          y: UP,
        })),
        reads: [
          'Click. The hole has the shape of a star. Through it you see the clock tower, very small and quite lit.',
          'Five squares, five stars. On the back there is writing now: "Change here. One breath after twelve."',
        ],
      },
    },
    {
      goal: 'Wait where the ticket says',
      hidden: true,
      waiting:
        'One breath after TWELVE? I am never allowed up for that! You have to go. You have to tell me.',
      hints: [
        'What here strikes twelve?',
        'At the foot of the clock tower, in the court of the Upstairs, by night.',
        'Stand still on the side of the fountain, and give it a moment.',
      ],
      task: {
        by: 'still',
        ...onBurnishaw(UNDER_CLOCK.x, UNDER_CLOCK.z),
        reach: 3,
        seconds: 15,
        time: ['night'],
        reads: [
          'It strikes, and takes its breath, and strikes once more, so softly that it might be your own heart.',
          'For that one stroke there is a sixth platform. Somebody in a cap waves from it. Then there is only the cap.',
        ],
      },
    },
  ],
  prize: { coins: 3_000, xp: 3_500 },
};

/** What the Glass Engine is for. */
const A_FULL_HEAD: Quest = {
  id: STEAM,
  name: 'A Full Head',
  kind: 'riddle',
  giver: 'thaddeus',
  needs: { level: 86, quests: [TALE] },
  soon: 'There is one more thing, up in the glass. But it pushes back. Come when you are not so easily pushed.',
  ask: [
    'You have heard her step. Now I shall show you where her strength comes from. It is not from me and my key.',
    'It is up in the Glass Engine. All day she saves a little. And then, when it matters, she lets go of all of it.',
  ],
  no: 'It will keep. That is precisely what it does.',
  steps: [
    {
      goal: 'Open the four valves, the gentlest first',
      hidden: true,
      waiting:
        'Four wheels, before the engine. "Little by little" is written there somewhere. I would take that as advice.',
      hints: [
        'The four small wheels are on the terrace before the Glass Engine. One hears from each how hard it pushes.',
        'The one farthest to the right only sighs. The one farthest to the left shakes.',
        'Take them from the right to the left, from the east to the west.',
      ],
      task: {
        by: 'find',
        label: 'Turn the small wheel',
        reach: 1.8,
        inOrder: true,
        spots: [21, 15, 9, 3].map((x, i) => ({
          id: `valve-${i + 1}`,
          ...onBurnishaw(engine.x - 12 + x, -65),
          y: UP,
        })),
        reads: [
          'A sigh, a hum, a growl, and then nothing at all. The whole hall has drawn in its breath.',
          'Behind the glass a needle goes up, past every number, to a small painted star.',
        ],
      },
    },
    {
      goal: 'Catch a Samovar Bream',
      waiting:
        'Now it is warm. One wants something that can keep warmth in, and not boast of it. I would ask a bream.',
      hints: [
        'It lives in the warm water outside Brass Row, and in the Basin too.',
        'It likes dawn and dusk, and peeler crab.',
        'Go up to Brass Row at dusk with a peeler crab, and cast where the water steams.',
      ],
      task: { by: 'catch', count: 1, fish: 'samovar-bream' },
    },
    {
      goal: 'Cheer before Grand Patience',
      waiting:
        'And now let go! Not with a valve. Go and stand before her, and be as loud as you like.',
      hints: [
        'It is one of the emotes.',
        'Stand on Patience Quay near the crane, and cheer.',
        'Open the emotes, choose the cheer, and do it at the foot of the crane.',
      ],
      task: {
        by: 'emote',
        emote: 'cheer',
        ...onBurnishaw(crane.x, crane.z + 11),
        reach: 8,
        reads: [
          'You cheer. And from every pipe, whistle and chimney in the harbour it is given back, white and golden.',
          'When it has blown away, all the lamps are a little brighter, and somebody far up is wiping his glasses.',
        ],
      },
    },
    {
      goal: 'Go back to Thaddeus Ratchet',
      task: {
        by: 'talk',
        person: 'thaddeus',
        lines: [
          'You see? One need not be strong all day long. One needs only to save it up, and to know when.',
          'This one has a small tank of its own. Fill it with good catches. When you let go, hold on to your hat.',
        ],
      },
    },
  ],
  prize: { coins: 10_000, xp: 15_000, rod: 'head-of-steam-rod' },
};

/** Goodwin Latch, and what comes down on him. */
const NOT_KNOWN_HERE: Quest = {
  id: PARCELS,
  name: 'Not Known Here',
  kind: 'errand',
  giver: 'goodwin-latch',
  needs: { level: 74 },
  soon: 'I should ask you a favour. But it wants a quick eye, and you have a kind one. Look in again some time.',
  ask: [
    'The airships let their parcels down on me. Every day! They see a man on a bridge, and take it for an address.',
    'I am too polite to duck. Would you find the last three? They are not mine. I do not know whose they are.',
  ],
  replies: [
    {
      say: 'What is in them?',
      answer: 'One does not look. One wonders, of course. One of them purrs.',
    },
    {
      say: 'Could you stand elsewhere?',
      answer: 'And leave the bridge? They would only follow me.',
    },
  ],
  no: 'Of course. Pray do not think of it. (Something lands behind him.) There.',
  steps: [
    {
      goal: 'Find 3 parcels round the way in',
      waiting: 'One on this side, and one on the other, and one went on along the quay by itself.',
      hints: [
        'All three lie on the quays at the south end of the harbour.',
        'Look by the beds and the trees, east and west of the bridge.',
        'One is near the landing, one by the kiosk in the east, one at the end of Brass Row.',
      ],
      task: {
        by: 'find',
        label: 'Take the parcel',
        reach: 1.9,
        spots: [
          [-43.6, 60.4],
          [27.6, 60.6],
          [55.4, 53.4],
        ].map(([x = 0, z = 0], i) => ({ id: `parcel-${i + 1}`, ...onBurnishaw(x, z), y: Y })),
        reads: ['"To whom it may concern", it says. It is quite light. It purrs.'],
      },
    },
    {
      goal: 'Land 8 fish in the Basin',
      waiting:
        'Now for the quick eye. The fish in the Basin throw themselves about like nothing else. Practise on them.',
      task: { by: 'catch', count: 8, area: 'midway-isles', habitat: 'the-basin' },
    },
    {
      goal: 'Go back to Goodwin Latch',
      task: {
        by: 'talk',
        person: 'goodwin-latch',
        lines: [
          'Another one! DUCK! No? (You have caught it on the end of your rod, and it has gone back up.) Good heavens.',
          'It is in their basket. They are WAVING. One can do that? One simply says no, thank you, with a stick?',
          "This was my grandfather's, for wasps. I think that you had better have it. I shall keep the purring one.",
        ],
      },
    },
  ],
  prize: { coins: 8_000, xp: 12_500, rod: 'return-to-sender-rod' },
};

export const BURNISHAW_QUESTS: readonly Quest[] = [
  ONE_TOOTH_SHORT,
  THE_SIXTH_STOP,
  A_FULL_HEAD,
  NOT_KNOWN_HERE,
];

export const BURNISHAW_RODS: readonly Rod[] = [
  {
    id: 'on-the-dot-rod',
    name: 'On the Dot',
    description:
      'A clock with one hand, on a stick. It closes, and closes again, and never hurries.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 225_000,
    level: 66,
    stats: { lure: 69, luck: 172, control: 28, calm: 29, strength: 18_000 },
    gives: {
      moments: [{ kind: 'ring', every: 1.7, closes: 1.3, window: 0.16, seconds: 0.15, most: 7 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe49a, 0xf2c14e], rate: 2, burst: 14 },
  },
  // Araminta's own. What cannot be taken to pieces has something to hide.
  {
    id: 'some-assembly-rod',
    name: 'Some Assembly',
    description:
      'Three great blows, and it is in four pieces. That is not a fault. It is in the manual.',
    path: 'sidegrade',
    soldIn: 'midway-isles',
    price: 240_000,
    level: 62,
    stats: { lure: 64, luck: 142, control: 28, calm: 26, strength: 16_000 },
    gives: {
      heavier: 1.08,
      moments: [
        {
          kind: 'breaks',
          holds: 2.6,
          blows: 3,
          seconds: 2.3,
          stops: 0.9,
          pieces: 4,
          stays: 3.2,
          near: 0.05,
          far: 0.24,
        },
      ],
    },
    effect: { kind: 'embers', colors: [0xffffff, 0xffd070, 0xd8803c], rate: 2, burst: 16 },
  },
  // What the Glass Engine does all day, in the hand.
  {
    id: 'head-of-steam-rod',
    name: 'Head of Steam',
    description:
      'It saves a little of every fish, and gives back all of it at once, when you like.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 520_000,
    level: 86,
    stats: { lure: 86, luck: 266, control: 31, calm: 33, strength: 38_000 },
    gives: {
      heavier: 1.2,
      tank: { every: 10, wait: 0.5, heavier: 1.35 },
      moments: [{ kind: 'steam', lasts: 60, seconds: 1.2 }],
    },
    effect: { kind: 'embers', colors: [0xffffff, 0xe8f0f0, 0xffd070], rate: 4, burst: 16 },
  },
  // For wasps, in the first place.
  {
    id: 'return-to-sender-rod',
    name: 'Return to Sender',
    description:
      'It was made for saying no, thank you, to wasps. It says so to anything that flies.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 300_000,
    level: 74,
    stats: { lure: 74, luck: 198, control: 29, calm: 29, strength: 25_000 },
    gives: {
      heavier: 1.12,
      moments: [
        {
          kind: 'parry',
          every: 3,
          flies: 1.7,
          window: 0.17,
          seconds: 1.85,
          costs: 0.25,
          near: 0.04,
          far: 0.12,
        },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xbfeee4, 0xd84c34], rate: 2, burst: 16 },
  },
];

export const BURNISHAW_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-key-of-patience',
    island: 'burnishaw',
    name: 'A key on a hook',
    hint: 'She is wound up daily. Such a key has to hang somewhere.',
    label: 'Look behind the house',
    ...onBurnishaw(crane.x + 7.6, crane.z - 5.4),
    y: Y,
    reach: 1.9,
    lines: [
      'A key as long as you are, on two hooks, worn thin in the middle by one pair of hands.',
      'Under it an egg cup, an egg spoon, and a chair for one. On the chair lies a cushion, for the other one.',
    ],
    prize: { coins: 750, xp: 850, bait: { id: 'silver-minnow', count: 10 } },
  },
  {
    id: 'the-lost-hats',
    island: 'burnishaw',
    name: 'Eleven hats',
    hint: 'The wind up there takes hats. It is tidy about it.',
    label: 'Look over the railing',
    ...onBurnishaw(-50, -13.4),
    y: UP,
    reach: 1.8,
    lines: [
      'On a ledge just under the edge lie eleven hats in a row, by size. A wren lives in the ninth.',
      'Somebody lets down bread to her on a string. The string comes from the clock tower.',
    ],
    prize: { coins: 800, xp: 900 },
  },
  {
    id: 'the-tin-timetable',
    island: 'burnishaw',
    name: 'The very first timetable',
    hint: 'Somebody planned the railway on the lid of a biscuit tin.',
    label: 'Look between the crates',
    ...onBurnishaw(57.4, -26.6),
    y: Y,
    reach: 1.8,
    lines: [
      '"Leaves: when everybody is on. Arrives: when we are there. Stops: if somebody waves."',
      'And in pencil under it: "This is perfect. Do not let anyone improve it." Beside it lie the biscuits.',
    ],
    prize: { coins: 750, xp: 850, bait: { id: 'glow-grub', count: 12 } },
  },
];
