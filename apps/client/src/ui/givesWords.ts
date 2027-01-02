import {
  AREAS,
  BAIT_CLASSES,
  BAND,
  type BaitClass,
  type GearGives,
  type MomentLook,
  type RodMoment,
  type StatChange,
  VARIANTS,
  type Weather,
} from '@fishly/content';

/** What a rod, a charm or an enchant gives, in words: a line for each thing `GearGives` can hold. */

const percent = (share: number): string => `${Number((share * 100).toFixed(1))}%`;
/** Such as "twice as often" and "50% more often". */
const often = (times: number): string => {
  if (times === 2) return 'twice as often';
  if (times === 3) return '3 times as often';
  return times > 1 ? `${percent(times - 1)} more often` : `${percent(1 - times)} less often`;
};
const more = (share: number, up: string, down: string): string =>
  `${percent(Math.abs(share))} ${share > 0 ? up : down}`;

const coatName = (id: string): string =>
  VARIANTS.coats.find((coat) => coat.id === id)?.name ?? 'special';
/** What each kind of bait is called for a rod whose gift follows it. */
const BAIT_WORDS: Record<BaitClass, string> = {
  coat: 'Coat bait',
  luck: 'Lucky bait',
  lure: 'Quick bait',
  steady: 'Calm bait',
  plain: 'Any other',
};

const STAT_NAMES = { lure: 'Lure', luck: 'Luck', control: 'Control', calm: 'Calm' } as const;

/** Such as "Lure +20, Control -6". */
export function statWords(stats: StatChange): string {
  return Object.entries(STAT_NAMES)
    .flatMap(([key, name]) => {
      const value = stats[key as keyof StatChange];
      return value ? [`${name} ${value > 0 ? '+' : ''}${value}`] : [];
    })
    .join(', ');
}

const listed = (words: readonly string[]): string =>
  words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

function whenWords({ time, weather, area, stats }: NonNullable<GearGives['when']>): string {
  const place = area && AREAS.find(({ id }) => id === area)?.name;
  return [
    statWords(stats),
    ...(time ? [`at ${listed(time)}`] : []),
    ...(weather ? [`in ${listed(weather)}`] : []),
    ...(place ? [area === 'open-sea' ? `in the ${place}` : `at ${place}`] : []),
  ].join(' ');
}

const WEATHER_WORDS: Record<Weather, string> = {
  clear: 'the sun',
  wind: 'wind',
  rain: 'rain',
  fog: 'fog',
  storm: 'storm',
  aurora: 'the aurora',
  eclipse: 'an eclipse',
  rainbow: 'a rainbow',
  stars: 'falling stars',
};

const FALLS = {
  dumpling: 'a dumpling',
  crumb: 'a crumb of light',
  petal: 'a blossom',
  parcel: 'a parcel',
} as const;

/** What the older rods do once the fish was held for long enough. */
const WORKS: Partial<Record<MomentLook, string>> = {
  ladle: 'a full ladle pours',
  rake: 'the moon is raked up',
  cradle: 'the track rocks it to sleep',
  whiteheat: 'the bar is white hot',
  hush: 'the great one listens',
  crown: 'a ring of storm closes',
};
/** How much every second counts while something lasts. */
const counts = (more: number): string => `counts ${(1 + more).toFixed(2).replace(/0$/, '')} times`;

