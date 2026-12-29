import { keeperAt } from './inns.ts';
import { at } from './maps/quayPlaces.ts';
import { LAWN } from './maps/rows.ts';
import type { Townsperson } from './types.ts';

/**
 * Who keeps the inns (`inns.ts`), one in each large town. Each is quite sure of
 * one thing about beds. What they say of a player's own is with the inn.
 */
export const INN_FOLK: readonly Townsperson[] = [
  {
    id: 'bettany',
    name: 'Bettany Cope',
    role: 'Innkeeper',
    area: 'lanternquay',
    // Beside the door of the Spare Blanket, on the green of the quiet quarter, with an armful of blankets.
    ...at.inn(1.9, 4),
    y: LAWN,
    turn: 0,
    reach: 2.2,
    greeting: 'There is always a bed.',
    lines: [
      'This is the Spare Blanket. Three were asked for tonight, so I have made up four.',
      'Any one of them can be yours, for nothing. Go in and lie down, or only say so.',
      'Whoever has a bed here begins here, the next time they come. Unless they were only gone a minute.',
      'One bed too many, every night. In the morning nobody has slept in it. I do take it to heart.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'I am turning them down.',
        line: 'Four. I know what I was asked for. And if somebody comes over that hill at ten, soaked, what then?',
      },
      {
        when: { time: ['dawn'] },
        greet: 'Good morning. Out you come.',
        line: 'Not slept in. I looked twice. I folded the corner back again, in case they are only late.',
      },
      {
        when: { weather: ['storm', 'rain'] },
        line: 'In weather like this I leave the door on the latch. Somebody is always nearly here.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'There is a cook in the Fen who lays one place too many. We have never met. I think of her at about six.',
      },
      {
        when: { met: 'long' },
        greet: 'Your pillow has been asking.',
        line: 'I aired it every day. On the sixth it had stopped looking at the door, so I turned it over.',
      },
      {
        when: { done: 'one-bed-too-many', days: 1 },
        line: 'Cuthbert slept until noon, and nobody asked him for a thing. So tonight I have made up five.',
      },
      {
        when: { time: ['day'] },
        line: 'Settle something for me. How many pillows does a person want?',
        replies: [
          { say: 'One.', answer: 'One. Yes. And where does the other one sleep?' },
          { say: 'Two.', answer: 'I will put down three.' },
          {
            say: 'I sleep on my coat.',
            answer: 'Do not tell me that. Now I shall lie awake, and it will be a good bed wasted.',
          },
        ],
        off: 'I will put you down for two!',
      },
    ],
  },
  {
    id: 'ondine',
    name: 'Ondine Pottle',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...keeperAt('coral-steps'),
    reach: 2.2,
    greeting: 'Mind the plug.',
    lines: [
      'The Fourth Riser. Our beds are bath tubs, and they are dry. The sea has been told.',
      'Sleep in it once, and here is where you wake the next time you come. It costs you the climb.',
      'Head uphill, please. I will tell you which way that is when I have been round with a marble.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'Uphill is north tonight.',
        line: 'This morning it was the cupboard. I have moved your pillow twice, and I am not sure of it now.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'One of the tubs has begun to fill. The guest says that it is lovely. That is not what it is FOR.',
      },
      {
        when: { been: 'emberjaw-caldera' },
        line: 'Dulcie Warmington keeps an inn in a mouth. I wrote to ask which end is uphill. "He decides," she wrote.',
      },
      {
        when: { time: ['dawn'] },
        line: 'Did you sleep? With your head where I put it? Then why is your hair all on one side?',
      },
      {
        when: { done: 'uphill', days: 1 },
        line: 'A pillow at both ends. One guest sat up in the middle all night, to be fair to both of them.',
      },
      {
        when: { time: ['day'] },
        line: 'Theodora says that the stair is straight. Then it is my guests who are crooked. Some of them are.',
      },
    ],
  },
  {
    id: 'isolde',
    name: 'Isolde Rushlight',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...keeperAt('mistmere-fen'),
    reach: 2.2,
    greeting: 'It is dry in there. Feel it.',
    lines: [
      'This is the one dry room in Mistmere. I put all I had into the roof. Then the rest of the house sank.',
      'Lie down in it once, and it is yours. You will wake here the next time you come.',
      'Somebody must have slept better in the damp. I only want them to say so. I shall not be cross.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Hear that? On the OUTSIDE.',
        line: 'I stand under it and look up. Not a drop. I have never told anybody how lonely that is.',
      },
      {
        when: { weather: ['fog'] },
        line: 'It gets in under the door, and stands about. I have asked it to sit down or go.',
      },
      {
        when: { done: 'one-fish-short' },
        line: 'Aunt Posset says that hers is a dry house too. That is steam. I have nothing against steam.',
      },
      {
        when: { time: ['dawn', 'day'] },
        line: 'You can tell me. Did you sleep better out there, with a wet sock on?',
        replies: [
          {
            say: 'Yes. I am sorry.',
            answer:
              'I KNEW it. Oh, thank you. Eighteen years. Was it the dripping? It is the dripping.',
          },
          { say: 'No. Dry is better.', answer: 'You are very kind. They are all so very kind.' },
          { say: 'I did not sleep.', answer: 'No. One lies there and listens to it not dripping.' },
        ],
        off: 'It was the sock!',
      },
    ],
  },
  {
    id: 'dulcie',
    name: 'Dulcie Warmington',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...keeperAt('emberjaw-caldera'),
    reach: 2.2,
    greeting: 'Warm enough?',
    lines: [
      'The Back Molar. It began in a tooth. He grinds them, so I moved the beds out here.',
      'Have a lie down, and the bed is yours. The next time you come you will wake up in it.',
      'There is a second blanket, if you should be cold. You need only ask. I have had it ready for years.',
    ],
    says: [
      {
        when: { been: 'frostspire-reach' },
        line: 'You have come from the ice. You must be frozen. No? Not anywhere? Well. It is here, on my arm.',
      },
      {
        when: { time: ['night'] },
        greet: 'He is breathing out. Toasty.',
        line: 'At night he breathes out, and that does for every bed on this beach. Nobody has ever rung for a blanket.',
      },
      {
        when: { weather: ['rain', 'storm', 'wind'] },
        line: 'A bit of weather! Is that a shiver? No. It was a yawn. I do beg your pardon.',
      },
      {
        when: { time: ['day', 'dusk'] },
        line: 'Would you like a second blanket?',
        replies: [
          {
            say: 'Yes, please.',
            answer:
              'Oh. I had not thought what one does next. Hold it. No, like this. Is that all right?',
          },
          {
            say: 'I am far too hot.',
            answer:
              'Yes. They all are. With you I thought that there was something about the shoulders.',
          },
          { say: 'Have you got a fan?', answer: 'I have a blanket.' },
        ],
        off: 'It is wool!',
      },
    ],
  },
  {
    id: 'ingrith',
    name: 'Ingrith Eider',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...keeperAt('frostspire-reach'),
    reach: 2.2,
    greeting: 'All ten still there?',
    lines: [
      'The Lace Hole. It is warm as far in as the pillow. After that it is a boot.',
      'Lie down in it, and it is yours. You will wake here the next time you come, toes and all.',
      'I count the toes at breakfast. Everybody holds still for it. We are one over, and nobody will say.',
    ],
    says: [
      {
        when: { time: ['dawn'] },
        greet: 'Do not put your socks on.',
        line: 'Forty-one. I have been round twice. Nobody is in trouble. I should only like to see it.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        line: 'Come in and stand on the mat. No, let me see. Eight, nine. Move your boot. Ten. You may go.',
      },
      {
        when: { been: 'emberjaw-caldera' },
        line: 'Dulcie Warmington has a blanket that nobody wants. I could place it in a minute. She will not send it.',
      },
      {
        when: { time: ['night'] },
        line: 'I go round with a candle when they are asleep. One of them counts mine. I have never caught who.',
      },
    ],
  },
  {
    id: 'philadelphia',
    name: 'Philadelphia Cott',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...keeperAt('lashings'),
    reach: 2.1,
    greeting: 'Does it swing enough for you?',
    lines: [
      'Eleven hammocks, one off each ship. They miss the sea, so I rock them by hand when it is calm.',
      'Lie down in this one and it is yours. The next time you come, here is where you wake.',
      'Nobody can sleep in a thing that stands still. They only lie there, waiting for it to begin.',
    ],
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'My evening off.',
        line: 'On a night like this it does itself. I sit on my hands. I do not know what to do with them.',
      },
      {
        when: { weather: ['clear'] },
        line: 'Flat calm. Eleven of them, and two arms. I do five, and run, and do the other six.',
      },
      {
        when: { been: 'lanternquay', time: ['dusk'] },
        line: 'I tried a bed ashore once. It had four legs, and it used all of them. I was sick by midnight.',
      },
      {
        when: { time: ['dawn'] },
        line: 'You talked in your sleep. You said "left a bit". So I went left a bit. Was that right?',
      },
    ],
  },
  {
    id: 'leocadia',
    name: 'Leocadia Damp',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...keeperAt('swelter'),
    reach: 2.2,
    greeting: 'Bed, breakfast and bucket.',
    lines: [
      'Dry beds, right under the leaf. And a bucket under every guest, for when it is not.',
      'Lie down once, and the bed is yours, and so is the bucket. You will wake here the next time you come.',
      'I can tell who anybody is by the sound of their bucket. You will be a low one, I think.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Listen. All of them at once.',
        line: 'That high one is a teacher. The slow one owes me for a week. It is as good as a book.',
      },
      {
        when: { weather: ['clear'] },
        line: 'When it stops, nobody can sleep. I go round with a jug and drip a little, till they are off.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'There is a room in the Fen that has not one bucket in it. I asked how they know when to wake up.',
      },
      {
        when: { time: ['night'] },
        line: 'Number four is full, and he is smiling. I shall not empty it. One should not wake a man for that.',
      },
    ],
  },
  {
    id: 'hugh',
    name: 'Hugh Battens',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...keeperAt('stormcrown-isles'),
    reach: 2.2,
    greeting: 'Hold still a moment.',
    lines: [
      'Every bed is screwed down, and so is every chair, and the soup. I have never lost a guest who sat still.',
      'Lie down once, and the bed is yours, and you will wake here the next time you come. Both ends of you.',
      'I do screw down guests as well, if they do not object in time. You would be surprised how few do.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'A quarter turn more, I think.',
        line: 'In a real one I go round at midnight with the long screwdriver. They hear me, and sleep like children.',
      },
      {
        when: { been: 'lashings' },
        line: 'Hammocks! She told me herself. Beds that SWING. I had to sit down. I was screwed down already, luckily.',
      },
      {
        when: { time: ['dawn'] },
        line: 'Nobody rolled out. Nobody ever has. One gentleman could not be got out until eleven.',
      },
    ],
  },
  {
    id: 'mabel',
    name: 'Mabel Canvas',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...keeperAt('old-daylight'),
    reach: 2.2,
    greeting: 'Wipe the grey off, please.',
    lines: [
      'Forty years in a tent, and I have never once shut the door. There is no door. That is how I began.',
      'Lie down once, and the bed is yours, and you will wake here the next time you come.',
      'They go by in the night. You will not hear them. You will only notice that your tea has rings in it.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'Not now. Go and look.',
        line: 'The beds will still be here. The light goes down at six, and by half past seven they are all round it.',
      },
      {
        when: { time: ['dawn'] },
        line: 'You slept with your face to the lake. Everybody does. I have stopped putting pillows at the other end.',
      },
      {
        when: { been: 'swelter' },
        line: 'A bucket under every bed, she has. I had one letter from her. It arrived damp.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'If the tent goes, hold on to your bed. The bed is pegged. I learned it the other way round.',
      },
    ],
  },
];
