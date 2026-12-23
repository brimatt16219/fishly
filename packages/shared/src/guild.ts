import type {
  FishSpecies,
  GuildBoardId,
  GuildGoal,
  GuildJoining,
  GuildRank,
  GuildRules,
  GuildSize,
  RarityId,
  TimeOfDay,
} from '@fishly/content';
import { RARITY_IDS } from '@fishly/content';
import {
  CHAT_LONGEST,
  type ChatProblem,
  cleanChat,
  REASONS_FOR_PLAYERS,
  REPORT_REASONS,
  type ReportReason,
} from './chat.ts';
import type { CaughtFish } from './messages.ts';
import { stream } from './random.ts';
import type { FishVariant } from './variants.ts';

/**
 * Guilds: who may do what in one, how its month, its bounty and its goal of
 * the week are counted, and what the page and the room say to each other.
 */

/** What each rank may do besides what every member may. */
export type GuildDuty =
  | 'crest'
  | 'rename'
  | 'ranks'
  | 'hand over'
  | 'joining'
  | 'invite'
  | 'answer'
  | 'remove'
  | 'arrange';
const DUTIES: Record<GuildRank, readonly GuildDuty[]> = {
  founder: [
    'crest',
    'rename',
    'ranks',
    'hand over',
    'joining',
    'invite',
    'answer',
    'remove',
    'arrange',
  ],
  officer: ['joining', 'invite', 'answer', 'remove', 'arrange'],
  member: [],
};
export const mayDo = (rank: GuildRank, duty: GuildDuty): boolean => DUTIES[rank].includes(duty);

/** Whether one member may put another out: only somebody of a lower rank. */
export const mayRemove = (rank: GuildRank, other: GuildRank): boolean =>
  mayDo(rank, 'remove') && other !== 'founder' && (rank === 'founder' || other === 'member');

/**
 * Who takes over from a founder who is gone: whoever they chose, once the days
 * of waiting are over (`chosen`); else the highest rank, then the longest there.
 */
export function heirOf<M extends { id: string; rank: GuildRank; since: number }>(
  members: readonly M[],
  chosen?: string,
): M | undefined {
  const order: GuildRank[] = ['officer', 'member'];
  const others = members
    .filter(({ rank }) => rank !== 'founder')
    .sort((a, b) => order.indexOf(a.rank) - order.indexOf(b.rank) || a.since - b.since);
  return others.find(({ id }) => id === chosen) ?? others[0];
}

/** A crest as it is kept and sent: shape, symbol, and the places of its two colours, such as 'round/fish/3/8'. */
export interface Crest {
  shape: string;
  symbol: string;
  field: number;
  mark: number;
}
export const crestText = ({ shape, symbol, field, mark }: Crest): string =>
  `${shape}/${symbol}/${field}/${mark}`;
export function readCrest(text: unknown, { crest }: GuildRules): Crest | undefined {
  if (typeof text !== 'string' || text.length > 40) return undefined;
  const [shape = '', symbol = '', field = '', mark = '', ...more] = text.split('/');
  if (more.length > 0 || !/^\d{1,2}$/.test(field) || !/^\d{1,2}$/.test(mark)) return undefined;
  const made: Crest = { shape, symbol, field: Number(field), mark: Number(mark) };
  const known =
    crest.shapes.some(({ id }) => id === shape) &&
    crest.symbols.some(({ id }) => id === symbol) &&
    made.field < crest.colors.length &&
    made.mark < crest.colors.length &&
    made.field !== made.mark;
  return known ? made : undefined;
}

/** A guild's name as it is compared: one name whatever the capitals and spaces. */
export const guildNameKey = (name: string): string => name.replaceAll(' ', '').toLowerCase();
/** The shape of a name and a tag. The words in them are the server's to check. */
export const guildNameFits = (name: string, { name: rules }: GuildRules): boolean =>
  name.length >= rules.shortest &&
  name.length <= rules.longest &&
  /^[A-Za-z]+( [A-Za-z]+)*$/.test(name);
export const guildTagFits = (tag: string, { tag: rules }: GuildRules): boolean =>
  tag.length >= rules.shortest && tag.length <= rules.longest && /^[A-Z]+$/.test(tag);

/** Real time is handed in, as for the seasons: nothing here reads a clock. All of it is UTC. */
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;
/** 1 January 1970 was a Thursday: weeks here begin on a Monday. */
const MONDAY = 4 * DAY;

