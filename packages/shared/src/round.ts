import {
  type JobRules,
  type RoundRules,
  type RoundThing,
  TOWN_IDS,
  type Town,
  type TownId,
} from '@fishly/content';
import type { QuestRecord } from './quests.ts';
import { pick, stream } from './random.ts';

/**
 * The parcel round: which parcels lie in the mailboxes in a week, what one pays, and who
 * may take it. The week's parcels follow from its number alone, so that they are the same
 * in every room. The room decides; the page asks the same questions to say what is open.
 */

export interface RoundParcel {
  /** The week it lay ready in, and its place among them. */
  week: number;
  slot: number;
  from: TownId;
  to: TownId;
  /** What it is, by the id of a `RoundThing`. */
  thing: string;
}

export interface RoundFacts {
  round: RoundRules;
  towns: readonly Town[];
  jobs: Pick<JobRules, 'parcel'>;
}

const away = ({ mailbox: a }: Town, { mailbox: b }: Town): number =>
  Math.hypot(a.x - b.x, a.z - b.z);

/** The first of a week goes no farther than to one of so many towns, the nearest. */
const NEAR = 3;

/** The parcels of a week, no two from one town. The first is from where everybody begins. */
export function parcelsOf(
  { round, towns }: Pick<RoundFacts, 'round' | 'towns'>,
  week: number,
): RoundParcel[] {
  const [home] = towns;
  if (!home) return [];
  const random = stream(week, 'parcel round');
  const near = towns
    .slice(1)
    .sort((a, b) => away(a, home) - away(b, home))
    .slice(0, NEAR);
  const parcels: RoundParcel[] = [];
  while (parcels.length < Math.min(round.lie, towns.length)) {
    const isFirst = parcels.length === 0;
    const from = isFirst
      ? home
      : pick(
          random,
          towns.filter(({ id }) => !parcels.some((one) => one.from === id)),
        );
    const to = pick(random, isFirst ? near : towns.filter(({ id }) => id !== from.id));
    const left = round.things.filter(({ id }) => !parcels.some(({ thing }) => thing === id));
    const thing = pick(random, left).id;
    parcels.push({ week, slot: parcels.length, from: from.id, to: to.id, thing });
  }
  return parcels;
}

export const thingOf = (
  { things }: Pick<RoundRules, 'things'>,
  { thing }: Pick<RoundParcel, 'thing'>,
): RoundThing | undefined => things.find(({ id }) => id === thing);

/** A round number of coins or XP. */
const rounded = (pay: number): number => Math.max(10, Math.round(pay / 10) * 10);

/** What one pays: its way, as for a parcel off a board, by what an hour brings at its two ends. */
export function parcelPay(
  { round, towns, jobs }: RoundFacts,
  parcel: Pick<RoundParcel, 'from' | 'to'>,
): { coins: number; xp: number } {
  const from = towns.find(({ id }) => id === parcel.from);
  const to = towns.find(({ id }) => id === parcel.to);
  if (!from || !to) return { coins: 0, xp: 0 };
  const minutes = jobs.parcel.minutes + away(from, to) / jobs.parcel.speed / 60;
  // Half of the hour of each.
  const share = ((minutes / 60) * round.pays) / 2;
  return {
    coins: rounded((from.hour.coins + to.hour.coins) * share),
    xp: rounded((from.hour.xp + to.hour.xp) * share),
  };
}

// ---------------------------------------------------------------- what a player has of it

export interface RoundState {
  /** How many they have ever delivered. It only grows, so that none is paid twice. */
  delivered: number;
  hands: readonly RoundParcel[];
  /** Those of the last week that they delivered one of, by their places. */
  done: { week: number; slots: readonly number[] };
}

/** The record that keeps it among a player's quests. */
export const ROUND_RECORD = 'parcel-round';

export const newRound = (): RoundState => ({
  delivered: 0,
  hands: [],
  done: { week: 0, slots: [] },
});

