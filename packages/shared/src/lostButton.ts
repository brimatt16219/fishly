import type { ButtonSpot, LostButtonRules } from '@fishly/content';

/** The button off a giant's coat (task 5.102): where the next one lies, and who stands by it. */

/** How many a player has picked up, kept as a quest without an end. */
export const BUTTONS_RECORD = 'lost-buttons';

/** Where the next one rolls to, by a roll from 0 to 1: never where the last one lay. */
export function nextButton(
  { spots }: Pick<LostButtonRules, 'spots'>,
  roll: number,
  last?: string,
): ButtonSpot | undefined {
  const others = spots.filter(({ id }) => id !== last);
  return others[Math.min(others.length - 1, Math.floor(roll * others.length))];
}

/** Whether somebody stands within reach of it. */
export const byButton = (
  { reach }: Pick<LostButtonRules, 'reach'>,
  spot: ButtonSpot | undefined,
  x: number,
  z: number,
  slack = 0,
): spot is ButtonSpot => spot !== undefined && Math.hypot(spot.x - x, spot.z - z) <= reach + slack;
