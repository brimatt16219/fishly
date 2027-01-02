import { AREAS } from './areas.ts';
import { placeNamed } from './districts.ts';
import { FISH } from './fish/index.ts';
import { INSIDE_ROOMS } from './insides/index.ts';
import { RODS } from './rods.ts';
import { SEA } from './sea.ts';
import { TOWNSFOLK } from './townsfolk.ts';
import type {
  PartTask,
  Quest,
  QuestDraft,
  QuestTask,
  RarityId,
  TimeOfDay,
  Weather,
} from './types.ts';
import { WORLD_RULES } from './world.ts';

/**
 * How long a quest takes, and from which level on it is meant: what its prize and its
 * level are worked out from (task 5.147). All of it is public, since the page reads it:
 * nothing here may come from where, when or how often a fish bites. `pnpm economy quests`
 * plays the catches with the secret half and says where a guess below is far out.
 */

// ---------------------------------------------------------------- how long

/** Minutes until one fish that counts is landed, by how rare it has to be at least, in any water. */
const EACH: Readonly<Record<RarityId, number>> = {
  common: 0.4,
  uncommon: 0.7,
  rare: 2.5,
  epic: 6,
  legendary: 30,
  mythic: 90,
  exotic: 90,
  divine: 90,
  prismatic: 90,
  secret: 90,
};
/** The same for one species, by its rarity, for somebody who goes to where it lives. */
const OF_ONE: Readonly<Record<RarityId, number>> = {
  common: 0.9,
  uncommon: 1.6,
  rare: 3,
  epic: 6,
  legendary: 30,
  mythic: 90,
  exotic: 90,
  divine: 90,
  prismatic: 90,
  secret: 90,
};
/** Of the fish landed, about seven of ten are landed cleanly. */
const CLEAN = 1.3;
/** Until one comes with a coat or a shine: most players have one by then. */
const SPECIAL = 10;
/** With the rods of the first levels anything but the commonest takes so many times as long. */
const EARLY = { before: 30, times: 2.2 };
/** Whoever is to show a fish may have one in the bag already. */
const IN_THE_BAG = 0.5;

/** Hours that each part of the day lasts, on the game's clock, from dawn on. */
const HOURS: Readonly<Record<TimeOfDay, number>> = { dawn: 3, day: 10, dusk: 3, night: 8 };
const HOUR = WORLD_RULES.dayLengthSeconds / 24 / 60;
/** Minutes until one of these weathers comes round, and a rare one. */
const WEATHER = 12;
const RARE_WEATHER = 45;
const SELDOM: readonly Weather[] = ['rainbow', 'eclipse', 'stars', 'aurora'];
/** The spirit bell is rung by whoever wants it, and then it is a minute or so. */
const BELL = 1;
/** Of a wait, how much is lost: one fishes meanwhile, or does something else. */
const LOST = 0.5;

/** Minutes for somebody to be found, heard out and answered. */
const TALK = 0.4;
/** To look about for a spot, walk up to it and see to it. Hidden, and it takes thinking. */
const SPOT = 0.5;
const HIDDEN = 2;
/** Metres one covers in a minute on foot, with the corners, and by boat; and to cast off and land. */
const ON_FOOT = WORLD_RULES.walkSpeed * 60 * 0.75;
const BY_BOAT = 6.5 * 60 * 0.8;
const LANDING = 0.7;
/** Farther than this one sails. */
const A_WALK = 130;

/** What does not hang on a count, in minutes. */
const AT_ONCE = {
  solve: 4,
  persuade: 2.5,
  trial: 3,
  post: 1,
  lull: 8,
  lamps: 5,
  pour: 8,
  walk: 8,
  cloud: 4,
  ride: 2,
  lead: 4,
} as const;
/** And what does, for each. */
const FOR_EACH = {
  net: 0.7,
  dive: 1.5,
  storm: 1.2,
  song: 3,
  rains: 5,
  // Once an evening, and one fishes until it is the next.
  ring: 4,
  snatch: 0.5,
  act: 1,
  // The hunts of before count as well.
  shelter: 2,
} as const;
const SAILS = { any: 3, fair: 5, swift: 9 } as const;

