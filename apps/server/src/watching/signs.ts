import type { ReelSetup } from '@fishly/shared';

const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

/**
 * How the server tells a script from a person by the way it fishes (task
 * 3.19). It is on the server and not in `packages/shared`, so that the page
 * does not carry the lines it is measured by.
 *
 * The numbers are first guesses: the first weeks only watch, and then they are set.
 */
export const WATCH = {
  /** Strikes and pauses looked at together. */
  recent: 50,
  /** A strike quicker than this after the bite was sent, network and all, is no reaction. */
  tooFastMs: 110,
  tooFastOf: 15,
  /** People's own strikes differ by 40 ms and more; a timer's do not. */
  tooEvenMs: 15,
  /** Fights before the delay in the reel is looked at, and the delay no person has. */
  fights: 20,
  tooSoonMs: 50,
  /**
   * Only for somebody who does steer by the fish: the delay must fit this
   * share of the fight, and by so much more than any delay a person has.
   * Tapping without looking fits every delay alike.
   */
  fit: 0.7,
  clearly: 0.05,
  personMs: 150,
  /** Casts in a row held for the very same time, short of a full charge. */
  samePower: 10,
  /** Hours of fishing with no five quiet minutes in them. */
  longHours: 8,
  quietMs: 5 * 60_000,
  /**
   * Bites looked at together, how many of them must have been plain ones and rare ones, and
   * the shares let go and taken from which on somebody picks by the mark. It wins nobody
   * anything (`bite.wary` in the rules), and a person may do it: it only adds to a stronger sign.
   */
  bites: 150,
  plainBites: 50,
  rareBites: 8,
  leaves: 0.6,
  takes: 0.85,
  /** What each sign weighs. Enough for a flag only from two of them, one of them strong. */
  weights: { fast: 2, even: 2, soon: 2, power: 1, pause: 1, choosy: 1, long: 0.5 },
  flag: 3,
  /** Hours between two flags that count as two, days a limit lasts if nobody looks, days a person's word stands. */
  apartHours: 18,
  limitDays: 14,
  clearedDays: 90,
} as const;

export type Sign = keyof typeof WATCH.weights;

/** Delays tried in the reel, in steps of a sixtieth of a second: from half a second ahead to three quarters behind. */
const LAGS = Array.from({ length: 26 }, (_, i) => -30 + 3 * i);

/** What is remembered of how somebody plays: sums and the last few times. In memory while they sit, then in the table `watch`. */
export interface WatchNumbers {
  /** Milliseconds from the bite sent to the strike received; from a line in to the next cast. */
  strikes: number[];
  pauses: number[];
  /** The last charge, and casts in a row with the same. */
  power: number;
  same: number;
  /** For each delay tried: steps on which the hold fitted it, and steps looked at. Older fights fade. */
  fits: number[];
  steps: number[];
  fights: number;
  /** The last bites, a letter each: `r` and `R` for a rare one let go and taken, `p` and `P` for a plain one. Left out by what was saved before there was a mark. */
  bites?: string;
  /** Since when they have fished with no quiet minutes, and when they last did anything. */
  since: number;
  last: number;
}

export const nothingYet = (now: number): WatchNumbers => ({
  strikes: [],
  pauses: [],
  power: -1,
  same: 0,
  fits: LAGS.map(() => 0),
  steps: LAGS.map(() => 0),
  fights: 0,
  since: now,
  last: now,
});

const keep = (list: readonly number[], value: number): number[] =>
  [...list, value].slice(-WATCH.recent);

/** Called at each cast. `pause`: since the last line came in. Resting a while starts the hours again. */
export function sawCast(
  numbers: WatchNumbers,
  now: number,
  power: number,
  pause?: number,
): WatchNumbers {
  const quiet = now - numbers.last >= WATCH.quietMs;
  // A full charge is held to the end: everybody's is the same.
  const again = power < 1 && Math.abs(power - numbers.power) < 0.0005;
  return {
    ...numbers,
    power,
    same: again ? numbers.same + 1 : 1,
    pauses: pause === undefined || pause > 20_000 ? numbers.pauses : keep(numbers.pauses, pause),
    since: quiet ? now : numbers.since,
    last: now,
  };
}

export const sawStrike = (numbers: WatchNumbers, now: number, after: number): WatchNumbers => ({
  ...numbers,
  strikes: keep(numbers.strikes, after),
  last: now,
});

/** Called for each bite, whether or not it was taken. */
export const sawBite = (numbers: WatchNumbers, rare: boolean, taken: boolean): WatchNumbers => {
  const letter = rare ? 'r' : 'p';
  const bites = (numbers.bites ?? '') + (taken ? letter.toUpperCase() : letter);
  return { ...numbers, bites: bites.slice(-WATCH.bites) };
};

/** Of the plain and of the rare bites seen, how many there were and the share that was taken. */
export function takenOf({
  bites = '',
}: WatchNumbers): Record<'plain' | 'rare', { of: number; share: number }> {
  const count = (letter: string): number => bites.split(letter).length - 1;
  const seen = (left: string, taken: string) => {
    const of = count(left) + count(taken);
    return { of, share: of === 0 ? 1 : count(taken) / of };
  };
  return { plain: seen('p', 'P'), rare: seen('r', 'R') };
}

