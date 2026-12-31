import { CANDLE_LEDGE } from './insides/candleInsides.ts';
import { inRoom } from './insides/index.ts';
import { LAWN } from './maps/rows.ts';
import { COPPER_GROUND, COPPERWOOD_AT } from './places/copperwood.ts';
import { HALF_AT } from './places/halfMadeIsland.ts';
import type { Townsperson } from './types.ts';

const at = (x: number, z: number, y: number, turn: number) => ({
  area: 'lanternquay' as const,
  x: Math.round(x * 100) / 100,
  y,
  z: Math.round(z * 100) / 100,
  turn,
  reach: 2.3,
});

/**
 * Eight who are not people, in places where everybody was (task 5.76). Each is one animal
 * who holds one small belief about the place and never doubts it. They give nothing and
 * sell nothing, and nobody remarks that they talk. Their models are in
 * `tools/models/other_folk.py`.
 */
export const OTHER_FOLK: readonly Townsperson[] = [
  {
    id: 'satchel',
    name: 'Ferdinand Satchel',
    role: 'Left luggage',
    // On the sand of Coral Steps, where people come up from the boats.
    ...at(99.6, 404.4, 0.5, 35),
    neck: 0.86,
    greeting: 'Anything to leave?',
    lines: [
      'Left luggage. It goes in at the front, and I keep my mouth shut. That is the whole of the service.',
      'I have a hat of the spring before last. I have an umbrella, and somebody who came in to look for it.',
      'I am a pelican. People say so as if it might have slipped my mind.',
    ],
    says: [
      {
        when: { holding: { special: 'any' } },
        greet: 'Shall I mind that?',
        line: 'That would be safe with me. I say so to everybody, and they all hold on a little tighter.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'It is filling up. I shall have to ask the umbrella to do something.',
      },
      {
        when: { number: { of: 'rods', least: 8 } },
        line: 'You have {n} rods, and carry them all yourself. I do not like to see that. I have room.',
      },
      {
        when: { met: 'first' },
        line: 'You have no ticket. Nobody has. I know everybody by what they are sorry to have left.',
        replies: [
          {
            say: 'I left nothing here.',
            answer: 'They all say that, and then they look at me sideways.',
          },
          {
            say: 'Is my hat in there?',
            answer: 'There is a hat. It says that it has never seen you.',
          },
        ],
      },
    ],
  },
  {
    id: 'a-reed',
    name: 'A Reed',
    role: 'A reed',
    // At the edge of the village in the fen, on one leg.
    ...at(-274.6, -216.6, 0.6, -20),
    neck: 1.12,
    greeting: '(It sways a little.)',
    lines: [
      'You are looking at a reed. There are thousands of us. I would look at one of the others.',
      'I stand here with the rest and think of nothing, as reeds do. Now and then I have a fish.',
      'The fish believe it. They are the ones it is for, so I will thank you not to stand there knowing.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: '(It sways a lot.)',
        line: 'The others all lean the same way. I am always a moment late. I practise at night.',
      },
      {
        when: { holding: { rarity: 'common' } },
        greet: '(It has stopped swaying.)',
        line: 'A reed would not look at that. I am not looking at it. What does it weigh?',
      },
      {
        when: { weather: ['fog'] },
        line: 'In a fog I need not do anything at all. It is as near as I get to a day off.',
      },
      {
        when: { met: 'long' },
        line: 'You again. A reed would not remember you. I must have been told.',
      },
    ],
  },
  {
    id: 'singe',
    name: 'Auntie Singe',
    role: 'Feels a draught',
    // By the landing of the Caldera, in a shawl.
    ...at(541.8, -438.6, 0.5, 20),
    neck: 0.62,
    greeting: 'Is there a door open?',
    lines: [
      'There is a draught. Do not tell me that it is a volcano. I know that it is. It is a draughty one.',
      'I am a salamander. We are meant to like it. We like it with the door shut.',
      'I went down and sat in the red part for an hour. It took the edge off.',
    ],
    says: [
      {
        when: { season: ['winter'] },
        line: 'Winter. You will not notice it here, they say. I have noticed it in both ankles.',
      },
      {
        when: { season: ['summer'] },
        line: 'I have put the summer shawl on. It is the same shawl. One has to believe in something.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'I said so. I SAID so.',
        line: 'You see? Nobody would have it, and now their hats are off. I take no pleasure in it. A little.',
      },
      {
        when: { been: 'frostspire-reach' },
        line: 'You have been to Frostspire? On purpose? Stand over there, dear. No, further. You are letting it in.',
      },
    ],
  },
  {
    id: 'verso',
    name: 'Verso',
    role: 'The right way up',
    // At the end of the ledge in the first hall of Candlemouth, from a hook of its own: clear of the dock.
    area: 'lanternquay',
    ...inRoom('candle-drip', 9.7, -9.8),
    y: CANDLE_LEDGE,
    turn: -20,
    reach: 2.3,
    neck: 0.98,
    greeting: 'Mind your head. It is down.',
    lines: [
      'Everybody comes in here hanging from the floor. I say nothing. It must be tiring for the feet.',
      'You will have seen the candles drip up. It is the prettiest thing. Petronel says otherwise, but look at her.',
      'Let go of that rod, and it falls into the sky. People are so surprised at where they find it.',
    ],
    says: [
      {
        when: { holding: { rarity: 'common' } },
        line: 'A lovely fish. It is swimming on its back, poor thing. Turn it round. No. The other round.',
      },
      {
        when: { time: ['day'] },
        greet: 'Is it morning already?',
        line: 'I get up at dusk. This is me asleep. You may carry on, I do most of my talking in it.',
      },
      {
        when: { been: 'overlock' },
        line: 'I am told that there are islands that hang. At last. I knew that somebody would see sense.',
      },
    ],
  },
  {
    id: 'stickley',
    name: 'Mr Stickley',
    role: 'Sitting tenant',
    // On his rock by the Snuffed Light.
    ...at(-139.8, 87.9, 0.6, 15),
    neck: 0.5,
    greeting: 'I was here first.',
    lines: [
      'I have been on this rock since before the light, and the light has gone out. I say no more.',
      'They can put up the rent. They can send a letter. What they cannot do is get a knife under the edge.',
      'I did once go for a walk. As far as there. I did not think much of it, and came back to the same ring.',
    ],
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'Hold on. I am.',
        line: 'A sea like this shifts everybody else. Do you see anybody else? I rest my case.',
      },
      {
        when: { met: 'long' },
        line: 'You went, I see. Everybody goes. It is a failing in people. I put it down to the feet.',
      },
      {
        when: { number: { of: 'places', least: 12 } },
        line: 'You have been to {n} places? What was the matter with them all?',
      },
    ],
  },
  {
    id: 'tapper',
    name: 'Augustin Tapper',
    role: 'Has a headache',
    ...at(COPPERWOOD_AT.x - 2.2, COPPERWOOD_AT.z + 9.4, COPPER_GROUND, 25),
    neck: 1.02,
    greeting: 'Not so loud, please.',
    lines: [
      'I have had a head on me since Tuesday. I cannot think what brings it on.',
      'I have tried everything. I have tried knocking harder, to get past it.',
      'It is copper, all of it, the whole wood. There is not a grub in one of them. I like to be thorough.',
    ],
    says: [
      {
        when: { weather: ['rain'] },
        greet: 'Oh, make it stop.',
        line: 'Rain on copper. Every leaf of it. I did ask whether they could have the wood done in felt.',
      },
      {
        when: { time: ['night'] },
        line: 'It is better at night. I lie quite still, and knock only a little.',
      },
      {
        when: { met: 'long' },
        line: 'It went, for a while. That was the week that I was ill, and in bed, and did not knock. Odd.',
        replies: [
          { say: 'Could it be the knocking?', answer: 'The knocking? I do that for the headache.' },
          { say: 'Get well soon.', answer: 'Thank you. I shall knock on wood. Oh. There is none.' },
        ],
      },
    ],
  },
  {
    id: 'juniper',
    name: 'Juniper Skerry',
    role: 'One stone, not for sale',
    // Beside the pedlar on her stack, with a mat of his own.
    ...at(-37.4, 343, 0.95, 30),
    neck: 0.72,
    greeting: 'That one is not for sale.',
    lines: [
      'I have the one stone. It is not for sale. I put it out every morning, so that people can see that it is not.',
      'Tamsin has a hundred things and would part with any of them. I ask you, which of us keeps a shop?',
      'I am an otter. One has a pocket, under the arm. Mine has had the same stone in it since I was a cub.',
    ],
    says: [
      {
        when: { number: { of: 'coins', least: 100_000 } },
        greet: 'No. Not for that either.',
        line: 'You have the look of somebody about to make an offer. Please do. I do so like to say no.',
        replies: [
          { say: 'A thousand coins.', answer: 'No. Oh, that was lovely. Do you do it again?' },
          {
            say: 'I do not want it.',
            answer: 'There is no need to be unkind. It is a very good stone.',
          },
        ],
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'It is a different colour in the wet. I open early when it rains. There is always a crowd, or was, once.',
      },
      {
        when: { holding: { fish: 'pebble-perch' } },
        line: 'Do not hold that so near to it. They will only get talking.',
      },
      {
        when: { met: 'long' },
        line: 'Look who it is. It has been asking after you. In its way. It does not say much.',
      },
    ],
  },
  {
    id: 'delve',
    name: 'Old Mundy Delve',
    role: 'Was here before it',
    ...at(HALF_AT.x - 7.6, HALF_AT.z - 1.4, LAWN, 30),
    neck: 0.6,
    greeting: 'Who put this here?',
    lines: [
      'I dug my hole first. Then they came with an island and put it round. Nobody asked the hole.',
      'It was a good hole. It had nothing round it on any side. You do not get that now.',
      'They are building up. I am building down. We shall see who runs out of island.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'There is weather in my hall. There was no weather before there was a lid. I hold the lid to blame.',
      },
      {
        when: { time: ['day'] },
        greet: 'Is it out, that thing?',
        line: 'They tell me that there is a sun. I have been up to look, twice. I must have come on a bad day.',
      },
      {
        when: { met: 'long' },
        line: 'There is more of it since you were here. I heard it arrive. It wipes its feet on my roof.',
      },
      {
        when: { season: ['winter'] },
        line: 'They say it is winter up there. It is not winter at two metres. It is not anything, and very snug.',
      },
    ],
  },
];