/** Minutes until it is one of these parts of the day, coming at any time. */
export function waitFor(time: readonly TimeOfDay[] | undefined): number {
  if (!time || time.length === 0) return 0;
  const away = 24 - time.reduce((sum, part) => sum + HOURS[part], 0);
  return ((away * away) / 2 / 24) * HOUR;
}
function weatherFor(weather: readonly Weather[] | undefined): number {
  if (!weather || weather.length === 0) return 0;
  return weather.every((one) => SELDOM.includes(one)) ? RARE_WEATHER : WEATHER;
}

interface Wanted {
  fish?: string | undefined;
  rarity?: RarityId | undefined;
  clean?: true | undefined;
  special?: string | undefined;
}
/** Minutes for one fish that somebody wants. */
function fishMinutes({ fish, rarity = 'common', clean, special }: Wanted, level: number): number {
  const species = fish === undefined ? undefined : FISH.find(({ id }) => id === fish);
  const each = species ? OF_ONE[species.rarity] : EACH[rarity];
  const isPlain = (species?.rarity ?? rarity) === 'common';
  const early = level < EARLY.before && !isPlain ? EARLY.times : 1;
  return Math.max(each * early, special ? SPECIAL : 0) * (clean ? CLEAN : 1);
}

/** How long a task takes in minutes: at the line, which brings its fish besides, and all else. */
export interface Took {
  fishing: number;
  other: number;
}
const other = (minutes: number): Took => ({ fishing: 0, other: minutes });
const add = (a: Took, b: Took): Took => ({
  fishing: a.fishing + b.fishing,
  other: a.other + b.other,
});

/** Minutes of a task, without the way there. */
export function taskMinutes(task: QuestTask | PartTask, level: number, hidden?: boolean): Took {
  const look = SPOT + (hidden ? HIDDEN : 0);
  const waits =
    LOST *
    (('time' in task ? waitFor(task.time) : 0) +
      ('weather' in task ? weatherFor(task.weather) : 0));
  const rings = 'bell' in task && task.bell !== undefined ? BELL : 0;
  const late = waits + rings;
  switch (task.by) {
    case 'talk':
      return other(TALK + rings);
    case 'catch':
      return { fishing: task.count * fishMinutes(task, level), other: waits };
    case 'bring':
      return { fishing: task.count * fishMinutes(task, level), other: TALK + rings };
    case 'show':
      return { fishing: IN_THE_BAG * fishMinutes(task.wants, level), other: TALK };
    case 'find':
      return other(
        (task.enough ?? task.spots.length) * SPOT + late + (hidden || task.inOrder ? HIDDEN : 0),
      );
    case 'visit':
      return other(look + late);
    case 'emote':
      return other(look + late);
    case 'still':
      return other(look + late + task.seconds / 60);
    case 'gather':
      return task.parts.map((part) => taskMinutes(part.task, level)).reduce(add, other(0));
    case 'sail':
      return other(SAILS[task.within ?? 'any']);
    case 'wait':
      // Whoever waits for days goes on with something else.
      return other(0);
    case 'net':
    case 'dive':
    case 'storm':
    case 'song':
    case 'rains':
    case 'ring':
    case 'snatch':
    case 'act':
    case 'shelter':
      return other(task.count * FOR_EACH[task.by]);
    default:
      return other(AT_ONCE[task.by]);
  }
}

