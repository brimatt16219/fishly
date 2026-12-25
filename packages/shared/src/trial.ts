import type { PaperMove, Trial, TrialRule } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import type { FishPath } from './fishPath.ts';
import { gearOf } from './gear.ts';
import { type ReelSetup, reelSetup } from './reel.ts';
import type { TrialStep } from './trialRule.ts';

/**
 * A trial at the reel (`packages/content/src/trialTypes.ts`): the numbers it is played by
 * and the way its paper fish goes. Both come from the game data alone, so it is the same
 * for everybody and each time. The rule itself is judged in `stepReel` (`trialRule.ts`).
 */

/** Seconds at the start in which nothing is lost, to get the bar where it belongs. */
const GRACE = 1.5;
/** Nobody needs longer than so many times what it takes on the fish. */
const MOST_TIMES = 3;
/** How full the reel is at the start. */
const START = 0.35;
/** What a moment off the fish costs, against what one on it brings: half is not good enough. */
const DRAIN = 1.5;

/** What is lent to whoever holds no rod of their own at it: nothing helps, and nothing hinders. */
const LENT = { lure: 0, luck: 0, control: 0, calm: 0, strength: 1 } as const;

/** The way of a paper fish: from one place to the next, setting off and coming to rest softly, round and round. */
export function paperPath(moves: readonly PaperMove[], stepsPerSecond: number): FishPath {
  let position = 0.5;
  let from = position;
  let at = 0;
  let done = 0;
  const stepsOf = (seconds: number): number => Math.round(seconds * stepsPerSecond);
  return {
    get position() {
      return position;
    },
    next() {
      const [to, seconds, stays = 0] = moves[at] ?? [0.5, 1];
      const steps = Math.max(1, stepsOf(seconds));
      done++;
      const t = done >= steps ? 1 : done / steps;
      position = from + (to - from) * t * t * (3 - 2 * t);
      if (done >= steps + stepsOf(stays)) {
        from = to;
        done = 0;
        at = (at + 1) % moves.length;
      }
      return position;
    },
  };
}

/** A rule with its times in steps, as the reel plays it. */
export function trialStep(rule: TrialRule, rate: number): TrialStep {
  switch (rule.by) {
    case 'handsOff':
    case 'blind':
      return { by: rule.by, steps: Math.round(rule.seconds * rate) };
    case 'still':
      return { by: rule.by, steps: Math.round(rule.seconds * rate), within: rule.within };
    case 'hammer':
      return {
        by: rule.by,
        every: Math.round(rule.every * rate),
        window: Math.round(rule.window * rate),
        costs: rule.costs,
      };
    case 'gentle':
      return { by: rule.by, speed: rule.speed / rate };
    case 'gusts':
      return {
        by: rule.by,
        every: Math.round(rule.every * rate),
        lasts: Math.round(rule.lasts * rate),
        speed: rule.speed / rate,
        costs: rule.costs,
      };
    case 'half':
    case 'ends':
      return { ...rule };
  }
}

/** What a trial is played by. With a rod it is that rod as the shop sells it, and nothing on it. */
export function startTrial(
  { reel, rods, weather }: Pick<Content, 'reel' | 'rods' | 'weather'>,
  { rule, lands, path, rod: rodId }: Trial,
): { setup: ReelSetup; path: FishPath } {
  const rod = rods.find(({ id }) => id === rodId);
  if (rodId !== undefined && !rod) throw new Error(`There is no rod ${rodId}`);
  const [sky] = weather.kinds;
  const gear =
    rod &&
    sky &&
    gearOf({ rod, enchants: [], charms: [] }, { area: 'lanternquay', time: 'day', sky, streak: 0 });
  const rules = {
    ...reel,
    progress: {
      ...reel.progress,
      start: START,
      drain: DRAIN,
      graceSeconds: GRACE,
      fillSeconds: { least: lands, most: lands },
    },
    mostSeconds: lands * MOST_TIMES,
  };
  const setup = reelSetup(0, gear?.stats ?? LENT, rules, gear?.reel);
  return {
    setup: { ...setup, trial: trialStep(rule, reel.stepsPerSecond) },
    path: paperPath(path, reel.stepsPerSecond),
  };
}
