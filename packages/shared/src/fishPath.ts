import type { Behaviour, FightRules, FishSecret, MoveRules } from '@fishly/content/secret';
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
  /** From 0 at the left end of the track to 1 at the right. */
  readonly position: number;
  /** Moves one step on and gives the new position. */
  next(): number;
}

export type FishFight = FishSecret['fight'];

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

interface Move {
  /** Steps still to hold where it is before setting off. */
  wait: number;
  from: number;
  to: number;
  /** Steps the journey takes, and how many are done. */
  steps: number;
  done: number;
  /** A dart sets off at full speed and settles; a glide eases in and out. */
  dart: boolean;
}

export function createFishPath(
  seed: number,
  fight: FishFight,
  calm: number,
  rules: FightRules,
  stepsPerSecond: number,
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
  let move = nextMove();

  function rulesOf(which: Behaviour): MoveRules {
    const found = rules.moves[which];
    if (!found) throw new Error(`Behaviour ${which} is not built yet`);
    return found;
  }

  function journey(to: number, speed: number, wait: number, dart: boolean): Move {
    const target = Math.min(1 - EDGE, Math.max(EDGE, to));
    const distance = Math.abs(target - position);
    const steps = Math.max(1, Math.ceil((distance / speed) * stepsPerSecond));
    return { wait, from: position, to: target, steps, done: 0, dart };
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

    switch (behaviour) {
      case 'diver': {
        const end = diverEnd < 0 ? EDGE : 1 - EDGE;
        if (Math.abs(end - position) < 0.02) {
          // It has reached its end: rest there, then pull for the other one.
          diverEnd = -diverEnd;
          const rest = stepsFor(at(rules.diverRest) * between(0.7, 1.3));
          return journey(position + diverEnd * reach * between(0.7, 1.3), speed, rest, false);
        }
        const wait = stepsFor(pause * between(0.5, 1.5));
        return journey(position + diverEnd * reach * between(0.7, 1.3), speed, wait, false);
      }
      case 'darter':
      case 'sulker': {
        const wait = stepsFor(pause * between(0.6, 1.4));
        return journey(away(reach * between(0.6, 1.2)), speed, wait, true);
      }
      default: {
        // The drifter, and the plain way to move.
        const wait = stepsFor(pause * between(0.5, 1.5));
        return journey(away(reach * between(0.5, 1.2)), speed, wait, false);
      }
    }
  }

  function next(): number {
    if (spellLeft > 0) spellLeft--;
    if (move.wait > 0) {
      move.wait--;
      return position;
    }
    move.done++;
    const share = move.done / move.steps;
    const eased = move.dart ? share * (2 - share) : share * share * (3 - 2 * share);
    position = move.done >= move.steps ? move.to : move.from + (move.to - move.from) * eased;
    if (move.done >= move.steps) {
      if (spellLeft === 0 && fight.behaviours.length > 1) {
        behaviour = chooseBehaviour(fight.behaviours, behaviour, random);
        spellLeft = stepsFor(between(rules.spell.least, rules.spell.most));
      }
      move = nextMove();
    }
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
