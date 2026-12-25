import type {
  Favour,
  FishSpecies,
  JobAsk,
  JobNeed,
  JobRules,
  JobTag,
  Town,
  TownId,
  Townsperson,
} from '@fishly/content';
import { counts, type FishRules, type QuestEvent } from './quests.ts';
import { pick, type Random, stream, streamSeed } from './random.ts';
import { isSuchFish, type SeenFish } from './says.ts';
import type { WeekEvent } from './week.ts';

/**
 * The boards of jobs in the large towns, and the favours of people one knows.
 * What hangs on a board follows from the day and the town alone, so it is the
 * same for everybody. A job in hand is kept whole, with what it pays, and has no
 * end: nothing here counts down, and nothing is lost by staying away.
 */

/** Favours are kept among the jobs, under this instead of a town. */
export const FAVOUR = 'favour';

/** A job as it was dealt, how far it has come and what it pays. */
export interface Job {
  /** Days since 1 January 1970, UTC. */
  day: number;
  town: TownId | typeof FAVOUR;
  /** Its place on the board, or among the favours of its day. */
  slot: number;
  tag: string;
  /** What the day drew for it: a water as area/habitat, a fish, a person or a town, by id. */
  about: string | null;
  goal: number;
  count: number;
  coins: number;
  xp: number;
}

export type JobId = Pick<Job, 'day' | 'town' | 'slot'>;
export const jobKey = ({ day, town, slot }: JobId): string => `${town} ${day} ${slot}`;

/** The game data that all of this looks at. */
export interface JobFacts {
  jobs: JobRules;
  towns: readonly Town[];
  people: readonly Townsperson[];
  /** What a stall pays for an ordinary one of a kind, in coins. */
  worth: (fishId: string) => number;
}

/** The tag a job was dealt from, or nothing for one that has left the game. */
export function tagOf(
  rules: JobRules,
  { town, tag }: Pick<Job, 'town' | 'tag'>,
): JobTag | Favour | undefined {
  const list: readonly (JobTag | Favour)[] =
    town === FAVOUR ? rules.asked : (rules.tags[town] ?? []);
  return list.find(({ id }) => id === tag);
}

interface Spot {
  x: number;
  z: number;
}
const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);

/** The town a person belongs to: the one whose board is nearest them. */
export const townOf = (towns: readonly Town[], at: Spot): Town | undefined =>
  [...towns].sort((a, b) => away(a.board, at) - away(b.board, at))[0];

/** The towns a parcel may be for: the three nearest. */
const PARCELS_FOR = 3;
const parcelsFor = (towns: readonly Town[], from: Town): Town[] =>
  towns
    .filter(({ id }) => id !== from.id)
    .sort((a, b) => away(a.board, from.board) - away(b.board, from.board))
    .slice(0, PARCELS_FOR);

// ---------------------------------------------------------------- what it pays

/** Deeds that bring what they are worth by themselves, or go on while one fishes. */
const BESIDE: ReadonlySet<string> = new Set(['trapped', 'hauled', 'part', 'cup', 'crate', 'chest']);
/** Whether whoever does a job is paid for the same minutes in some other way: mostly in fish. */
const isBeside = (ask: JobAsk): boolean =>
  ask.by === 'catch' ||
  ask.by === 'show' ||
  ask.by === 'bring' ||
  (ask.by === 'deed' && BESIDE.has(ask.deed));

/** A round number of coins or XP: nobody writes 137 on a tag. */
function rounded(pay: number): number {
  const step = pay < 200 ? 5 : pay < 1000 ? 10 : 50;
  return Math.max(step, Math.round(pay / step) * step);
}

/** How long a job takes, in minutes: a parcel as long as its way. */
export function jobMinutes(facts: JobFacts, tag: JobTag, about: string | null, from: Town): number {
  if (tag.ask.by !== 'carry') return tag.minutes;
  const to = facts.towns.find(({ id }) => id === about);
  const { minutes, speed } = facts.jobs.parcel;
  return minutes + (to ? away(from.board, to.board) / speed / 60 : 0);
}

/**
 * What a job pays: a little more than fishing would have brought in the same time.
 * Whoever fishes for it has the fish besides, so theirs pays only what is on
 * top; fish that are handed over are paid for as at a stall, and that on top.
 */
