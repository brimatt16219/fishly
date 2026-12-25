import type { JarRules } from '@fishly/content';

/**
 * The great jar of Lee Harbour (`JarRules`): when lightning runs round the crown follows
 * from the hour, and which forks are set only the room knows.
 */

/** Which run of the day was the last, from 0, and the hours until the next. */
export function runAt({ runs }: JarRules, hour: number): { last: number; left: number } {
  const now = ((hour % 24) + 24) % 24;
  let last = runs.length - 1;
  runs.forEach((at, i) => {
    if (at <= now) last = i;
  });
  const next = runs[(last + 1) % runs.length] ?? 0;
  return { last, left: (next - now + 24) % 24 || 24 };
}

/** What the wait for a bite in the lee is multiplied by with so many forks in the last run. */
export function jarWait({ wait, posts }: JarRules, forks: number): number | undefined {
  if (forks <= 0) return undefined;
  const more = posts.length > 1 ? Math.min(1, (forks - 1) / (posts.length - 1)) : 1;
  return wait.one + (wait.all - wait.one) * more;
}

/** Browser to room: set my fork at this post. */
export type JarRequest = { type: 'fork'; post: number };
export type JarProblem = 'away' | 'taken' | 'once';
/** Room to browser. */
export type JarMessage =
  /** Which posts have a fork, and how many led the last run into the jar. `own` is where this player's is. */
  | { type: 'jar'; forks: number[]; lit: number; own?: number }
  /** Lightning has just run round, with so many forks. */
  | { type: 'ran'; lit: number }
  | { type: 'refused'; problem: JarProblem };

export function readJarRequest(value: unknown): JarRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, post } = value as { type?: unknown; post?: unknown };
  return type === 'fork' && typeof post === 'number' && Number.isInteger(post) && post >= 0
    ? { type, post }
    : undefined;
}