interface Spot {
  x: number;
  z: number;
}
/** Where a spot is on the sea: a room inside lies far off it, and is where its door is. */
function onSea({ x, z }: Spot): Spot {
  const room = INSIDE_ROOMS.find(({ sea }) => Math.hypot(x - sea.x, z - sea.z) <= sea.radius);
  return (room && placeNamed(SEA, room.inside.of)) ?? { x, z };
}
const person = (id: string): Spot[] => {
  const who = TOWNSFOLK.people.find((one) => one.id === id);
  return who ? [who] : [];
};
/** Where a task leads, one place after another. */
function spotsOf(task: QuestTask | PartTask): readonly Spot[] {
  switch (task.by) {
    case 'talk':
    case 'show':
    case 'bring':
    case 'persuade':
    case 'trial':
      return person(task.person);
    case 'find':
      return task.spots.slice(0, task.enough ?? task.spots.length);
    case 'visit':
    case 'still':
    case 'emote':
    case 'post':
      return [task];
    case 'ride':
    case 'lead':
      return [task.from, task.to];
    case 'gather':
      return task.parts.flatMap((part) => spotsOf(part.task));
    default:
      return [];
  }
}
/** Minutes from one spot to another. */
export function wayMinutes(from: Spot, to: Spot): number {
  const [a, b] = [onSea(from), onSea(to)];
  const metres = Math.hypot(a.x - b.x, a.z - b.z);
  return metres <= A_WALK ? metres / ON_FOOT : LANDING + metres / BY_BOAT;
}

/** How long a quest takes from the moment its giver has asked until they have paid. */
export function questMinutes({ giver, starts, steps }: QuestDraft, level: number): Took {
  const spots = [
    ...(starts ? [starts] : person(giver)),
    ...steps.flatMap(({ task }) => spotsOf(task)),
  ];
  const way = spots.reduce((sum, spot, at) => {
    const before = spots[at - 1];
    return before ? sum + wayMinutes(before, spot) : sum;
  }, 0);
  return steps
    .map(({ task, hidden }) => taskMinutes(task, level, hidden))
    .reduce(add, other(TALK + way));
}

// ---------------------------------------------------------------- from which level on

/**
 * From which level on a place is meant, for those that are no step of the climb: as
 * `tools/balance/places.mjs` has them. A room inside has its own or that of the place its
 * door is in, and a district its own or that of its island.
 */
export const PLACE_LEVELS: Readonly<Record<string, number>> = {
  'open-palm': 1,
  lashings: 5,
  swelter: 95,
  'old-daylight': 140,
  'the-dangles': 185,
  plughole: 180,
  // Simmerdown
  simmerdown: 8,
  'tidelight-knoll': 8,
  'long-way-down': 20,
  cloakroom: 30,
  // Hollowkeel
  hollowkeel: 5,
  // Crookgable
  crookgable: 15,
  'crookgable-snug': 60,
  'quiet-room': 60,
  // Owlight
  owlight: 10,
  'overnight-wood': 22,
  toadstools: 18,
  'mothwick-wood': 18,
  // Rosewater
  rosewater: 10,
  'ebb-street': 30,
  'the-lowering': 30,
  // Burnishaw
  burnishaw: 22,
  'ninepenny-line': 40,
  'half-pint-yard': 50,
  'shut-beach': 90,
  'green-lake': 140,
  'last-stop': 210,
  // Highlorn
  highlorn: 15,
  'the-upbeat': 15,
  'kitehook-bluff': 75,
  // Gracefall
  gracefall: 35,
  'the-unmoved': 100,
  dullstone: 105,
  quarterholm: 30,
  // Longwhile
  longwhile: 30,
  stopclock: 40,
  weighhouse: 40,
  'unlanded-gate': 20,
  'the-telling': 20,
  // Thunderhearth
  thunderhearth: 60,
  glasswrack: 45,
  'cinderbloom-beds': 62,
  copperwood: 130,
  // Glowering
  glowering: 60,
  candlemouth: 35,
  overlock: 75,
  // Duskquill
  duskquill: 60,
  'lending-rocks': 45,
  'skyglass-flats': 22,
  'brushwork-cove': 55,
  'lodestone-rock': 105,
  // Nodaway
  nodaway: 200,
  hush: 200,
  'moon-basin': 225,
  enough: 160,
  'the-toe': 250,
  // Rooms of the towns
  'undersold-upper': 5,
  'undersold-lower': 5,
  brightfoot: 30,
  'choir-rehearsal': 170,
};

