import type { GuideLook, GuideRules, GuideStep } from '@fishly/content';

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
  | { type: 'ashore' }
  | { type: 'look'; at: GuideLook }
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
  if (isDone(rules, now, event)) return settled(rules, nextStep(rules, step), owns);
  // Who sells before they have looked into the bag has found it by themselves.
  const next = nextStep(rules, step);
  const after = event.type === 'sold' && now.doneBy === 'look' ? guideStep(rules, next) : undefined;
  if (after?.doneBy === 'sold') return settled(rules, nextStep(rules, next), owns);
  return settled(rules, step, owns);
}

function isDone(rules: GuideRules, step: GuideStep, event: GuideEvent): boolean {
  if (event.type !== step.doneBy) return false;
  if (event.type === 'bought') return event.rodId === rules.rod;
  return event.type !== 'look' || event.at === step.looks;
}

/** The step of an id, as players are saved with it, or `GUIDE_FINISHED` for one there is not. */
export function stepOfId(rules: GuideRules, id: string | null | undefined): number {
  const at = rules.steps.findIndex((step) => step.id === id);
  return at < 0 ? GUIDE_FINISHED : at;
}

/** The step that is played after one: not always the next in the list. */
export function nextStep(rules: GuideRules, step: number): number {
  const next = guideStep(rules, step)?.next;
  if (next !== undefined) return stepOfId(rules, next);
  return guideStep(rules, step + 1) ? step + 1 : GUIDE_FINISHED;
}

/** Whether a step still shows something, rather than only counting coins for the rod. */
export const isTaught = (rules: GuideRules, step: number): boolean => {
  const doneBy = guideStep(rules, step)?.doneBy;
  return doneBy !== undefined && doneBy !== 'bought';
};

/**
 * Where a character begins: a new one in the guide's boat, if its page can show it.
 * Whoever was in the boat last time is in it again; a page that cannot show it has them ashore.
 */
export function beginsAt(
  rules: GuideRules,
  step: number,
  { isNew, showsBoat }: { isNew: boolean; showsBoat: boolean },
): number {
  const now = guideStep(rules, step);
  if (now?.aboard && !showsBoat) return stepOfId(rules, rules.ashore[now.id]);
  return step === 0 && isNew && showsBoat ? stepOfId(rules, rules.opens) : step;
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
      at = nextStep(rules, at);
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

/** Browser to room: the player talked to the guide, was rowed in, looked into a window, or skips the guide for good. */
export type GuideRequest =
  { type: 'talk' } | { type: 'skip' } | { type: 'ashore' } | { type: 'look'; at: GuideLook };

/** Room to browser: the step the player is on, or `GUIDE_FINISHED`. */
export interface GuideMessage {
  step: number;
  /** They were in the boat before, and need not be rowed all the way again. */
  again?: true;
  /** Another character of the account has been through it. */
  knows?: true;
}

const LOOKS: Readonly<Record<GuideLook, true>> = { bag: true, book: true, shop: true, chart: true };

/** A guide request from a browser, or nothing if it is not one. */
export function readGuideRequest(value: unknown): GuideRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, at } = value as { type?: unknown; at?: unknown };
  if (type === 'look') {
    return typeof at === 'string' && Object.hasOwn(LOOKS, at)
      ? { type, at: at as GuideLook }
      : undefined;
  }
  return type === 'talk' || type === 'skip' || type === 'ashore' ? { type } : undefined;
}
