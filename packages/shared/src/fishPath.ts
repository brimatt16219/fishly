import type { Behaviour, FightRules, FishSecret, MoveRules } from '@fishly/content/secret';
import { unsigned } from './fightSigns.ts';
import { type Move, Ways } from './fightWays.ts';
import { type Random, stream } from './random.ts';

/**
 * Where the fish marker is on the reel track, step by step.
 *
 * The path depends only on the seed, the fish and the rod's Calm, never on
 * what the player does. That is what lets the server work it out ahead of
 * time and send it to the browser a little before it is needed, without
 * sending the seed.
 *
 * Everything here must give the same answer in every browser and on the
 * server, so it uses only adding, multiplying, dividing, comparing and
 * rounding. No sines, powers or logarithms: those may differ in the last
 * digit between JavaScript engines, and one digit is enough to disagree
 * about whether the fish was inside the bar. A test checks.
 */
export interface FishPath {
  /**
   * From 0 at the left end of the track to 1 at the right. A fish in the air
   * is `IN_THE_AIR` more than the place where it will land.
   */
  readonly position: number;
  /** Moves one step on and gives the new position. */
  next(): number;
}

export type FishFight = FishSecret['fight'];

/**
 * Added to the landing place while a leaper is out of the water, so that one
 * number a step says all there is to know. A power of two, so that adding it
 * and taking it away loses as little as can be; both sides lose the same.
 */
export const IN_THE_AIR = 2;
/** Added on the step a rod's enchant strikes the fish, and while one holds it still. */
export const STRUCK = 4;
export const HELD = 8;

export interface PathHelp {
  /** The chance, each time the fish sets off, that it is held still first, and for how many seconds. */
  hold?: { chance: number; seconds: number };
  /** The chance, each time it sets off, of a strike. */
  strike?: { chance: number };
  /** Seconds the fish waits before its first move. */
  nap?: number;
}

export function isHeld(position: number): boolean {
  return unsigned(position) >= HELD;
}
export function isStruck(position: number): boolean {
  const plain = unsigned(position);
  return (plain >= HELD ? plain - HELD : plain) >= STRUCK;
}
/** The place alone, with the leap still in it. */
function bare(position: number): number {
  const plain = unsigned(position);
  const left = plain >= HELD ? plain - HELD : plain;
  return left >= STRUCK ? left - STRUCK : left;
}

/** True for a step in which the fish is out of the water. */
export function isInTheAir(position: number): boolean {
  return bare(position) > 1;
}

/** Where to have the bar: the fish itself, or the mark where it will land. */
export function markOf(position: number): number {
  const at = bare(position);
  return at > 1 ? at - IN_THE_AIR : at;
}

/** The same step for a fish that lies where it is: its place and its sign, with no leap, strike or hold. */
export const restOf = (position: number): number =>
  markOf(position) + (position - unsigned(position));

/** The marker's middle never comes nearer an end of the track than this. */
const EDGE = 0.04;
/**
 * Outside this middle band a wandering fish turns back toward the middle.
 * A bar left alone rests against an end of the track, and a fish that
 * lingered there would be landed by a player who is not playing.
 */
const BAND = { from: 0.32, to: 0.68 };
const START = 0.5;

/** How much of its movement a fish keeps against a rod's Calm, between the least and the most. */
export function movementLeft(calm: number, rules: FightRules): number {
  const left = 1 - calm * rules.calm.perPoint;
  return Math.min(rules.calm.most, Math.max(rules.calm.least, left));
}

