import type { FightRules, OwnMoveId } from '@fishly/content/secret';
import { type SignId, signed } from './fightSigns.ts';

/**
 * How the marker goes in the later ways to fight, and in the Mythics' own moves. As all of
 * a path, it depends on the seed, the fish and the rod's Calm alone, and never on what the
 * player does: what a way makes of the player's bar is in `fightCounts.ts`.
 *
 * Only adding, multiplying, dividing, comparing and rounding: see `fishPath.ts`.
 */

export interface Move {
  /** Steps still to hold where it is before setting off. */
  wait: number;
  from: number;
  to: number;
  /** Steps the journey takes, and how many are done. */
  steps: number;
  done: number;
  /**
   * A dart sets off at full speed and settles; a glide eases in and out; a
   * leap is out of the water until it lands; a shake is a glide that trembles.
   */
  way: 'dart' | 'glide' | 'leap' | 'shake';
  /** What a step says besides the place: see `fightSigns.ts`. */
  sign?: (move: Move, position: number) => number;
}

/** What a way needs of the path it is part of. */
export interface WayTools {
  rules: FightRules;
  /** What a rod's Calm leaves of the movement. */
  movement: number;
  position: () => number;
  /** Steps since the fight began. */
  clock: () => number;
  random: () => number;
  between: (least: number, most: number) => number;
  at: (value: { slow: number; fast: number }) => number;
  stepsFor: (seconds: number) => number;
  journey: (to: number, speed: number, wait: number, way: Move['way']) => Move;
  away: (distance: number) => number;
}

/** Where it goes to rest, so that a bar that lies at an end never holds it. */
const HOME = { from: 0.36, to: 0.64 };
const home = (place: number): number => Math.min(HOME.to, Math.max(HOME.from, place));

/** The ways that are written here. The first eight are in `fishPath.ts`. */
const LATER: ReadonlySet<string> = new Set([
  ...['skater', 'froster', 'burrower', 'bolter', 'rider', 'pair', 'swaller', 'shoulderer'],
  ...['doubler', 'listener', 'singer', 'bower', 'shier', 'slipper'],
]);

type Speeds = { speed: number; reach: number; pause: number };

export class Ways {
  /** Moves that belong to the one before, and come whatever else is due. */
  private readonly next: (() => Move)[] = [];
  private gap: number | undefined;
  /** Steps that a swaller has been at it, of its going to and fro in size. */
  private swelled = 0;
  private tune: { notes: number[]; at: number } | undefined;
  private isCalm = false;
  private bows = 0;
  private bowDue: number;
  private ownDue: number;

  private readonly tools: WayTools;
  private readonly own: OwnMoveId | undefined;

  constructor(tools: WayTools, own: OwnMoveId | undefined) {
    this.tools = tools;
    this.own = own;
    const { rules, stepsFor } = tools;
    this.bowDue = stepsFor(rules.ways.bow.every);
    this.ownDue = stepsFor(rules.ownEvery.first);
  }

  /** Whether something begun is not done with. */
  get midway(): boolean {
    return this.next.length > 0;
  }

  /** The fish goes over to another of its ways. */
  changed(): void {
    this.gap = undefined;
    this.tune = undefined;
    this.isCalm = false;
  }

  /** What comes before the next move of its usual way: the rest of something, or its own move. */
  due(isFree: boolean): Move | undefined {
    const next = this.next.shift();
    if (next) return next();
    if (!this.own || !isFree || this.tools.clock() < this.ownDue) return undefined;
    const { rules, stepsFor, between, clock } = this.tools;
    const { warns, lasts } = rules.own[this.own];
    const { least, most } = rules.ownEvery;
    this.ownDue = clock() + stepsFor(warns + lasts + between(least, most));
    return this.beginOwn(this.own);
  }

