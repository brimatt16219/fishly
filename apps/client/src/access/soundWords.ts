import type { Effect } from '../audio/recipes';

/**
 * What a sound says, in words, for whoever plays without hearing it. Only
 * those that tell something: steps, clicks and the noises of windows are left
 * out.
 */
export const SOUND_WORDS: Readonly<Partial<Record<Effect | 'thunder', string>>> = {
  // Fishing
  nibble: 'A nibble',
  bite: 'A bite!',
  tug: 'The line jerks',
  escape: 'The line goes slack',
  landed: 'It is out of the water',
  markPasses: 'The line passes a mark',
  lineSinks: 'The line sinks',
  // News
  bell: 'A small bell: somebody asks',
  whisper: 'A whisper',
  doorBell: 'A bell over a door',
  spiritBell: 'The old bell rings',
  spiritToll: 'A low bell tolls',
  lightSinks: 'A great low hum, going down',
  lightRises: 'A great low hum, going up',
  whistle: 'A whistle',
  thunder: 'Thunder',
  questStep: 'A chime: a step done',
  questDone: 'A tune: a job done',
  level: 'A fanfare',
  chest: 'A lid creaks open',
  // Riddles that are heard
  bowl: 'A bowl sings',
  bowlWrong: 'A bowl sings out of tune',
  stoneRight: 'A stone rings true',
  stoneTurn: 'Stone grinds on stone',
  stoneRings: 'A stone rings',
  stoneDull: 'A dull stone',
  marrowNote: 'A note hums',
  toyFizz: 'A rocket goes up',
  toyPop: 'A firework opens',
  toyWhistle: 'A firework whistles',
  pieceDown: 'A piece is set down',
  skyRainbow: 'Seven notes go up like an arch',
  skyEclipse: 'A low note, and it goes dark',
  skyStars: 'Falling stars chime',
  skyAurora: 'The northern lights hum',
  toadLow: 'A low croak',
  toadHigh: 'A high croak',
  aloneHum: 'Somebody hums',
  aloneAnswer: 'A hum in answer',
  heartBeat: 'A heartbeat',
  clockTick: 'A clock ticks',
  bellHum: 'A bell hums',
  // Places
  archHum: 'The arch hums',
  archSung: 'The arch sings',
  whirlHums: 'The whirlpool hums',
  whirlTakes: 'The whirlpool roars',
  buoyBell: 'A buoy rings',
  ropesHum: 'The ropes hum',
  sleeperBreathes: 'Something huge breathes',
  hullGroans: 'The hull groans',
  hullGroan: 'The hull groans',
  hullOver: 'The hull turns over',
  iceTicks: 'The ice ticks',
  iceGives: 'The ice cracks',
  iceSings: 'The ice sings',
  snowWakes: 'The snow stirs',
  gust: 'A gust of wind',
  waveCounts: 'A wave breaks: count them',
  waveSixth: 'The sixth wave: hold on',
  waveBreaks: 'A great wave breaks',
  lampLow: 'The lamp sputters',
  lampOut: 'The lamp goes out',
  rowSnores: 'Snoring',
  rowHushes: 'Quiet: they listen',
  rowHeard: 'They heard that',
  dawdlerStep: 'A great foot comes down',
  dawdlerGroan: 'A long, slow groan',
  whaleBlow: 'A whale blows',
  whaleSong: 'She sings, low',
  whaleGulp: 'She swallows',
  whaleSneeze: 'She sneezes',
  pintKnock: 'A knock on brass',
  pintCoin: 'A coin is put on another',
  pintLap: 'Heavy water laps',
  pintTick: 'A clock ticks',
  pintFlame: 'A light comes on',
  pintCorks: 'Cork after cork bumps the next',
  pintMile: 'A milestone goes by',
  jellyHum: 'Something vast hums',
  billCall: 'A number is called',
  // Great fish that come by
  huntNews: 'Something great is about',
  huntSnore: 'A great snore',
  huntBreath: 'A great breath',
  huntYawn: 'A great yawn',
  huntShut: 'It slams shut',
  huntHum: 'A deep hum',
  huntDeep: 'A call from the deep',
  huntRises: 'It rises',
  huntDives: 'It dives',
  huntBell: 'A bell under water',
  huntAnswer: 'A call that waits for an answer',
  huntAnswered: 'It answers',
  huntKnock: 'Knocking',
  huntStep: 'A heavy step',
  huntCreak: 'Old wood creaks',
  huntCallsOut: 'Somebody calls, far out',
  huntTwelve: 'Twelve voices answer',
  huntHiccup: 'A hiccup',
  huntShipBell: "A ship's bell",
  huntDrum: 'A drum',
  // Fights
  bossCalled: 'Something answers the bell',
  bossRises: 'The water breaks open',
  bossVoice: 'A voice from the deep',
  bossLoose: 'It tears loose',
  bossWells: 'Water wells up',
  bossSpout: 'A spout bursts',
  bossCharge: 'It draws breath',
  bossBeam: 'A beam roars',
  bossReach: 'Hands reach up',
  bossDraws: 'It draws back',
  bossLunge: 'It lunges',
  bossSnap: 'The line snaps',
  hartCalled: 'A stag calls',
  hartRises: 'The ice bursts',
  hartVoice: 'A stag calls',
  hartLoose: 'It tears loose',
  hartGroans: 'The ice groans under you',
  hartDraws: 'Hooves gather, far down',
  hartBursts: 'It breaks through',
  hartRuns: 'Hooves run',
  hartSaw: 'A saw bites into ice',
  rayCalled: 'Wind over the water',
  rayRises: 'The sea lifts',
  rayVoice: 'A long, low song',
  rayLoose: 'It tears loose',
  rayCrackles: 'The air crackles',
  rayBolt: 'Lightning strikes',
  rayRoars: 'A wall of water roars',
  rayRings: 'A fork rings',
  crabCalled: 'A bell under the floor',
  crabRises: 'Stone breaks',
  crabLoose: 'It tears loose',
  crabGathers: 'It gathers itself',
  crabTolls: 'A great bell tolls',
  crabRattles: 'Rattling overhead',
  crabStone: 'Stone falls',
  crabTied: 'A rope pulls tight',
  crabSings1: 'The first voice sings',
  crabSings2: 'The second voice sings',
  crabSings3: 'The third voice sings',
  crabSings4: 'The fourth voice sings',
  crabJumps: 'It leaps',
  stillCalled: 'All sound stops',
  stillRises: 'Something rises, very slowly',
  stillLoose: 'It tears loose',
  stillPulled: 'Something is pulled up',
  stillLoud: 'That was too loud',
};

/** How long words stay after their sound, in seconds. */
export const WORDS_LAST = 3.5;
/** No more lines than this at a time: the oldest makes room. */
export const LINES_MOST = 3;

/** Which side of the player a sound is on: -1 for the left, 1 for the right, 0 for all about. */
export type Side = -1 | 0 | 1;

export interface Line {
  words: string;
  side: Side;
  until: number;
}

/** The side to show for a pan from -1 to 1: what is nearly straight ahead has none. */
export const sideOf = (pan: number): Side => (pan < -0.25 ? -1 : pan > 0.25 ? 1 : 0);

/**
 * The lines to show once another sound is heard: one heard again keeps its
 * place and stays longer, so that a sound that repeats does not flicker.
 */
export function heard(lines: readonly Line[], words: string, side: Side, now: number): Line[] {
  const until = now + WORDS_LAST;
  const standing = lines.filter((line) => line.until > now);
  const same = standing.findIndex((line) => line.words === words);
  if (same >= 0) return standing.map((line, i) => (i === same ? { words, side, until } : line));
  return [...standing, { words, side, until }].slice(-LINES_MOST);
}
