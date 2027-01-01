import {
  type Boat,
  INSIDE_ROOMS,
  type LineHook,
  type LineId,
  type LineLeg,
  type LineRules,
} from '@fishly/content';
import {
  type Along,
  type ChaseNow,
  carId,
  carThen,
  insideAt,
  type LineCar,
  type LineMessage,
  type LineProblem,
  type LineRequest,
  LineTrack,
  type Pose,
  toBoat,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Carrier } from '../boats/Boats';
import type { ModelLibrary } from '../models/ModelLibrary';
import { type ChasedRaft, ChaseShow } from './ChaseShow';

/** The cars, the rafts and the pots. */
const PACK = 'islet-lines';
/** From this near a landing the file is sent for. */
const SENT_WITHIN = 110;
/** From this near a pot is drawn, in metres. */
const SHOWN_WITHIN = 70;
/** How far out from its post a pot hangs: the arm of `nl-hook`. */
const ARM = 1.32;
/** How fast a car that a message has elsewhere comes to where it is, each second. */
const EVENS = 3;
/** Further than this it is put there at once. */
const JUMPS = 2.5;

const PROBLEMS: Readonly<Record<Exclude<LineProblem, 'none'>, string>> = {
  away: 'Stand on the landing for that.',
  fishing: 'Not with a line out.',
  missed: 'Past it. The way goes round again.',
  still: 'It only counts in passing. Let the car go on.',
  had: 'You have that one already.',
  worn: 'The brake wants a moment to cool.',
};

/** What a button says, and does. */
/** Those that go by water, or on something that runs as it does. */
const FLOATS: ReadonlySet<string> = new Set(['long-way-down', 'pumice-run', 'glow-raft']);

export interface LineUse {
  label: string;
  use: () => void;
  also?: { label: string; use: () => void };
}

export interface LineShowOptions {
  rules: readonly LineRules[];
  models: ModelLibrary;
  ask: (request: LineRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (
    effect: 'board' | 'snatch' | 'brake' | 'quick' | 'stone' | 'comes' | 'first' | 'passed',
  ) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  isTouch: () => boolean;
  stopFishing: () => void;
  /** The picture goes dark while one goes from one room to the next. */
  darken: () => void;
}

/** One car or raft, as something that carries whoever is on it. */
export class CarBack implements Carrier {
  readonly id: string;
  readonly boat: Boat;
  readonly at: Pose;
  readonly root = new THREE.Group();
  readonly isKnown = true;
  readonly parts = 0;
  /** How far it has come, now and one frame ago. */
  along: Along;
  before: Along;
  /** As it was last told of, and when. Nothing while it waits for anybody at the start. */
  told: { car: LineCar; at: number } | undefined;
  /** How far it is drawn from where it is, in metres, after a message put it elsewhere. */
  off = 0;
  /** The clock of a chase less the page's own. A page that stood still finds back to it with the next word. */
  clock: number | undefined;
  /** How far to the right it is drawn, and how it shakes. */
  side = 0;
  shake = 0;

  constructor(
    readonly track: LineTrack,
    readonly car: number,
  ) {
    this.id = carId(track.rules.id, car);
    this.boat = track.rules.body;
    this.along = { leg: 0, s: 0 };
    this.before = this.along;
    this.at = track.at(this.along);
    this.root.name = this.id;
    this.root.visible = false;
  }

  /** Seconds since the room last said where it was. */
  since(now: number): number {
    const { told, clock } = this;
    if (!told) return 0;
    const { chase } = told.car;
    return Math.max(0, chase && clock !== undefined ? now + clock - chase.time : now - told.at);
  }

  covers(x: number, z: number): boolean {
    const spot = toBoat(this.at, x, z);
    return Math.abs(spot.x) < this.boat.beam / 2 && Math.abs(spot.z) < this.boat.length / 2;
  }

  /** Nobody ties up to one. */
  hitched(): Pose {
    return this.at;
  }