/** A fight as it went, step by step: where the fish was, where the bar was and how fast, and whether it was held. */
export interface FightTrace {
  setup: ReelSetup;
  fish: readonly number[];
  bar: readonly number[];
  speed: readonly number[];
  held: readonly boolean[];
}

/**
 * Called when a fight has been replayed. For each delay it counts how often
 * the hold is what somebody steering for the fish as it was that long ago
 * would do: hold when it is right of where the bar would come to rest.
 */
export function sawFight(
  numbers: WatchNumbers,
  now: number,
  { setup, fish, bar, speed, held }: FightTrace,
): WatchNumbers {
  const fits = numbers.fits.map((count) => count * 0.95);
  const steps = numbers.steps.map((count) => count * 0.95);
  LAGS.forEach((lag, k) => {
    for (let t = 30; t < held.length; t++) {
      const seen = fish[t - lag];
      if (seen === undefined) continue;
      const v = speed[t] ?? 0;
      const rest = (bar[t] ?? 0) + (v * Math.abs(v)) / (2 * (v >= 0 ? setup.drift : setup.push));
      steps[k] = (steps[k] ?? 0) + 1;
      if (seen > rest === held[t]) fits[k] = (fits[k] ?? 0) + 1;
    }
  });
  return { ...numbers, fits, steps, fights: numbers.fights + 1, last: now };
}

/** The delay that fits best, in milliseconds, or nothing if none stands out as sooner than a person's. */
export function delayOf(numbers: WatchNumbers): number | undefined {
  const share = LAGS.map((_, k) => (numbers.fits[k] ?? 0) / Math.max(1, numbers.steps[k] ?? 0));
  const ms = LAGS.map((lag) => (lag * 1000) / 60);
  const best = share.indexOf(Math.max(...share));
  const person = Math.max(...share.filter((_, k) => (ms[k] ?? 0) >= WATCH.personMs));
  const fit = share[best] ?? 0;
  const soon = (ms[best] ?? 0) < WATCH.personMs;
  if (fit < WATCH.fit || (soon && fit - person < WATCH.clearly)) return undefined;
  return ms[best];
}

/** The middle half of a list, from its first quarter to its third: one odd moment does not count. */
function spread(list: readonly number[]): number {
  const sorted = [...list].sort((a, b) => a - b);
  const at = (share: number): number => sorted[Math.floor(share * (sorted.length - 1))] ?? 0;
  return at(0.75) - at(0.25);
}

export function signsOf(numbers: WatchNumbers, now: number): Sign[] {
  const { strikes, pauses, same, fights, since } = numbers;
  const full = (list: readonly number[]): boolean => list.length >= WATCH.recent;
  const signs: Sign[] = [];
  if (full(strikes)) {
    if (strikes.filter((ms) => ms < WATCH.tooFastMs).length >= WATCH.tooFastOf) signs.push('fast');
    if (spread(strikes) < WATCH.tooEvenMs) signs.push('even');
  }
  const delay = fights >= WATCH.fights ? delayOf(numbers) : undefined;
  if (delay !== undefined && delay <= WATCH.tooSoonMs) signs.push('soon');
  if (same >= WATCH.samePower) signs.push('power');
  if (full(pauses) && spread(pauses) < WATCH.tooEvenMs) signs.push('pause');
  const { plain, rare } = takenOf(numbers);
  if (
    plain.of >= WATCH.plainBites &&
    rare.of >= WATCH.rareBites &&
    1 - plain.share >= WATCH.leaves &&
    rare.share >= WATCH.takes
  ) {
    signs.push('choosy');
  }
  if (now - since >= WATCH.longHours * 60 * 60_000) signs.push('long');
  return signs;
}

/** Whether the signs together are worth a person's time. */
export const isFlagged = (signs: readonly Sign[]): boolean =>
  signs.reduce((sum, sign) => sum + WATCH.weights[sign], 0) >= WATCH.flag;

/** Where a player stands with the watch. The dates are milliseconds. */
export interface Standing {
  state: 'none' | 'watched' | 'limited' | 'cleared';
  /** When it became so, and when a limit or a person's word ends. */
  since: number;
  until?: number;
}

/**
 * Asked when a seat closes, and once an hour. One flag only makes the server
 * look closer. A second one, 18 hours later or more, limits. After a flag the
 * numbers begin again at nothing, so that the second rests on new fishing.
 * Time puts everything back by itself, and nothing here bans anybody.
 */
export function standingAfter(was: Standing, flagged: boolean, now: number): Standing {
  const over = was.until !== undefined && now >= was.until;
  if ((was.state === 'cleared' || was.state === 'limited') && !over) return was;
  const old = was.state !== 'watched' || now - was.since > WATCH.limitDays * DAY;
  if (!flagged) return old ? { state: 'none', since: now } : was;
  if (old) return { state: 'watched', since: now };
  if (now - was.since < WATCH.apartHours * HOUR) return was;
  return { state: 'limited', since: now, until: now + WATCH.limitDays * DAY };
}