export function jobPay(
  facts: JobFacts,
  tag: JobTag,
  about: string | null,
  town: Town,
): { coins: number; xp: number } {
  const { ask } = tag;
  const share = facts.jobs.pays[isBeside(ask) ? 'beside' : 'instead'];
  const hours = (jobMinutes(facts, tag, about, town) / 60) * share;
  const fish = ask.by === 'bring' && about ? facts.worth(about) * ask.count : 0;
  return { coins: rounded(town.hour.coins * hours + fish), xp: rounded(town.hour.xp * hours) };
}

// ---------------------------------------------------------------- the deal

/** What the day draws for a tag, if it leaves anything open. */
function drawn(random: Random, facts: JobFacts, { ask }: JobTag, town: Town): string | null {
  switch (ask.by) {
    case 'catch':
      if (ask.waters) return `${ask.area}/${pick(random, ask.waters)}`;
      return ask.fish ? pick(random, ask.fish) : null;
    case 'bring':
      return pick(random, ask.fish);
    case 'meet':
      return pick(random, ask.people);
    case 'carry':
      return pick(random, parcelsFor(facts.towns, town)).id;
    default:
      return null;
  }
}

const goalOf = ({ ask }: JobTag): number => ('count' in ask ? ask.count : 1);

/**
 * What two jobs of one board may not both be: hardly a fish may count for two of
 * them, or five tags would be paid for one hour's work.
 */
function kindOf({ id, ask }: JobTag, about: string | null): string {
  if (ask.by === 'carry' || ask.by === 'show') return ask.by;
  if (ask.by !== 'catch') return id;
  if (ask.waters) return `water ${about}`;
  return ask.fish ? 'fish' : 'area';
}

/** Whether anybody can do it who has come to the town at all. */
export const isPlain = ({ ask, needs, level }: JobTag): boolean =>
  !needs && level === undefined && ask.by !== 'carry' && ask.by !== 'deed';

function shuffled<T>(random: Random, list: readonly T[]): T[] {
  const left = [...list];
  const out: T[] = [];
  while (left.length > 0) out.push(...left.splice(Math.floor(random() * left.length), 1));
  return out;
}

/** What hangs on a town's board on a day: the same for everybody, and enough of it for anybody. */
export function boardOf(facts: JobFacts, town: Town, day: number): Job[] {
  const { jobs: rules } = facts;
  const seed = streamSeed(day, `jobs ${town.id}`);
  const tags = shuffled(stream(seed, 'tags'), rules.tags[town.id] ?? []);
  const hung: { tag: JobTag; about: string | null }[] = [];
  const kinds = new Set<string>();
  const hang = (from: readonly JobTag[], most: number): void => {
    for (const tag of from) {
      if (hung.length >= most) return;
      if (hung.some((one) => one.tag === tag)) continue;
      const about = drawn(stream(seed, tag.id), facts, tag, town);
      const kind = kindOf(tag, about);
      if (kinds.has(kind)) continue;
      kinds.add(kind);
      hung.push({ tag, about });
    }
  };
  hang(tags.filter(isPlain), rules.plain);
  hang(tags, rules.hang);
  return shuffled(stream(seed, 'places'), hung).map(({ tag, about }, slot) => ({
    day,
    town: town.id,
    slot,
    tag: tag.id,
    about,
    goal: goalOf(tag),
    count: 0,
    ...jobPay(facts, tag, about, town),
  }));
}

// ---------------------------------------------------------------- who may take one

export interface JobPlayer {
  level: number;
  has: ReadonlySet<JobNeed>;
  /** The places in the sea they have landed on. */
  visited: ReadonlySet<string>;
}

/** What somebody has not got yet that a job asks for. */
export type JobLack =
  { lacks: 'level'; level: number } | { lacks: 'place'; town: string } | { lacks: JobNeed };

export function jobLacks(
  { ask, needs = [], level = 1 }: JobTag,
  about: string | null,
  who: JobPlayer,
): JobLack | undefined {
  if (who.level < level) return { lacks: 'level', level };
  const isParcel = ask.by === 'carry';
  const wants: readonly JobNeed[] = isParcel ? [...needs, 'boat'] : needs;
  const missing = wants.find((need) => !who.has.has(need));
  if (missing) return { lacks: missing };
  if (isParcel && about && !who.visited.has(about)) return { lacks: 'place', town: about };
  return undefined;
}