  /** Takes along a spot beside the way, so that a line follows the bends. */
  readonly takes = (x: number, z: number): { x: number; z: number } =>
    this.before.leg === this.along.leg
      ? this.track.carried(this.before, this.along, x, z)
      : { x, z };
}

/**
 * The cars of the Ninepenny Line and the rafts of the Long Way Down, as the page has them:
 * it draws them on between the room's messages, hangs the pots, and says what one can do
 * on the ride. The rules are in `packages/shared/src/line.ts`.
 */
export class LineShow {
  readonly group = new THREE.Group();
  readonly backs: readonly CarBack[];
  private readonly tracks: ReadonlyMap<LineId, LineTrack>;
  private readonly pots: { hook: LineHook; root: THREE.Object3D }[] = [];
  private isBuilt = false;
  private seconds = 0;
  /** What the player has snatched on this ride. */
  private readonly had = new Set<string>();
  /** The car they are on, and what was last said of it. */
  private own: CarBack | undefined;
  /** The stretch the player was last carried along. */
  private lastLeg: LineLeg | undefined;
  private saidLeg = 0;
  private saidStop = '';
  /** The line they last asked to get on. */
  private asked: LineId = 'ninepenny-line';
  /** What comes after the rafts, where something does, and how often the player was before it. */
  readonly chase: ChaseShow | undefined;
  wins = 0;
  private isHigh = false;
  /** They asked for a raft that something will come after: nothing else is said on the way there. */
  private isRace = false;
  private toldHigh = false;

  constructor(private readonly options: LineShowOptions) {
    this.group.name = 'lines';
    this.tracks = new Map(options.rules.map((rules) => [rules.id, new LineTrack(rules)]));
    this.backs = [...this.tracks.values()].flatMap((track) =>
      Array.from({ length: track.rules.cars }, (_, car) => new CarBack(track, car)),
    );
    this.group.add(...this.backs.map(({ root }) => root));
    const track = [...this.tracks.values()].find(({ rules }) => rules.chase);
    if (!track?.rules.chase) return;
    const { models, ask, splash, play, isTouch } = options;
    this.chase = new ChaseShow({
      models,
      track,
      rules: track.rules.chase,
      lean: (way, time) => ask({ type: 'steer', way, time }),
      splash,
      play,
      isTouch,
    });
    this.group.add(this.chase.group);
  }

  // ------------------------------------------------------------ what the room says

  hear(message: LineMessage, now: number): void {
    const { say, play } = this.options;
    switch (message.type) {
      case 'cars':
        for (const back of this.backs.filter(({ track }) => track.rules.id === message.line)) {
          this.tell(
            back,
            message.cars.find(({ car }) => car === back.car),
            now,
          );
        }
        break;
      case 'aboard':
        this.had.clear();
        this.saidLeg = 0;
        this.saidStop = '';
        play('board');
        say(this.words(message.line)?.aboard ?? '', 5);
        break;
      case 'off': {
        this.had.clear();
        const words = this.words(message.line);
        const ends = this.lastLeg?.ends;
        this.lastLeg = undefined;
        say((message.arrived ? (ends ?? words?.arrives) : words?.left) ?? '', 6);
        break;
      }
      case 'snatched': {
        this.had.add(message.hook);
        const pot = this.pots.find(({ hook }) => hook.id === message.hook);
        play('snatch');
        say(`You have ${pot?.hook.name ?? 'it'}!`, 4);
        break;
      }
      case 'river':
        this.isHigh = message.high;
        this.toldHigh = false;
        break;
      case 'wins':
        this.wins = message.wins;
        break;
      case 'raced': {
        this.isRace = false;
        const words = this.own?.track.rules.chase?.words;
        if (this.own) this.chase?.end(message.first, this.own.along, this.seconds);
        if (!message.first) say(words?.passed ?? '', 6);
        else {
          this.wins = message.wins;
          const { coins, xp } = message;
          say(`${words?.first ?? ''} ${coins.toLocaleString('en')} coins, ${xp} XP.`, 7);
        }
        break;
      }
      case 'refused':
        say(
          message.problem === 'none'
            ? (this.words(this.asked)?.none ?? '')
            : PROBLEMS[message.problem],
          5,
        );
        break;
    }
  }