export function writeRound({ delivered, hands, done }: RoundState): QuestRecord {
  return {
    quest: ROUND_RECORD,
    step: 0,
    count: delivered,
    found: [
      ...hands.map(({ week, slot, from, to, thing }) =>
        ['hand', week, slot, from, to, thing].join(':'),
      ),
      ...done.slots.map((slot) => `done:${done.week}:${slot}`),
    ],
    done: false,
  };
}

const isTown = (id: string | undefined): id is TownId => TOWN_IDS.some((town) => town === id);

/** What a record says. A parcel in hand says for itself where it goes, so that a new town changes none. */
export function readRound(record: Pick<QuestRecord, 'count' | 'found'> | undefined): RoundState {
  if (!record) return newRound();
  const hands: RoundParcel[] = [];
  let done = { week: 0, slots: [] as number[] };
  for (const word of record.found) {
    const [kind, atWeek, atSlot, from, to, thing] = word.split(':');
    const [week, slot] = [Number(atWeek), Number(atSlot)];
    if (!Number.isInteger(week) || !Number.isInteger(slot)) continue;
    if (kind === 'hand' && isTown(from) && isTown(to) && thing) {
      hands.push({ week, slot, from, to, thing });
    } else if (kind === 'done') {
      if (week > done.week) done = { week, slots: [] };
      if (week === done.week) done.slots.push(slot);
    }
  }
  return { delivered: Math.max(0, record.count), hands, done };
}

/** The parcels of a week a player has taken, in hand or delivered, by their places. */
export const takenOf = ({ hands, done }: RoundState, week: number): number[] => [
  ...hands.filter((one) => one.week === week).map(({ slot }) => slot),
  ...(done.week === week ? done.slots : []),
];

export interface RoundPlayer {
  level: number;
  /** The places in the sea they have landed on. */
  visited: readonly string[];
}

/**
 * Why nothing came of it. `away`: that is another mailbox's. `gone`: it does not lie there,
 * or not any more. `hands`: three in hand, or three of this week. `place`: never been there.
 */
export type RoundProblem = 'away' | 'gone' | 'hands' | 'level' | 'place' | 'trading';

/** Why a player may not take a parcel, wherever they stand. */
export function parcelLacks(
  { level, hands }: Pick<RoundRules, 'level' | 'hands'>,
  state: RoundState,
  parcel: Pick<RoundParcel, 'week' | 'slot' | 'to'>,
  who: RoundPlayer,
): RoundProblem | undefined {
  const taken = takenOf(state, parcel.week);
  if (taken.includes(parcel.slot)) return 'gone';
  if (who.level < level) return 'level';
  if (taken.length >= hands || state.hands.length >= hands) return 'hands';
  return who.visited.includes(parcel.to) ? undefined : 'place';
}

export const takeParcel = (state: RoundState, parcel: RoundParcel): RoundState => ({
  ...state,
  hands: [...state.hands, parcel],
});

export function deliverParcel(
  { delivered, hands, done }: RoundState,
  { week, slot }: Pick<RoundParcel, 'week' | 'slot'>,
): RoundState {
  const slots = week === done.week ? [...done.slots, slot] : [slot];
  return {
    delivered: delivered + 1,
    hands: hands.filter((one) => one.week !== week || one.slot !== slot),
    // One of an older week says nothing of what is left of this one.
    done: week < done.week ? done : { week, slots },
  };
}

// ---------------------------------------------------------------- messages

/** From the browser. A parcel is taken at the mailbox it lies in, and delivered at the one it is for. */
export type RoundRequest =
  { type: 'look' } | { type: 'take' | 'deliver'; week: number; slot: number };

/** From the room. */
export type RoundMessage =
  /** The week, and what the player has of the round: on joining, on looking and after each change. */
  | ({ type: 'round'; week: number } & RoundState)
  | { type: 'done'; parcel: RoundParcel; coins: number; xp: number }
  | { type: 'refused'; problem: RoundProblem };

const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) >= 0;

/** A request from a browser, or nothing if it is not one. */
export function readRoundRequest(value: unknown): RoundRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, week, slot } = value as Record<string, unknown>;
  if (type === 'look') return { type };
  if (type !== 'take' && type !== 'deliver') return undefined;
  return isCount(week) && isCount(slot) ? { type, week, slot } : undefined;
}
