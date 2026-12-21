import type { GuideRules, GuideStep } from '@fishly/content';

/**
 * The guided first catch, step by step. A player's place in the guide is one
 * number: the step they are on, or `GUIDE_FINISHED` once they have done the
 * last step or skipped it. The room moves them on with `guideAfter` when it
 * sees a step done; the page only shows where they are.
 */

/** A player who has finished or skipped the guide. Larger than any step. */
export const GUIDE_FINISHED = 999;

/** What the room has seen a player do. */
export type GuideEvent =
  | { type: 'talk' }
  | { type: 'landed' }
  | { type: 'sold' }
  | { type: 'bought'; rodId: string }
  | { type: 'skip' };

/** The step a player is on, or nothing once they have finished. */
export function guideStep(rules: GuideRules, step: number): GuideStep | undefined {
  return Number.isInteger(step) && step >= 0 ? rules.steps[step] : undefined;
}

/**
 * Where a player stands in the guide after something they did. A step done
 * moves them to the next; a step for saving up for a rod they already own is
 * passed over, so is any step that does not exist. Anything else leaves them
 * where they are.
 */
export function guideAfter(
  rules: GuideRules,
  step: number,
  event: GuideEvent,
  owns: (rodId: string) => boolean,
): number {
  const now = guideStep(rules, step);
  if (!now) return GUIDE_FINISHED;
  if (event.type === 'skip') return GUIDE_FINISHED;
  const done = event.type === now.doneBy && (event.type !== 'bought' || event.rodId === rules.rod);
  return settled(rules, done ? step + 1 : step, owns);
}

/**
 * A step a player can be on: past any step already done because they own the
 * rod, and `GUIDE_FINISHED` past the last. For a player joining with a saved step.
 */
export function settled(rules: GuideRules, step: number, owns: (rodId: string) => boolean): number {
  let at = step;
  for (;;) {
    const now = guideStep(rules, at);
    if (!now) return GUIDE_FINISHED;
    if (now.doneBy === 'bought' && owns(rules.rod)) {
      at += 1;
      continue;
    }
    return at;
  }
}

/** The goal line for a step, filled in with the coins still needed and the rod's name. */
export function goalLine(step: GuideStep, coinsLeft: number, rodName: string): string {
  const line = step.doneBy === 'bought' && coinsLeft <= 0 && step.ready ? step.ready : step.goal;
  return line
    .replace('{coins}', Math.max(0, coinsLeft).toLocaleString('en-GB'))
    .replace('{rod}', rodName);
}

/** Browser to room: the player talked to the guide, or skips the guide for good. */
export type GuideRequest = { type: 'talk' } | { type: 'skip' };

/** Room to browser: the step the player is on, or `GUIDE_FINISHED`. */
export interface GuideMessage {
  step: number;
}

/** A guide request from a browser, or nothing if it is not one. */
export function readGuideRequest(value: unknown): GuideRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const type = (value as { type?: unknown }).type;
  return type === 'talk' || type === 'skip' ? { type } : undefined;
}
