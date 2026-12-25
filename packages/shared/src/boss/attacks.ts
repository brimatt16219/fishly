import type { LineAttackKind } from '@fishly/content';
import type { BossPhaseSecret } from '@fishly/content/secret';
import { type Random, stream } from '../random.ts';
import { type LineAttack, TRACK } from './line.ts';

/**
 * The attacks on the bar for one turn on the line, one after another and never
 * two at once. Server only: it reads how the boss fights. The page is sent
 * each a little before it shows.
 */
export interface AttackSource {
  /** Every attack that shows before a step, given once each and in order. */
  until(step: number): LineAttack[];
}

/** Steps from the start of a turn before the first attack shows. */
const QUIET = 180;
/** For each kind: steps it shows before it does harm, and steps it then lasts. */
const TIMES = {
  whirl: { shows: 54, lasts: 210 },
  beam: { shows: 72, lasts: 24 },
  hands: { shows: 45, lasts: 300 },
  rime: { shows: 54, lasts: 240 },
  tine: { shows: 66, lasts: 270 },
  beat: { shows: 78, lasts: 12 },
  gust: { shows: 48, lasts: 90 },
  charge: { shows: 105, lasts: 6 },
  echo: { shows: 66, lasts: 300 },
  hush: { shows: 66, lasts: 270 },
} as const;

/** How much of the track a stretch takes. */
const WIDE: Partial<Record<LineAttackKind, readonly [number, number]>> = {
  whirl: [0.22, 0.3],
  rime: [0.28, 0.38],
  charge: [0.28, 0.36],
};

export function createAttacks(
  phase: Pick<BossPhaseSecret, 'attacks' | 'gap'>,
  seed: number,
  stepsPerSecond: number,
): AttackSource {
  const random = stream(seed, 'line attacks');
  let next: LineAttack | undefined;
  let at = QUIET;
  const make = (): LineAttack => {
    const attack = oneAttack(phase, random, at);
    const { least, most } = phase.gap;
    at = attack.until + Math.round((least + (most - least) * random()) * stepsPerSecond);
    return attack;
  };
  return {
    until(step) {
      const out: LineAttack[] = [];
      for (;;) {
        next ??= make();
        if (next.shown >= step) return out;
        out.push(next);
        next = undefined;
      }
    },
  };
}

function oneAttack(
  { attacks }: Pick<BossPhaseSecret, 'attacks'>,
  random: Random,
  shown: number,
): LineAttack {
  const between = (least: number, most: number): number => least + (most - least) * random();
  const whole = (share: number): number => Math.round(share * TRACK);
  const kind = attacks[Math.floor(random() * attacks.length)] ?? 'whirl';
  const from = shown + TIMES[kind].shows;
  const until = from + TIMES[kind].lasts;
  if (kind === 'hands') {
    const low = whole(between(0.1, 0.22));
    return { kind, shown, from, until, low, high: whole(1 - between(0.1, 0.22)) };
  }
  if (kind === 'beat' || kind === 'echo' || kind === 'hush') {
    return { kind, shown, from, until, low: 0, high: TRACK };
  }
  if (kind === 'gust') {
    const [low, high] = random() < 0.5 ? [0, TRACK] : [TRACK, 0];
    return { kind, shown, from, until, low, high };
  }
  if (kind === 'tine') {
    const at = whole(between(0.32, 0.68));
    return { kind, shown, from, until, low: at, high: at };
  }
  const wide = WIDE[kind] ? between(...WIDE[kind]) : between(0.15, 0.22);
  const low = between(0.05, 0.95 - wide);
  return { kind, shown, from, until, low: whole(low), high: whole(low + wide) };
}
