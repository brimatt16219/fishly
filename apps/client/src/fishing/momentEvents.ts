import type { MomentLook, RodMomentKind } from '@fishly/content';
import {
  crossLeft,
  darkLeft,
  lampsLit,
  type MomentKept,
  type MomentStep,
  type MomentsKept,
  maskOn,
  readyOf,
  sleepyOf,
  spellOn,
  tapsIn,
  waveOn,
} from '@fishly/shared';

/**
 * What a rod has just done that one can see, from the step before and the step after. `n` says
 * how far it is, and goes to the others as it is:
 *
 * - `wave`: 0 and 1, a front sets out to the left or to the right; 2, it has gone over the fish.
 *   Of a gust of leaves 3, 4 and 5 instead.
 * - `charge`: 0, it is full; 1, it fires.
 * - `falls`: 0, something drops; 1, it is caught. 2 and 3, the same of a crumb of light,
 *   4 and 5 of a petal, 6 and 7 of a parcel.
 * - `dodge`: 0, a conker drops; 1, it has hit the bar; 2, it has come down beside it.
 * - `tiptoe`: 0, the fish hears nothing any more. 1, on ice.
 * - `signs`: 0, they lie there; 1, 2 and so on, that one was touched in its turn; 9, all of them; 8, they are dark again.
 * - `eclipse`: 0, the moon comes near; 1, it is dark; 2, it is over.
 * - `strikes`: 0, it grumbles; 1, 2 and so on, it strikes with so many forks.
 * - `bombs`: 0, one is laid; 1, it goes off under the fish; 2, beside it.
 * - `middle`: 0, it is as large as it gets; 1, it no longer is.
 * - `kicks`: 0 and 1, the fish flinches, to be off to the left or to the right; 2, it was held through it.
 * - `grates`: 0, the gates come up; 1, they shut on either side of the fish; 2, they are gone.
 * - `temper`: 0, the rod is cross; 1, it has got over it.
 * - `spells`: 0 and 1, a good one lies there, or a cursed one; 2 and 3, it was touched; 4, it is gone.
 * - `aurora`: how many northern lights hang there, one more or one less; the last is the full sky.
 * - `lines`: 1, 2 and so on, so many lines are on the page; 0, one was wiped away; 9, it is full.
 * - `echo`: 0, the bar has the fish and what is remembered of it.
 * - `three`: 0, three places light up; 1, they strike and the bar was on the safe one; 2, on another; 3, on none.
 * - `stars`: 0, one falls; 1, 2 and so on, so many were had; 9, the last of them, and the others with it.
 * - `hole`: 0, it opens; 1, it shuts over the fish.
 * - `upside`: 0, all of it turns over; 1, it comes down with the fish held; 2, without.
 * - `seams`: 0, one bursts; 1, 2 and so on, so many are sewn; 9, the last of them, and the doll gets up.
 * - `colours`: 1 to 7, that one has come.
 * - `pair`: 0, there is a second fish; 1, it is in the pocket.
 * - `lamps`: how many are lit; the last is the burst.
 * - `slam`, `hand`, `grapnel` and `drapes`: 0, it comes up; 1, it strikes, or is shut.
 *   Of the curtains for the day, and of a building stone, 2 and 3: they hang there, and they open or it falls.
 * - `stabs`: 0, on guard; 1, 2 and so on, that lunge has found the fish; 9, the last one has, and pins it.
 * - `decoy`: 0, a dark fish swims there too; 1, the light one was held clear of it; 2, one was fooled.
 * - `whirl`: 0, it opens; 1, it shuts over the fish.
 * - `shots`: 0, one lies ready; 1, it is fired.
 * - `ring`: how many hits in a row, on each of them; 0, a row of three or more is over.
 * - `breaks`: 0, a blow; 1, the blow with which it breaks; 2, a piece is gathered; 3, it is whole again.
 * - `parry`: 0, something sets out; 1, it is sent back; 2, it has hit the bar.
 * - `steam`: 1, the tank is let go; 2, it still blows off as the fight begins.
 * - `bounce`: how many times in a row, on each of them; 0, it is gone; 12, another is thrown.
 * - `bolt`: 0, it grumbles; 1, it strikes.
 * - `taps`: how many have counted since the fish was last wrung out; 0, it is wrung out now.
 * - `tune`: 0 to 9, the note that was hit; 12, the fish has fallen asleep.
 *
 * Those of the older rods are told of by their look instead of their kind. By their rules:
 *
 * - `works` and `closes`: 0, it comes; 1, it does its work, or has closed.
 * - `stairs`: 1, 2 and so on, that one is climbed. `stains`: 1 to 4, so dark it is.
 * - `ribbons`: 0, one floats by; 1, it brings the fish nearer; 2, it stops it.
 * - `pours`: 0, it begins; 1, it is through.
 * - `wisps`: so many little lights are there; 0, they flee.
 * - `poles`, `pricks` and `foresees`: 1, it pushes, it pricks, it is lit.
 * - `masks`: 0 to 2, that one looks on; 3, the golden one has paid.
 */
