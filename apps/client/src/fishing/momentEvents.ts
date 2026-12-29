import type { RodMomentKind } from '@fishly/content';
import {
  lampsLit,
  type MomentKept,
  type MomentStep,
  type MomentsKept,
  readyOf,
  waveOn,
} from '@fishly/shared';

/**
 * What a rod has just done that one can see, from the step before and the step after. `n` says
 * how far it is, and goes to the others as it is:
 *
 * - `wave`: 0 and 1, a front sets out to the left or to the right; 2, it has gone over the fish.
 * - `charge`: 0, it is full; 1, it fires.
 * - `falls`: 0, something drops; 1, it is caught.
 * - `lamps`: how many are lit; the last is the burst.
 * - `slam` and `hand`: 0, it comes up; 1, it strikes.
 */
export interface MomentEvent {
  kind: RodMomentKind;
  n: number;
}

/** The share of its time after which a lid or a hand can be seen coming. */
const SHOWS_AT = 0.4;

export const beforeStep = (kept: MomentsKept | undefined): MomentKept[] =>
  kept ? kept.each.map((one) => ({ ...one })) : [];

function eventOf(
  moment: MomentStep,
  before: MomentKept,
  after: MomentKept,
  step: number,
): number | undefined {
  const struck = after.at === step;
  switch (moment.kind) {
    case 'wave': {
      if (struck || after.near === step) return 2;
      if (step % moment.every !== 0) return undefined;
      const front = waveOn(moment, step);
      return front && (front.way > 0 ? 1 : 0);
    }
    case 'charge':
      return struck ? 1 : after.near === step ? 0 : undefined;
    case 'falls':
      if (struck) return 1;
      return step >= moment.every && step % moment.every === 0 ? 0 : undefined;
    case 'lamps':
      if (struck) return moment.count;
      return after.near === step ? lampsLit(moment, after) : undefined;
    case 'slam':
    case 'hand':
      if (struck) return 1;
      return readyOf(moment, before) < SHOWS_AT && readyOf(moment, after) >= SHOWS_AT
        ? 0
        : undefined;
  }
}

export function momentEvents(
  moments: readonly MomentStep[] | undefined,
  before: readonly MomentKept[],
  kept: MomentsKept | undefined,
  step: number,
): MomentEvent[] {
  return (moments ?? []).flatMap((moment, i) => {
    const [was, is] = [before[i], kept?.each[i]];
    const n = was && is && eventOf(moment, was, is, step);
    return n === undefined ? [] : { kind: moment.kind, n };
  });
}