/** Kinds that the newer rods have as well, in the words of the older ones. */
function lookWords(moment: RodMoment): string[] | undefined {
  if (!('look' in moment) || !moment.look) return undefined;
  switch (moment.kind) {
    case 'lamps': {
      const [one, all] =
        moment.look === 'coral'
          ? ['A branch of coral grows', 'branches bloom at once']
          : ['A pane of glass lights up', 'make the whole window'];
      return [
        `${one} for each ${moment.each} s on a fish`,
        `All ${moment.count} ${all}: worth ${moment.seconds} s, and it stops for ${moment.stops} s`,
      ];
    }
    case 'echo':
      return [
        'The fish leaves a burning trail behind it',
        `With your bar on fish and trail, every second ${counts(moment.seconds)}`,
      ];
    case 'strikes':
      return [
        `Each ${moment.holds} s on a fish its weather breaks: wind, rain, lightning`,
        `Worth ${moment.seconds} s, then twice, then three times as much`,
        `The lightning stops the fish for ${moment.stops} s`,
      ];
    case 'stabs':
      return [
        `${moment.holds} s on a fish, and a great bell rings: worth ${moment.seconds} s`,
        `Its echo is worth as much again, and stops the fish for ${moment.stops} s`,
      ];
    case 'eclipse':
      return [
        `${moment.holds} s on a fish, and something huge below pulls with you`,
        `For ${moment.lasts} s every second on it ${counts(moment.seconds)}`,
      ];
    case 'aurora':
      return [
        `It grows dark. Each ${moment.holds} s on a fish a sleeper comes to the lamp`,
        `Each has every second count for ${moment.seconds} s more. A slip sends one off`,
        `With all ${moment.count} the fish stops for ${moment.stops} s`,
      ];
    default:
      return undefined;
  }
}

