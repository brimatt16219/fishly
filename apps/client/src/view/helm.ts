/** What decides whether a player aboard is shown more of the sea. */
export interface HelmFacts {
  /** The player has the helm of their own boat. */
  atHelm: boolean;
  /** They are aboard somebody else's, which is under way. */
  isSailedAlong: boolean;
  /** They ask something of the boat: ahead, slower, left or right. */
  isSteering: boolean;
  /** How fast it goes, as a share of the fastest it can. */
  pace: number;
  /** Metres to the nearest landing, and whether they could step ashore from here. */
  landing: number;
  canStepOff: boolean;
  /** A line is out, or one is being thrown. */
  isFishing: boolean;
  /** The camera is needed close by: a fight, a close-up, a room. */
  isHeld: boolean;
}

/** Slow and this near a landing, a boat comes alongside; at any pace it is there this near. */
const ALONGSIDE = 15;
const THERE = 6;
const SLOW = 0.5;
/** It has left again this far off, or a little off with way on. */
const LEFT = 22;
const LEFT_WITH_WAY = 9;
const WITH_WAY = 0.7;
/** Nothing but a cast, or letting go of the helm, changes the view again within this many seconds. */
const LEAST = 0.8;
/** A guest's view follows a boat that has been under way, or still, for so long. */
const GUEST_WAITS = 1;

/**
 * When the view is wide: for whoever steers and whoever sails along, from
 * taking the helm in open water, or from leaving the landing, until they come
 * alongside one, let go of the helm or fish. After fishing it opens again as
 * the boat sails on and not between two casts.
 */
export class HelmView {
  private isWide = false;
  private changedAt = Number.NEGATIVE_INFINITY;
  private isAlongside = false;
  private hasFished = false;
  private wasAtHelm = false;
  private guestSince: number | undefined;
  private guestUntil = Number.NEGATIVE_INFINITY;

  update(seconds: number, facts: HelmFacts): boolean {
    const { atHelm, isFishing, isHeld } = facts;
    if (atHelm && !this.wasAtHelm) {
      this.hasFished = false;
      // At the start of a voyage the boat lies at its landing until it has left it.
      this.isAlongside = facts.landing < LEFT;
    }
    this.wasAtHelm = atHelm;
    if (isFishing) this.hasFished = true;
    else if (facts.isSteering || facts.isSailedAlong) this.hasFished = false;
    this.isAlongside = this.isAlongside ? !hasLeft(facts) : comesAlongside(facts);

    if (facts.isSailedAlong) {
      this.guestSince ??= seconds;
      if (seconds - this.guestSince >= GUEST_WAITS) this.guestUntil = seconds + GUEST_WAITS;
    } else this.guestSince = undefined;
    const isAboard = atHelm || seconds < this.guestUntil;

    const wanted = isAboard && !isFishing && !isHeld && !this.hasFished && !this.isAlongside;
    if (wanted === this.isWide) return this.isWide;
    const isUrgent = !wanted && (!isAboard || isFishing || isHeld);
    if (!isUrgent && seconds - this.changedAt < LEAST) return this.isWide;
    this.isWide = wanted;
    this.changedAt = seconds;
    return wanted;
  }
}

const comesAlongside = ({ landing, pace, canStepOff }: HelmFacts): boolean =>
  canStepOff || landing < THERE || (landing < ALONGSIDE && pace < SLOW);

const hasLeft = ({ landing, pace, canStepOff }: HelmFacts): boolean =>
  !canStepOff && (landing > LEFT || (landing > LEFT_WITH_WAY && pace > WITH_WAY));