/** Such as '2027-01'. Worked out from the days since 1970, in years that begin on 1 March, so that a leap day is the last. */
export function monthOf(at: number): string {
  const days = Math.floor(at / DAY) + 719_468;
  const era = Math.floor(days / 146_097);
  const day = days - era * 146_097;
  const year = Math.floor(
    (day - Math.floor(day / 1460) + Math.floor(day / 36_524) - Math.floor(day / 146_096)) / 365,
  );
  const inYear = day - (365 * year + Math.floor(year / 4) - Math.floor(year / 100));
  const fromMarch = Math.floor((5 * inYear + 2) / 153);
  const month = fromMarch < 10 ? fromMarch + 3 : fromMarch - 9;
  const named = era * 400 + year + (month <= 2 ? 1 : 0);
  return `${named}-${String(month).padStart(2, '0')}`;
}

/** Days and weeks counted from 1970, for picking a bounty and a goal. */
export const dayOf = (at: number): number => Math.floor(at / DAY);
export const weekOf = (at: number): number => Math.floor((at - MONDAY) / (7 * DAY));

/**
 * Takes a list in a shuffled order, round after round: each entry comes once
 * before any comes twice, and never again within `rest` turns. The list must
 * be at least three times as long as the rest.
 */
function takeTurns<T>(list: readonly T[], turn: number, name: string, rest = 1): T {
  const round = Math.floor(turn / list.length);
  const last = shuffled(list, round - 1, name).slice(-rest);
  const order = shuffled(list, round, name);
  // The end of a round stays as it fell, so the next round can know it without asking further back.
  const end = order.splice(-rest);
  const soon = order.filter((entry) => last.includes(entry));
  const free = order.filter((entry) => !last.includes(entry));
  const entry = [...free, ...soon, ...end][turn - round * list.length];
  if (entry === undefined) throw new Error('Cannot take turns with an empty list');
  return entry;
}

function shuffled<T>(list: readonly T[], round: number, name: string): T[] {
  const random = stream(round, name);
  const order = [...list];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j] as T, order[i] as T];
  }
  return order;
}

export interface Bounty {
  fish: string;
  points: number;
  open: boolean;
  /** Milliseconds until it closes, or until it next opens. */
  left: number;
}

/**
 * The bounty fish of a day, and whether its hour is on. Its first hour is one
 * later each day, so that whoever always plays at the same time meets it too.
 */
export function bountyAt(at: number, { bounty }: GuildRules): Bounty {
  const every = bounty.everyHours * HOUR;
  const long = bounty.minutes * 60_000;
  const firstOf = (day: number): number => day * DAY + (day % bounty.everyHours) * HOUR;
  const day = dayOf(at);
  const { id, points } = takeTurns(bounty.fish, day, 'bounty', bounty.restDays);
  const first = firstOf(day);
  // Since the last time it opened today, or below nothing before the first.
  const since = at < first ? -1 : (at - first) % every;
  if (since >= 0 && since < long) return { fish: id, points, open: true, left: long - since };
  const next = at < first ? first : at - since + every;
  const opens = dayOf(next) === day ? next : firstOf(day + 1);
  return { fish: id, points, open: false, left: opens - at };
}

/** The goal every guild has in a week. */
export function goalOf(week: number, { goals }: GuildRules): GuildGoal {
  return takeTurns(goals, week, 'guild goal');
}

/** How many a guild needs, for so many members who played lately: whole fives. */
export function goalTarget(goal: GuildGoal, active: number, { goal: rules }: GuildRules): number {
  const members = Math.max(active, rules.fewest) * rules.share;
  return Math.ceil((goal.each * members) / 5) * 5;
}

/** How many a member must have done themself to take the prize. */
export const goalPart = (goal: GuildGoal, { goal: rules }: GuildRules): number =>
  Math.max(1, Math.ceil(goal.each * rules.part));

/** Whether a landed fish counts for a goal. Only fish off the player's own rod are asked about. */
export function countsFor(
  { counts }: GuildGoal,
  fish: CaughtFish,
  rarity: RarityId,
  time: TimeOfDay,
): boolean {
  switch (counts.of) {
    case 'fish':
      return true;
    case 'rarity':
      return RARITY_IDS.indexOf(rarity) >= RARITY_IDS.indexOf(counts.from);
    case 'clean':
      return fish.clean;
    case 'time':
      return counts.time === time;
    case 'special':
      return Boolean(fish.shiny || fish.blessed || fish.coat);
    case 'size':
      return fish.size !== 'normal';
    case 'tasks':
      return false;
  }
}

/** The points a landed fish brings, the bounty's among them. */
export function fishPoints(
  species: FishSpecies,
  { points }: GuildRules,
  bounty: Bounty | undefined,
): number {
  const forBounty = bounty?.open && bounty.fish === species.id ? bounty.points : 0;
  return (points.fish[species.rarity] ?? 0) + forBounty;
}

