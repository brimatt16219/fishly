import type { LateRules, MoonPhase } from '@fishly/content';
import { isMoonless, moonIn } from '@fishly/shared';

/**
 * What the room has said of the four late small places (`apps/server/src/room/Late.ts`), for
 * the player at this page. The desk writes it; the shows and the windows read it. Times are
 * in page seconds.
 */
export interface LateState {
  day: number;
  hour: number;
  /** The moon they have hung in the basin for tonight, by its place in the list. */
  lent: number | undefined;
  door: { id: string; until: number } | undefined;
  stirredUntil: number;
  restsUntil: number;
}

export const newLate = (): LateState => ({
  day: 0,
  hour: 12,
  lent: undefined,
  door: undefined,
  stirredUntil: Number.NEGATIVE_INFINITY,
  restsUntil: Number.NEGATIVE_INFINITY,
});

export const moonNow = (rules: LateRules, { day, hour, lent }: LateState): MoonPhase | undefined =>
  moonIn(rules, day, hour, lent);

export const moonlessNow = (rules: LateRules, { day, hour }: LateState): boolean =>
  isMoonless(rules, day, hour);

/** The door that is down for them, and the seconds it has left. */
export function doorNow(
  { door }: LateState,
  seconds: number,
): { id: string; left: number } | undefined {
  return door && seconds < door.until ? { id: door.id, left: door.until - seconds } : undefined;
}

/** Minutes and seconds, as a clock that runs down shows them. */
export function countdown(left: number): string {
  const whole = Math.max(0, Math.ceil(left));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** Whether a line could come down in a water of these places now, for this player. */
export function isLateWater(
  rules: LateRules,
  state: LateState,
  at: { habitat: string } | undefined,
): boolean {
  return at?.habitat !== rules.moon.habitat || moonNow(rules, state) !== undefined;
}