export function createFishPath(
  seed: number,
  fight: FishFight,
  calm: number,
  rules: FightRules,
  stepsPerSecond: number,
  help: PathHelp = {},
): FishPath {
  if (fight.behaviours.length === 0) throw new Error('A fish needs at least one behaviour');
  for (const behaviour of fight.behaviours) {
    if (!rules.moves[behaviour]) throw new Error(`Behaviour ${behaviour} is not built yet`);
  }

  const random = stream(seed, 'fight');
  const movement = movementLeft(calm, rules);
  const tempo = Math.min(1, Math.max(0, fight.tempo));
  const at = (value: { slow: number; fast: number }): number =>
    value.slow + (value.fast - value.slow) * tempo;
  const between = (least: number, most: number): number => least + (most - least) * random();
  const stepsFor = (seconds: number): number => Math.max(0, Math.round(seconds * stepsPerSecond));

  let position = START;
  let behaviour = chooseBehaviour(fight.behaviours, undefined, random);
  let spellLeft = stepsFor(between(rules.spell.least, rules.spell.most));
  /** Which end a diver is pulling for: -1 left, 1 right. */
  let diverEnd = random() < 0.5 ? -1 : 1;
  /** Where a feinter is really going, while it makes its false start. */
  let feinting: number | undefined;
  /** A circler's middle and the side it swings to next, and the swings it has made. */
  let circle: { middle: number; side: number; swings: number } | undefined;
  /** Whether a leaper's next move is the leap itself. */
  let leapNext = false;
  /** Steps since the fight began. */
  let clock = 0;
  /** Steps in one shake, there and back on both sides. */
  const shakeSteps = Math.max(4, Math.round(stepsPerSecond / rules.shake.perSecond));
  const holds = help.hold && stream(seed, 'hold');
  const strikes = help.strike && stream(seed, 'strike');
  let struck = false;
  let held = 0;
  const ways = new Ways(
    {
      rules,
      movement,
      position: () => position,
      clock: () => clock,
      random,
      between,
      at,
      stepsFor,
      journey,
      away,
    },
    fight.own,
  );
  let move = nextMove();
  move.wait += stepsFor(help.nap ?? 0);

  /** The next move, with what the rod's enchants do to it. */
  function setOff(): Move {
    const next = ways.due(feinting === undefined && !leapNext) ?? nextMove();
    if (holds && holds() < (help.hold?.chance ?? 0)) {
      held = stepsFor(help.hold?.seconds ?? 0);
      next.wait += held;
    }
    if (strikes && strikes() < (help.strike?.chance ?? 0)) struck = true;
    return next;
  }

  function rulesOf(which: Behaviour): MoveRules {
    const found = rules.moves[which];
    if (!found) throw new Error(`Behaviour ${which} is not built yet`);
    return found;
  }

  function journey(to: number, speed: number, wait: number, way: Move['way']): Move {
    const target = Math.min(1 - EDGE, Math.max(EDGE, to));
    const distance = Math.abs(target - position);
    const steps = Math.max(1, Math.ceil((distance / speed) * stepsPerSecond));
    return { wait, from: position, to: target, steps, done: 0, way };
  }

  /** A spot `distance` away, on whichever side has the room. */
  function away(distance: number): number {
    const roll = random();
    let side = roll < 0.5 ? -1 : 1;
    if (position < BAND.from) side = 1;
    if (position > BAND.to) side = -1;
    const first = position + side * distance;
    if (first >= EDGE && first <= 1 - EDGE) return first;
    return position - side * distance;
  }

  function nextMove(): Move {
    const own = rulesOf(behaviour);
    const speed = at(own.speed) * movement;
    const reach = at(own.reach) * movement;
    const pause = at(own.pause);

    const later = ways.move(behaviour, { speed, reach, pause });
    if (later) return later;

    switch (behaviour) {
      case 'diver': {
        const end = diverEnd < 0 ? EDGE : 1 - EDGE;
        if (Math.abs(end - position) < 0.02) {
          // It has reached its end: rest there, then pull for the other one.
          diverEnd = -diverEnd;
          const rest = stepsFor(at(rules.diverRest) * between(0.7, 1.3));
          return journey(position + diverEnd * reach * between(0.7, 1.3), speed, rest, 'glide');
        }
        const wait = stepsFor(pause * between(0.5, 1.5));
        return journey(position + diverEnd * reach * between(0.7, 1.3), speed, wait, 'glide');
      }
      case 'feinter': {
        if (feinting !== undefined) {
          const to = feinting;
          feinting = undefined;
          return journey(to, speed, 0, 'dart');
        }
        const wait = stepsFor(pause * between(0.6, 1.4));
        const to = away(reach * between(0.7, 1.2));
        if (random() >= rules.feint.share) return journey(to, speed, wait, 'dart');
        feinting = to;
        return journey(position + (position - to) * rules.feint.reach, speed, wait, 'glide');
      }
      case 'circler': {
        let wait = 0;
        if (!circle || circle.swings >= rules.circle.swings) {
          // It gathers itself, and swings about a middle that keeps it on the track.
          circle = {
            middle: between(0.42, 0.58),
            side: position < START ? 1 : -1,
            swings: 0,
          };
          wait = stepsFor(pause * between(0.7, 1.3));
        }
        const to = circle.middle + (circle.side * reach) / 2;
        const quicker = 1 + circle.swings * rules.circle.quicken;
        circle.side = -circle.side;
        circle.swings++;
        return journey(to, speed * quicker, wait, 'glide');
      }
      case 'leaper': {
        leapNext = !leapNext;
        if (leapNext) {
          // It swims a little way, which says where it will leap from.
          const wait = stepsFor((pause / 2) * between(0.5, 1.5));
          return journey(away(reach * between(0.2, 0.4)), speed, wait, 'glide');
        }
        const leap = journey(away(reach * between(0.7, 1.2)), 1, 0, 'leap');
        return { ...leap, steps: Math.max(1, stepsFor(at(rules.leapSeconds))) };
      }
      case 'thrasher': {
        const wait = stepsFor(pause * between(0.5, 1.5));
        const drift = journey(away(reach * between(0.5, 1.2)), speed, wait, 'shake');
        // Whole shakes only, so that each move ends where the next begins.
        return { ...drift, steps: Math.ceil(drift.steps / shakeSteps) * shakeSteps };
      }
      case 'darter':
      case 'sulker': {
        const wait = stepsFor(pause * between(0.6, 1.4));
        return journey(away(reach * between(0.6, 1.2)), speed, wait, 'dart');
      }
      default: {
        // The drifter, and the plain way to move.
        const wait = stepsFor(pause * between(0.5, 1.5));
        return journey(away(reach * between(0.5, 1.2)), speed, wait, 'glide');
      }
    }
  }

  /** How far to the side a thrasher is, `done` steps into its move: out, back, out the other way. */
  function shake(done: number): number {
    const share = (done % shakeSteps) / shakeSteps;
    const swing = share < 0.25 ? share : share < 0.75 ? 0.5 - share : share - 1;
    return swing * 4 * at(rules.shake.reach) * movement;
  }

  /** One step, with the marks a strike and a hold leave on it. */
  function next(): number {
    const mark = (struck ? STRUCK : 0) + (held > 0 ? HELD : 0);
    struck = false;
    if (held > 0) held--;
    clock++;
    // The move that this step is part of: the last step of one already picks the next.
    const now = move;
    const place = step();
    return place + mark + (now.sign?.(now, place) ?? 0);
  }

  function step(): number {
    if (spellLeft > 0) spellLeft--;
    if (move.wait > 0) {
      move.wait--;
      return position;
    }
    move.done++;
    const share = move.done / move.steps;
    const eased = move.way === 'dart' ? share * (2 - share) : share * share * (3 - 2 * share);
    if (move.done < move.steps) {
      if (move.way === 'leap') {
        position = move.to + IN_THE_AIR;
      } else {
        position = move.from + (move.to - move.from) * eased;
        if (move.way === 'shake') {
          position = Math.min(1 - EDGE, Math.max(EDGE, position + shake(move.done)));
        }
      }
      return position;
    }
    position = move.to;
    // A false start is never left without the move it hides, nor a run without its leap.
    const midway = feinting !== undefined || leapNext || ways.midway;
    if (spellLeft === 0 && !midway && fight.behaviours.length > 1) {
      behaviour = chooseBehaviour(fight.behaviours, behaviour, random);
      spellLeft = stepsFor(between(rules.spell.least, rules.spell.most));
      circle = undefined;
      ways.changed();
    }
    move = setOff();
    return position;
  }

  return {
    get position() {
      return position;
    },
    next,
  };
}

/** One of the fish's behaviours, never the one it has just been using. */
function chooseBehaviour(
  all: readonly Behaviour[],
  last: Behaviour | undefined,
  random: Random,
): Behaviour {
  const others = all.filter((behaviour) => behaviour !== last);
  const choice = others[Math.floor(random() * others.length)] ?? all[0];
  if (choice === undefined) throw new Error('A fish needs at least one behaviour');
  return choice;
}
