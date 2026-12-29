import type { CrewJobPlan, CrewRank } from '../../crewTypes.ts';
import { at as quay } from '../../maps/quayPlaces.ts';
import type { GatherPart } from '../../types.ts';
import { inSea, KEEL, LEVEL, SHAPE } from '../lashings/at.ts';
import { SHRINE_Y, LEVEL as SIMMER } from '../simmerdown/at.ts';
import { aboard, at, land, parts, see, some, spot, tell, word } from './steps.ts';

/** Four islands where one lifts a glass to somebody. One's hands are empty, which is about right. */
const TOASTS: readonly { id: string; goal: string; x: number; z: number }[] = [
  { id: 'home', goal: 'On the end of the pier, Lanternquay', ...quay.pier(0, 17) },
  { id: 'reef', goal: 'At the wreck of Brokenback Reef', x: -218.5, z: 141.9 },
  { id: 'bar', goal: 'On Gullwing Bar', x: -275.1, z: 398.3 },
  { id: 'light', goal: 'By the Snuffed Light', x: -77.5, z: 206.9 },
];
const toasts = (count: number): GatherPart[] =>
  TOASTS.slice(0, count).map(({ id, goal, x, z }) => ({
    id,
    goal,
    task: { by: 'emote', emote: 'bow', x, z, reach: 5 },
  }));

const STONES = [
  spot('tidelight', 176.1, -280.4, SHRINE_Y),
  spot('drizzle', -160.9, -35.3),
  spot('kettle', 100.4, -254.6, SIMMER.garden),
];
/** Where the dead of the town used to sit. */
const CHAIRS = [
  aboard('soup', 'soup', 0.9, 6.6),
  aboard('pumps', 'pumps', 1.6, -5.6),
  aboard('rope', 'rope', -0.6, -2.4),
  aboard('garden', 'garden', 0.8, -3.6),
];
/** Beside the bell at the far end of the thirteenth ship. */
const BELL = {
  id: 'bell',
  ...inSea(KEEL.at(-2.6, 8 * SHAPE.keelson.long + 1.9)),
  y: LEVEL.keel,
};
const patience = (rank: CrewRank): number => Math.min(60, 30 + rank * 6);

/**
 * What the Overdue ask for: things they cannot do any more, done for them properly.
 * Nothing here is quick, and none of it is for coins, though they pay. They have to.
 */
