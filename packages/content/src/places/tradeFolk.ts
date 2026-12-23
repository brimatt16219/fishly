import { ROCK } from '../maps/rows.ts';
import type { Townsperson } from '../types.ts';
import { onDial, STOPCLOCK_PLACE } from './stopclock.ts';
import { WEIGHHOUSE_PLACE } from './weighhouse.ts';

const round = (metres: number): number => Math.round(metres * 100) / 100;
const clock = STOPCLOCK_PLACE.sea;
const scales = WEIGHHOUSE_PLACE.sea;
const minder = onDial(9.3, 2);

/** Who minds the clock and who keeps the scales. Every line must be true of the game, as in `townsfolk.ts`. */
export const TRADE_FOLK: readonly Townsperson[] = [
  {
    id: 'ottilie',
    name: 'Ottilie Tarry',
    role: 'Clockminder',
    area: 'lanternquay',
    x: round(clock.x + minder.x),
    y: ROCK,
    z: round(clock.z + minder.z),
    turn: 45,
    reach: 1.8,
    greeting: 'You are early. Or late.',
    lines: [
      'It lay down for a minute, to look at the sky. That was before my grandmother, and she was always late.',
      'There are fish in the works. Each of them keeps to its own hour, and will not be hurried.',
      'I have nine clocks in for mending, and no two agree. I find it restful.',
    ],
    after: {
      quest: 'what-stopped-the-clock',
      line: 'Turn the wheel, and it is whatever hour you like in there. Only for you. I still have to have mine.',
    },
  },
  {
    id: 'hester',
    name: 'Hester Scruple',
    role: 'Weighmaster',
    area: 'lanternquay',
    x: round(scales.x - 3.9),
    y: ROCK,
    z: round(scales.z + 3.4),
    turn: 45,
    reach: 2,
    greeting: 'To the ounce, please.',
    lines: [
      'Lay fish in the empty bowl until it hangs level with the stone. Then the basin fills, for ten minutes.',
      'What goes in the bowl does not come out again. I do say so first. I would not like there to be any feeling.',
      'The stone grows with the best fish you ever landed. A little, not a lot. It is a fair stone.',
      'I will also weigh any one fish on the small scales, against the best that anybody has written down.',
    ],
    after: {
      quest: 'on-the-level',
      line: 'I put you in the book. "Level," it says. I do not write that often.',
    },
  },
];
