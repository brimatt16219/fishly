import type { BossLineRules, LineAttackKind, RodStats } from '@fishly/content';

/**
 * A line on a great boss: the reel bar every player knows, with attacks on
 * it. There is no fish to land. The player keeps a grip, which fills while the
 * mark is inside the bar and drains while it is not, and every step inside
 * pulls the strength they all share down.
 *
 * The page plays it the moment the player presses and the room plays it again
 * a little later, by the same rules, so nobody's page is believed. It uses
 * only adding, multiplying, dividing, comparing and rounding, as the reel.
 */

/** Places on the track travel as whole thousandths, so both sides read the very same number. */
export const TRACK = 1000;

/** An attack on the bar. All steps count from the start of the turn. */
export interface LineAttack {
  kind: LineAttackKind;
  /** Shown from this step, does harm from the next, and is over at the last. */
  shown: number;
  from: number;
  until: number;
  /** The stretch of the track it takes, in thousandths. For hands, the stretch they leave free. */
  low: number;
  high: number;
}

/** The numbers one player's line plays by. */
export interface LineSetup {
  /** The width of the bar when whole, and how much of the mark's movement the rod lets through. */
  width: number;
  movement: number;
  push: number;
  drift: number;
  topSpeed: number;
  bounce: number;
  start: number;
  fill: number;
  drain: number;
  grace: number;
  least: number;
  shrink: number;
  grow: number;
  burn: number;
  held: number;
  rest: number;
}

export interface LineState {
  /** The step of the turn it plays next. */
  step: number;
  bar: number;
  speed: number;
  /** How much of the bar's width is left, from `least` to 1. */
  size: number;
  /** From 0 to 1. */
  grip: number;
  /** Steps the hands still hold the bar, and steps before they can again. */
  held: number;
  rest: number;
  /** The start of the last beam that burnt it, so that one burns once. */
  burnt: number;
  grace: number;
  inside: boolean;
  snapped: boolean;
}

export function lineSetup(
  rules: BossLineRules,
  { control }: Pick<RodStats, 'control'>,
  movement: number,
): LineSetup {
  const { stepsPerSecond: rate, bar, grip, whirl, beam, hands } = rules;
  return {
    width: Math.min(bar.widest, Math.max(0.1, bar.width + control * bar.perControl)),
    movement,
    push: bar.push / (rate * rate),
    drift: bar.drift / (rate * rate),
    topSpeed: bar.topSpeed / rate,
    bounce: bar.bounce,
    start: grip.start,
    fill: 1 / (grip.fillSeconds * rate),
    drain: 1 / (grip.drainSeconds * rate),
    grace: Math.round(grip.graceSeconds * rate),
    least: whirl.least,
    shrink: (1 - whirl.least) / (whirl.shrinkSeconds * rate),
    grow: (1 - whirl.least) / (whirl.growSeconds * rate),
    burn: beam.cost,
    held: Math.round(hands.heldSeconds * rate),
    rest: Math.round(hands.restSeconds * rate),
  };
}

export function startLine(setup: LineSetup, step: number): LineState {
  return {
    step,
    bar: 0.5,
    speed: 0,
    size: 1,
    grip: setup.start,
    held: 0,
    rest: 0,
    burnt: -1,
    grace: setup.grace,
    inside: true,
    snapped: false,
  };
}

/** Where the mark is for one player: a rod with Calm takes some of the movement out of it. */
export function markFor(setup: LineSetup, path: number): number {
  return 0.5 + (path / TRACK - 0.5) * setup.movement;
}

/** How far the hands have closed in at a step, from 0 to 1: in over the first third, out over the last. */
export function handsShut({ from, until }: LineAttack, step: number): number {
  if (step < from || step >= until) return 0;
  const third = (until - from) / 3;
  const done = step - from;
  if (done < third) return done / third;
  return done > 2 * third ? (until - step) / third : 1;
}

/** Plays one step. `path` is where the mark is, in thousandths. Does nothing once the line has snapped. */
export function stepLine(
  line: LineState,
  setup: LineSetup,
  path: number,
  attacks: readonly LineAttack[],
  holding: boolean,
): void {
  if (line.snapped) return;
  let low = 0;
  let high = 1;
  let turning = false;
  for (const attack of attacks) {
    if (line.step < attack.from || line.step >= attack.until) continue;
    const from = attack.low / TRACK;
    const to = attack.high / TRACK;
    if (attack.kind === 'whirl') {
      if (line.bar > from && line.bar < to) turning = true;
    } else if (attack.kind === 'beam') {
      const half = (setup.width * line.size) / 2;
      if (line.burnt !== attack.from && line.bar + half > from && line.bar - half < to) {
        line.burnt = attack.from;
        line.grip -= setup.burn;
      }
    } else {
      const shut = handsShut(attack, line.step);
      low = from * shut;
      high = 1 - (1 - to) * shut;
    }
  }
  line.size += turning ? -setup.shrink : setup.grow;
  if (line.size > 1) line.size = 1;
  if (line.size < setup.least) line.size = setup.least;

  const half = (setup.width * line.size) / 2;
  if (line.rest > 0) line.rest--;
  if (line.held > 0) {
    line.held--;
    line.speed = 0;
  } else {
    let speed = line.speed + (holding ? setup.push : -setup.drift);
    if (speed > setup.topSpeed) speed = setup.topSpeed;
    if (speed < -setup.topSpeed) speed = -setup.topSpeed;
    line.bar += speed;
    line.speed = speed;
  }
  const touched = (low > 0 && line.bar - half < low) || (high < 1 && line.bar + half > high);
  if (line.bar < low + half) {
    line.bar = low + half;
    if (line.speed < 0) line.speed = -line.speed * setup.bounce;
  } else if (line.bar > high - half) {
    line.bar = high - half;
    if (line.speed > 0) line.speed = -line.speed * setup.bounce;
  }
  if (touched && line.held === 0 && line.rest === 0) {
    line.held = setup.held;
    line.rest = setup.held + setup.rest;
  }

  line.inside = Math.abs(markFor(setup, path) - line.bar) <= half;
  if (line.grace > 0) line.grace--;
  if (line.inside) line.grip += setup.fill;
  else if (line.grace === 0) line.grip -= setup.drain;
  if (line.grip > 1) line.grip = 1;
  if (line.grip <= 0) {
    line.grip = 0;
    line.snapped = true;
  }
  line.step++;
}