/** What is left to earn this week, and what of some points counts. */
export const pointsKept = (
  points: number,
  sofar: number,
  { points: { aWeek } }: GuildRules,
): number => Math.max(0, Math.min(points, aWeek - sofar));

/** The size a guild has, and the next with what it still asks for. */
export function sizeOf(places: number, { sizes }: GuildRules): GuildSize {
  return sizes.find((size) => size.places === places) ?? (sizes[0] as GuildSize);
}
export function nextSize(places: number, { sizes }: GuildRules): GuildSize | undefined {
  return sizes.find((size) => size.places > places);
}

/** The tanks open in the hall of a guild with room for so many. */
export const tanksOpen = (places: number, { sizes }: GuildRules): string[] =>
  sizes.filter((size) => size.places <= places).flatMap((size) => size.tanks);

/** The finish of the trophy for a place, or nothing past the last. */
export const finishOf = (place: number, { trophies }: GuildRules) =>
  trophies.find(({ to }) => place <= to)?.finish;

export type GuildRequest =
  | { type: 'look' }
  | { type: 'close' }
  /** Guilds that take members: those with room and life in them first, or by name or tag. */
  | { type: 'find'; words: string }
  | {
      type: 'found';
      name: string;
      tag: string;
      crest: string;
      words: string[];
      joining: GuildJoining;
    }
  /** Joins an open guild, or asks one that decides. */
  | { type: 'ask'; guildId: string }
  | { type: 'withdraw'; id: string }
  /** The player answers an invitation; an officer answers a request. */
  | { type: 'answer'; id: string; yes: boolean }
  | { type: 'invite'; playerId: string }
  | { type: 'inviteName'; name: string }
  | { type: 'remove'; ref: string }
  | { type: 'rank'; ref: string; rank: 'officer' | 'member' }
  | { type: 'handOver'; ref: string | null }
  | { type: 'leave' }
  | { type: 'rename'; name: string; tag: string }
  | { type: 'crest'; crest: string }
  | { type: 'joining'; joining: GuildJoining; words: string[] }
  | { type: 'pay'; coins: number }
  | { type: 'buy'; gearId: string }
  /** This month's or the last one's. */
  | { type: 'gift'; giftId: string; month: string }
  /** Of the week's goal: last week's first, if it still waits. */
  | { type: 'prize' }
  /** A line of guild chat. */
  | { type: 'say'; text: string }
  | { type: 'reportLine'; lineId: number; reason: ReportReason }
  | { type: 'report'; guildId: string; reason: ReportReason }
  // The hall. A fish is named by its item id, which only its owner and the guild's officers are sent.
  | { type: 'put'; itemId: string; tankId: string }
  | { type: 'giveBack'; itemId: string }
  | { type: 'habitat'; tankId: string; habitatId: string }
  | {
      type: 'place';
      tankId: string;
      kind: 'plant' | 'ornament' | 'light';
      place: number;
      decorId: string | null;
    }
  | { type: 'buyDecor'; kind: 'habitat' | 'decor'; id: string }
  /** Whether others than members may come in. */
  | { type: 'doors'; open: boolean };

/**
 * - `level`, `coins`, `rating`, `days`: not enough of it yet. `rest`: left another guild by choice less than a day ago.
 * - `name`, `tag`: not the right letters. `rude`, `taken`: not this one. `renamed`: changed less than 30 days ago.
 * - `full`, `closed`, `gone`: no place, not taking anyone, or ended. `member`: in a guild already, or not in one.
 * - `rank`: not theirs to do. `waiting`, `day`: too many asks. `points`: too few of one's own this month.
 * - `each`: three fish there already. `long`: too long for that tank. `size`: no such tank yet. `owned`: they have that gear.
 * - `away`: not where that is done. `trading`: finish the trade first.
 */
export type GuildProblem =
  | 'level'
  | 'coins'
  | 'rating'
  | 'days'
  | 'points'
  | 'rest'
  | 'name'
  | 'tag'
  | 'rude'
  | 'taken'
  | 'renamed'
  | 'full'
  | 'closed'
  | 'gone'
  | 'member'
  | 'rank'
  | 'waiting'
  | 'day'
  | 'self'
  | 'owned'
  /** No room for more relics in the pouch. */
  | 'pouch'
  | 'each'
  | 'long'
  | 'size'
  | 'away'
  | 'trading'
  | 'unknown'
  | 'unsaved';