  /** The next move of one of the later ways, or nothing for the first eight. */
  move(behaviour: string, own: Speeds): Move | undefined {
    // Before anything is drawn by lot: the first eight go exactly as they did before there were more.
    if (!LATER.has(behaviour)) return undefined;
    const { rules, position, random, between, at, stepsFor, journey, away } = this.tools;
    const { speed, reach } = own;
    const { ways } = rules;
    const wait = stepsFor(own.pause * between(0.6, 1.4));
    switch (behaviour) {
      case 'skater': {
        const aim = away(reach * between(0.6, 1.1));
        const slide = journey(aim + (aim - position()) * ways.skate.over, speed, wait, 'dart');
        slide.steps = Math.ceil(slide.steps * ways.skate.longer);
        return moving(slide, 'slides', slide.to);
      }
      case 'froster':
        return always(journey(away(reach * between(0.6, 1.2)), speed, wait, 'glide'), 'frosts');
      case 'burrower': {
        const under = random() < 0.6;
        const move = journey(away(reach * between(0.6, 1.2)), speed, wait, 'glide');
        if (!under) return move;
        const digs = stepsFor(ways.burrow.digs);
        move.wait = Math.max(move.wait, digs);
        move.steps = Math.min(move.steps, stepsFor(ways.burrow.most));
        move.sign = ({ wait: left, done, steps }) =>
          left > digs || done >= steps ? 0 : signed(done === 0 ? 'digs' : 'hidden');
        return move;
      }
      case 'bolter': {
        this.next.push(() => {
          const blinks = 3 * stepsFor(at(ways.bolt.blink));
          const bolt = journey(away(reach * between(0.7, 1.1)), 1, blinks, 'dart');
          bolt.steps = 1;
          bolt.sign = ({ done, to }) => (done === 0 ? signed('blinks', to) : 0);
          return bolt;
        });
        return journey(away(reach * between(0.1, 0.3)), speed, wait, 'glide');
      }
      case 'rider': {
        this.isCalm = !this.isCalm;
        if (this.isCalm) return journey(away(reach * between(0.4, 0.9)), speed, wait, 'glide');
        const warns = stepsFor(ways.gust.warns);
        const gust = journey(away(reach * between(0.7, 1.2)), speed, wait, 'glide');
        const side = gust.to < gust.from ? 0 : 1;
        gust.wait = Math.max(gust.wait, warns);
        gust.sign = ({ wait: left, done, steps }) =>
          left > warns || done >= steps ? 0 : signed(done === 0 ? 'gustComes' : 'gusts', side);
        return gust;
      }
      case 'pair': {
        const { least, most } = ways.pair;
        const from = this.gap ?? least;
        const to = between(least, most);
        this.gap = to;
        const both = journey(away(reach * between(0.5, 1.1)), speed, wait, 'glide');
        both.sign = ({ done, steps }) => signed('pair', from + (to - from) * (done / steps));
        return both;
      }
      case 'swaller': {
        const swell = journey(away(reach * between(0.5, 1.2)), speed, wait, 'glide');
        swell.sign = () => signed('swells', this.swell());
        return swell;
      }
      case 'shoulderer':
        return always(journey(away(reach * between(0.6, 1.2)), speed, wait, 'glide'), 'shoulders');
      case 'doubler': {
        const move = journey(away(reach * between(0.6, 1.2)), speed, wait, 'glide');
        if (random() >= ways.double.share) return move;
        // They part where it is, and the other goes the other way.
        move.sign = ({ from, done, steps }, now) =>
          done === 0 || done >= steps ? 0 : signed('twin', from + from - now);
        return move;
      }
      case 'listener': {
        const deaf = stepsFor(at(ways.listen.deaf) * between(0.8, 1.2));
        const to = Math.min(0.78, Math.max(0.22, away(reach * between(0.6, 1.2))));
        const move = journey(to, speed, deaf + 1, 'dart');
        // The path says it listens on one step, and the fight waits there (`stepReel`).
        move.sign = ({ wait: left, done }) => signed('listens', left === 0 && done === 0 ? 1 : 0);
        return move;
      }
      case 'singer': {
        this.tune ??= { notes: this.compose(reach), at: 0 };
        const to = this.tune.notes[this.tune.at % this.tune.notes.length] ?? 0.5;
        this.tune.at++;
        const beat = stepsFor(at(ways.sing.beat));
        const note = journey(to, speed, 0, 'dart');
        note.steps = Math.min(note.steps, Math.floor(beat / 2));
        note.wait = beat - note.steps;
        return always(note, 'sings', note.to);
      }
      case 'bower': {
        const { bow } = ways;
        if (this.bows < bow.times && this.tools.clock() >= this.bowDue) {
          this.bows++;
          this.bowDue = this.tools.clock() + stepsFor(bow.warns + bow.lasts + bow.every);
          this.next.push(() => always(this.rest(bow.lasts), 'bows', 1));
          return always(this.goHome(bow.warns), 'bows', 0);
        }
        return journey(away(reach * between(0.6, 1.2)), speed, wait, 'glide');
      }
      case 'shier':
        return always(journey(away(reach * between(0.6, 1.2)), speed, wait, 'glide'), 'shies');
      case 'slipper':
        return always(journey(away(reach * between(0.6, 1.2)), speed, wait, 'glide'), 'slips');
      default:
        return undefined;
    }
  }

