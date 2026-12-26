/**
 * "I am stuck" (task 5.62). The browser asks and says nothing more: the room decides whether it
 * may, where the player is put, and how long until the next time.
 */

/** Why the room would not. */
export type StuckProblem = 'wait' | 'fishing' | 'trading' | 'fight' | 'aboard' | 'away' | 'shut';

/** Room to browser. `seconds` is how long is left of the wait. */
export type StuckMessage =
  { type: 'moved' } | { type: 'refused'; problem: StuckProblem; seconds?: number };

/** How long between two uses, in seconds. */
export const STUCK_WAIT_SECONDS = 300;