/** From which level on a place, a room or an area is meant, by its id. */
function placeLevel(id: string): number | undefined {
  return PLACE_LEVELS[id] ?? AREAS.find((area) => area.id === id)?.levels?.from;
}

/** From which level on the place is meant that somebody stands at. */
export function levelAtSpot(at: Spot): number | undefined {
  const within = ({ x, z, radius }: Spot & { radius: number }): boolean =>
    Math.hypot(at.x - x, at.z - z) <= radius;
  const room = INSIDE_ROOMS.find(({ sea }) => within(sea));
  if (room) return placeLevel(room.room.id) ?? placeLevel(room.inside.of);
  const own = SEA.districts
    .filter((district) => within(district) && placeLevel(district.id) !== undefined)
    .sort((a, b) => a.radius - b.radius)[0];
  const island = SEA.places.find(within);
  return (own && placeLevel(own.id)) ?? (island && placeLevel(island.id));
}

/** Whoever lives on something that floats about has no place of their own: from which level on they are met. */
const AFLOAT: Readonly<Record<string, number>> = {
  // On the Dawdler, in Raftmarket and on the Lantern Drift.
  perpetua: 12,
  juno: 25,
  'lucan-tapers': 130,
};

/** The level of the place or the rod that a quest belongs to, whatever it asks for itself. */
export function homeLevel({ giver, needs, exams, opens, starts, prize }: QuestDraft): number {
  const rod = RODS.find(({ id }) => id === (exams ?? opens ?? prize?.rod));
  if (rod) return rod.level;
  const [who] = person(giver);
  const at = starts ?? who;
  const here = (at && levelAtSpot(at)) ?? AFLOAT[giver] ?? 1;
  const landed = needs?.visited === undefined ? 1 : (placeLevel(needs.visited) ?? 1);
  return Math.max(here, landed);
}

/** What is asked nearer home than this pays little, and is for everybody. */
const ASKS_FROM = 10;

/**
 * The level a quest asks for: its own, if it says one; or that of its place or its rod, once
 * that is far enough from the beginning to pay well.
 */
export function levelAsked(quest: QuestDraft): number | undefined {
  const own = quest.needs?.level;
  if (own !== undefined) return own;
  const level = homeLevel(quest);
  return level >= ASKS_FROM ? level : undefined;
}

// ---------------------------------------------------------------- what it pays

/**
 * What an hour of play brings at a level, all in all, as `pnpm economy pace` measures it, and
 * how many such hours an hour of quests is paid like; between two levels, in between. Set so
 * that quests bring about a third of the XP and half of the coins that come in at each stage
 * of the climb. There are fewer quests the farther one comes, so each is worth more play.
 */