/** What can be seen of a rod in a fight, and what the player does for it. */
function momentWords(moment: RodMoment): string[] {
  const old = lookWords(moment);
  if (old) return old;
  const worth = 'seconds' in moment ? `worth ${moment.seconds} s on it` : '';
  switch (moment.kind) {
    case 'works':
      return [
        `${moment.holds} s on a fish, and ${WORKS[moment.look] ?? 'it does its work'}: ${worth}`,
        `The fish stops for ${moment.stops} s${moment.slows ? `, then goes at half its speed for ${moment.slows} s` : ''}`,
      ];
    case 'closes':
      return moment.look === 'icing'
        ? [
            'Ice creeps in from both ends while you hold the fish',
            `After ${moment.holds} s it is caught in it, and stops for ${moment.stops ?? 0} s`,
          ]
        : [
            'Blocks of stone close in from both ends while you hold the fish',
            `After ${moment.holds} s they stand, and the fish has half the room: ${worth}`,
          ];
    case 'stairs':
      return [
        `The catch goes up ${moment.count} stairs, each ${worth}`,
        `As you slip, it holds on the last one for ${moment.bears} s`,
      ];
    case 'ribbons':
      return [
        `Every ${moment.every} s a loose ribbon floats by`,
        `As your bar with the fish meets it, it grants a small wish:`,
        `One is ${worth}, the next stops the fish for ${moment.stops} s`,
      ];
    case 'pours':
      return [`The first ${moment.lasts} s on a fish pour in: each ${counts(moment.seconds)}`];
    case 'stains':
      return [
        'Bog water stains the fish, darker with each second you hold it',
        `After ${moment.grows} s every second on it ${counts(moment.seconds)}`,
      ];
    case 'wisps':
      return [
        `A little light for each clean catch in a row, up to ${moment.most}`,
        `With all of them every second ${counts(moment.seconds * moment.most)}`,
        'They flee as the fish slips off your bar',
      ];
    case 'poles':
      return [
        `Every ${moment.every} s the pole pushes your bar towards the fish`,
        `On the fish, the push is ${worth}`,
      ];
    case 'pricks':
      return [
        `Pricks the fish as it turns round on your bar: ${worth}`,
        `It stops for ${moment.stops} s. Once in ${moment.rests} s at most`,
      ];
    case 'foresees':
      return [
        `From ${Math.round(moment.from * 100)}% of the catch a lamp shows where the fish goes next`,
        `By its light every second on the fish ${counts(moment.seconds)}`,
      ];
    case 'masks':
      return [
        `Three masks take turns, each for ${moment.each} s on the fish`,
        `The calm one slows it. Under the quick one a second ${counts(moment.quick)}`,
        `The golden one is ${worth} as it goes`,
      ];
    case 'wave':
      return [
        `Every ${moment.every} s ${moment.of ? 'a gust of leaves' : 'a wave'} crosses the track, from each side in turn`,
        `Hold the fish as it passes: ${worth}`,
        `Off your bar, the ${moment.of ? 'gust' : 'wave'} carries the fish towards it`,
      ];
    case 'charge':
      return [
        `${moment.holds} s on a fish load it. The second key fires: ${worth}`,
        `The fish smoulders, and swims at half its speed for ${moment.burns} s`,
      ];
    case 'falls':
      return [
        `Every ${moment.every} s ${FALLS[moment.of ?? 'dumpling']} drops near the fish`,
        `Catch it with the bar, and it is ${worth}`,
      ];
    case 'lamps':
      return [
        `A lantern lights for each ${moment.each} s on a fish`,
        `All ${moment.count} burst: ${worth}, and the fish stops for ${moment.stops} s`,
      ];
    case 'slam':
      return [
        `${moment.holds} s on a fish without a slip, and a great ${moment.of === 'brick' ? 'stone comes' : 'lid slams'} down`,
        `The blow is ${worth}, and the fish stops for ${moment.stops} s`,
      ];
    case 'stabs':
      return [
        `After ${moment.holds} s on a fish the point lunges ${moment.count} times, quick as you like`,
        `Each that finds the fish on your bar is ${worth}`,
        `The last one pins it for ${moment.stops} s`,
      ];
    case 'decoy':
      return [
        'A dark fish swims round the light one, and is not real',
        `${moment.holds} s on the light one, clear of the dark one: ${worth}`,
        `${moment.fools} s over the dark one, and you lose ${moment.costs} s of the catch`,
      ];
    case 'hand':
      return [`${moment.holds} s on a fish, and a hand snatches it: ${worth}`];
    case 'dodge':
      return [
        `Every ${moment.every} s a conker comes down near the fish`,
        `Be out from under it with the bar, or lose ${moment.seconds} s of the catch`,
      ];
    case 'tiptoe':
      return [
        `From ${percent(moment.from)} of the catch on you go on tiptoe${moment.of ? ', over ice' : ''}`,
        'The fish hears nothing, and stands still while you hold it',
      ];
    case 'signs':
      return [
        `Every ${moment.rests} s ${moment.count} lamps light up, with one, two and three marks`,
        `Touch them in that order: ${worth}. The fish stops for ${moment.stops} s`,
        'One out of its turn, and they all go dark. It costs no more than that',
      ];
    case 'strikes':
      return [
        `Every ${moment.holds} s on it lightning strikes, with one fork more each time`,
        `Each fork is ${worth}. With ${moment.count} the fish stops for ${moment.stops} s`,
        `Off the fish for ${moment.slips} s, and it begins with one again`,
      ];
    case 'bombs':
      return [
        'The second key lays a bomb where your bar is',
        `It goes off after ${moment.fuse} s. With the fish near it is ${worth}`,
        `The fish stops for ${moment.stops} s. One that hits nothing costs nothing`,
      ];
    case 'middle':
      return [
        "Only the bar's golden middle wins. Beside it the fish is only held",
        `Kept in there, the gold grows from ${percent(moment.from)} of the bar to ${percent(moment.to)}`,
        `Every second in it counts ${(1 + moment.seconds).toFixed(1)} times`,
      ];
    case 'kicks':
      return [
        `Every ${moment.every} s the fish kicks and is off to one side`,
        `Hold it through that: ${worth}`,
      ];
    case 'grates':
      return [
        `${moment.holds} s on a fish, and two gates shut on either side of it`,
        `It cannot get out for ${moment.stays} s, and that is ${worth}`,
      ];
    case 'temper':
      return [
        `Let the fish slip, and this rod is cross for ${moment.lasts} s`,
        `The bar is ${percent(moment.narrower)} narrower then, and each slip begins it anew`,
        `Every second on the fish counts ${(1 + moment.seconds).toFixed(2)} times meanwhile`,
      ];
    case 'spells':
      return [
        `Every ${moment.every} s a spell lies on the track, and it may be cursed`,
        `Touch a round one: ${worth}. The fish stops for ${moment.stops} s`,
        `Touch a thorny one, and it costs ${moment.costs} s. Let it go by`,
      ];
    case 'aurora':
      return [
        `Every ${moment.holds} s on it one more northern light hangs over the reel`,
        `Each has every second count for ${moment.seconds} s more. A slip puts one out`,
        `With all ${moment.count} the fish stops for ${moment.stops} s, and none goes out for ${moment.lasts} s`,
      ];
    case 'lines':
      return [
        `Every ${moment.holds} s on a fish write one more line on a page`,
        `${moment.count} lines fill it: ${worth}, and the fish stops for ${moment.stops} s`,
        `Off the fish for ${moment.slips} s, and the last line is wiped away`,
      ];
    case 'echo':
      return [
        `A pale fish swims where the real one was ${moment.lags} s ago`,
        `With your bar over both, every second counts ${(1 + moment.seconds).toFixed(1)} times`,
      ];
    case 'three':
      return [
        `Every ${moment.every} s three places light up. Two strike, and one is safe`,
        `Hold the fish on that one: ${worth}, and it stops for ${moment.stops} s`,
        `On one of the others you lose ${moment.costs} s`,
      ];
    case 'stars':
      return [
        `Every ${moment.holds} s on a fish a star falls. Bar over it: ${worth}`,
        `Star ${moment.count} brings the rest: twice that, and the fish stops for ${moment.stops} s`,
      ];
    case 'hole':
      return [
        `${moment.holds} s on a fish open a hole that pulls it in for ${moment.lasts} s`,
        `While it is open every second on it counts ${(1 + moment.seconds).toFixed(1)} times`,
        `Bar over it as it shuts: worth ${moment.gulp} s on it, and it stops for ${moment.stops} s`,
      ];
    case 'upside':
      return [
        `Every ${moment.every} s all but your hand turns over, for ${moment.lasts} s`,
        `Bar over the fish as it lands: ${worth}, and it stops for ${moment.stops} s`,
      ];
    case 'seams':
      return [
        `Every ${moment.every} s a seam bursts. Middle of the bar on it: ${worth}`,
        `Seam ${moment.count} makes a doll: twice that, and the fish stops for ${moment.stops} s`,
      ];
    case 'colours':
      return [
        `Every ${moment.holds} s on a fish bring one more of seven colours`,
        `By turns ${worth}, or it stops for ${moment.stops} s. The last: both`,
      ];
    case 'eclipse':
      return [
        `${moment.holds} s on a fish, and the moon goes before the sun`,
        `For ${moment.lasts} s every second on it counts ${(1 + moment.seconds).toFixed(1)} times`,
      ];
    case 'pair':
      return [
        'A second fish swims on the same track, with a meter of its own',
        'Fill it, and both come up. The first counts alone if you like',
      ];
    case 'grapnel':
      return [
        `${moment.holds} s on a fish, and the grapnel flies: ${worth}`,
        `The fish hangs on it for ${moment.stops} s`,
      ];
    case 'tune':
      return [
        'Notes run to the fish. Press the second key as one is there',
        `Each hit is ${worth}, and makes it sleepier`,
        `After ${moment.sleeps} it sleeps for as long as you hold it`,
        'A note that is missed costs nothing',
      ];
    case 'taps':
      return [
        `Press or let go with the bar on the fish: ${worth}`,
        `One tap in ${moment.apart} s counts. Quicker wins nothing`,
        `Every ${moment.round}th wrings the fish out: it stops for ${moment.stops} s`,
      ];
    case 'drapes':
      return [
        moment.of === 'day'
          ? `${moment.holds} s on a fish, and two curtains open on it: ${worth}`
          : `${moment.holds} s on a fish, and two curtains shut on it: ${worth}`,
        moment.of === 'day'
          ? `It blinks at the daylight, and stops for ${moment.stops} s`
          : `It takes it for night, and stops for ${moment.stops} s`,
      ];
    case 'whirl':
      return [
        `${moment.holds} s on a fish, and the water under your bar starts to turn`,
        `For ${moment.turns} s it draws the fish to that spot, from anywhere on the track`,
        `Hold the fish as it closes: ${worth}`,
      ];
    case 'shots':
      return [
        `Loads up to ${moment.most} small, plain fish out of your bag`,
        `${moment.aims} s on a fish, and the second key fires one: ${worth}`,
        `The big one stops for ${moment.stops} s. The small one is gone for good`,
        'Never a favourite, a Rare fish, or one that somebody asked you for',
      ];
    case 'ring':
      return [
        `Every ${moment.every} s a ring closes round the fish`,
        `Press the second key as they meet: ${worth}`,
        `Hits in a row are worth more, up to ${moment.most} times as much`,
        'A miss costs you the row, and no more',
      ];
    case 'breaks':
      return [
        `${moment.holds} s on a fish, and a great blow falls: ${worth}`,
        `After ${moment.blows} blows the rod is in ${moment.pieces} pieces`,
        'They lie on the track, one after another. Gather them with the bar',
        'With the last of them it is whole, and strikes again',
      ];
    case 'parry':
      return [
        `Every ${moment.every} s something flies at a mark near the fish`,
        `Have the bar there and press the second key: ${worth}`,
        `If it hits your bar you lose ${moment.costs} s. Off the mark it goes by`,
      ];
    case 'bounce':
      return [
        `A round stone comes down near the fish every ${moment.flies} s`,
        `Have your bar under it and it bounces: ${worth}`,
        `Each time in a row is worth more, up to ${moment.most} times as much`,
        'Let it fall, and you only wait for the next',
      ];
    case 'bolt':
      return [
        'A small storm drifts after the fish',
        `${moment.holds} s on a fish under it, and lightning strikes: ${worth}`,
        `The fish stops for ${moment.stops} s, and the cloud starts and has to come back`,
      ];
    case 'steam':
      return [
        `With a full tank the second key lets go, for ${moment.lasts} s`,
        `Every second on a fish then counts ${(1 + moment.seconds).toFixed(1)} times`,
      ];
  }
}