// ---------------------------------------------------------------- favours

/** How many sets of favours are due: one for each day, also those missed, and never more than there is room for. */
export function favoursDue(
  { aDay, wait }: JobRules['favours'],
  { today, last, waiting }: { today: number; last: number | undefined; waiting: number },
): number {
  const days = last === undefined ? 1 : today - last;
  return Math.max(0, Math.min(days, Math.floor((wait - waiting) / aDay)));
}

/**
 * New favours, `sets` days of them, the newest for today. Each is from somebody
 * the player has talked to. Nobody asks for two things while somebody else has
 * something to ask, and nothing that waits already is asked again.
 */
export function dealFavours(
  facts: JobFacts,
  who: { met: ReadonlySet<string>; waiting: readonly Pick<Job, 'tag'>[] },
  { today, sets }: { today: number; sets: number },
  seed: number,
): Job[] {
  const { asked, favours } = facts.jobs;
  const known = asked.filter(({ person }) => who.met.has(person));
  if (new Set(known.map(({ person }) => person)).size < favours.known) return [];
  const held = new Set(who.waiting.map(({ tag }) => tag));
  const busy = new Set(known.flatMap(({ id, person }) => (held.has(id) ? [person] : [])));
  const open = shuffled(
    stream(seed, 'favours'),
    known.filter(({ id }) => !held.has(id)),
  );
  const out: Job[] = [];
  for (let back = sets - 1; back >= 0; back--) {
    for (let slot = 0; slot < favours.aDay; slot++) {
      const free = open.findIndex(({ person }) => !busy.has(person));
      const [tag] = open.splice(Math.max(0, free), 1);
      const from = facts.people.find(({ id }) => id === tag?.person);
      const town = from && townOf(facts.towns, from);
      if (!tag || !town) continue;
      busy.add(tag.person);
      const about = drawn(stream(seed, tag.id), facts, tag, town);
      out.push({
        day: today - back,
        town: FAVOUR,
        slot,
        tag: tag.id,
        about,
        goal: goalOf(tag),
        count: 0,
        ...jobPay(facts, tag, about, town),
      });
    }
  }
  return out;
}

// ---------------------------------------------------------------- what moves one on

/** Something the room saw a player do. */
export type JobEvent =
  | QuestEvent
  | WeekEvent
  /** They talked to somebody. */
  | { type: 'greeted'; person: string }
  /** Somebody of the past seen home, or a fish landed beside a cup. */
  | { type: 'town'; deed: 'home' | 'cup' };

/** How near somebody one has to be to be beside them, in metres. */
export const BESIDE_REACH = 3.5;

/** How often an event is the deed that a job counts. */
function deedsIn(event: JobEvent, deed: string): number {
  if ('on' in event) {
    // The Tide Table hears of a lullaby too: of the two words for it only the quests' counts here.
    if (event.on !== deed || event.on === 'lulled') return 0;
    return 'count' in event ? event.count : 1;
  }
  switch (event.type) {
    case 'town':
      return event.deed === deed ? 1 : 0;
    case 'netted':
      return deed === 'netted' ? event.count : 0;
    case 'lulled':
    case 'lampsLit':
      return event.type === deed ? 1 : 0;
    case 'storm':
      return event.what === deed ? 1 : 0;
    case 'songChanged':
      return deed === 'song' ? 1 : 0;
    default:
      return 0;
  }
}