export interface MomentEvent {
  kind: RodMomentKind | MomentLook;
  n: number;
}

/** So many notes until the tune begins again: two rounds of five. */
export const TUNE_NOTES = 10;
/** A ball is thrown. */
export const THROWN = 12;
/** The last lunge of a bout. */
export const PINNED = 9;
/** All signs in their order, and signs that have gone out. */
export const IN_ORDER = 9;
export const OUT_OF_ORDER = 8;
/** A page that is full, and the last star of a row. */
export const WHOLE = 9;
/** The fish is asleep. */
export const ASLEEP = 12;
/** Steps off the fish after which its going on tiptoe is told of again. */
const AGAIN = 240;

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
    case 'works':
    case 'closes':
      if (struck) return 1;
      return readyOf(moment, before) < SHOWS_AT && readyOf(moment, after) >= SHOWS_AT
        ? 0
        : undefined;
    case 'stairs':
    case 'stains':
      return struck ? after.count : undefined;
    case 'ribbons':
      if (struck) return after.count > 0 ? 1 : 2;
      return step >= moment.every && step % moment.every === 0 ? 0 : undefined;
    case 'pours':
      return struck ? 1 : after.near === step ? 0 : undefined;
    case 'wisps':
      if (struck) return after.count;
      return after.near === step ? 0 : undefined;
    case 'poles':
    case 'pricks':
    case 'foresees':
      return struck ? 1 : undefined;
    case 'masks':
      if (struck) return 3;
      if (before.held === 0 && after.held > 0) return 0;
      return after.near === step ? maskOn(moment, after).face : undefined;
    case 'wave': {
      const gust = moment.of ? 3 : 0;
      if (struck || after.near === step) return gust + 2;
      if (step % moment.every !== 0) return undefined;
      const front = waveOn(moment, step);
      return front && gust + (front.way > 0 ? 1 : 0);
    }
    case 'charge':
      return struck ? 1 : after.near === step ? 0 : undefined;
    case 'whirl':
      return struck ? 1 : after.near === step ? 0 : undefined;
    case 'shots':
      return struck ? 1 : after.near === step ? 0 : undefined;
    case 'ring':
      if (struck) return after.count;
      return before.count >= 3 && after.count === 0 ? 0 : undefined;
    case 'breaks':
      if (struck) return after.count > 0 ? 1 : 0;
      return after.count < before.count ? (after.count > 0 ? 2 : 3) : undefined;
    case 'parry':
      if (struck) return after.count > 0 ? 1 : 2;
      return step >= moment.every && step % moment.every === 0 ? 0 : undefined;
    case 'bounce':
      if (struck) return after.count;
      if (after.done !== before.done) return 0;
      return step === Math.max(moment.rests, after.near) ? THROWN : undefined;
    case 'bolt':
      if (struck) return 1;
      return readyOf(moment, before) < SHOWS_AT && readyOf(moment, after) >= SHOWS_AT
        ? 0
        : undefined;
    case 'stabs':
      if (struck) return after.count === 0 ? PINNED : after.count;
      return after.near === step ? 0 : undefined;
    case 'decoy':
      if (struck) return after.near === step ? 2 : 1;
      return step === 0 ? 0 : undefined;
    case 'steam':
      return struck ? 1 : step === 0 && moment.left > 0 ? 2 : undefined;
    case 'falls': {
      const first = { dumpling: 0, crumb: 2, petal: 4, parcel: 6 }[moment.of];
      if (struck) return first + 1;
      return step >= moment.every && step % moment.every === 0 ? first : undefined;
    }
    case 'dodge':
      if (after.near === step) return struck ? 1 : 2;
      return step >= moment.every && step % moment.every === 0 ? 0 : undefined;
    case 'tiptoe':
      return after.near === step && step - before.near > AGAIN ? (moment.of ? 1 : 0) : undefined;
    case 'signs':
      if (struck) return IN_ORDER;
      if (after.near === step) return 0;
      if (after.count > before.count) return after.count;
      return after.count < before.count ? OUT_OF_ORDER : undefined;
    case 'strikes':
      if (struck) return after.count;
      return readyOf(moment, before) < SHOWS_AT && readyOf(moment, after) >= SHOWS_AT
        ? 0
        : undefined;
    case 'bombs':
      if (struck) return 1;
      if (after.near === step) return 0;
      return step === before.near + moment.fuse ? 2 : undefined;
    case 'middle':
      if (struck) return 0;
      return before.count > after.count ? 1 : undefined;
    case 'kicks':
      if (struck) return 2;
      return after.near === step ? (after.spot > 0 ? 1 : 0) : undefined;
    case 'grates':
      if (struck) return 1;
      if (step === after.near + moment.stays) return 2;
      return readyOf(moment, before) < SHOWS_AT && readyOf(moment, after) >= SHOWS_AT
        ? 0
        : undefined;
    case 'temper':
      // One that is cross already is not told of again.
      if (after.near === step) return crossLeft(moment, before, step) > 0 ? undefined : 0;
      return step === after.near + moment.lasts ? 1 : undefined;
    case 'spells': {
      if (struck) return after.count > 0 ? 2 : 3;
      if (step >= moment.every && step % moment.every === 0) {
        return spellOn(moment, after, step)?.isGood ? 0 : 1;
      }
      const was = spellOn(moment, before, step - 1);
      return was && !spellOn(moment, after, step) ? 4 : undefined;
    }
    case 'aurora':
      return after.count === before.count ? undefined : after.count;
    case 'lines':
      if (struck) return WHOLE;
      return after.count === before.count
        ? undefined
        : after.count > before.count
          ? after.count
          : 0;
    case 'echo':
      return struck ? 0 : undefined;
    case 'three':
      if (struck) return after.count;
      if (after.near !== before.near) return 0;
      return step === after.near + moment.warns ? 3 : undefined;
    case 'stars':
      if (struck) return after.count === moment.count ? WHOLE : after.count;
      return after.near === step ? 0 : undefined;
    case 'hole':
      return struck ? 1 : after.near === step ? 0 : undefined;
    case 'upside':
      if (struck) return 1;
      if (step < moment.every) return undefined;
      return step % moment.every === 0 ? 0 : step % moment.every === moment.lasts ? 2 : undefined;
    case 'seams':
      if (struck) return after.count === moment.count ? WHOLE : after.count;
      return after.near === step ? 0 : undefined;
    case 'colours':
      return struck ? after.count : undefined;
    case 'eclipse':
      if (struck) return 1;
      if (step > 0 && darkLeft(moment, after, step) === 0 && darkLeft(moment, after, step - 1) > 0)
        return 2;
      return readyOf(moment, before) < SHOWS_AT && readyOf(moment, after) >= SHOWS_AT
        ? 0
        : undefined;
    case 'pair':
      return struck ? 1 : step === 0 ? 0 : undefined;
    case 'tune':
      if (!struck) return undefined;
      return sleepyOf(moment, after) >= 1 && sleepyOf(moment, before) < 1
        ? ASLEEP
        : (after.done - 1) % TUNE_NOTES;
    case 'taps':
      return struck ? tapsIn(moment, after) : undefined;
    case 'lamps':
      if (struck) return moment.count;
      return after.near === step ? lampsLit(moment, after) : undefined;
    case 'slam':
    case 'hand':
    case 'grapnel':
    case 'drapes': {
      const first = (moment.kind === 'drapes' || moment.kind === 'slam') && moment.of ? 2 : 0;
      if (struck) return first + 1;
      return readyOf(moment, before) < SHOWS_AT && readyOf(moment, after) >= SHOWS_AT
        ? first
        : undefined;
    }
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
    return n === undefined ? [] : { kind: moment.look ?? moment.kind, n };
  });
}
