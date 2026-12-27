import type { BossLineRules, LineAttackKind, RodStats } from '@fishly/content';
import {
  copySong,
  type SongNote,
  type SongSetup,
  type SongState,
  songSetup,
  startSong,
  stepSong,
} from './song.ts';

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
  /**
   * The stretch of the track it takes, in thousandths. For hands, the stretch they leave
   * free; for a tine both are the spot it stands on; for a beat, the whole track; for
   * a gust the end that it blows from, and the one that it blows to.
   */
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
  /** With a boss that has them: the share of its speed a bar has in rime, steps to lean on a tine, and what a beat costs. */
  slow?: number;
  lean?: number;
  beat?: number;
  /** What a gust adds to the bar's speed at each step, and what a charge costs. */
  gust?: number;
  charge?: number;
  /** What an echo adds to the bar's speed at each step, and how many steps later it comes. */
  echo?: number;
  after?: number;
  /** The share of its push and speed a bar has in a hush, and what each press costs there. */
  hush?: number;
  heard?: number;
  /** With a boss that sings: what a song goes by. Of all the above only the grip counts then. */
  song?: SongSetup;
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
  /** The start of the last beam or beat that burnt it, so that one burns once. */
  burnt: number;
  /** Steps it has leant on the tine that stands, and the start of the last one it broke. */
  leant: number;
  broken: number;
  grace: number;
  inside: boolean;
  snapped: boolean;
  /** With a boss that echoes: the steps at which the hand went down, up, down and so on, as far back as it echoes. */
  turned?: number[];
  /** With a boss that hushes: whether the hand was down at the step before. */
  was?: boolean;
  /** With a boss that sings: how far it is through the song. `inside` is then whether it is in tune. */
  song?: SongState;
}

/** One of its own, which goes its own way from here. */
export const copyLine = (line: LineState): LineState => ({
  ...line,
  ...(line.turned && { turned: [...line.turned] }),
  ...(line.song && { song: copySong(line.song) }),
});

/** Whether the hand was down at a step that is no longer ago than it echoes. */
export function wasHeld({ turned = [] }: LineState, step: number): boolean {
  let held = false;
  for (const at of turned) if (at <= step) held = !held;
  return held;
}

/** Keeps in mind what the hand does at this step, and forgets what no echo reaches any more. */
function remember(line: LineState, holding: boolean, after: number): void {
  line.turned ??= [];
  const { turned, step } = line;
  if ((turned.length % 2 === 1) !== holding) turned.push(step);
  // By twos, so that the first of them is always a hand that goes down.
  while (turned.length >= 2 && (turned[1] ?? 0) <= step - after) turned.splice(0, 2);
}

export function lineSetup(
  rules: BossLineRules,
  { control, calm = 0 }: Pick<RodStats, 'control'> & Partial<Pick<RodStats, 'calm'>>,
  movement: number,
): LineSetup {
  const { stepsPerSecond: rate, bar, grip, whirl, beam, hands, rime, tine, beat } = rules;
  const { gust, charge, echo, hush, song } = rules;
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
    ...(rime && { slow: rime.slow }),
    ...(tine && { lean: Math.round(tine.leanSeconds * rate) }),
    ...(beat && { beat: beat.cost }),
    ...(gust && { gust: gust.push / (rate * rate) }),
    ...(charge && { charge: charge.cost }),
    ...(echo && { echo: echo.push / (rate * rate), after: Math.round(echo.after * rate) }),
    ...(hush && { hush: hush.slow, heard: hush.cost }),
    ...(song && { song: songSetup(song, { control, calm }) }),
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
    leant: 0,
    broken: -1,
    grace: setup.grace,
    inside: !setup.song,
    snapped: false,
    ...(setup.song && { song: startSong(step) }),
  };
}

/** What a line is played by: the mark and what attacks it, or the notes of a song. */
export interface LineScore {
  path: readonly number[];
  attacks: readonly LineAttack[];
  notes: readonly SongNote[];
}

/** Plays one step of a line, whichever way its boss is held. Page and room both call this. */
export function playLine(
  line: LineState,
  setup: LineSetup,
  { path, attacks, notes }: LineScore,
  holding: boolean,
): void {
  if (setup.song) stepSong(line, setup, notes, holding);
  else stepLine(line, setup, path[line.step] ?? 500, attacks, holding);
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

/** A tine stands in the bar's way: the bar stops at it, on whichever side it is, and breaks it by leaning. */
function leanOn(line: LineState, setup: LineSetup, { from, low }: LineAttack, half: number): void {
  const at = low / TRACK;
  const isLeft = line.bar < at;
  const stop = isLeft ? at - half : at + half;
  if (isLeft ? line.bar <= stop : line.bar >= stop) return;
  line.leant++;
  // With no room for the bar beside it, it does not hold.
  if (line.leant >= (setup.lean ?? 0) || stop < half || stop > 1 - half) {
    line.leant = 0;
    line.broken = from;
    return;
  }
  line.bar = stop;
  line.speed = 0;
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
  let topSpeed = setup.topSpeed;
  let tine: LineAttack | undefined;
  let blows = 0;
  let { push, drift } = setup;
  if (setup.after !== undefined) remember(line, holding, setup.after);
  for (const attack of attacks) {
    if (line.step < attack.from || line.step >= attack.until) continue;
    const from = attack.low / TRACK;
    const to = attack.high / TRACK;
    if (attack.kind === 'whirl') {
      if (line.bar > from && line.bar < to) turning = true;
    } else if (attack.kind === 'gust') {
      blows = to > from ? (setup.gust ?? 0) : -(setup.gust ?? 0);
    } else if (attack.kind === 'echo') {
      const did = wasHeld(line, line.step - (setup.after ?? 0));
      blows = did ? (setup.echo ?? 0) : -(setup.echo ?? 0);
    } else if (attack.kind === 'hush') {
      const slow = setup.hush ?? 1;
      topSpeed *= slow;
      push *= slow;
      drift *= slow;
      if (holding && line.was === false) line.grip -= setup.heard ?? 0;
    } else if (attack.kind === 'beam' || attack.kind === 'charge') {
      const half = (setup.width * line.size) / 2;
      if (line.burnt !== attack.from && line.bar + half > from && line.bar - half < to) {
        line.burnt = attack.from;
        line.grip -= attack.kind === 'beam' ? setup.burn : (setup.charge ?? 0);
      }
    } else if (attack.kind === 'rime') {
      if (line.bar > from && line.bar < to) topSpeed *= setup.slow ?? 1;
    } else if (attack.kind === 'tine') {
      if (line.step === attack.from) line.leant = 0;
      if (line.broken !== attack.from) tine = attack;
    } else if (attack.kind === 'beat') {
      if (holding && line.burnt !== attack.from) {
        line.burnt = attack.from;
        line.grip -= setup.beat ?? 0;
      }
    } else {
      const shut = handsShut(attack, line.step);
      low = from * shut;
      high = 1 - (1 - to) * shut;
    }
  }
  if (setup.hush !== undefined) line.was = holding;
  line.size += turning ? -setup.shrink : setup.grow;
  if (line.size > 1) line.size = 1;
  if (line.size < setup.least) line.size = setup.least;

  const half = (setup.width * line.size) / 2;
  if (line.rest > 0) line.rest--;
  if (line.held > 0) {
    line.held--;
    line.speed = 0;
  } else {
    let speed = line.speed + (holding ? push : -drift) + blows;
    if (speed > topSpeed) speed = topSpeed;
    if (speed < -topSpeed) speed = -topSpeed;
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
  if (tine) leanOn(line, setup, tine, half);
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
