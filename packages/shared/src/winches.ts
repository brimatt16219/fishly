import type { Winch, WinchRules } from '@fishly/content';

/** Which hook of a winch a trap hangs on: 0 is the top one. */
export type HookIndex = 0 | 1 | 2;

/** The winch a player at a spot can work, if any. */
export function winchAt(
  { winches, reach }: WinchRules,
  x: number,
  z: number,
  slack = 0,
): Winch | undefined {
  return winches.find((one) => Math.hypot(one.x - x, one.z - z) <= reach + slack);
}

/** The winch whose rope a trap hangs on, if it hangs on one. */
export function winchOf(
  { winches }: WinchRules,
  trap: { x: number; z: number },
): Winch | undefined {
  // Both come out of the same table, so but for how a database keeps them they are the same numbers.
  return winches.find(({ rope }) => Math.hypot(rope.x - trap.x, rope.z - trap.z) < 0.05);
}

/** Which hook a trap on a rope hangs on, by its water. */
export function hookOf({ hooks }: WinchRules, trap: { habitat: string }): HookIndex | undefined {
  const index = hooks.findIndex(({ habitat }) => habitat === trap.habitat);
  return index === 0 || index === 1 || index === 2 ? index : undefined;
}

/** The hooks of a rope with nothing of the player's on them, the top one first. */
export function freeHooks(
  rules: WinchRules,
  winch: Winch,
  traps: readonly { x: number; z: number; habitat: string }[],
): HookIndex[] {
  const taken = traps
    .filter((trap) => winchOf(rules, trap)?.id === winch.id)
    .map((trap) => hookOf(rules, trap));
  return ([0, 1, 2] as const).filter((hook) => !taken.includes(hook));
}