/** How a guild looks to anybody. */
export interface GuildCard {
  id: string;
  name: string;
  tag: string;
  crest: string;
  words: string[];
  joining: GuildJoining;
  members: number;
  places: number;
  /** This month's rating. */
  rating: number;
}

export interface GuildMemberView {
  ref: string;
  name: string;
  rank: GuildRank;
  here: boolean;
  online: boolean;
  /** This is the player themself. */
  mine?: true;
  /** Points this month. Sent for the first ten, and for oneself. */
  points?: number;
}

export interface GuildView extends GuildCard {
  rank: GuildRank;
  roll: GuildMemberView[];
  best: number;
  purse: number;
  /** This player's points: this month, and what they may still earn this week. */
  mine: { points: number; left: number };
  /** When this player joined. */
  since: number;
  /** This week's: how many the guild needs, has, and this player's own. */
  goal: { id: string; target: number; done: number; mine: number };
  /** Prizes that wait: last week's, this week's. */
  prizes: number;
  /** This month and the last: the guild's rating, this player's points, and the gifts they took. */
  gifts: { month: string; rating: number; mine: number; taken: string[] }[];
  /** Whom the founder chose, and when it is theirs. */
  heir?: { name: string; at: number };
  /** For the founder: who would lead if they left now. */
  successor?: string;
  /** For officers and the founder. */
  asks: { id: string; name: string; kind: 'request' | 'invite' }[];
  news: GuildNews[];
}

/** Each a kind and what fills it in: the page makes the words. */
export type GuildNews = { at: number; name?: string } & (
  | { kind: 'joined' | 'left' | 'founder' | 'grew' | 'goal' | 'crest' }
  | { kind: 'fish'; fish: { fishId: string; grams: number } & FishVariant }
  | { kind: 'place'; board: GuildBoardId; place: number; month: string }
);

/** Who stands first on one of the four statues, for the last month that was closed. */
export interface StatueView {
  board: GuildBoardId;
  /** Such as '2027-01'. */
  month: string;
  name: string;
  tag: string;
  crest: string;
  /** Points, fish or grams. Never for the rarest catch: that number would tell the odds. */
  value?: number;
  fish?: { fishId: string } & FishVariant;
}

/** Reads what the room says of a statue. Empty for one nobody stands on. */
export function readStatue(text: string): StatueView | undefined {
  if (text === '') return undefined;
  try {
    const view = JSON.parse(text) as StatueView;
    return typeof view.name === 'string' ? view : undefined;
  } catch {
    return undefined;
  }
}

/** One line of guild chat, after the filter. `mine`: it is the reader's own. */
export interface GuildLine {
  id: number;
  name: string;
  text: string;
  mine?: true;
}

export type GuildMessage =
  | {
      type: 'guild';
      guild: GuildView | null;
      invites: { id: string; guild: GuildCard; from: string }[];
      /** Guilds this player has asked, and that have not answered. */
      asked: { id: string; guild: GuildCard }[];
      /** What the player has from guilds, kept with nothing else: back styles and the flag. */
      things: string[];
      /** Points they have earned for guilds over all months, for titles. */
      earned: number;
    }
  /** The answer to 'find'. */
  | { type: 'list'; guilds: GuildCard[] }
  | { type: 'line'; line: GuildLine }
  /** A line of guild chat was turned down, as in open chat. */
  | { type: 'unsaid'; problem: ChatProblem }
  /** Fish of the player's came back from the guild's hall to their bag. */
  | { type: 'back'; fish: ({ fishId: string } & FishVariant)[] }
  /** The player was put out of their guild. */
  | { type: 'putOut' }
  /** What this player's last fish, task or prize brought. */
  | { type: 'points'; points: number; guild: string }
  | { type: 'done'; what: GuildRequest['type'] }
  | { type: 'refused'; problem: GuildProblem };

const ROOM_ID = /^[A-Za-z0-9_-]{1,40}$/;
const ROW_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const CONTENT_ID = /^[a-z0-9:-]{1,60}$/;
const MONTH = /^\d{4}-\d{2}$/;
/** Longer than any name may be, so that what is wrong with it can be told. */
const LONGEST_TYPED = 40;

const isRow = (value: unknown): value is string => typeof value === 'string' && ROW_ID.test(value);
const isContent = (value: unknown): value is string =>
  typeof value === 'string' && CONTENT_ID.test(value);
const isTyped = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= LONGEST_TYPED;
const readJoining = (value: unknown): GuildJoining | undefined =>
  (['open', 'request', 'closed'] as const).find((one) => one === value);
const readWords = (value: unknown): string[] | undefined =>
  Array.isArray(value) && value.length <= 10 && value.every(isContent) ? value : undefined;