  private words(id: LineId): LineRules['words'] | undefined {
    return this.tracks.get(id)?.rules.words;
  }

  private tell(back: CarBack, car: LineCar | undefined, now: number): void {
    const drawn = back.told && back.along;
    const { chase } = car ?? {};
    // Words wait for one another on the way: the one that came quickest tells the time.
    const clock = chase && chase.time - now;
    const isSame = chase?.seed === back.told?.car.chase?.seed;
    back.clock = clock && isSame ? Math.max(clock, back.clock ?? clock) : clock;
    back.told = car && { car, at: now };
    back.off = 0;
    if (!car) {
      if (back === this.own) this.isRace = false;
      back.along = { leg: 0, s: 0 };
      return;
    }
    // What was drawn a little ahead or behind comes to where it is by and by.
    if (drawn?.leg === car.leg && Math.abs(drawn.s - car.s) < JUMPS) back.off = drawn.s - car.s;
  }

  /** The connection is gone, and with it what the room knew. */
  clear(): void {
    for (const back of this.backs) this.tell(back, undefined, 0);
    this.chase?.forget();
    this.isHigh = false;
    this.own = undefined;
  }

  // ------------------------------------------------------------ what there is to do

  /** Whether the player is on one, by what they are aboard of. */
  carries(ownerId: string | undefined): boolean {
    return ownerId !== undefined && this.backs.some(({ id }) => id === ownerId);
  }

  /** At a landing: getting on. */
  boardUse(x: number, z: number): (LineUse & { away: number }) | undefined {
    for (const { rules } of this.tracks.values()) {
      const away = Math.hypot(rules.board.x - x, rules.board.z - z);
      if (away > rules.board.reach) continue;
      const board = (quiet: boolean) => () => {
        this.asked = rules.id;
        this.isRace = this.isHigh && !quiet;
        this.options.stopFishing();
        this.options.ask({ type: 'board', line: rules.id, ...(quiet && { quiet }) });
      };
      const use = { label: rules.words.board, away, use: board(false) };
      const { words } = rules.chase ?? {};
      if (!words || !this.isHigh) return use;
      return { ...use, also: { label: words.quiet, use: board(true) } };
    }
    return undefined;
  }

  /** On one: what hangs beside the way, the fork, the brake; and getting off, by the second button. */
  use(ownerId: string): LineUse | undefined {
    const back = this.backs.find(({ id }) => id === ownerId);
    if (!back) return undefined;
    const { track, along, told } = back;
    const { rules } = track;
    const { ask, stopFishing, play } = this.options;
    // There is nothing to hold but the rail.
    if (told?.car.chase) return undefined;
    const off: LineUse = {
      label: rules.words.off,
      use: () => {
        stopFishing();
        ask({ type: 'off' });
      },
    };
    const stop = told?.car.stop;
    if (stop === 'waits') return off;
    const hook = track.hookBy(along);
    if (hook && !stop && !this.had.has(hook.id)) {
      return { label: 'Snatch the pot', use: () => ask({ type: 'snatch' }), also: off };
    }
    const sides = track.forkBy(along);
    if (sides) {
      const to = told?.car.lean === 1 ? 0 : 1;
      return { label: `To ${sides[to]}`, use: () => ask({ type: 'lean', to }), also: off };
    }
    if (rules.brake === undefined) return off;
    const on = stop !== 'brake';
    return {
      label: on ? 'Pull the brake' : 'Let the brake go',
      use: () => {
        play('brake');
        ask({ type: 'brake', on });
      },
      also: off,
    };
  }

  /** The line that goes through the room a spot is in, if one does. */
  private lineOf({ x, z }: { x: number; z: number }): LineRules | undefined {
    const at = insideAt(INSIDE_ROOMS, x, z);
    const room = at?.room.id;
    // One that has doors too is walked through like any other.
    if (!at || at.inside.doors.some(({ a, b }) => a.room === room || b.room === room)) {
      return undefined;
    }
    return this.options.rules.find(({ legs }) => legs.some((leg) => leg.room === room));
  }

