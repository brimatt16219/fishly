import type { Crew, CrewId, CrewJob, CrewNeeds, CrewRules, WeekRules } from '@fishly/content';
import { CREW_IDS } from '@fishly/content';
import type { HaggleView } from './haggle.ts';
import type { QuestRecord } from './quests.ts';
import { pick, stream } from './random.ts';

/**
 * The three crews of Lashings: what rank so much trust is, which jobs lie open with
 * each, and what one pays. Trust only grows, and work for one crew takes nothing away
 * with another. A job itself moves on as a quest does (`quests.ts`). The room decides.
 */

// ---------------------------------------------------------------- ranks

/** The rank so much trust is with a crew: 0 before the first. */
export const crewRank = ({ ranks }: Pick<Crew, 'ranks'>, trust: number): number =>
  ranks.filter((rank) => trust >= rank.trust).length;

/** What each crew makes of a player. */
export type CrewRanks = Readonly<Partial<Record<CrewId, number>>>;

/** Whether a crew has work for somebody: the third only once both others have no higher rank to give. */
export const hasWork = (
  { after = [] }: Pick<Crew, 'after'>,
  ranks: CrewRanks,
  crews: readonly Crew[],
): boolean =>
  after.every((id) => {
    const last = crews.find((one) => one.id === id)?.ranks.length ?? 0;
    return (ranks[id] ?? 0) >= last;
  });

// ---------------------------------------------------------------- what is open

/** A job that lies open with a crew, and whether the player has it in hand. */
export interface OpenJob {
  id: string;
  taken: boolean;
}

/** What is kept of a player and one crew. */
export interface CrewState {
  trust: number;
  open: readonly OpenJob[];
  /** The day a job was last changed for another (`dayOf`), and how many were on it. */
  swapped: { day: number; count: number };
  /** Their flag flies on the player's boats. */
  flies: boolean;
}

export const newCrewState = (): CrewState => ({
  trust: 0,
  open: [],
  swapped: { day: 0, count: 0 },
  flies: false,
});

/** The record that keeps it among a player's quests: trust as its count, so that none is paid twice. */
export const crewRecord = (crew: CrewId): string => `crew-${crew}`;

export function writeCrewRecord(crew: CrewId, state: CrewState): QuestRecord {
  const { trust, open, swapped, flies } = state;
  return {
    quest: crewRecord(crew),
    step: 0,
    count: trust,
    found: [
      ...open.map(({ id, taken }) => `${taken ? 'hand' : 'open'}:${id}`),
      `swap:${swapped.day}:${swapped.count}`,
      ...(flies ? ['flies'] : []),
    ],
    done: false,
  };
}

/** What a record says, without jobs that have left the game since. */
export function readCrewRecord(
  record: Pick<QuestRecord, 'count' | 'found'> | undefined,
  isJob: (id: string) => boolean,
): CrewState {
  if (!record) return newCrewState();
  const open: OpenJob[] = [];
  let swapped = { day: 0, count: 0 };
  for (const word of record.found) {
    const [kind, first = '', second] = word.split(':');
    if ((kind === 'hand' || kind === 'open') && isJob(first)) {
      open.push({ id: first, taken: kind === 'hand' });
    }
    if (kind === 'swap') swapped = { day: Number(first) || 0, count: Number(second) || 0 };
  }
  return {
    trust: Math.max(0, record.count),
    open,
    swapped,
    flies: record.found.includes('flies'),
  };
}

/** What the dealer has to know of a player. */
export interface CrewPlayer {
  level: number;
  hasBoat: boolean;
  visited: readonly string[];
}

const suits = (needs: CrewNeeds | undefined, who: CrewPlayer): boolean =>
  !needs ||
  (who.level >= (needs.level ?? 1) &&
    (!needs.boat || who.hasBoat) &&
    (needs.visited === undefined || who.visited.includes(needs.visited)));

/** What a job is whatever the rank: its id without the last number. */
export const planOf = (id: string): string => id.replace(/-\d$/, '');

/**
 * Jobs drawn until so many lie open, of the rank the player has, or of the first for whoever
 * has none. None is there twice, not of another rank either, nor any of `without`.
 */
export function fillJobs(
  { jobs, open: most }: Pick<CrewRules, 'jobs' | 'open'>,
  crew: Crew,
  state: CrewState,
  who: CrewPlayer,
  seed: number,
  without: readonly string[] = [],
): OpenJob[] {
  const rank = Math.max(1, crewRank(crew, state.trust));
  const open = [...state.open];
  const random = stream(seed, `jobs ${crew.id}`);
  const fits = jobs.filter(
    (job) => job.crew === crew.id && job.rank === rank && suits(job.needs, who),
  );
  while (open.length < most) {
    const held = new Set([...open.map(({ id }) => id), ...without].map(planOf));
    const left = fits.filter(({ quest }) => !held.has(planOf(quest.id)));
    if (left.length === 0) break;
    open.push({ id: pick(random, left).quest.id, taken: false });
  }
  return open;
}

/** How many jobs may still be changed for others today. */
export const swapsLeft = (
  { swaps }: Pick<CrewRules, 'swaps'>,
  { swapped }: Pick<CrewState, 'swapped'>,
  today: number,
): number => Math.max(0, swaps - (swapped.day === today ? swapped.count : 0));

