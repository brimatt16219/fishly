import type {
  AreaId,
  Bait,
  BaitClass,
  Charm,
  GearGives,
  RodForm,
  RodKept,
  RodMoment,
  RodStats,
  Season,
  StatChange,
  TimeOfDay,
  Weather,
  WeatherKind,
} from '@fishly/content';
import { COLD } from '@fishly/content';
import type { PathHelp } from './fishPath.ts';
import { baitKept, coatBoost, loadoutStats } from './loadout.ts';
import type { LandedIn } from './quests.ts';
import type { ReelHelp } from './reel.ts';
import { pieceNow } from './rodKept.ts';

/** Everything a cast is made with, fixed when the bobber goes out. */
export interface Worn {
  rod: { stats: RodStats; coat?: { id: string; chance: number }; gives?: GearGives };
  /** What the altar put on it, the first slot first. */
  enchants: readonly { gives: GearGives }[];
  charms: readonly Charm[];
  bait?: Bait;
  /** What the animal gives that goes along (`pets.ts`), if one does. */
  pet?: GearGives;
  /** What two pieces of their clothes give at most (`kit.ts`). */
  clothes?: readonly GearGives[];
  /** What the rod remembers. Nothing, if left out. */
  kept?: RodKept;
  /** How many rings are on a rod that has them (`tackle.ts`). */
  rings?: number;
  /** Which of its dreams a rod that dreams has on this cast. Awake, if left out. */
  dream?: number;
  /** Seconds for which the tank of a rod with one still blows off its steam. */
  steam?: number;
  /** Who fishes beside one half of a pair on this cast: somebody, or the other half. Nobody, if left out. */
  beside?: Beside;
  /** The bobber went out with a perfect cast. */
  perfect?: true;
}

export type Beside = 'near' | 'whole';

/** What a bait is for, for a rod whose gift follows it. A coat of its own comes before any stat, and its best stat before the rest. */
export function baitClassOf({ coat, coats, stats }: Bait): BaitClass {
  if (coat || coats) return 'coat';
  const { lure = 0, luck = 0, calm = 0, control = 0 } = stats ?? {};
  const best = Math.max(lure, luck, calm, control);
  if (best <= 0) return 'plain';
  if (luck === best) return 'luck';
  return lure === best ? 'lure' : 'steady';
}

/** All that one piece gives with this bait on the hook and so many meals in it, its own first. */
export function givesNow(
  gives: GearGives,
  bait?: Bait,
  meals = 0,
  cold = false,
  time?: TimeOfDay,
  dream?: number,
  beside?: Beside,
  perfect?: true,
  season?: Season,
  weather?: Weather,
): GearGives[] {
  const grown = gives.grows?.steps.filter((step) => step.meals <= meals) ?? [];
  const { cup } = gives;
  return [
    gives,
    ...(gives.byBait && bait ? [gives.byBait[baitClassOf(bait)]] : []),
    ...(gives.inCold && cold ? [gives.inCold] : []),
    ...grown.map((step) => step.gives),
    ...(cup && meals >= cup.fish ? [{ heavier: cup.heavier }] : []),
    ...(formAt(gives, time) ? [formAt(gives, time)?.gives ?? {}] : []),
    ...(dream === undefined ? [] : [gives.dreams?.[dream]?.gives ?? {}]),
    ...(gives.half && beside ? [gives.half[beside]] : []),
    ...(gives.perfect && perfect ? [gives.perfect] : []),
    ...(gives.seasons && season ? [gives.seasons[season].gives] : []),
    ...(gives.wakes && gives.wakes.weather === weather ? [gives.wakes.gives] : []),
  ];
}

/** What a rod of two forms is at an hour. */
export const formAt = ({ forms }: GearGives = {}, time?: TimeOfDay): RodForm | undefined =>
  time && forms?.find(({ times }) => times.includes(time));

/** How far the risk of a rod has grown at an hour: nothing at those hours that are not its own. */
export const riskAt = (
  { risk }: GearGives,
  kept: Pick<RodKept, 'turns'> | undefined,
  time: TimeOfDay,
): number => (risk?.times.includes(time) ? Math.min(risk.most, kept?.turns ?? 0) : 0);

/** How many leaves are on a rod that sprouts. */
export const leavesOn = (
  { most }: NonNullable<GearGives['sprouts']>,
  kept: RodKept | undefined,
): number => Math.min(most, kept?.kinds?.length ?? 0);