  /** Where on land somebody is who is being carried through a room: at the landing they set out from. */
  outside(at: { x: number; z: number }): { x: number; z: number } | undefined {
    const line = this.lineOf(at);
    return line?.out ?? line?.off;
  }

  /** Where one gets on for a spot that a line goes through, for whoever is not on it. */
  wayTo(
    from: { x: number; z: number },
    to: { x: number; z: number },
  ): LineRules['board'] | undefined {
    const there = this.lineOf(to);
    return there && !this.own && !this.lineOf(from) ? there.board : undefined;
  }

  /** The files and the rooms to have ready: those of the way ahead of the car they are on. */
  wanted(x: number, z: number): { packs: string[]; near: string[] } {
    const packs = new Set<string>();
    const near = new Set<string>();
    for (const { rules } of this.tracks.values()) {
      if (Math.hypot(rules.board.x - x, rules.board.z - z) < SENT_WITHIN) packs.add(PACK);
    }
    const { own } = this;
    if (own) {
      packs.add(PACK);
      const { track, along } = own;
      const ahead = (from: number, legs: number): void => {
        const id = track.leg(from)?.room;
        if (id !== undefined) near.add(id);
        if (legs === 0) return;
        for (const lean of [0, 1] as const) {
          const next = track.after(from, lean);
          if (next !== undefined) ahead(next, legs - 1);
        }
      };
      ahead(along.leg, 2);
      for (const { room, inside } of INSIDE_ROOMS) {
        if (near.has(room.id)) packs.add(`inside-${inside.pack}`);
      }
    }
    return { packs: [...packs], near: [...near] };
  }

  // ------------------------------------------------------------ drawing

  private build(): boolean {
    if (this.isBuilt) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    this.isBuilt = true;
    for (const back of this.backs) back.root.add(models.spawn(`line-${back.boat.id}`));
    for (const track of this.tracks.values()) {
      track.rules.hooks.forEach((hook, i) => {
        const root = models.spawn('nl-pot', i);
        const by = track.at({ leg: track.indexOf(hook.leg), s: hook.at });
        const [dx, dz] = [by.x - hook.x, by.z - hook.z];
        const long = Math.hypot(dx, dz) || 1;
        root.position.set(hook.x + (dx / long) * ARM, hook.y, hook.z + (dz / long) * ARM);
        this.pots.push({ hook, root });
        this.group.add(root);
      });
    }
    return true;
  }

  /** Before anybody moves, for what is on them goes along. `aboard`: what the player is aboard of. */
  walk(delta: number, now: number, aboard: string | undefined): void {
    this.own = this.backs.find(({ id }) => id === aboard);
    for (const back of this.backs) {
      const { track, told } = back;
      back.before = back.along;
      if (told) {
        const then = carThen(track, told.car, back.since(now));
        back.off *= Math.max(0, 1 - EVENS * delta);
        back.along = then.leg === told.car.leg ? { leg: then.leg, s: then.s + back.off } : then;
      }
    }
    // By the time the room says that one has arrived, the car is gone: its last stretch is kept.
    if (this.own?.told) this.lastLeg = this.own.track.leg(this.own.along.leg);
    const { own, chase } = this;
    const chased = own?.told?.car.chase;
    chase?.walk(own && chased && this.raftOf(own, chased, now), delta);
    for (const back of this.backs) {
      const at = back.track.at(back.along);
      const isOwn = back === own;
      const now = back.told?.car.chase;
      if (now || !this.givesWay(back, delta)) {
        back.side = chase?.sideOf(back.side, now, isOwn && now !== undefined, delta) ?? 0;
      }
      back.shake = isOwn ? (chase?.shake ?? 0) : 0;
      at.x -= Math.cos(at.facing) * back.side;
      at.z += Math.sin(at.facing) * back.side;
      Object.assign(back.at, at);
    }
    if (this.own) this.tellOf(this.own);
  }

  private raftOf(back: CarBack, chase: ChaseNow, now: number): ChasedRaft {
    const { root, along, before } = back;
    return { root, along, before, chase, time: chase.time + back.since(now) };
  }

