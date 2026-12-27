import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { EVENING_AT } from './everybodysEvening.ts';

/**
 * Who is at Everybody's Evening: the cook, whoever leads the band, and one guest at a time,
 * who comes by the calendar, a third of every month each. A new guest is an entry here and a
 * model in `tools/models/place_everybodys_evening.py`.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((EVENING_AT.x + x) * 100) / 100,
  z: Math.round((EVENING_AT.z + z) * 100) / 100,
});
const GAP = 'a-gap-in-the-tune';
const LAST = 'the-last-bar';

/** From one day to another of every month. */
const monthly = (from: number, to: number) =>
  Array.from({ length: 12 }, (_, i) => ({
    from: { month: i + 1, day: from },
    to: { month: i + 1, day: Math.min(to, i === 1 ? 28 : [3, 5, 8, 10].includes(i) ? 30 : 31) },
  }));
const GUEST = { ...at(2.6, -4.3), y: LAWN, turn: 20, reach: 2.2 } as const;

export const EVENING_FOLK: readonly Townsperson[] = [
  {
    id: 'augusta-skillet',
    name: 'Augusta Skillet',
    role: 'Cook',
    ...at(-3.9, 2.6),
    y: LAWN,
    turn: 40,
    reach: 2.4,
    greeting: 'Sit, sit. Or play. Not both.',
    lines: [
      'Every stone along the rim is a part. Stand on one and it plays. Step off, and there is a hole in the tune.',
      'My husband built the pier round, so that nobody would have to sit at the end of it.',
      'They come to listen, you know. The more parts, the more of them. Then I catch supper.',
      'By day the band sleeps, and one plays with whoever one has brought. At dusk we all get up.',
    ],
    after: {
      quest: GAP,
      line: 'I was the drum, you know, for two years, with a ladle. It is a relief to have both hands.',
    },
    says: [
      {
        when: { time: ['day'] },
        line: 'It is only me by day, and the stones. I step on the yellow one when I go by. Just once. It is a bell.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain is another drum. It never keeps time, and one cannot be cross with it.',
      },
    ],
  },
  {
    id: 'horatio-quaver',
    name: 'Horatio Quaver',
    role: 'Leads the band',
    ...at(-1.2, -4.3),
    y: LAWN,
    turn: 0,
    reach: 2.4,
    greeting: 'And... NOW. No. Too soon.',
    lines: [
      'Eight parts. I have never had eight people. I have had seven, and a pelican.',
      'Look at your stone if you cannot hear it: it lights up on every note, and the notes fly off it.',
      'Nobody can play it wrongly. I have tried. One can only not play it.',
      'The tune has no end. We simply go on until somebody yawns, and call that the coda.',
    ],
    after: {
      quest: LAST,
      line: 'We know how it ends now. So we never play it to there. It is very good to know, all the same.',
    },
    says: [
      {
        when: { time: ['dusk'] },
        line: 'The lamps are lit. Take a stone, any stone, and the others will get up one by one. They are only shy.',
      },
      {
        when: { time: ['day'] },
        line: 'I rehearse by day. I stand here and wave this. It is going very well. It is very quiet.',
      },
    ],
  },
  {
    id: 'zelda-twelvetrees',
    name: 'Zelda Twelvetrees',
    role: 'Guest: a band of one',
    ...GUEST,
    stays: monthly(1, 10),
    greeting: 'Do not make me laugh. Cymbals.',
    lines: [
      'Drum on my back, cymbals at my knees, a horn under my arm. I have not sat down since April.',
      'I left my last band. We could not agree. I wanted to play louder than I did.',
      'Here for ten days. Somebody else plays the drum here. I stood on the red stone and I CRIED.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'At night I play with my socks over the cymbals. One has neighbours, even on a pier.',
      },
      {
        when: { weather: ['wind'] },
        line: 'In a wind I need not blow the horn at all. I only turn round slowly.',
      },
    ],
  },
  {
    id: 'bertrand-pause',
    name: 'Bertrand Pause',
    role: 'Guest: plays the rests',
    ...GUEST,
    stays: monthly(11, 20),
    greeting: '...',
    lines: [
      '... (He holds up a finger, waits, and lowers it.) There. That was one of mine.',
      'Anybody can play the notes. I play what is between them. Without me it would all happen at once.',
      'They paid me for a whole evening once. I was magnificent. Nobody noticed. That is the point of it.',
    ],
    says: [
      {
        when: { time: ['day'] },
        line: 'By day there is nothing between nothing. I am on holiday, strictly speaking.',
      },
      { when: { weather: ['fog'] }, line: '... The fog is a colleague.' },
    ],
  },
  {
    id: 'mungo-reed',
    name: 'Mungo Reed',
    role: 'Guest: the comb',
    ...GUEST,
    stays: monthly(21, 31),
    greeting: 'Have you a bit of thin paper?',
    lines: [
      'A comb and a bit of paper. My whole family had only the one comb. Our hair was dreadful, but the evenings!',
      'I played before a queen. She was in front of me in a queue. She turned round, too.',
      'I leave at the end of the month. I always do. It makes the first of the month so sad, and so good.',
    ],
    says: [
      {
        when: { weather: ['rain'] },
        line: 'Damp paper gives you a lower note. A whole wet summer once, and I was the bass.',
      },
      {
        when: { time: ['dusk'] },
        line: 'Hear that? The third lamp hums before it is lit. I take my note from it.',
      },
    ],
  },
];