export const OVERDUE_JOBS: readonly CrewJobPlan[] = [
  {
    id: 'at-dawn',
    ranks: [1, 5],
    name: 'Without a Sound',
    by: 'dot',
    ask: 'Some fish at dawn, landed without a splash. We used to argue about who had done it last. Nobody had.',
    steps: (rank) => [
      land('At dawn, land fish cleanly', 3 + rank * 2, { time: ['dawn'], clean: true }),
    ],
    away: 4,
  },
  {
    id: 'weather',
    ranks: [1, 5],
    name: 'Sat Out',
    by: 'dot',
    ask: 'Go out in a boat while it blows or rains, and stay there. We always went in. We have regretted it since.',
    steps: () => [
      {
        goal: 'In rain, wind or storm, sail out west',
        task: {
          by: 'visit',
          x: -900,
          z: 380,
          reach: 20,
          afloat: true,
          weather: ['rain', 'wind', 'storm', 'fog'],
          reads: [
            'It comes down on the sea with a noise like a full house clapping. After a while it is for you.',
          ],
        },
      },
      tell(
        'Tell Dot Lately what it was like',
        'dot',
        'Wet? All the way through? ... Oh, that sounds nice. I cannot remember through. Thank you.',
      ),
    ],
    away: 8,
    needs: { boat: true },
  },
  {
    id: 'shown',
    ranks: [1, 5],
    name: 'Only to Look At',
    by: 'dot',
    ask: 'Let us see a Rare one. You keep it. We only want to look, and to say that ours were bigger.',
    steps: (rank) => [
      {
        goal: `Show Dot ${rank < 4 ? 'a Rare fish' : 'an Epic fish'} or rarer`,
        task: {
          by: 'show',
          person: 'dot',
          wants: { rarity: rank < 4 ? 'rare' : 'epic' },
          lines: [
            'Oh, look at you. No, closer, he will not mind. ... Ours were bigger. There. That is everybody satisfied.',
          ],
          wrong: 'We had those on Tuesdays, dear. We have had a great many Tuesdays.',
        },
      },
    ],
    away: 2,
  },
  {
    id: 'toast',
    ranks: [1, 5],
    name: 'To Absent Friends',
    by: 'dot',
    ask: 'Bow to somebody for me, where they would have been. There is a list. They will not be there. That is why.',
    steps: (rank) => [
      parts('Bow where somebody used to be', toasts(rank < 3 ? 2 : rank < 5 ? 3 : 4)),
      tell(
        'Tell Dot Lately',
        'dot',
        'And did anybody say anything? No. No, they never did, when I bowed either. Still. One likes to keep up.',
      ),
    ],
    away: 11,
    needs: { boat: true },
  },
  {
    id: 'patience',
    ranks: [1, 5],
    name: 'A Game of Patience',
    by: 'dot',
    ask: 'Sit down by the gangway and play nothing with me. It is a good game. You lose if you look at the time.',
    steps: (rank) => [
      {
        goal: 'From dusk to dawn, keep still by the gangway',
        task: {
          by: 'still',
          ...at(aboard('gangway', 'square', 0.8, 8.6)),
          reach: 3,
          seconds: patience(rank),
          time: ['dusk', 'night', 'dawn'],
          reads: [
            'Nobody moves. A drop falls. Somebody who is not there says "Snap", and is asked to leave.',
          ],
        },
      },
      tell(
        'Ask Dot who won',
        'dot',
        'You did. You always do, you people. You have somewhere to be afterwards. It shows in the shoulders.',
      ),
    ],
    away: 9,
  },
  {
    id: 'kettle',
    ranks: [1, 3],
    name: 'I Left the Kettle On',
    by: 'dot',
    ask: 'I left the kettle on. On Kettle Rock. It was not called that then. I have not liked to ask.',
    steps: () => [
      tell(
        'Ask Berrin Hobday, on Kettle Rock',
        'berrin',
        'It is on, yes. It was on when I came. I had wondered whose it was. Tell her that it is nearly done.',
      ),
      tell(
        'Tell Dot Lately about the kettle',
        'dot',
        'NEARLY? ... Then I need not have hurried. All that hurrying. I went down the stairs so fast, you know.',
      ),
    ],
    away: 11,
    needs: { boat: true },
  },
  {
    id: 'sorry',
    ranks: [1, 5],
    name: 'He Says Sorry',
    by: 'dot',
    ask: 'Simeon wants to say sorry to two people on Coral Steps. He cannot remember what for. They will know.',
    steps: () => [
      parts('Say sorry for Simeon, on Coral Steps', [
        word(
          'tobias',
          'To Tobias Wren',
          'Sorry? Whatever for? ... The BLUE? That was him? I have been looking at the sky for years.',
        ),
        word(
          'marisol',
          'To Marisol Quill',
          'Fourpence. It was fourpence. Tell him that I forgive the pence. The four I shall have to think about.',
        ),
      ]),
      tell(
        'Tell Dot how they took it',
        'dot',
        'He is crying. It runs up. Do not look, he is shy about which way it runs.',
      ),
    ],
    away: 12,
    needs: { boat: true, visited: 'coral-steps' },
  },
  {
    id: 'at-night',
    ranks: [1, 5],
    name: 'When It Was Quiet',
    by: 'dot',
    ask: 'Fish a night through for us, and do it well. We used to be good at night. Now we are nothing else.',
    steps: (rank) => [
      land('At night, land fish cleanly', 8 + rank * 4, { time: ['night'], clean: true }),
    ],
    away: 4,
  },
  {
    id: 'far-out',
    ranks: [1, 5],
    name: 'Past the Last Lamp',
    by: 'dot',
    ask: 'Something Rare, out of the open sea, where one cannot see a light. That is where most of us stopped.',
    steps: (rank) => [
      land('Land Rare or rarer out of the open sea', 2 + Math.floor(rank / 2), {
        area: 'open-sea',
        rarity: 'rare',
      }),
    ],
    away: 5,
    needs: { boat: true },
  },
  {
    id: 'come-back',
    ranks: [1, 5],
    name: 'Come Back Later',
    by: 'dot',
    ask: 'I want to see if somebody comes back. Go away for two days. Then come and say hello. That is the job.',
    steps: () => [
      { goal: 'Let two days go by', task: { by: 'wait', days: 2 } },
      tell(
        'Say hello to Dot Lately',
        'dot',
        'Oh! It is you. I had put it down for never, and was only going to look up at the end of the week.',
      ),
    ],
    away: 5,
  },
  {
    id: 'stones',
    ranks: [2, 5],
    name: 'Three Without a Name',
    by: 'dot',
    ask: 'Three of ours lie on small islands, with nothing on the stone. Go and say something. Anything polite.',
    steps: () => [
      see('Say something where the three lie', 'Say something', STONES, {
        reads: [
          'You say what one says. The grass moves a little, as it does. It may have been going to.',
        ],
      }),
    ],
    away: 13,
    needs: { boat: true },
  },
  {
    id: 'chairs',
    ranks: [1, 4],
    name: 'Is This Taken?',
    by: 'dot',
    ask: 'We had chairs, down on the ring. Go and see at night if they are warm. Do not sit. They may be taken.',
    steps: (rank) => [
      see('At night, feel if the chairs are warm', 'Feel the seat', some(CHAIRS, 2, rank), {
        time: ['night'],
        reads: [
          'The last one is. A little. On the left side, as if somebody had just turned to speak.',
        ],
      }),
    ],
    away: 9,
  },
  {
    id: 'rare-clean',
    ranks: [3, 5],
    name: 'As It Ought to Be',
    by: 'dot',
    ask: 'Rare ones, and clean, and nobody watching. We shall know. We have not much else to do but know.',
    steps: () => [land('Land Rare fish or rarer cleanly', 2, { rarity: 'rare', clean: true })],
    away: 3,
  },
  {
    id: 'epic',
    ranks: [3, 5],
    name: 'The One He Never Got',
    by: 'dot',
    ask: 'Nathaniel had an Epic one on the line for an hour. Then he looked round to see if we had seen. Land it.',
    steps: () => [land('Land an Epic fish or rarer', 1, { rarity: 'epic' })],
    away: 2,
  },
  {
    id: 'bell',
    ranks: [2, 5],
    name: 'We Heard It Last',
    by: 'dot',
    ask: 'Ring the bell in the Dregs, in the dark. It was the last thing we heard. Make it the last but one.',
    steps: () => [
      see('After dark, ring the bell in the Dregs', 'Ring it once', [BELL], {
        time: ['dusk', 'night'],
        reads: [
          'It goes out over the water, flat and patient. High up in the hung ship a window is opened, and stays open.',
        ],
      }),
      tell(
        'Go back to Dot Lately',
        'dot',
        'That was you. We had all stopped talking. Do you know how seldom that happens? Simeon had to sit down.',
      ),
    ],
    away: 9,
  },
];