/** Whether what a player did is what an ask of one thing means. */
function isDone(
  ask: JobAsk,
  about: string | null,
  event: QuestEvent | { type: 'greeted'; person: string },
  rules: FishRules & { people: readonly Townsperson[] },
): boolean {
  const isBy = (person: string, at: Spot): boolean => {
    const stands = rules.people.find(({ id }) => id === person);
    return stands !== undefined && away(stands, at) <= BESIDE_REACH;
  };
  switch (ask.by) {
    case 'catch': {
      if (event.type !== 'landed') return false;
      const { area, rarity, time, clean, waters, fish } = ask;
      const wants = {
        area,
        ...(rarity && { rarity }),
        ...(time && { time }),
        ...(clean && { clean }),
        ...(waters && { habitat: about?.split('/')[1] ?? '' }),
        ...(fish && { fish: about ?? '' }),
      };
      return counts(wants, event.fish, event.water, rules);
    }
    case 'meet':
      return event.type === 'greeted' && event.person === about;
    case 'emote':
      return event.type === 'did' && event.emote === ask.emote && isBy(ask.person, event);
    case 'still':
      return (
        event.type === 'at' &&
        !event.afloat &&
        (event.still ?? 0) >= ask.seconds &&
        isBy(ask.person, event)
      );
    default:
      return false;
  }
}

/** How far a job has come after something its player did, or nothing if that made no difference. */
export function jobAfter(
  { ask }: JobTag,
  { about, goal, count }: Pick<Job, 'about' | 'goal' | 'count'>,
  event: JobEvent,
  rules: FishRules & { people: readonly Townsperson[] },
): number | undefined {
  if (count >= goal) return undefined;
  if (ask.by === 'deed') {
    const more = deedsIn(event, ask.deed);
    return more > 0 ? Math.min(goal, count + more) : undefined;
  }
  if ('on' in event || event.type === 'town') return undefined;
  return isDone(ask, about, event, rules) ? count + 1 : undefined;
}

/** A fish of a bag that a job to show one means. */
export const fishToShow = <F extends SeenFish>(
  ask: Extract<JobAsk, { by: 'show' }>,
  bag: Iterable<F>,
  facts: { fish: readonly FishSpecies[]; rarities: FishRules['rarities'] },
): F | undefined => [...bag].find((fish) => isSuchFish(ask.wants, fish, facts));

// ---------------------------------------------------------------- messages

/** From the browser. Everything about a board is done standing at one. */
export type JobRequest =
  | { type: 'look'; at: TownId }
  | { type: 'take'; at: TownId; day: number; slot: number }
  /** Gives one back, wherever one is: what has been done of it is lost, and it hangs there again for its day. */
  | ({ type: 'drop' } & JobId)
  | ({ type: 'hand'; at: TownId } & JobId);

/**
 * Why nothing came of it. `hands`: five are in hand. `gone`: it does not hang
 * there now. `lacks`: they have not got what it takes. `yet`: it is not done.
 * `fish`: not the fish for it in the bag. `town`: a parcel for another town.
 */
export type JobProblem =
  'away' | 'level' | 'hands' | 'gone' | 'lacks' | 'yet' | 'fish' | 'town' | 'trading' | 'unknown';

/** A tag on a board as one player sees it. */
export interface HungJob extends Job {
  lacks?: JobLack;
  /** In their hand, or done and paid. */
  state?: 'taken' | 'paid';
}

export type JobMessage =
  /** What is in hand, and the favours that wait. */
  | { type: 'mine'; jobs: Job[]; favours: Job[] }
  | { type: 'board'; at: TownId; jobs: HungJob[] }
  /** Finished: any board pays it now. */
  | { type: 'ready'; job: Job }
  /** Paid. */
  | { type: 'done'; job: Job }
  | { type: 'refused'; problem: JobProblem };

/** A request from a browser, or nothing if it is not one. */
export function readJobRequest(value: unknown, towns: readonly string[]): JobRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, at, day, town, slot } = value as Record<string, unknown>;
  const isTown = (one: unknown): one is TownId => typeof one === 'string' && towns.includes(one);
  const isWhole = (one: unknown, most: number): one is number =>
    typeof one === 'number' && Number.isInteger(one) && one >= 0 && one <= most;
  if (type === 'look') return isTown(at) ? { type, at } : undefined;
  if (!isWhole(day, 1_000_000) || !isWhole(slot, 31)) return undefined;
  if (type === 'take') return isTown(at) ? { type, at, day, slot } : undefined;
  if (town !== FAVOUR && !isTown(town)) return undefined;
  if (type === 'drop') return { type, day, town, slot };
  return type === 'hand' && isTown(at) ? { type, at, day, town, slot } : undefined;
}