export const EVENING_QUESTS: readonly Quest[] = [
  {
    id: GAP,
    name: 'A Gap in the Tune',
    kind: 'errand',
    giver: 'augusta-skillet',
    ask: [
      'Listen. Dum, da dum, and then nothing. There is a gap in it. It has been there since spring.',
      'I fill in with the ladle, but then the soup catches. I have done both. Ask anybody who ate it.',
      'You have two feet. That is one more than it takes.',
    ],
    replies: [
      { say: 'I cannot play anything.', answer: 'Nor can the stone. It manages.' },
      { say: 'What if I play it wrongly?', answer: 'Then it is jazz, and we charge more.' },
    ],
    no: 'Then hum a little as you go. Every bit helps.',
    steps: [
      {
        goal: 'Play three parts, each on its own stone',
        waiting: 'Along the rim. Eight of them, all in colours. Stand in the middle of one.',
        hints: [
          'The round coloured stones by the edge. Stand on one and it begins on the next beat.',
          'A stone counts once. Go on to the next.',
          'By day or by night, it does not matter for this one. The stones are always awake.',
        ],
        task: { by: 'act', act: 'part', count: 3 },
      },
      {
        goal: 'Play until all eight parts sound',
        waiting:
          'At dusk. Stand on a stone and stay on it, and they will get up, one after another.',
        hints: [
          'It wants the band, and the band wants the lamps lit: from dusk until an hour after midnight.',
          'One gets up about every eight seconds, as long as you stay on your stone. You may fish from it.',
          'By day it takes eight friends. With a few friends at dusk it takes no time at all.',
        ],
        task: { by: 'act', act: 'all-parts', count: 1 },
      },
      {
        goal: 'Land a fish while everybody listens',
        waiting:
          'Now, from your stone! They are all down there with their mouths open. It would be rude not to.',
        hints: [
          'Stay on your stone and cast outwards from it. If you step off, there is a gap again.',
          'All eight have to sound as your line goes in. Count the colours that light up.',
          'If the band has packed up, come back at the next dusk.',
        ],
        task: { by: 'catch', count: 1, area: 'midway-isles', habitat: 'all-listen' },
      },
      {
        goal: 'Go and have some soup',
        task: {
          by: 'talk',
          person: 'augusta-skillet',
          lines: [
            'No gap! Did you hear? I stood here with the ladle and had nothing to do. I nearly wept into the pot.',
            'It was my husband who played that part. He has gone to see his sister. He is only away until Thursday.',
            'It has been a long week. Here. The first bowl goes to the band, and that is you.',
          ],
        },
      },
    ],
    prize: { coins: 300, xp: 420, bait: { id: 'glow-grub', count: 10 } },
  },
  {
    id: LAST,
    name: 'The Last Bar',
    kind: 'errand',
    giver: 'horatio-quaver',
    needs: { quests: [GAP] },
    soon: 'You have a good stance. See to Augusta first: if the soup catches, the brass section weeps.',
    ask: [
      'May I tell you a dreadful thing? We do not know how it ends.',
      'Whoever made it sailed off before the last bar. "You will hear it," they said. That was thirty years ago.',
      'I listen with my ears. Perhaps that is the mistake. You go about in boats. You might do it otherwise.',
    ],
    no: 'No, no. Quite right. After thirty years one more evening is nothing.',
    steps: [
      {
        goal: 'Keep still behind the stage at night',
        waiting: 'Behind the stage, where nobody ever sits. Half a minute. I always meant to.',
        hints: [
          'Round the stage, to the edge of the pier at the back. After nine in the evening.',
          'Stand quite still there, and do not cast.',
          'It counts from the moment that you stand still, and begins again if you walk.',
        ],
        task: {
          by: 'still',
          ...at(0, -10.3),
          reach: 1.8,
          seconds: 25,
          time: ['night'],
          reads: [
            'From here one does not hear the tune, only what it does to the water. It goes out, ring after ring.',
            'And a little later something comes back. Four notes, very low. Something out there knows how it ends.',
          ],
        },
      },
      {
        goal: 'Land two fish that have come from far out',
        waiting:
          'Low, you say? Then it was none of ours. Ask those who come when there are four parts or more.',
        hints: [
          'They come when at least four stones play. With all eight it is another crowd altogether.',
          'From dusk on, stand on a stone, wait for three more to join, and cast.',
          'The whole crowd comes at eight parts. Cast before that, or step off and begin again.',
        ],
        task: { by: 'catch', count: 2, area: 'midway-isles', habitat: 'many-listen' },
      },
      {
        goal: 'Dance before the stage',
        waiting:
          'They wagged in time? In THREE? But we play it in four! Show me. Before the stage.',
        task: {
          by: 'emote',
          emote: 'dance',
          ...at(0, -2.8),
          reach: 3.4,
          reads: [
            'You dance it as the fish did: one, two, three, and round. Behind you the band falls quite silent.',
            'Horatio counts on his fingers. He gets to three. He begins, very slowly, to smile.',
          ],
        },
      },
      {
        goal: 'Tell Horatio Quaver how it ends',
        task: {
          by: 'talk',
          person: 'horatio-quaver',
          lines: [
            'It turns into a waltz. Of course. One cannot dance alone to a waltz. That is why they would not say.',
            '(He writes nothing down. He plays it once, on nothing, with two fingers.) There. Oh, that is good.',
            'We shall never play it. If we did, everybody would go home. But I shall know, and so will you.',
          ],
        },
      },
    ],
    prize: { coins: 380, xp: 520, bait: { id: 'peeler-crab', count: 12 } },
  },
];

export const EVENING_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-pelicans-chair',
    island: 'everybodys-evening',
    name: 'The seventh seat',
    hint: 'One bench on the round pier is kept for a large mouth.',
    label: 'Look under the bench',
    ...at(3, -2.6),
    y: LAWN,
    reach: 1.2,
    lines: [
      'There is a cushion under this one, with a dent in it, and one long white feather.',
      'And a small fish, quite fresh, laid out on a napkin. They still keep a place for the pelican.',
    ],
    prize: { coins: 90, xp: 130, bait: { id: 'silver-minnow', count: 5 } },
  },
  {
    id: 'the-ladles-dent',
    island: 'everybodys-evening',
    name: 'Behind the stove',
    hint: 'The cook of the round pier has drummed on something.',
    label: 'Look behind the stove',
    ...at(-6.6, 0.9),
    y: LAWN,
    reach: 1.2,
    lines: [
      'The back of the stove is all small dents, in rows of four. In every row the last one is a little deeper.',
      'Lower down is another row, older, made with something heavier. It matches hers, dent for dent.',
    ],
    prize: { coins: 90, xp: 130, bait: { id: 'eel-strip', count: 4 } },
  },
];