/** A request from a browser, checked, or nothing if it is not one. */
export function readGuildRequest(value: unknown): GuildRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const message = value as Record<string, unknown>;
  const { type } = message;
  switch (type) {
    case 'look':
    case 'close':
    case 'leave':
    case 'prize':
      return { type };
    case 'find':
      return isTyped(message.words) ? { type, words: message.words.trim() } : undefined;
    case 'found': {
      const { name, tag, crest } = message;
      const [words, joining] = [readWords(message.words), readJoining(message.joining)];
      return isTyped(name) && isTyped(tag) && isTyped(crest) && words && joining
        ? { type, name: name.trim(), tag: tag.trim().toUpperCase(), crest, words, joining }
        : undefined;
    }
    case 'rename': {
      const { name, tag } = message;
      return isTyped(name) && isTyped(tag)
        ? { type, name: name.trim(), tag: tag.trim().toUpperCase() }
        : undefined;
    }
    case 'crest':
      return isTyped(message.crest) ? { type, crest: message.crest } : undefined;
    case 'joining': {
      const [words, joining] = [readWords(message.words), readJoining(message.joining)];
      return words && joining ? { type, joining, words } : undefined;
    }
    case 'ask':
      return isRow(message.guildId) ? { type, guildId: message.guildId } : undefined;
    case 'withdraw':
      return isRow(message.id) ? { type, id: message.id } : undefined;
    case 'answer':
      return isRow(message.id) && typeof message.yes === 'boolean'
        ? { type, id: message.id, yes: message.yes }
        : undefined;
    case 'invite': {
      const { playerId } = message;
      return typeof playerId === 'string' && ROOM_ID.test(playerId)
        ? { type, playerId }
        : undefined;
    }
    case 'inviteName':
      return isTyped(message.name) && message.name.trim()
        ? { type, name: message.name.trim() }
        : undefined;
    case 'remove':
      return isRow(message.ref) ? { type, ref: message.ref } : undefined;
    case 'rank': {
      const { ref, rank } = message;
      return isRow(ref) && (rank === 'officer' || rank === 'member')
        ? { type, ref, rank }
        : undefined;
    }
    case 'handOver':
      return message.ref === null || isRow(message.ref) ? { type, ref: message.ref } : undefined;
    case 'pay':
      return Number.isSafeInteger(message.coins) && (message.coins as number) > 0
        ? { type, coins: message.coins as number }
        : undefined;
    case 'buy':
      return isContent(message.gearId) ? { type, gearId: message.gearId } : undefined;
    case 'gift': {
      const { giftId, month } = message;
      return isContent(giftId) && typeof month === 'string' && MONTH.test(month)
        ? { type, giftId, month }
        : undefined;
    }
    case 'say': {
      if (typeof message.text !== 'string' || message.text.length > CHAT_LONGEST * 4) {
        return undefined;
      }
      const text = cleanChat(message.text);
      return text ? { type, text } : undefined;
    }
    case 'reportLine': {
      const reason = REPORT_REASONS.find((one) => one === message.reason);
      return Number.isSafeInteger(message.lineId) && reason
        ? { type, lineId: message.lineId as number, reason }
        : undefined;
    }
    case 'report': {
      const reason = REASONS_FOR_PLAYERS.find((one) => one === message.reason);
      return isRow(message.guildId) && reason
        ? { type, guildId: message.guildId, reason }
        : undefined;
    }
    case 'put':
      return isRow(message.itemId) && isContent(message.tankId)
        ? { type, itemId: message.itemId, tankId: message.tankId }
        : undefined;
    case 'giveBack':
      return isRow(message.itemId) ? { type, itemId: message.itemId } : undefined;
    case 'habitat':
      return isContent(message.tankId) && isContent(message.habitatId)
        ? { type, tankId: message.tankId, habitatId: message.habitatId }
        : undefined;
    case 'place': {
      const { tankId, kind, place, decorId } = message;
      const known = (['plant', 'ornament', 'light'] as const).find((one) => one === kind);
      const fits = Number.isInteger(place) && (place as number) >= 0 && (place as number) < 20;
      return isContent(tankId) && known && fits && (decorId === null || isContent(decorId))
        ? { type, tankId, kind: known, place: place as number, decorId }
        : undefined;
    }
    case 'buyDecor': {
      const { kind, id } = message;
      return (kind === 'habitat' || kind === 'decor') && isContent(id)
        ? { type, kind, id }
        : undefined;
    }
    case 'doors':
      return typeof message.open === 'boolean' ? { type, open: message.open } : undefined;
    default:
      return undefined;
  }
}
