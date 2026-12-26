import type { NibbleRules } from '@fishly/content';
import { stream } from './random.ts';

/**
 * Something shy at a bait: a few twitches that are nothing, and then the bite. One who pulls
 * at a twitch pulls the bait away from it. The room works it out from a seed and says each as
 * it comes, so no page knows beforehand which of them is the bite.
 */
export interface Nibbles {
  /** Seconds after the bait was hung: each twitch, the bite, and when it has let go again. */
  twitches: readonly number[];
  bite: number;
  over: number;
}

export function nibblesOf(
  { twitches, gap: [least, most], bite }: NibbleRules,
  seed: number,
): Nibbles {
  const draw = stream(seed, 'nibbles');
  const count = twitches[0] + Math.floor(draw() * (twitches[1] - twitches[0] + 1));
  let at = 0;
  const times = Array.from({ length: count + 1 }, () => {
    at += least + draw() * (most - least);
    return at;
  });
  return { twitches: times.slice(0, -1), bite: at, over: at + bite };
}

/** What it is doing so many seconds after the bait was hung. */
export function nibbleAt(
  { twitches, bite, over }: Nibbles,
  rules: NibbleRules,
  seconds: number,
): 'waits' | 'twitches' | 'bites' | 'gone' {
  if (seconds >= over) return 'gone';
  if (seconds >= bite) return 'bites';
  return twitches.some((at) => seconds >= at && seconds < at + rules.twitch) ? 'twitches' : 'waits';
}