  /** A quiet raft goes into the reeds for one that has somebody behind it. */
  private givesWay(back: CarBack, delta: number): boolean {
    const isPassed = this.backs.some(
      ({ track, told, along }) =>
        track === back.track &&
        told?.car.chase !== undefined &&
        along.leg === back.along.leg &&
        Math.abs(along.s - back.along.s) < 9,
    );
    if (isPassed) back.side += (3.4 - back.side) * Math.min(1, delta * 4);
    return isPassed;
  }

  /** Down the river, while something is behind them: which way the camera looks, from about the upright axis. */
  get looksFrom(): number | undefined {
    return this.chase?.isOn ? -Math.PI / 2 : undefined;
  }

  /** Says where they have come to, and why they stand. */
  private tellOf({ track, along, told, before }: CarBack): void {
    const { say, darken } = this.options;
    const { words } = track.rules;
    const leg = track.leg(along.leg);
    if (leg?.room !== track.leg(before.leg)?.room) darken();
    if (along.leg !== this.saidLeg) {
      this.saidLeg = along.leg;
      if (leg?.says && !told?.car.chase && !this.isRace) say(`${leg.name ?? ''}. ${leg.says}`, 7);
    }
    const stop = told?.car.stop ?? '';
    if (stop === this.saidStop) return;
    if (this.saidStop === 'waits' && stop === '' && !this.isRace) say(words.goes, 6);
    if (stop === 'fish') say(words.fish, 4);
    if (stop === 'behind') say(words.behind, 4);
    this.saidStop = stop;
  }

  /** Once for each time that it rises, to whoever comes to the landing. */
  private sayHigh({ x, z }: { x: number; z: number }): void {
    if (!this.isHigh || this.toldHigh || this.own) return;
    for (const { rules } of this.tracks.values()) {
      if (!rules.chase || Math.hypot(rules.board.x - x, rules.board.z - z) > 7) continue;
      this.toldHigh = true;
      this.options.say(rules.chase.words.high, 6);
    }
  }

  update(seconds: number, now: number, player: { x: number; z: number }, top: number): void {
    this.seconds = seconds;
    if (!this.build()) return;
    this.sayHigh(player);
    const room = this.own?.track.leg(this.own.along.leg)?.room;
    const others = this.backs.flatMap((back) => {
      const { chase } = back.told?.car ?? {};
      const isHere = chase && back !== this.own && back.track.leg(back.along.leg)?.room === room;
      return isHere ? [this.raftOf(back, chase, now)] : [];
    });
    this.chase?.update(seconds, others, top);
    for (const track of this.tracks.values()) {
      const line = this.backs.filter((back) => back.track === track);
      // One waits at the start for whoever comes: the one that the room would give them.
      const isTaken = line.some(
        ({ told, along }) => told && along.leg === 0 && along.s < track.rules.gap,
      );
      const waits = isTaken ? undefined : line.find(({ told }) => !told);
      const floats = FLOATS.has(track.rules.id);
      for (const back of line) {
        const { root, at, along, told } = back;
        root.visible = told !== undefined || back === waits;
        // A raft goes up and down a little. A car shakes.
        const goes = told && !told.car.stop;
        const rock = floats ? Math.sin(seconds * 1.7 + back.car) : goes ? Math.sin(along.s * 7) : 0;
        const y = track.leg(along.leg)?.y ?? 0;
        root.position.set(at.x, y + rock * (floats ? 0.03 : 0.015), at.z);
        root.rotation.set(
          back.shake * 0.12,
          at.facing - back.shake * 0.1,
          rock * (floats ? 0.012 : 0.006),
        );
        root.updateMatrix();
      }
    }
    for (const { hook, root } of this.pots) {
      root.visible =
        !this.had.has(hook.id) && Math.hypot(hook.x - player.x, hook.z - player.z) < SHOWN_WITHIN;
      root.rotation.y = Math.sin(seconds * 0.9 + hook.x) * 0.4;
    }
  }
}