/** Whether a water is a cold one: the Reach at any time, and everything in winter. */
export const isCold = (area: AreaId, season?: Season): boolean =>
  season === COLD.season || COLD.areas.includes(area);

/** When and where, as far as gear cares. */
export type Moment = Pick<LandedIn, 'area' | 'time'> & {
  sky: WeatherKind;
  /** It is cold there, as a warm rod sees it (`isCold`). */
  cold?: boolean;
  /** The season of the water, for a rod that is another in each. */
  season?: Season;
  /** Clean catches in a row before this cast. */
  streak: number;
};

export type OwnCoat = { from: 'bait' | 'rod' | 'enchant'; id: string; chance: number };

/** What all of it comes to. Every rule that gear touches reads it from here. */
export interface Gear {
  stats: RodStats;
  /** Times each ordinary coat is likelier. */
  coatBoost: number;
  /** Coats of the gear's own, tried in this order on a fish that has none. */
  coats: OwnCoat[];
  shiny: number;
  blessed: number;
  xp: number;
  heavier: number;
  /** Times the luck of this cast, under the ceiling of all that is temporary. */
  luckier: number;
  giants: number;
  second: number;
  /** The chance of it after a clean catch, over and above that. */
  follows: number;
  /** The chance that a second one of the very same kind comes up instead. */
  again: number;
  /** Times as many Giants for the fish after a bite that was let go by. */
  knock: number;
  baitKept: number;
  baitStronger: number;
  parts: number;
  /** Times as often a relic. */
  relics: number;
  /** The chance that a fish of these rarities, caught before, comes in place of a Common one. */
  recalls: GearGives['recalls'];
  /** Times as many Tiny ones, and as many of the fish that somebody asked for. */
  tinies: number;
  asked: number;
  /** Times a clean catch counts towards mastery. */
  mastery: number;
  /** The kind landed last on the rod, and how many times as likely it is. */
  refrain: { fishId: string; times: number } | undefined;
  /** What the wait for this one bite is multiplied by: 1, but for an encore. */
  encore: number;
  /** The fish that got away last on the rod, and the chance that it takes this hook. */
  returns: { fishId: string; chance: number } | undefined;
  company: GearGives['company'];
  waters: GearGives['waters'];
  outOfHours: number;
  /** What a shoal multiplies the wait by, in place of its own. */
  shoal: number | undefined;
  stir: number;
  /** The coat that a fish frozen over at the reel wears, and the chance of it without a fight. */
  frost: { coat: string; quick: number } | undefined;
  /** The hole one fishes through never skins over. */
  keepsHole: boolean;
  /** Clean catches from one second fish of a helper's to the next, and who it is. */
  helper: { every: number; who: string } | undefined;
  /** What the rod leaves in the water for everybody. */
  leaves: GearGives['leaves'];
  /** The hand that fishes for itself. */
  hand: GearGives['hand'];
  /** Once for each fish: its line is spliced, and it may be taken up again. */
  splice: GearGives['splice'];
  /** Times as long as a bite waits. */
  hook: number;
  /** What is left of all that depth costs a line that is let down. */
  plumb: number;
  /** The hour and the weather that fish under this line believe it is. */
  lends: NonNullable<GearGives['lends']>;
  reel: ReelHelp;
  path: PathHelp;
}

/** The most that several pieces of gear come to together. No piece reaches one alone. */
export const MOST_GEAR = {
  coatBoost: 4,
  heavier: 3.2,
  giants: 4,
  second: 0.25,
  parts: 3,
  relics: 2,
  stir: 2,
  start: 0.4,
  nap: 4,
  hold: 0.6,
} as const;
/** A rod and what it wears at most double the XP. Charms, pets and the like come on top, as they always did. */
export const MOST_ROD_XP = 2;

type Of = (gives: GearGives) => number | undefined;
const times = (all: readonly GearGives[], of: Of): number =>
  all.reduce((product, gives) => product * (of(gives) ?? 1), 1);
const sum = (all: readonly GearGives[], of: Of): number =>
  all.reduce((total, gives) => total + (of(gives) ?? 0), 0);

