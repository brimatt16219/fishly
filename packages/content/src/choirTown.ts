import { HIGH, LOW } from './insides/choirInsides.ts';
import { inRoom } from './insides/index.ts';
import { onSpire } from './places/choir/at.ts';
import { SPIRE } from './places/choir/index.ts';
import type { Knower } from './townTypes.ts';
import type { Townsperson } from './types.ts';

/**
 * Who makes a town of the Sunken Choir besides the first eleven (`choirFolk.ts`): the
 * postman, the keeper of the inn, an angler, the one who knows it all, and a snail with a
 * number on its house. None of them stands where the song brings water. Whoever goes about
 * their day is in `choirWalkers.ts`.
 */
export const CHOIR_TOWNSFOLK: readonly Townsperson[] = [
  {
    id: 'lambert',
    name: 'Lambert Flask',
    role: 'Postman',
    area: 'lanternquay',
    ...onSpire(-8, 9.4),
    y: SPIRE.quay,
    turn: 10,
    reach: 2.2,
    greeting: 'Letter, or rum? One moment.',
    lines: [
      'The post goes down in bottles. So does the rum. They look just the same, and somebody has to try them.',
      'This one was a letter. It said "Dear Aunt". The next one was not a letter at all. Nor was the next.',
      'I throw them in where it goes round. They get there before I have let go. It is a very keen sort of water.',
    ],
    says: [
      {
        when: { post: 'waits' },
        greet: 'That is one for you, I think.',
        line: 'In the box, with a cork in it. I tried it, to be sure. It is a letter. I read only the first half.',
      },
      {
        when: { sent: 'fish' },
        line: 'You were sent a fish. It would not go into a bottle. We both did what we could.',
      },
      {
        when: { done: 'who-put-out-the-lamps' },
        line: 'Every bottle finds its door now. I have had two complaints about the rum, so they are arriving.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain gets into the ink, and then into the rum. It improves one of them.',
      },
    ],
  },
  {
    id: 'honora',
    name: 'Honora Cushing',
    role: 'Innkeeper',
    area: 'lanternquay',
    ...inRoom('choir-cabins', 1.7, 0.2),
    y: LOW,
    turn: 10,
    reach: 2.2,
    greeting: 'I turned it down for you.',
    lines: [
      'I turn down every bed at six. Then I turn down the lamp, and then the sea. It was a bit loud last night.',
      'Lie down once, and the berth is yours, and you will wake down here the next time you come.',
      "These are captains' cabins, dear. The ships had no more use for them. The captains drop in for a nap.",
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'Sh. Number two is just asleep.',
        line: 'I go round once more with my hand flat, like this. Everything lies down a little. Even the draught.',
      },
      {
        when: { been: 'stormcrown-isles' },
        line: 'He SCREWS them down? The guests? I should never. One only has to tuck in the corners.',
      },
      {
        when: { time: ['dawn'] },
        line: 'I turn it all up again at seven. The blankets, the lamp, the sea. In that order, or they get wet.',
      },
      {
        when: { done: 'autumn-two-jars' },
        line: 'They all dreamt of orchards last night. Number two got up and looked for a ladder.',
      },
    ],
  },
  {
    id: 'avis',
    name: 'Avis Treble',
    role: 'Angler',
    area: 'lanternquay',
    // At the brink of the trebles' pool, on the step, where no song brings water.
    ...inRoom('choir-nave', 9.4, 2.4),
    y: HIGH,
    turn: 80,
    reach: 2.2,
    greeting: 'Laaa. No. Laaa. THERE.',
    lines: [
      'I do not use bait. I sing them what I want, and they come up to say that I have got it wrong.',
      'Three little ones always come together: that is a chord. If you land one, the others go flat.',
      'I am after one that sings a hair under the note. I heard it in the spring. I have been under it since.',
    ],
    says: [
      {
        when: { rod: 'pitch-pipe-rod' },
        greet: 'Oh! Give me the note?',
        line: 'You brought your own pipe. I like that. Most people come down here and simply hum.',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: '{n} have got away from you? Sing it out as they go. A long one, going down. It helps.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I sing the bass. Not well. But the bass is very polite about it.',
      },
    ],
  },
  {
    id: 'peregrine',
    name: 'Peregrine Stave',
    role: 'Knows it all',
    area: 'lanternquay',
    ...inRoom('choir-dock', -3.4, -6.6),
    y: LOW,
    turn: 20,
    reach: 2.2,
    greeting: 'I know seven of them.',
    lines: [
      'Seven verses, forwards. Ask me any. The first is about a boat, and the second is about how it was wet.',
      'The eighth? What eighth? Who told you that there was an... (He has gone quite red.) There are seven.',
      'Ask me what is dangerous, what there is left to do, or what a fish would fetch. It is in the sixth, mostly.',
    ],
    says: [
      {
        when: { done: 'the-missing-note' },
        greet: 'I know EIGHT of them.',
        line: 'So it was allowed? All the time? I had it by heart. I used to go behind the boats to hum it.',
      },
      {
        when: { met: 'long' },
        line: 'You were gone for four verses and a bit. I kept count. It was no trouble, I was singing them.',
      },
    ],
  },
  {
    // A snail as high as a table. The number is of brass, and he polishes it.
    id: 'number-nine',
    name: 'Number Nine',
    role: 'Householder',
    area: 'lanternquay',
    ...inRoom('choir-streets', 3, -2.6),
    y: HIGH,
    turn: -50,
    reach: 2.2,
    // Of a snail, as low as his eyes begin.
    neck: 0.58,
    greeting: 'Are YOU Number Eight?',
    lines: [
      '(It is a snail. There is a brass 9 on its shell, and a very small door mat.)',
      'I am looking for Number Eight. There is a noise. It goes on day and night. I have written to him twice.',
      'I would move. But one would have to bring everything, and I should only find that I had.',
    ],
    says: [
      {
        when: { done: 'number-eight' },
        greet: 'Good evening. Mmmmmm.',
        line: 'I am a B flat. I had no idea. One lives in a place for years, and never once hears it from outside.',
      },
      {
        when: { done: 'who-put-out-the-lamps' },
        line: 'Something still puts out a lamp now and then. A draught. Light it, and the fish come up to look.',
      },
      {
        when: { time: ['night'] },
        line: 'Listen to that! At this hour! I have knocked on my wall, and do you know, it knocked back?',
      },
      {
        when: { time: ['dawn'] },
        line: 'I set out for the market on Tuesday. I am nearly at the corner. I expect that it is Thursday.',
      },
    ],
  },
];

/** What he says when he is asked. Every word of it has to be true of the game as it is. */
export const CHOIR_KNOWER: Knower = {
  town: 'sunken-choir',
  person: 'peregrine',
  dangers: [
    {
      line: 'The first verse: whirlpools. In a suit they bring one down here. Without one, one wakes at the Spire.',
    },
    {
      line: 'The Streets and the Rose Room want brass. Leopold sells it, or Gervase casts one for eight fish.',
      until: { done: 'a-bell-that-walks' },
    },
    {
      line: 'The fourth verse: every fourth hour the water goes across. It sets you on the step. It is quite polite.',
    },
    {
      line: 'Five lamps are out in the Streets. Nobody will say who did it. Lambert, on the Spire, asks everybody.',
      until: { done: 'who-put-out-the-lamps' },
    },
  ],
  left: {
    some: 'What is left for you here? That is the seventh verse. It is rather a long one. Sit down.',
    none: 'Nothing at all. You have done the lot. I should have to make up another verse. Could I?',
  },
  price: '{fish}. It rhymes with {coins}, if one sings it. That is what a stall gives.',
  empty: 'You have no fish. There is no verse for that. There is a long rest, and somebody coughs.',
};
