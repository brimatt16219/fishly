import type { RiddleWords } from '../types.ts';

/**
 * How the book hints at what a fish likes from the first catch on, before it says so
 * plainly (`tells` in `book.ts`): one phrase for each hour, weather and season, put
 * together by `riddleOf` in `packages/shared`. A choice of several may have words of its
 * own, written with a `+` in the order of the lists in `types.ts`; else its parts are
 * joined. Server only: the page is sent the finished line of a fish it has caught.
 */
export const RIDDLES: RiddleWords = {
  time: {
    dawn: 'before anybody has put a kettle on',
    day: 'while shadows are short',
    dusk: 'as the lamps are being lit',
    night: 'when honest people are asleep',
    'dawn+day': 'from the first gull to the last customer',
    'dawn+dusk': 'whenever the sky cannot decide',
    'dawn+night': 'in the hours that nobody counts',
    'day+dusk': 'between lunch and lamplight',
    'dusk+night': 'once the lamps are lit',
    'day+night': 'at noon and at midnight, and never in between',
    'dawn+dusk+night': 'at any hour but a respectable one',
    'dawn+day+dusk': 'for as long as it can see its own tail',
    'dawn+day+night': "at every hour but the lamplighter's",
  },
  weather: {
    clear: 'under an empty sky',
    rain: 'with rings on the water',
    fog: 'when the far shore has gone',
    wind: 'with the flags out straight',
    storm: 'when sensible boats stay in',
    rainbow: 'under seven colours',
    eclipse: 'when the day goes out',
    stars: 'while the sky is losing stars',
    aurora: 'when the sky hangs out its curtains',
    'clear+wind': 'on a good day for washing',
    'clear+rain': 'in sun or in a shower',
    'clear+storm': 'under no cloud at all, or the worst one',
    'clear+fog': 'when nothing stirs',
    'wind+storm': 'when hats come off',
    'fog+storm': 'when nobody can see their own hand, or keep it still',
    'clear+rainbow': 'when the sun is out, and does not care who sees',
    'rain+storm': 'when the gutters run',
    'rain+fog': 'when everything drips',
    'rain+fog+storm': 'in the kind of weather that gets into boots',
    'rain+wind+storm': 'whenever the shutters bang',
    'rain+fog+wind+storm': 'in any weather but a good one',
    'clear+wind+storm': 'when there is room in the sky',
    'clear+fog+wind': 'on any day that leaves it dry',
    'fog+wind': 'when one hears more than one sees',
    'rain+rainbow': 'when it is wet and pretty',
    'clear+stars': 'when one can count the stars',
    'clear+stars+aurora': 'under a sky with something in it',
  },
  season: {
    spring: 'while things are in bud',
    summer: 'in the long days',
    autumn: 'as the leaves come down',
    winter: 'when breath can be seen',
    'spring+summer': 'in the green half of the year',
    'summer+autumn': 'while there is something to pick',
    'autumn+winter': 'in the half of the year that wants a coat',
    'spring+winter': 'when the ice cannot make up its mind',
    'spring+autumn': 'while the weather is still making plans',
    'summer+winter': 'when it is too hot or too cold to say so',
  },
  none: 'It minds no hour, no weather and no season. It just likes to be asked.',
};
