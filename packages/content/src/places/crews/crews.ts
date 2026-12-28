import type { Crew, CrewRules } from '../../crewTypes.ts';
import type { Title } from '../../types.ts';
import { BAILER_JOBS } from './bailers.ts';
import { KETTLE_ROUND, KETTLE_ROUND_JOBS } from './kettleRound.ts';
import { NIGHT_GARDENER_JOBS, NIGHT_GARDENERS } from './nightGardeners.ts';
import { OVERDUE_JOBS } from './overdue.ts';
import { QUIET_SURVEY, QUIET_SURVEY_JOBS } from './quietSurvey.ts';
import { SEARCHER_JOBS } from './searchers.ts';
import { SECOND_ROW, SECOND_ROW_JOBS } from './secondRow.ts';
import { SOFT_SOLE_JOBS, SOFT_SOLES } from './softSoles.ts';
import { aboard, at, jobsOf } from './steps.ts';
import { WALL_WATCH, WALL_WATCH_JOBS } from './wallWatch.ts';

/**
 * The three crews of Lashings (task 5.67.3). Trust with each is a count that only
 * grows: nothing takes it away, nothing is bought with it, and work for one crew costs
 * nothing with another, so all three can be brought to their end. The rules are in
 * `packages/shared/src/crews.ts`, and the room decides.
 */
export const CREWS: readonly Crew[] = [
  {
    id: 'bailers',
    name: 'The Bailers',
    note: 'They keep the town up. Somebody has to, and it leaks.',
    captain: 'brack',
    ranks: [
      { title: 'Damp', trust: 1, words: 'YOU ARE DAMP. THAT IS A RANK. WELCOME.' },
      {
        title: 'Bailer',
        trust: 9,
        gift: { is: 'look', style: 'corks' },
        words: 'HERE IS A HAT. IT FLOATS. YOU MAY NOT, BUT WE SHALL KNOW WHERE YOU WERE.',
      },
      {
        title: 'Stopper',
        trust: 21,
        gift: { is: 'flag' },
        words: 'OUR FLAG. FLY IT. IF ANYBODY ASKS, YOU DO NOT KNOW US.',
      },
      {
        title: 'Plank',
        trust: 37,
        gift: { is: 'tool', emote: 'bail' },
        words:
          'THIS WAS MY FIRST BUCKET. DO NOT THANK ME. I SHOULD ONLY HAVE TO ASK WHAT YOU SAID.',
      },
      {
        title: 'Never Sunk',
        trust: 56,
        gift: { is: 'boat', boat: 'bailers-tub' },
        words:
          'SHE IS YOURS. SHE IS ALL PATCH. THERE WAS A BOAT IN THERE ONCE, AND WE KEPT THE SHAPE.',
      },
    ],
    board: { ...at(aboard('tallies', 'pumps', -1.4, -8.2)), reach: 1.8, label: 'The tallies' },
    flag: {
      field: 0xd8a838,
      mark: 0x2f3a52,
      rows: ['..###..', '.#...#.', '#.....#', '#######', '.#####.', '.#####.', '..###..'],
    },
  },
  {
    id: 'searchers',
    name: 'The Searchers',
    note: 'They hid it so well that they are looking for it still.',
    captain: 'maybury',
    ranks: [
      {
        title: 'Blinker',
        trust: 1,
        words: 'You look about you. That is all it is, really. Blink, and look again.',
      },
      {
        title: 'Digger',
        trust: 14,
        gift: { is: 'look', style: 'mapfold' },
        words:
          'A hat, folded from the first map. It is the only one that has ever kept the rain off anybody.',
      },
      {
        title: 'Cornered',
        trust: 34,
        gift: { is: 'flag' },
        words:
          'Fly our flag. The cross is where it is. We are not agreed on what the rest of it is.',
      },
      {
        title: 'Getting Warmer',
        trust: 60,
        gift: { is: 'tool', emote: 'map' },
        words:
          'You may hold the map. Upside down is quite all right. It is how I have always held it.',
      },
      {
        title: 'Found It',
        trust: 90,
        gift: { is: 'boat', boat: 'searchers-cutter' },
        words:
          'I have been standing on this ship for nine years, looking for her. She is yours. Do not lose her.',
      },
    ],
    board: { ...at(aboard('table', 'maps', 0.9, 4.0)), reach: 1.7, label: 'The map table' },
    flag: {
      field: 0x7a4f9a,
      mark: 0xf2ece0,
      rows: ['##...##', '###.###', '.#####.', '..###..', '.#####.', '###.###', '##...##'],
    },
  },
  {
    id: 'overdue',
    name: 'The Overdue',
    note: 'They died owing, and mean to put it right, bit by bit.',
    captain: 'dot',
    ranks: [
      {
        title: 'Late',
        trust: 1,
        words: 'You came back. We had it down as unlikely. You are Late now. It suits you.',
      },
      {
        title: 'Later',
        trust: 16,
        gift: { is: 'look', style: 'candle' },
        words: 'A candle for your head. We cannot blow it out, you see. We have all had a go.',
      },
      {
        title: 'Long Overdue',
        trust: 40,
        gift: { is: 'flag' },
        words:
          'It is a tablecloth, but it has been up there for so long that ships give way to it.',
      },
      {
        title: 'Written Off',
        trust: 72,
        gift: { is: 'tool', emote: 'toast' },
        words:
          'Your own mug, behind the bar. Nobody has their own mug but us. Do not ask what it is made of.',
      },
      {
        title: 'Quits',
        trust: 108,
        gift: { is: 'boat', boat: 'overdue-ship' },
        words:
          'We are quits. Take her. She is the one we went down in, and she has been no trouble since.',
      },
    ],
    after: ['bailers', 'searchers'],
    shut: 'The gangway is in, dear. It comes down for whoever has the last word of both the others. Take your time.',
    flag: {
      field: 0x9db4c4,
      mark: 0x26303c,
      rows: ['#######', '.#...#.', '..###..', '...#...', '..#.#..', '.#.#.#.', '#######'],
    },
  },
  WALL_WATCH,
  SECOND_ROW,
  SOFT_SOLES,
  KETTLE_ROUND,
  NIGHT_GARDENERS,
  QUIET_SURVEY,
];

export const CREW_RULES: CrewRules = {
  crews: CREWS,
  jobs: [
    ...jobsOf('bailers', BAILER_JOBS),
    ...jobsOf('searchers', SEARCHER_JOBS),
    ...jobsOf('overdue', OVERDUE_JOBS),
    ...jobsOf('wall-watch', WALL_WATCH_JOBS),
    ...jobsOf('second-row', SECOND_ROW_JOBS),
    ...jobsOf('soft-soles', SOFT_SOLE_JOBS),
    ...jobsOf('kettle-round', KETTLE_ROUND_JOBS),
    ...jobsOf('night-gardeners', NIGHT_GARDENER_JOBS),
    ...jobsOf('quiet-survey', QUIET_SURVEY_JOBS),
  ],
  open: 3,
  swaps: 1,
  pays: { fishing: 0.2, away: 1 },
};

/** The title of every rank, and Jethro's word for whoever has ruined him often enough. */
export const CREW_TITLES: readonly Title[] = [
  ...CREWS.flatMap(({ id, ranks }) =>
    ranks.map(
      ({ title }, i): Title => ({
        id: `${id}-${i + 1}`,
        name: title,
        earn: { by: 'crew', crew: id, rank: i + 1 },
      }),
    ),
  ),
  { id: 'ruinous', name: 'Ruinous', earn: { by: 'bargains', count: 25 } },
];
