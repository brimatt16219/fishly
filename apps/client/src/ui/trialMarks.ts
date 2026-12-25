import { isBarShown, isGust, isSecondSpell, type ReelSetup, type ReelState } from '@fishly/shared';
import type { ReelPicture } from './FishingHud';
import { beatMark, pipsOf } from './rodAbility';

/** How many small things count a blow or the drumming in. */
const COUNTED = 4;

/**
 * What the reel shows at a trial besides the bar and the fish, by its rule: how long to keep
 * one's hands off, when the hammer falls, when it drums. It says what the rule is about to
 * do, and decides nothing.
 */
export function trialMarks({
  state,
  setup,
}: {
  state: ReelState;
  setup: ReelSetup;
}): Partial<ReelPicture> {
  const { trial: rule, stepsPerSecond } = setup;
  if (!rule) return {};
  // A rod that beats or grows hot does so at its exam too.
  const beat = beatMark(state, setup);
  const own = { ...(beat && { beat }) };
  const { step } = state;
  switch (rule.by) {
    case 'handsOff': {
      const left = Math.ceil((rule.steps - step) / stepsPerSecond);
      const of = Math.round(rule.steps / stepsPerSecond);
      return left > 0 ? { ...own, pips: { kind: 'thumb', lit: left, of } } : own;
    }
    case 'half':
      return { ...own, limit: rule.most + setup.barWidth / 2 };
    case 'blind':
      return { ...own, hidden: !isBarShown(rule, step) };
    case 'hammer': {
      // Three come up one by one, and with the fourth it falls.
      const since = (step + rule.window) % rule.every;
      const isDown = step > rule.window && since <= rule.window * 2;
      const lit = isDown ? COUNTED : Math.floor((since / rule.every) * COUNTED);
      return { ...own, pips: { kind: 'hammer', lit, of: COUNTED } };
    }
    case 'gusts': {
      // It is counted in by three, and with the fourth it blows.
      const calm = rule.every - rule.lasts;
      const lit = isGust(rule, step) ? COUNTED : Math.floor(((step % rule.every) / calm) * COUNTED);
      return { ...own, pips: { kind: 'gust', lit, of: COUNTED } };
    }
    case 'gentle': {
      const isGentle = Math.abs(state.barSpeed) <= rule.speed;
      const pips = pipsOf(undefined, undefined, { state, setup });
      return { ...own, inside: state.inside && isGentle, ...(pips && { pips }) };
    }
    case 'ends': {
      const lit = Math.min(rule.plates, Math.floor(state.progress * rule.plates));
      return { ...own, pips: { kind: 'plate', lit, of: rule.plates } };
    }
    case 'still': {
      const isDrumming = isSecondSpell(rule.steps, step);
      const gone = (step % rule.steps) / rule.steps;
      const lit = isDrumming ? COUNTED : Math.floor(gone * COUNTED);
      return { ...own, pips: { kind: 'drop', lit, of: COUNTED } };
    }
  }
}