// ---------------------------------------------------------------- pay

/** The Tide Table's nine jobs are this share of what so many hours of fishing bring. */
const OF_THE_WEEK = { share: 0.05, hours: 7 };

/** What an hour of fishing brings in the farthest of the bands a player fishes in. */
export function anHour(
  { bands, tasks }: Pick<WeekRules, 'bands' | 'tasks'>,
  band: number,
): { coins: number; xp: number } {
  const { coins = 0, xp = 0 } = bands[band] ?? bands[0] ?? {};
  const times = tasks / (OF_THE_WEEK.share * OF_THE_WEEK.hours);
  return { coins: coins * times, xp: xp * times };
}

/** To two figures, so that nobody is paid 1,287 coins for a bucket. */
function plain(amount: number): number {
  if (amount < 10) return Math.max(1, Math.round(amount));
  const step = 10 ** (Math.floor(Math.log10(amount)) - 1);
  return Math.round(amount / step) * step;
}

/** What a job pays: what fishing would have brought in the time it takes away from it, and a little for the rest. */
export function crewPay(
  { minutes }: Pick<CrewJob, 'minutes'>,
  { pays }: Pick<CrewRules, 'pays'>,
  hour: { coins: number; xp: number },
): { coins: number; xp: number } {
  const hours = (minutes.away * pays.away + minutes.fishing * pays.fishing) / 60;
  return { coins: plain(hour.coins * hours), xp: plain(hour.xp * hours) };
}

// ---------------------------------------------------------------- messages

/** A job as the page shows it. */
export interface JobView extends OpenJob {
  coins: number;
  xp: number;
}

export interface CrewView {
  crew: CrewId;
  trust: number;
  /** Whether they have work for this player. */
  isOpen: boolean;
  jobs: readonly JobView[];
  swapsLeft: number;
  flies: boolean;
}

/** From the browser. */
export type CrewRequest =
  /** Reads what hangs at a crew's board or is said by their captain. */
  | { type: 'look'; crew: CrewId }
  | { type: 'take'; crew: CrewId; job: string }
  /** Another job in place of one. */
  | { type: 'swap'; crew: CrewId; job: string }
  /** Flies a crew's flag on their boats, or with null none. */
  | { type: 'fly'; crew: CrewId | null }
  /** Jethro's barrow: how it stands, a word on a price, the price as it is, turning to go. */
  | { type: 'barrow' }
  | { type: 'offer'; ware: string; offer: string; price: number }
  | { type: 'buy'; ware: string; price: number }
  | { type: 'leave'; ware: string }
  /** Has the Purser come along, or go home. */
  | { type: 'parrot'; comes: boolean };

/**
 * Why nothing came of it. `away`: too far from whoever it is. `shut`: this crew has nothing for them yet.
 * `rank`: they have not got so far with the crew. `swaps`: none left today. `none`: there is no other
 * job. `covered`: he has covered the barrow. `gone`: sold already. `changed`: his price is another by now.
 */
export type CrewProblem =
  | 'away'
  | 'shut'
  | 'rank'
  | 'swaps'
  | 'none'
  | 'coins'
  | 'covered'
  | 'gone'
  | 'changed'
  | 'full'
  | 'trading'
  | 'unknown';

/** From the room, to one player. */
export type CrewMessage =
  /** Every crew: on joining, and after each change. */
  | { type: 'crews'; crews: readonly CrewView[]; bargains: number }
  /** A job done and paid, with the trust it brought, and the rank if it is a new one. */
  | {
      type: 'done';
      crew: CrewId;
      job: string;
      coins: number;
      xp: number;
      trust: number;
      rank?: number;
    }
  /** The barrow, and what he says to what was just done. */
  | { type: 'barrow'; barrow: HaggleView; says?: string; sold?: { ware: string; steal: boolean } }
  /** Whether the Purser is on their shoulder, and for how many seconds more where that ends by itself. */
  | { type: 'parrot'; along: boolean; left?: number }
  | { type: 'refused'; problem: CrewProblem };

const ID = /^[a-z0-9-]{1,40}$/;
const isId = (id: unknown): id is string => typeof id === 'string' && ID.test(id);
const isCrew = (id: unknown): id is CrewId => (CREW_IDS as readonly unknown[]).includes(id);
const isPrice = (price: unknown): price is number =>
  typeof price === 'number' && Number.isSafeInteger(price) && price > 0;

/** A request from a browser, or nothing if it is not one. */
export function readCrewRequest(value: unknown): CrewRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, crew, job, ware, offer, price, comes } = value as Record<string, unknown>;
  switch (type) {
    case 'look':
      return isCrew(crew) ? { type, crew } : undefined;
    case 'take':
    case 'swap':
      return isCrew(crew) && isId(job) ? { type, crew, job } : undefined;
    case 'fly':
      return crew === null || isCrew(crew) ? { type, crew } : undefined;
    case 'barrow':
      return { type };
    case 'offer':
      return isId(ware) && isId(offer) && isPrice(price) ? { type, ware, offer, price } : undefined;
    case 'buy':
      return isId(ware) && isPrice(price) ? { type, ware, price } : undefined;
    case 'leave':
      return isId(ware) ? { type, ware } : undefined;
    case 'parrot':
      return typeof comes === 'boolean' ? { type, comes } : undefined;
    default:
      return undefined;
  }
}
