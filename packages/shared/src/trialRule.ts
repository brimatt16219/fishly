/**
 * The rule of a trial as `stepReel` judges it, step by step. Only adding, comparing and
 * rounding, as all of the reel, so that page and room agree. What each rule is: `TrialRule`
 * in the game data.
 */
export type TrialStep =
  | { by: 'handsOff'; steps: number }
  | { by: 'half'; most: number }
  | { by: 'blind'; steps: number }
  | { by: 'hammer'; every: number; window: number; costs: number }
  | { by: 'gentle'; speed: number }
  | { by: 'ends'; plates: number }
  | { by: 'still'; steps: number; within: number }
  | { by: 'gusts'; every: number; lasts: number; speed: number; costs: number };

/** What a fight on trial remembers: where the bar was as the drumming began, and which blow is done with. */
export interface TrialKept {
  from: number;
  blow: number;
  /** The rule was broken, and that was the end of it. */
  broke: boolean;
  /** The step on which a blow last fell on a held line. */
  hitAt: number;
}

/** How the trial of a quest ended. `late`: the presses came too long after they were due. */
export type TrialEnd = 'passed' | 'broke' | 'lost' | 'late';

/**
 * What a rule makes of one step. `counts`: as in any fight. `slips`: the fish counts as off the bar. `broke`: it is over.
 */
export type TrialSays = 'counts' | 'slips' | 'broke';

export interface TrialMoment {
  step: number;
  bar: number;
  barSpeed: number;
  holding: boolean;
  /** Half the width of the bar: the nearest its middle comes to an end. */
  half: number;
  graceSteps: number;
}

export const startKept = (): TrialKept => ({
  from: 0.5,
  blow: 0,
  broke: false,
  hitAt: Number.NEGATIVE_INFINITY,
});

/** Whether it is the second of two spells on this step: the drumming, or the dark. */
export const isSecondSpell = (steps: number, step: number): boolean =>
  Math.floor(step / steps) % 2 === 1;

/** Whether the bar is to be seen on this step. */
export const isBarShown = (rule: TrialStep | undefined, step: number): boolean =>
  rule?.by !== 'blind' || !isSecondSpell(rule.steps, step);

/** Whether a gust blows on this step: each comes at the end of its spell, so there is time before the first. */
export const isGust = (rule: { every: number; lasts: number }, step: number): boolean =>
  step % rule.every >= rule.every - rule.lasts;

/** How fast the bar goes on this step whatever it was doing: a gust carries it off, or it leans on it. */
export const blownSpeed = (
  rule: TrialStep | undefined,
  step: number,
  holding: boolean,
): number | undefined =>
  rule?.by === 'gusts' && isGust(rule, step) ? (holding ? 0 : -rule.speed) : undefined;

/** Judges one step, after the bar has moved. `costs`: a blow on a held line, and what it takes of the catch. */
export function judgeTrial(
  rule: TrialStep,
  kept: TrialKept,
  { step, bar, barSpeed, holding, half, graceSteps }: TrialMoment,
): { says: TrialSays; costs?: number } {
  switch (rule.by) {
    case 'handsOff':
      return { says: holding && step < rule.steps ? 'broke' : 'counts' };
    case 'half':
      return { says: bar > rule.most ? 'slips' : 'counts' };
    case 'blind':
      return { says: 'counts' };
    case 'gentle':
      return { says: Math.abs(barSpeed) > rule.speed ? 'slips' : 'counts' };
    case 'ends':
      return { says: step >= graceSteps && (bar <= half || bar >= 1 - half) ? 'broke' : 'counts' };
    case 'still': {
      if (!isSecondSpell(rule.steps, step)) return { says: 'counts' };
      if (step % rule.steps === 0) kept.from = bar;
      return { says: Math.abs(bar - kept.from) > rule.within ? 'slips' : 'counts' };
    }
    case 'gusts': {
      if (!isGust(rule, step) || holding) return { says: 'counts' };
      const gust = Math.floor(step / rule.every) + 1;
      if (gust <= kept.blow) return { says: 'slips' };
      kept.blow = gust;
      kept.hitAt = step;
      return { says: 'slips', costs: rule.costs };
    }
    case 'hammer': {
      const blow = Math.round(step / rule.every);
      const falls = Math.abs(step - blow * rule.every) <= rule.window;
      if (!falls || !holding || blow <= kept.blow) return { says: 'counts' };
      kept.blow = blow;
      kept.hitAt = step;
      return { says: 'counts', costs: rule.costs };
    }
  }
}