/** Two chances of the same thing as one, so that what they win together stays the same. */
function together(
  each: readonly { chance: number; amount: number }[],
  most: number,
): { chance: number; amount: number } | undefined {
  if (each.length === 0) return undefined;
  const chance = Math.min(
    most,
    each.reduce((total, one) => total + one.chance, 0),
  );
  return { chance, amount: each.reduce((all, one) => all + one.chance * one.amount, 0) / chance };
}

/** Whether what gear gives only at some hour, in some weather or in some water counts now. */
function counts({ when }: GearGives, { time, area, sky }: Moment): boolean {
  if (!when) return false;
  if (when.time && !when.time.includes(time)) return false;
  if (when.weather && !when.weather.includes(sky.id)) return false;
  return when.area === undefined || when.area === area;
}

const timesOver = (each: StatChange, times: number): StatChange =>
  Object.fromEntries(Object.entries(each).map(([stat, value]) => [stat, value * times]));

/** What so many steps of cold give a rod that likes it. */
export function chillStats(
  { most, each }: NonNullable<GearGives['chill']>,
  turns: number,
): StatChange {
  return timesOver(each, Math.min(most, turns));
}

/** What a stronger bait adds to its stats. Only what is good about it grows. */
function strongerBait(stats: StatChange | undefined, stronger: number): StatChange {
  const more: StatChange = {};
  for (const stat of ['lure', 'luck', 'control', 'calm'] as const) {
    more[stat] = Math.max(0, stats?.[stat] ?? 0) * (stronger - 1);
  }
  return more;
}

/**
 * Everything the rod, its enchants, the charms and the bait do, put together once for
 * a cast. Stats add up, "times" multiply, and `MOST_GEAR` holds the whole. With no
 * `gives` anywhere it comes to what `loadoutStats`, `coatBoost` and `baitKept` say.
 */
