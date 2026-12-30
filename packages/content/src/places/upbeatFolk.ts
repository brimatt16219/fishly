import { DECK, LAWN } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { UPBEAT_AT, UPBEAT_UP } from './theUpbeat.ts';

/** Who is at the Upbeat: a man with one note to play, who has not been told when. */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((UPBEAT_AT.x + x) * 100) / 100,
  z: Math.round((UPBEAT_AT.z + z) * 100) / 100,
});
/** Its lawns lie round the tarn at the top of the mountain. */
const HIGH = Math.round((UPBEAT_UP + LAWN) * 100) / 100;
const NOTE = 'one-note';

export const UPBEAT_FOLK: readonly Townsperson[] = [
  {
    id: 'ambrose-tacet',
    name: 'Ambrose Tacet',
    role: 'Second cymbal',
    ...at(-11.8, -6.8),
    y: HIGH,
    turn: 40,
    reach: 2.4,
    greeting: 'Sh. Any moment now.',
    lines: [
      'I have one note in the whole piece. It is a very good one. It comes right at the start.',
      'That up there is the upbeat. Somebody lifted a hand, and has not brought it down. So it turns.',
      'It rains on everybody here but the podium. One does not rain on a podium.',
      'It hums from three until four, from seven until eight, and so on. Then the Choir turns over. Then nothing.',
      'You need no special rod here. They are not proud fish. They are only early.',
    ],
    after: {
      quest: NOTE,
      line: 'I have played my note. I am waiting for the next piece now. It is quite another kind of waiting.',
    },
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'Is that it? No.',
        line: 'All that noise is only weather. Mine is the one that turns. You will know it by its manners.',
      },
      {
        when: { time: ['night'] },
        line: 'I sleep sitting up, with both hands ready. I have been told that it frightens people.',
      },
      {
        when: { been: 'everybodys-evening' },
        line: "At Everybody's Evening they just start. Without anybody lifting a hand! I had to sit down.",
      },
    ],
  },
];

export const UPBEAT_QUESTS: readonly Quest[] = [
  {
    id: NOTE,
    name: 'One Note',
    kind: 'errand',
    giver: 'ambrose-tacet',
    ask: [
      'You could do something for me, if you have a minute. I have had eleven years of them.',
      'I need to know when. The hum knows. The fish come up to listen to it, so they must know as well.',
    ],
    replies: [
      {
        say: 'Could you not just play it?',
        answer:
          'Just play it. (He looks at the cymbal, and then at you.) And if it is the wrong moment?',
      },
      {
        say: 'Eleven years?',
        answer: 'And before that I was in the triangle section. One learns patience there.',
      },
    ],
    no: 'No hurry. That is rather the trouble with it.',
    steps: [
      {
        goal: 'Land two fish in the middle while it hums',
        waiting:
          'From three until four, seven until eight, eleven until twelve, and again after noon. In the dry round.',
        hints: [
          'Stand on the podium, or on any of its three ways, and cast into the dry water beside it.',
          'It hums in the last hour before the clock comes to four, eight or twelve. Rings go out over the water.',
          'A Boot Note only comes then, and Counted Dace come at any hour. Either will do. They all listen.',
        ],
        task: { by: 'catch', count: 2, area: 'midway-isles', habitat: 'humming-middle' },
      },
      {
        goal: 'Stand on the podium and keep quite still',
        waiting: 'In the very middle. Do not lift a hand, whatever you do. We have one up already.',
        task: {
          by: 'still',
          ...at(0, 0.6),
          reach: 1.5,
          seconds: 12,
          reads: [
            'You stand where somebody stood. All the wet seats look at you. The cloud goes round, and round.',
            'And then you see it: it is not waiting for anybody. It is only that nobody has said that they are ready.',
          ],
        },
      },
      {
        goal: 'Tell Ambrose Tacet that it waits for him',
        task: {
          by: 'talk',
          person: 'ambrose-tacet',
          lines: [
            'For me? (He goes quite pale.) Nobody asked. I thought that one would be ASKED.',
            '(He wipes the cymbal with his sleeve. He breathes in. The cloud, for once, stands still.) Tssh.',
            'There. (It turns again, a little lighter on its feet.) That was the whole of it. It was VERY good.',
          ],
        },
      },
    ],
    prize: { coins: 1500, xp: 1600, bait: { id: 'glow-grub', count: 8 } },
  },
];

export const UPBEAT_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-first-bar',
    island: 'the-upbeat',
    name: 'The first bar',
    hint: 'Something has been put away behind two horns.',
    label: 'Look behind the horns',
    ...at(16.9, -12.2),
    y: HIGH,
    reach: 1.5,
    lines: [
      'A sheet of music, cut in slate so that it would not run. One bar. In it is a rest, and nothing else.',
      'Over it, in a hurried hand: "Slowly. Not yet." And under it: "I have only gone to look for my other glove."',
    ],
    prize: { coins: 350, xp: 450 },
  },
];

/** How high the podium stands, for whoever draws something on it. */
export const PODIUM = DECK;