type Words = { [K in keyof GearGives]-?: (value: NonNullable<GearGives[K]>) => string[] };

const WORDS: Words = {
  stats: (stats) => [statWords(stats)],
  when: (when) => [whenWords(when)],
  streak: ({ lure, most }) => [
    `Lure +${lure} for each clean catch in a row, up to +${lure * most}`,
  ],
  strength: (times) => [`Strength x${times}`],
  reel: ({ fill, start, drain, slack }) => [
    ...(fill ? [`Fish tire ${more(fill - 1, 'faster', 'slower')}`] : []),
    ...(start ? [`Every fight starts with the reel ${percent(start)} fuller`] : []),
    ...(drain ? [`Off the fish, the reel empties ${percent(1 - drain)} slower`] : []),
    ...(slack
      ? [
          slack === 2
            ? 'A clean catch forgives twice as much'
            : `A clean catch forgives ${Math.round((slack - 1) * 100)}% more`,
        ]
      : []),
  ],
  strike: ({ chance }) => [
    `${chance === 1 ? 'Every move' : `${percent(chance)} of its moves`} pulls a fish in, if you are on it`.replace(
      'moves pulls',
      'moves pull',
    ),
  ],
  hold: ({ chance, seconds }) => [`${percent(chance)} of a fish's moves come ${seconds} s late`],
  frost: ({ area, coat, seconds, quick, of }) => {
    const place = AREAS.find(({ id }) => id === area)?.name ?? 'its place';
    const name = VARIANTS.coats.find(({ id }) => id === coat)?.name ?? 'frozen';
    return [
      of === 'light'
        ? `In ${place} what you hold fills with light, as a jug does`
        : `In ${place} frost creeps over what you hold`,
      `${seconds} s on a fish and it is ${name} for certain`,
      `Landed without a fight, ${percent(quick)} of the time`,
    ];
  },
  keepsHole: () => ['No hole in the ice skins over under it'],
  stands: (seconds) => [`Let go, and the bar stands still for ${seconds} s before it falls`],
  swaps: (seconds) => [
    `Let go, and the bar stays there for ${seconds} s`,
    'Each press takes it the other way than the last',
  ],
  brick: ({ wide, slow }) => [
    `The bar is ${percent(wide - 1)} wider`,
    `And as slow as a building stone: ${percent(1 - slow)} slower to start and to stop`,
  ],
  asks: (seconds) => [
    `Two shadows come up ${seconds} s before the bite`,
    'The second key says which of them is to have the bait',
    'You see how big each is and how it moves. What it is, you find out',
  ],
  spares: (seconds) => [`The first slip of a fight costs nothing for ${seconds} s`],
  breathes: ({ wide, narrows }) => [
    `The bar is ${percent(wide - 1)} wider, and narrows in ${narrows} s on a fish`,
    'It swells again while the fish is off it',
  ],
  glints: ({ every, seconds }) => [
    `Every ${every} s something bright lies on the track`,
    `Fetch it with the bar, and it is worth ${seconds} s on the fish`,
  ],
  peg: ({ stops, times }) => [
    'A post stands in the track',
    `A fish that darts into it stands dazed for ${stops} s, ${times} times a fight`,
  ],
  ends: ({ drain }) => [`Near either end of the track, a slip costs ${percent(1 - drain)} less`],
  tow: ({ weather, seconds }) => [
    `In ${listed(weather)} fish swim to you for ${seconds} s at first`,
  ],
  nap: (seconds) => [`Fish lie still for the first ${seconds} s of a fight`],
  heavier: (times) => [times > 1 ? 'Fish come heavier' : 'Fish come lighter'],
  giants: (times) => [`Giants ${often(times)}`],
  coats: (times) => [`Coats ${often(times)}`],
  coat: ({ id, chance }) => [
    `Turns ${percent(chance)} of plain fish ${VARIANTS.coats.find((one) => one.id === id)?.name ?? 'special'}`,
  ],
  cast: (times) => [`Casts go ${percent(times - 1)} farther`],
  hook: (times) => [`A bite waits ${percent(times - 1)} longer for your hand`],
  plumb: (left) => [`Let down over an edge, depth costs ${percent(1 - left)} less`],
  lends: ({ time, weather }) => [
    ...(weather ? [`Fish that wait for ${weather} bite without it`] : []),
    ...(time ? [`Fish of the ${time} bite at any hour`] : []),
  ],
  sprouts: ({ lure, most }) => [
    `A leaf and Lure +${lure} for each new kind you land, up to ${most}`,
    'A kind that it has just seen takes them all off again',
  ],
  shiny: (times) => [`Shiny ${often(times)}`],
  blessed: (times) => [`Blessed ${often(times)}`],
  xp: (times) => [
    `XP ${times > 1 ? '+' : '-'}${percent(Math.abs(times - 1))}${times >= 1.75 ? '. With enchants, double at most' : ''}`,
  ],
  second: (chance) => [`${percent(chance)} of catches bring a second fish`],
  follows: (chance) => [`${percent(chance)} of clean catches bring a second fish`],
  again: (chance) => [`${percent(chance)} of catches come up twice, the same fish again`],
  knock: (times) => [`Let a bite go by, and the next fish is a Giant ${times} times as often`],
  bait: ({ kept, stronger }) => [
    ...(kept > 0 ? [`${percent(kept)} of your bait comes back`] : []),
    ...(stronger > 1 ? [`Bait works ${percent(stronger - 1)} better`] : []),
  ],
  parts: (times) => [`Parts ${often(times)}`],
  relics: (times) => [`Relics ${often(times)}`],
  recalls: ({ chance }) => [
    `${percent(chance)} of the time a rare fish you have caught there before comes back`,
  ],
  outOfHours: (times) => [`Fish out of their hour or season bite ${percent(times - 1)} more often`],
  shoal: (times) => [`In a shoal, fish bite in ${percent(times)} of the time`],
  beat: ({ once, sleeps }) =>
    once
      ? [
          `Once in a fight a hammer comes down. Press the second key as it strikes, and the fish sleeps for ${sleeps} s`,
        ]
      : ['Press the second key as it rocks, on a fish, and it comes nearer'],
  heat: ({ most, fill }) => [
    `Stay on a fish and it tires up to ${percent(most * fill)} faster, till you slip`,
  ],
  hearts: ({ most }) => [
    'A fight all but lost takes a heart and goes on',
    `Each clean catch saves a heart, up to ${most}`,
  ],
  chill: ({ seconds, most, each }) => [
    `Each ${seconds === 60 ? 'minute' : `${seconds} s`} out in the cold: ${statWords(each)}, up to ${most} times`,
    'Indoors it forgets at once',
  ],
  falls: ({ start, most }) => [
    `Each fish lost in a row starts the next reel ${percent(start)} fuller, up to ${percent(start * most)}`,
  ],
  pieces: (all) => [
    `Tied together out of ${all.length} things. Each fish hands on to the next of them`,
    ...all.map(({ name, gives }) => `${name}: ${givesWords(gives).join(', ')}`),
  ],
  hauls: (times) => [
    `At the grabs of Lashings all but corners and chests counts ${times === 2 ? 'twice' : `${times} times`}`,
  ],
  splice: ({ seconds, start }) => [
    `Once for each fish: lost it? Press within ${seconds} s and it is on again`,
    `The reel then starts ${percent(start)} fuller`,
  ],
  helper: ({ every, who }) => [`After ${every} clean catches ${who} brings you one more fish`],
  byBait: (gifts) => [
    'Each kind of bait brings out another gift',
    ...BAIT_CLASSES.flatMap((kind) =>
      givesWords(gifts[kind]).map((words) => `${BAIT_WORDS[kind]}: ${words}`),
    ),
  ],
  grows: ({ coat }) => [`Feed it ${coatName(coat)} fish and it grows`],
  leaves: ({ every, seconds, coat, luck, of }) => {
    if (of === 'storm') {
      return [
        `Every ${every} clean catches a small storm stands over the water for ${seconds} s`,
        `Under it fish bite sooner for all${luck ? `, with ${percent(luck - 1)} more luck` : ''}`,
      ];
    }
    return [
      every === 1
        ? `Each clean catch leaves its light in the water for ${seconds} s`
        : `Every ${every} clean catches it leaves its light in the water for ${seconds} s`,
      `In it fish bite sooner for all${coat ? `, and some are ${coatName(coat.id)}` : ''}`,
    ];
  },
  perfect: (gives) => givesWords(gives).map((words) => `After a perfect cast: ${words}`),
  byWeather: (kinds) =>
    Object.entries(kinds).map(
      ([weather, stats]) => `${statWords(stats)} in ${WEATHER_WORDS[weather as Weather]}`,
    ),
  seventh: ({ every }) => [`Every ${every}th fish landed counts as a clean catch`],
  home: ({ area, coat, chance }) => [
    `${percent(chance)} of fish are ${coatName(coat)} at ${AREAS.find(({ id }) => id === area)?.name}`,
  ],
  cup: ({ fish }) => [`Feed it ${fish} plain fish, and the next one comes up heavy`],
  tinies: (times) => [`Tiny ones ${times} times as often`],
  asked: (times) => [`Fish that somebody has asked you for bite ${often(times)}`],
  company: ({ each, most, radius }) => [
    `Bites come ${percent(each)} sooner for each angler within ${radius} m, up to ${percent(each * most)}`,
    'And for them as well',
  ],
  waters: ({ chance }) => [
    `${percent(chance)} of the time a fish of the next water of the same place bites`,
  ],
  chord: ({ every, coat }) => [
    `Each clean catch adds a voice. With ${every} the next fish is ${coatName(coat)}`,
  ],
  rings: ({ areas, share, each, strength }) => [
    `A ring for each of ${areas.length} areas with ${percent(share)} of its page in your book`,
    `Each ring: ${statWords(each)}, Strength x${strength}`,
  ],
  heads: (heads) => [
    'It takes a flower of Cinderbloom, and is another rod with each',
    ...heads.map(({ name, gives }) => `${name}: ${givesWords(gives).join(', ')}`),
  ],
  plays: () => [
    `An instrument: XP +${percent(BAND.xp)} for each other one played within ${BAND.radius} m, up to ${percent(BAND.xp * BAND.most)}`,
  ],
  refrain: (times) => [
    `The kind you landed last comes up to ${times} times as often, its peers less`,
  ],
  encore: ({ every, wait }) => [
    `After ${every} clean catches the next bite takes ${percent(wait)} of the time`,
  ],
  returns: (chance) => [
    `A fish that gets away takes your next hook there, ${percent(chance)} of the time`,
  ],
  inCold: (gives) => [
    ...givesWords(gives).map((words) => `In the cold: ${words}`),
    'It is cold in Frostspire Reach, and everywhere in winter',
  ],
  hearth: ({ wait, radius }) => [
    `In the cold: bites come ${percent(1 - wait)} sooner for everybody within ${radius} m`,
  ],
  borrows: () => ['It does what any one of your other rods does. You choose which'],
  mastery: (times) => [
    `A clean catch counts ${times === 2 ? 'twice' : `${times} times`} towards mastery`,
  ],
  moments: (moments) => moments.flatMap(momentWords),
  hand: ({ chance, most, who, ship }) => [
    `${who} catches one too, ${percent(chance)} of the time. It holds ${most}`,
    'Each later catch brings you one of them',
    `${ship.clean} clean catches in a row call its ship, and a rarer fish`,
  ],
  luckier: (times) => [`Luck of the moment x${times}`],
  forms: (forms) =>
    forms.flatMap(({ name, times, gives }) => [
      `${name}, at ${listed(times)}`,
      ...givesWords(gives).map((words) => `${name}: ${words}`),
    ]),
  risk: ({ times, most, each, heavier }) => [
    `Clean at ${listed(times)}: ${statWords(each)}, fish ${percent(heavier - 1)} heavier`,
    `Up to ${most} times. One slip or one lost fish, and all of it is gone`,
  ],
  dreams: (dreams) => [
    'Each cast it dreams another dream, seen over the bobber',
    ...dreams.map(({ of, gives }) => `Of ${of}: ${givesWords(gives).join(', ')}`),
  ],
  drinks: ({ chance }) => [
    `${percent(chance)} of catches come with a silly drink, good for 3 minutes`,
    'One at a time: a new one takes the place of the last',
  ],
  copies: ({ every, radius, rarest }) => [
    `After ${every} catches it copies the next fish landed within ${radius} m`,
    `In the same water, up to ${rarest}. They keep theirs`,
    'A copy is plain, and counts for the bag alone',
  ],
  gifts: ({ every, radius, rarest, most }) => [
    `After ${every} catches the next fish is for everybody who fishes near`,
    `Up to ${most} others within ${radius} m, in the same water, up to ${rarest}`,
    'They get a plain one for the bag. You keep yours',
  ],
  finds: ({ every, bottle, chest }) => [
    `After ${every} catches something else comes up as well`,
    `A crate, a bottle with a map (${percent(bottle)}) or a chest (${percent(chest)})`,
    'It counts towards the finds of the hour',
  ],
  tank: ({ every, wait, heavier }) => [
    `Every fish you land fills its tank. After ${every} it is full, and keeps`,
    `While it blows off, bites take ${percent(1 - wait)} less time and fish are ${percent(heavier - 1)} heavier`,
  ],
  half: ({ of, radius, near, whole }) => [
    `One half of a pair: the ${of}`,
    `Within ${radius} m of anybody fishing: ${givesWords(near).join(', ')}`,
    `Beside its other half: ${givesWords(whole).join(', ')}`,
  ],
  parcels: ({ every, coins }) => [
    `After ${every} catches a parcel comes down on the shore. Walk over for it`,
    `Coins (${coins.least} to ${coins.most}) and bait. It waits for a few minutes`,
    'It counts towards the finds of the hour',
  ],
  seasons: (all) => [
    'Another rod in each season',
    ...Object.entries(all).flatMap(([season, { gives }]) =>
      givesWords(gives).map((line) => `${season[0]?.toUpperCase()}${season.slice(1)}: ${line}`),
    ),
  ],
  wakes: ({ weather, gives }) =>
    givesWords(gives).map(
      (line, i) => `${i ? 'And then' : `In ${WEATHER_WORDS[weather]}, wished for or not`}: ${line}`,
    ),
  stir: (times) => [`Stirs bosses ${times === 2 ? 'twice as fast' : `x${times}`}`],
};

export function givesWords(gives: GearGives = {}): string[] {
  return (Object.keys(WORDS) as (keyof GearGives)[]).flatMap((key) => {
    const value = gives[key];
    // The key and its value belong together, which the type checker cannot follow through a loop.
    return value === undefined ? [] : (WORDS[key] as (value: unknown) => string[])(value);
  });
}
