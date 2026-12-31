import type { Corner, Season, Weather } from './types.ts';

/**
 * The stray weathers (task 5.73.7): four small ones, forty metres across, that have
 * lost their sky and wander over the open sea. Each goes round and round a way of its
 * own by the clock, the same on every server, so one is always somewhere. Under one the
 * fish like it as they do under the real weather, and two bite that do nowhere else.
 * It brings no luck and does nothing else that the real one does. How often its own
 * fish bite is secret (`secret/strays.ts`).
 */
export type StrayKind = 'snow' | 'rain' | 'fog' | 'gust';

export interface StrayWeather {
  id: string;
  kind: StrayKind;
  /** For the chart, and what is said to a boat that comes under it. */
  name: string;
  words: string;
  /** What its fish take it for. */
  lends: { weather?: Weather; season?: Season };
  /** The corners of its way, which is closed, and metres it has gone at the start of the clock. */
  way: readonly Corner[];
  from: number;
  /** Its own two, by their species. */
  fish: readonly [string, string];
}

export interface StrayRules {
  /** Metres from its middle to its edge. */
  radius: number;
  /** Metres a second it wanders. A Rowboat goes four. */
  speed: number;
  weathers: readonly StrayWeather[];
}

export const STRAYS: StrayRules = {
  radius: 20,
  speed: 0.7,
  weathers: [
    {
      id: 'stray-rain',
      kind: 'rain',
      name: 'A stray rain',
      words: 'It is raining, on you and on nobody else. The rain seems glad of the company.',
      lends: { weather: 'rain' },
      way: [
        [189, 516],
        [267, 337],
        [317, 255],
        [450, 200],
        [452, 60],
        [390, -45],
        [286, -30],
        [262, -130],
        // North about, round Simmerdown and out where Mothwick Wood was.
        [262, -330],
        [60, -425],
        [-58, -296],
        [-110, -200],
        [-170, -128],
        [-262, -92],
        [-282, -20],
        [-322, 24],
        // Between Long Legs and Hollowkeel.
        [-331, 74],
        [-378, 146],
        [-330, 230],
        [-262, 300],
        [-240, 470],
        // South about Crookgable.
        [-170, 550],
        [-20, 540],
        [90, 512],
      ],
      from: 0,
      fish: ['fair-weather-friend', 'brolly-skate'],
    },
    {
      id: 'stray-fog',
      kind: 'fog',
      name: 'A stray fog',
      words:
        'A small fog, and you are in it. It is looking for a harbour, and will not ask the way.',
      lends: { weather: 'fog' },
      way: [
        [-338, 486],
        [-230, 540],
        [-240, 420],
        [-290, 290],
        [-447, 182],
        [-640, 131],
        [-581, 136],
        [-553, 474],
        [-508, 639],
      ],
      from: 400,
      fish: ['who-goes-there', 'vague-idea'],
    },
    {
      id: 'stray-snow',
      kind: 'snow',
      name: 'A stray snow',
      words: 'Snow, and all the sky round it is somebody else’s. It is putting a brave face on it.',
      lends: { season: 'winter' },
      way: [
        [-173, -365],
        // Round Rosewater on its far side, between it and the cold.
        [-150, -540],
        [-150, -650],
        [-60, -722],
        [10, -735],
        [-90, -745],
        // And round Gracefall, by the far side of its dome.
        [-275, -773],
        [-430, -700],
        [-430, -566],
        [-392, -432],
        [-243, -389],
      ],
      from: 200,
      fish: ['settling-smelt', 'shaken-globe'],
    },
    {
      id: 'stray-gust',
      kind: 'gust',
      name: 'A lost gust',
      words: 'One gust, by itself. It has had your hat in mind since you came round the corner.',
      lends: { weather: 'wind' },
      way: [
        // Round Duskquill by the north.
        [396, 330],
        [424, 176],
        [560, 140],
        [679, 170],
        [774, -10],
        [1000, -200],
        // Past Thunderhearth on its south side.
        [860, -170],
        [700, -180],
        [520, -196],
        [323, -203],
        [262, -60],
        [470, 20],
        [410, 230],
        [396, 290],
      ],
      from: 700,
      fish: ['hat-thief', 'weathervane-pike'],
    },
  ],
};
