import type { LedgeRules } from '@fishly/content';

/** A game's hour in seconds, at the pace the clock always goes. */
const HOUR = 60;

/** How the seven of the Dormitory lie at an hour, and for how many more seconds. */
export interface RowNow {
  /** Whether they snore, so that nobody hears a step. */
  isLoud: boolean;
  /** Seconds since that began, and until it ends. */
  since: number;
  left: number;
}

/** All of it follows from the hour, for the page as for the room. */
export function rowAt({ row }: LedgeRules, hour: number): RowNow {
  const { snores, hushes } = row;
  const into = (hour * HOUR) % (snores + hushes);
  const isLoud = into < snores;
  return {
    isLoud,
    since: isLoud ? into : into - snores,
    left: isLoud ? snores - into : snores + hushes - into,
  };
}

/** Whether a step would be heard now: a moment into the hush, so that one can come to a stand. */
export const hearsSteps = (rules: LedgeRules, hour: number): boolean => {
  const { isLoud, since } = rowAt(rules, hour);
  return !isLoud && since >= rules.row.grace;
};

/** Whether somebody is between the two doors, where they are heard. */
export const isInRow = ({ row }: LedgeRules, x: number): boolean => Math.abs(x - row.x) < row.ends;

/**
 * What the water of the Draught is while it blows: cross. It never makes a wait longer, and
 * the luck is within what luck that passes may come to (`catch.ts`).
 */
export function draughtWater<
  W extends {
    wait?: number;
    temporaryLuck?: number;
    depth?: { wait: number; longer: number };
  },
>({ draught }: LedgeRules, water: W): W {
  return {
    ...water,
    wait: Math.min(water.wait ?? 1, draught.wait),
    temporaryLuck: (water.temporaryLuck ?? 1) * draught.luck,
    depth: { wait: 1, longer: draught.longer },
  };
}

/** The one thing a page may ask below: that the loose corner be lifted, or laid down again. */
export type LedgeRequest = { type: 'corner' };
export type LedgeProblem = 'away' | 'busy' | 'trading' | 'blows';
export type LedgeMessage =
  /** Whether the corner is up: the draught blows for them though the blanket is tucked in. */
  | { type: 'corner'; isUp: boolean }
  /** They were heard, and are back at the door. */
  | { type: 'heard' }
  | { type: 'refused'; problem: LedgeProblem };

export const readLedgeRequest = (value: unknown): LedgeRequest | undefined =>
  typeof value === 'object' && value !== null && (value as { type?: unknown }).type === 'corner'
    ? { type: 'corner' }
    : undefined;