interface Stage {
  level: number;
  play: Pay;
  times: Pay;
}
interface Pay {
  xp: number;
  coins: number;
}
const STAGES: readonly Stage[] = [
  { level: 1, play: { xp: 5_000, coins: 3_000 }, times: { xp: 0.4, coins: 0.6 } },
  { level: 15, play: { xp: 9_000, coins: 6_000 }, times: { xp: 1.5, coins: 3.4 } },
  { level: 35, play: { xp: 13_000, coins: 11_000 }, times: { xp: 0.8, coins: 2.4 } },
  { level: 60, play: { xp: 19_000, coins: 22_000 }, times: { xp: 0.42, coins: 1.05 } },
  { level: 95, play: { xp: 30_000, coins: 45_000 }, times: { xp: 0.72, coins: 1.4 } },
  { level: 135, play: { xp: 45_000, coins: 70_000 }, times: { xp: 3.3, coins: 5 } },
  { level: 180, play: { xp: 65_000, coins: 100_000 }, times: { xp: 7, coins: 9 } },
  { level: 235, play: { xp: 75_000, coins: 130_000 }, times: { xp: 7, coins: 9 } },
];
/** No quest pays for more hours of play than this: a last stage with few quests has less of its XP from them. */
const MOST_HOURS = 1.5;
/** Minutes that every quest is paid for on top: to come upon it, and to hear it out. */
const BESIDES = 3;
/** And no more than so many, however long it takes: what goes on for days goes on beside other things. */
const LONGEST = 45;
/** The great tales pay more, and a riddle does, which nobody is helped with. A deed has its rod for a prize. */
const BY_KIND: Readonly<Record<Quest['kind'], number>> = {
  errand: 1,
  chain: 1.15,
  main: 1.5,
  riddle: 1.3,
  deed: 0.6,
  exam: 0.6,
  job: 1,
};
/** An exam is an honour, and no way to earn: it pays no more coins than this share of what its rod costs, or of so much for the first rods. */
export const EXAM_PAYS = { share: 0.15, least: 1_000 };
/** For each step that can go wrong or has to be worked out, and at most so many of them. */
const HARD = { each: 0.12, most: 3 };
const isHard = ({ task, hidden }: Quest['steps'][number]): boolean =>
  hidden === true ||
  task.by === 'trial' ||
  task.by === 'solve' ||
  task.by === 'persuade' ||
  (task.by === 'sail' && task.within !== undefined) ||
  (task.by === 'find' && task.inOrder === true);

/** What an hour of play and an hour of quests bring at a level. */
function hourAt(level: number): { play: Pay; quests: Pay } {
  const after = STAGES.findIndex((stage) => stage.level > level);
  const from = STAGES.at(after < 0 ? -1 : Math.max(0, after - 1)) as Stage;
  const to = STAGES[after] ?? from;
  const part = to === from ? 0 : (level - from.level) / (to.level - from.level);
  const between = (a: Pay, b: Pay): Pay => ({
    xp: a.xp + (b.xp - a.xp) * part,
    coins: a.coins + (b.coins - a.coins) * part,
  });
  const play = between(from.play, to.play);
  const times = between(from.times, to.times);
  return { play, quests: { xp: play.xp * times.xp, coins: play.coins * times.coins } };
}

/** A number somebody might have thought of: two figures, or three. */
function rounded(pay: number): number {
  const step = [500, 2_000, 10_000, 50_000].findIndex((least) => pay < least);
  const to = [10, 50, 100, 500][step] ?? 1_000;
  return Math.max(to, Math.round(pay / to) * to);
}

function prizeAt(quest: QuestDraft, level: number): Pay {
  const { fishing, other: rest } = questMinutes(quest, level);
  const hard = Math.min(HARD.most, quest.steps.filter(isHard).length) * HARD.each;
  const hours = Math.min(LONGEST, BESIDES + fishing + rest) / 60;
  const times = hours * BY_KIND[quest.kind] * (1 + hard);
  const { play, quests } = hourAt(level);
  const pays = (what: keyof Pay): number =>
    rounded(Math.min(quests[what] * times, play[what] * MOST_HOURS));
  const rod = RODS.find(({ id }) => id === quest.exams);
  const most = rod
    ? Math.max(EXAM_PAYS.least, rod.price) * EXAM_PAYS.share
    : Number.POSITIVE_INFINITY;
  return { xp: pays('xp'), coins: Math.min(most, pays('coins')) };
}

/**
 * A quest as it is written, with the level it asks for and the coins and XP it pays. Level 1
 * is how its writer says that it is for everybody, wherever it leads: it asks for none then.
 */
export function withWorth(quest: QuestDraft): Quest {
  const asked = levelAsked(quest);
  const level = asked === 1 ? undefined : asked;
  const { level: _, ...others } = quest.needs ?? {};
  const needs = { ...others, ...(level !== undefined && { level }) };
  const { needs: __, ...rest } = quest;
  return {
    ...rest,
    ...(Object.keys(needs).length > 0 && { needs }),
    prize: { ...quest.prize, ...prizeAt(quest, level ?? homeLevel(quest)) },
  };
}