  /** How big a swaller is on the next step: big for a while, then small for a while. */
  private swell(): number {
    const { rules, stepsFor } = this.tools;
    const [big, turns, small] = [
      stepsFor(rules.ways.swell.big),
      stepsFor(rules.ways.swell.turns),
      stepsFor(rules.ways.swell.small),
    ];
    const step = this.swelled % (big + turns + small + turns);
    this.swelled++;
    if (step < big) return 1;
    if (step < big + turns) return 1 - (step - big) / turns;
    if (step < big + turns + small) return 0;
    return (step - big - turns - small) / turns;
  }

  /** A few places that it goes to over and over, a move from one to the next. */
  private compose(reach: number): number[] {
    const { rules, random, between } = this.tools;
    const notes: number[] = [];
    let last = between(0.42, 0.58);
    for (let i = 0; i < rules.ways.sing.notes; i++) {
      const far = reach * between(0.6, 1.1);
      const side = last < 0.4 ? 1 : last > 0.6 ? -1 : random() < 0.5 ? -1 : 1;
      last = Math.min(0.85, Math.max(0.15, last + side * far));
      notes.push(last);
    }
    return notes;
  }

  /** Off to a place in the middle of the track, there in so many seconds. */
  private goHome(seconds: number): Move {
    const { position, journey, stepsFor } = this.tools;
    return { ...journey(home(position()), 1, 0, 'glide'), steps: Math.max(1, stepsFor(seconds)) };
  }

  private rest(seconds: number): Move {
    const { position, journey, stepsFor } = this.tools;
    return { ...journey(position(), 1, 0, 'glide'), steps: Math.max(1, stepsFor(seconds)) };
  }

  /** A Mythic's own move: a word before it, and then its legs one after another. */
  private beginOwn(id: OwnMoveId): Move {
    const { rules, movement, position, random, between, journey, stepsFor, away } = this.tools;
    const { way, warns, lasts } = rules.own[id];
    const all = stepsFor(lasts);
    let gone = 0;
    const leg = (steps: number, to: () => number, kind: Move['way'] = 'glide'): void => {
      const before = gone;
      gone += steps;
      this.next.push(() => {
        const move = { ...journey(to(), 1, 0, kind), steps };
        // Never nothing, which is the word before it, and whole on the last step.
        move.sign = ({ done }) => signed(id, Math.max(0.001, (before + done) / all));
        return move;
      });
    };
    const side = random() < 0.5 ? -1 : 1;
    if (way === 'sweep') {
      const far = 0.3 * movement;
      const quarter = Math.floor(all / 4);
      leg(quarter, () => 0.5 + side * far);
      leg(all - 2 * quarter, () => 0.5 - side * far);
      leg(quarter, () => 0.5);
    } else if (way === 'answer') {
      const far = 0.12 * movement;
      const quarter = Math.floor(all / 4);
      for (let i = 0; i < 4; i++) {
        const to = 0.5 + (i % 2 === 0 ? side : -side) * far;
        const hop = Math.floor(quarter / 2);
        leg(hop, () => to);
        leg((i === 3 ? all - 3 * quarter : quarter) - hop, () => to);
      }
    } else if (way === 'still') {
      leg(all, position);
    } else {
      const third = Math.floor(all / 3);
      for (let i = 0; i < 3; i++) {
        leg(i === 2 ? all - 2 * third : third, () => away(between(0.08, 0.18) * movement));
      }
    }
    return always(this.goHome(warns), id, 0);
  }
}

function always(move: Move, id: SignId, share = 0): Move {
  const mark = signed(id, share);
  move.sign = () => mark;
  return move;
}

/** The sign only on the way, not while it waits. */
function moving(move: Move, id: SignId, share: number): Move {
  const mark = signed(id, share);
  move.sign = ({ done, steps }) => (done === 0 || done >= steps ? 0 : mark);
  return move;
}