export function gearOf(worn: Worn, at: Moment): Gear {
  const { rod, enchants, charms, bait } = worn;
  const loadout = { charms, ...(bait && { bait }) };
  const { kept } = worn;
  const pet = [...(worn.pet ? [worn.pet] : []), ...(worn.clothes ?? [])].map((gives) => ({
    gives,
  }));
  const givenBy = ({ gives }: { gives?: GearGives | undefined }): GearGives[] =>
    gives
      ? givesNow(
          gives,
          bait,
          kept?.meals,
          at.cold,
          at.time,
          worn.dream,
          worn.beside,
          worn.perfect,
          at.season,
          at.sky.id,
        )
      : [];
  const onRod = [rod, ...enchants].flatMap(givenBy);
  const all = [...onRod, ...[...charms, ...(bait ? [bait] : []), ...pet].flatMap(givenBy)];
  for (const { pieces } of [...all]) {
    const now = pieces && pieceNow({ pieces }, kept);
    if (now) all.push(now.gives);
  }
  const stronger = times(all, (gives) => gives.bait?.stronger);
  const more: StatChange[] = [strongerBait(bait?.stats, stronger)];
  for (const gives of all) {
    if (gives.stats) more.push(gives.stats);
    if (gives.chill) more.push(chillStats(gives.chill, kept?.turns ?? 0));
    if (gives.when && counts(gives, at)) more.push(gives.when.stats);
    const mood = gives.byWeather?.[at.sky.id];
    if (mood) more.push(mood);
    if (gives.rings) {
      more.push(timesOver(gives.rings.each, worn.rings ?? 0));
    }
    if (gives.risk) more.push(timesOver(gives.risk.each, riskAt(gives, kept, at.time)));
    if (gives.sprouts) {
      more.push({ lure: gives.sprouts.lure * leavesOn(gives.sprouts, kept) });
    }
    if (gives.streak) {
      more.push({ lure: gives.streak.lure * Math.min(at.streak, gives.streak.most) });
    }
  }
  const strike = together(
    all.flatMap(({ strike: one }) => (one ? { chance: one.chance, amount: one.seconds } : [])),
    1,
  );
  const hold = together(
    all.flatMap(({ hold: one }) => (one ? { chance: one.chance, amount: one.seconds } : [])),
    MOST_GEAR.hold,
  );
  const second = Math.min(
    MOST_GEAR.second,
    sum(all, (gives) => gives.second),
  );
  const follows = Math.min(
    MOST_GEAR.second - second,
    sum(all, (gives) => gives.follows),
  );
  const tows = all.flatMap(({ tow }) => (tow?.weather.includes(at.sky.id) ? [tow] : []));
  const nap = Math.min(
    MOST_GEAR.nap,
    sum(all, (gives) => gives.nap) + tows.reduce((all, { seconds }) => all + seconds, 0),
  );
  const hearts = all.find((gives) => gives.hearts)?.hearts;
  const beat = all.find((gives) => gives.beat)?.beat;
  const heat = all.find((gives) => gives.heat)?.heat;
  // Two of them do not add up: the longest counts.
  const stands = Math.max(0, ...all.map((gives) => gives.stands ?? 0));
  const swaps = Math.max(0, ...all.map((gives) => gives.swaps ?? 0));
  const brick = all.find((gives) => gives.brick)?.brick;
  const spares = Math.max(0, ...all.map((gives) => gives.spares ?? 0));
  const ends = all.find((gives) => gives.ends)?.ends;
  const breathes = all.find((gives) => gives.breathes)?.breathes;
  const glints = all.find((gives) => gives.glints)?.glints;
  const peg = all.find((gives) => gives.peg)?.peg;
  const tank = all.find((gives) => gives.tank)?.tank;
  const steam = worn.steam ?? 0;
  const blowing = steam > 0 ? tank : undefined;
  const moments = all
    .flatMap((gives) => gives.moments ?? [])
    // Lightning that comes quicker in a storm takes the place of the other.
    .filter(
      ({ kind }, i, every) =>
        kind !== 'strikes' || !every.slice(i + 1).some((later) => later.kind === kind),
    )
    .flatMap((moment): RodMoment[] => {
      // Small lights that have gathered with the clean catches before this one.
      if (moment.kind === 'wisps') return [{ ...moment, left: Math.min(moment.most, at.streak) }];
      if (moment.kind !== 'steam') return [moment];
      if (steam > 0) return [{ ...moment, left: Math.min(moment.lasts, steam) }];
      // There is nothing to let go of until the tank is full.
      return tank && (kept?.turns ?? 0) >= tank.every ? [moment] : [];
    });
  const frost = all.find((gives) => gives.frost?.area === at.area)?.frost;
  const shoals = all.flatMap(({ shoal }) => shoal ?? []);
  const last = kept?.kinds?.at(-1);
  const refrain = all.find((gives) => gives.refrain)?.refrain;
  const returns = all.find((gives) => gives.returns)?.returns;
  const encore = all.find((gives) => gives.encore)?.encore;
  const own = (from: OwnCoat['from'], coat: { id: string; chance: number } | undefined) =>
    coat ? [{ from, ...coat }] : [];
  const { shiny, blessed } = {
    shiny: times(all, (gives) => gives.shiny),
    blessed: times(all, (gives) => gives.blessed),
  };
  return {
    stats: {
      ...loadoutStats(rod.stats, loadout, at.time, at.sky, at.area, more),
      strength:
        rod.stats.strength *
        times(all, (gives) => gives.strength) *
        times(all, ({ rings }) => rings && rings.strength ** (worn.rings ?? 0)),
    },
    // What a bait adds to the coats grows with it too: twice as often becomes 2.25 times.
    coatBoost: Math.min(
      MOST_GEAR.coatBoost,
      coatBoost({ charms }) *
        (1 + ((bait?.coats ?? 1) - 1) * stronger) *
        times(all, (gives) => gives.coats),
    ),
    coats: [
      ...own('bait', bait?.coat && { ...bait.coat, chance: bait.coat.chance * stronger }),
      ...own('rod', rod.coat),
      // Every pipe of it sounds, and whatever comes up next has heard them.
      ...all.flatMap(({ chord }) =>
        chord && (kept?.turns ?? 0) >= chord.every ? own('rod', { id: chord.coat, chance: 1 }) : [],
      ),
      ...all.flatMap(({ home }) =>
        home && home.area === at.area ? own('rod', { id: home.coat, chance: home.chance }) : [],
      ),
      ...all.flatMap(({ coat }) => own('enchant', coat)),
    ],
    shiny,
    blessed,
    xp:
      times(all, (gives) => gives.xp) *
      Math.min(1, MOST_ROD_XP / times(onRod, (gives) => gives.xp)),
    heavier: Math.min(
      MOST_GEAR.heavier,
      times(all, (gives) => gives.heavier) *
        (blowing?.heavier ?? 1) *
        times(all, (gives) => gives.risk && gives.risk.heavier ** riskAt(gives, kept, at.time)),
    ),
    luckier: times(all, (gives) => gives.luckier),
    giants: Math.min(
      MOST_GEAR.giants,
      times(all, (gives) => gives.giants),
    ),
    second,
    follows,
    again: Math.min(
      MOST_GEAR.second - second - follows,
      sum(all, (gives) => gives.again),
    ),
    knock: times(all, (gives) => gives.knock),
    baitKept: 1 - (1 - baitKept(loadout)) * times(all, (gives) => 1 - (gives.bait?.kept ?? 0)),
    baitStronger: stronger,
    relics: Math.min(
      MOST_GEAR.relics,
      times(all, (gives) => gives.relics),
    ),
    recalls: all.find((gives) => gives.recalls)?.recalls,
    parts: Math.min(
      MOST_GEAR.parts,
      times(all, (gives) => gives.parts),
    ),
    tinies: times(all, (gives) => gives.tinies),
    asked: times(all, (gives) => gives.asked),
    mastery: Math.max(1, ...all.map((gives) => gives.mastery ?? 1)),
    refrain: refrain && last !== undefined ? { fishId: last, times: refrain } : undefined,
    encore: (encore && (kept?.turns ?? 0) >= encore.every ? encore.wait : 1) * (blowing?.wait ?? 1),
    returns: returns && last !== undefined ? { fishId: last, chance: returns } : undefined,
    company: all.find((gives) => gives.company)?.company,
    waters: all.find((gives) => gives.waters)?.waters,
    outOfHours: times(all, (gives) => gives.outOfHours),
    shoal: shoals.length > 0 ? Math.min(...shoals) : undefined,
    stir: Math.min(
      MOST_GEAR.stir,
      times(all, (gives) => gives.stir),
    ),
    frost: frost && { coat: frost.coat, quick: frost.quick },
    keepsHole: all.some((gives) => gives.keepsHole === true),
    helper: all.find((gives) => gives.helper)?.helper,
    leaves: all.find((gives) => gives.leaves)?.leaves,
    hand: all.find((gives) => gives.hand)?.hand,
    splice: all.find((gives) => gives.splice)?.splice,
    hook: Math.max(1, ...all.map((gives) => gives.hook ?? 1)),
    plumb: Math.min(1, ...all.map((gives) => gives.plumb ?? 1)),
    // The bait's comes before the rod's: it is nearer to the fish.
    lends: Object.assign({}, ...all.map(({ lends }) => lends), bait?.lends),
    reel: {
      ...(frost && { frost: { seconds: frost.seconds, melts: frost.melts } }),
      ...(beat && { beat }),
      ...(heat && { heat }),
      ...(hearts && {
        hearts: { left: Math.min(hearts.most, kept?.hearts ?? 0), back: hearts.back },
      }),
      fill: times(all, ({ reel }) => reel?.fill),
      start: Math.min(
        MOST_GEAR.start,
        sum(all, ({ reel }) => reel?.start) +
          tows.reduce((all, { start }) => all + start, 0) +
          sum(all, ({ falls }) => falls && falls.start * Math.min(falls.most, kept?.falls ?? 0)),
      ),
      drain: times(all, ({ reel }) => reel?.drain),
      slack: times(all, ({ reel }) => reel?.slack),
      strike: strike?.amount ?? 0,
      ...(stands > 0 && { stands }),
      ...(swaps > 0 && { swaps }),
      ...(brick && { brick }),
      ...(spares > 0 && { spares }),
      ...(ends && { ends }),
      ...(breathes && { breathes }),
      ...(glints && { glints }),
      ...(peg && { peg }),
      ...(moments.length > 0 && { moments }),
    },
    path: {
      ...(strike && { strike: { chance: strike.chance } }),
      ...(hold && { hold: { chance: hold.chance, seconds: hold.amount } }),
      ...(nap > 0 && { nap }),
    },
  };
}

/**
 * The run of clean catches after one more catch. One that is not clean ends it, but
 * gear that lives by the run lets some of it stand.
 */
export function streakAfter(run: number, clean: boolean, worn: Worn): number {
  if (clean) return run + 1;
  const all = [worn.rod, ...worn.enchants, ...worn.charms].flatMap(
    ({ gives }) => gives?.streak ?? [],
  );
  return Math.max(0, ...all.map(({ most, back }) => Math.min(run, most) - back));
}
