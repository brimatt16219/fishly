import type { Boat, HarbourLift, HarbourRules, HarbourSpot, MachineId } from '@fishly/content';
import {
  airshipAt,
  carriageId,
  craneAt,
  type HarbourMessage,
  type HarbourProblem,
  type HarbourRequest,
  liftAt,
  liftId,
  liftIn,
  type Pose,
  Railway,
  raisedBy,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { HarbourEffect } from '../audio/harbourRecipes';
import type { Carrier } from '../boats/Boats';
import { Steam } from '../isles/Steam';
import type { LineUse } from '../lines/LineShow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { SEEN_FAR } from '../view/seen';

/** All that moves there. */
const PACK = 'islet-burnishaw-moves';
/** From this near its middle the file is sent for, and it is drawn: the crane is seen from far out. */
const SENT_WITHIN = 250;
const DRAWN_WITHIN = 118 + SEEN_FAR + 40;
/** From this near something small is moved and drawn, in metres. */
const NEAR = SEEN_FAR + 26;
/** So near its middle one is in the hall of the Glass Engine. */
const HALL = 16;
/** Metres over its foot at which the top of the crane turns, from the ship's middle up to the hook, and to its rail. */
const TURNS = 31;
const SLUNG = 6.7;
/** How far up a leaf of the bridge goes, in radians. */
const LEAF = 1.25;
/** The stack of an engine: ahead of its middle, and over the rails. */
const STACK = { ahead: 1.7, up: 3.8 };
/** Seconds that a parcel takes to come down. */
const FALLS = 7;
/** Seconds before it comes that a train or a lift is spoken of on the button. */
const SPOKEN = 40;

const PROBLEMS: Readonly<Record<HarbourProblem, string>> = {
  away: 'Stand nearer to it.',
  fishing: 'Not with a line out.',
  gone: 'Just gone. There is always another.',
  full: 'Full to the rail. The next one, then.',
  awake: '',
  bridge: 'The bridge wants to go up, so you are walked off it, kindly.',
};

/** Where water stands up while the fountains are awake, over the sea, and how high. */
interface Jet {
  x: number;
  y: number;
  z: number;
  up: number;
}

export interface HarbourShowOptions {
  rules: HarbourRules;
  /** Where the island is, how high its quays are, and what else there is to dress. */
  middle: HarbourSpot;
  quay: number;
  cogs: readonly (readonly [
    x: number,
    y: number,
    z: number,
    turn: number,
    variant: number,
    speed: number,
  ])[];
  jets: readonly Jet[];
  /** Strings of lamps that are lit only while the great lamps are awake. */
  strings: readonly (readonly [x: number, y: number, z: number, turn: number])[];
  /** Stacks that breathe white steam. */
  stacks: readonly (readonly [x: number, y: number, z: number])[];
  outflow: HarbourSpot;
  /** The hall of the Glass Engine, far off the chart, and where its boiler breathes out. */
  hall: HarbourSpot;
  valve: readonly [x: number, y: number, z: number];
  models: ModelLibrary;
  ask: (request: HarbourRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: HarbourEffect | 'plankDown', x: number, z: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  stopFishing: () => void;
  /** Masts go through the bridge now, or do not. */
  raise: (model: string, isRaised: boolean) => void;
}

/** A carriage, the floor of a lift or a platform of the Works, as the page has whatever carries players. */
export class MovingBack implements Carrier {
  readonly at: Pose = { x: 0, z: 0, facing: 0 };
  readonly root = new THREE.Group();
  readonly isKnown = true;
  readonly parts = 0;
  /** Where it was a frame ago. */
  readonly was: Pose = { x: 0, z: 0, facing: 0 };

  constructor(
    readonly id: string,
    readonly boat: Boat,
  ) {
    this.root.name = id;
    this.root.visible = false;
  }

  covers(): boolean {
    return false;
  }

  hitched(): Pose {
    return this.at;
  }

  put({ x, z, facing }: Pose, y: number): void {
    Object.assign(this.was, this.at);
    Object.assign(this.at, { x, z, facing });
    this.root.position.set(x, y, z);
    this.root.rotation.y = facing;
    this.root.updateMatrix();
  }
}

/**
 * What moves in Burnishaw, as the page has it: where everything is follows from the room's clock
 * (`packages/shared/src/harbour.ts`), so it is drawn where it is for everybody. Of the bridge and
 * the machines the room tells.
 */
export class HarbourShow {
  readonly group = new THREE.Group();
  readonly backs: readonly MovingBack[];
  private readonly railway: Railway;
  private readonly trains: { engine: THREE.Group; cars: MovingBack[] }[];
  private readonly lifts: { lift: HarbourLift; back: MovingBack }[];
  private readonly steam = new Steam(150, 0xfbf3e4);
  private readonly water = new Steam(130, 0xd9f4f6);
  private readonly crane = {
    top: new THREE.Group(),
    hook: new THREE.Group(),
    cable: new THREE.Group(),
    ship: new THREE.Group(),
  };
  private readonly leaves = [new THREE.Group(), new THREE.Group()] as const;
  private readonly ships: THREE.Group[] = [];
  private readonly cogs: THREE.Group[] = [];
  private readonly strings = new THREE.Group();
  private readonly parcels: {
    root: THREE.Group;
    from: THREE.Vector3;
    to: HarbourSpot;
    age: number;
  }[] = [];
  /** What the bridge is walked on while it is down: it stays where it is, and is never drawn. */
  private readonly sill: THREE.Mesh;
  private isBuilt = false;
  /** The room's clock less the page's own. */
  private offset: number | undefined;
  private bridge = { phase: 'down', since: 0 } as Extract<
    HarbourMessage,
    { type: 'now' }
  >['bridge'];
  private readonly until = new Map<MachineId, number>();
  private own: MovingBack | undefined;
  private isLeaving = false;
  private player: HarbourSpot = { x: Number.POSITIVE_INFINITY, z: 0 };
  private puffed = 0;
  private stood = new Set<string>();

  constructor(private readonly options: HarbourShowOptions) {
    const { rules, quay } = options;
    this.group.name = 'burnishaw';
    this.group.visible = false;
    this.railway = new Railway(rules.train);
    this.trains = Array.from({ length: rules.train.trains }, (_, train) => ({
      engine: new THREE.Group(),
      cars: Array.from(
        { length: rules.train.carriages },
        (_, carriage) => new MovingBack(carriageId(train, carriage), rules.train.body),
      ),
    }));
    this.lifts = rules.lifts.each.map((lift) => ({
      lift,
      back: new MovingBack(liftId(lift.id), rules.lifts.body),
    }));
    this.backs = [
      ...this.trains.flatMap(({ cars }) => cars),
      ...this.lifts.map(({ back }) => back),
    ];
    const { top, hook, cable, ship } = this.crane;
    this.sill = new THREE.Mesh(
      new THREE.BoxGeometry(rules.bridge.long, 0.1, rules.bridge.half * 2),
    );
    this.sill.position.set(rules.bridge.x, quay - 0.05, rules.bridge.z);
    this.sill.visible = false;
    this.sill.updateMatrixWorld(true);
    this.group.add(
      ...this.trains.map(({ engine }) => engine),
      ...this.backs.map(({ root }) => root),
      ...[top, hook, cable, ship, ...this.leaves, this.strings],
      ...[this.steam.mesh, this.water.mesh],
    );
  }

  /** The room's clock, in seconds. */
  private get clock(): number {
    return performance.now() / 1000 + (this.offset ?? 0);
  }

  private isAwake(id: MachineId): boolean {
    return (this.until.get(id) ?? 0) > this.clock;
  }

  // ------------------------------------------------------------ what the room says

  hear(message: HarbourMessage): void {
    const { rules, say, play, raise } = this.options;
    switch (message.type) {
      case 'now': {
        const offset = message.clock - performance.now() / 1000;
        // The word that came quickest tells the time.
        this.offset =
          this.offset === undefined || Math.abs(offset - this.offset) > 5
            ? offset
            : Math.max(offset, this.offset);
        const { phase, since } = message.bridge;
        if (phase !== this.bridge.phase) {
          const { x, z } = rules.bridge;
          if (phase === 'rings' && this.isNear(x, z, 60)) {
            play('bridgeBell', x, z);
            if (this.isNear(x, z, 16)) say('The bell of the Courtesy. It goes up in a moment.', 4);
          }
          if (phase === 'rises' || phase === 'lowers') play('steamSigh', x, z);
        }
        this.bridge = { phase, since };
        raise(rules.bridge.model, phase === 'up');
        this.until.clear();
        for (const { id } of rules.machines) {
          const until = message.machines[id];
          if (until !== undefined) this.until.set(id, until);
        }
        break;
      }
      case 'aboard': {
        this.isLeaving = false;
        const { x, z } = this.player;
        play('plankDown', x, z);
        say(
          message.id.startsWith('train')
            ? 'You are aboard. It goes all the way round, and calls at five stops.'
            : 'Hold the rail, if you like. It goes by itself.',
          5,
        );
        break;
      }
      case 'off': {
        this.isLeaving = false;
        const stop = rules.train.stops.find(({ id }) => id === message.at);
        if (stop) say(`You got off at ${stop.name}.`, 4);
        break;
      }
      case 'queued':
        this.isLeaving = message.on;
        break;
      case 'machine': {
        const machine = rules.machines.find(({ id }) => id === message.id);
        if (!machine || !this.isNear(machine.x, machine.z, 130)) break;
        play(message.awake ? 'greatLever' : 'steamSigh', machine.x, machine.z);
        say(message.awake ? machine.wakes : machine.sleeps, 6);
        break;
      }
      case 'refused': {
        const at = rules.machines.find(({ x, z, reach }) => this.isNear(x, z, reach + 1));
        say(message.problem === 'awake' ? (at?.awake ?? '') : PROBLEMS[message.problem], 4);
        break;
      }
      case 'parcel':
        this.drop(message);
        break;
    }
  }

  /** The connection is gone, and with it what the room knew. */
  clear(): void {
    this.offset = undefined;
    this.own = undefined;
    this.isLeaving = false;
    this.until.clear();
    this.bridge = { phase: 'down', since: 0 };
    this.options.raise(this.options.rules.bridge.model, false);
  }

  private isNear(x: number, z: number, reach: number): boolean {
    return Math.hypot(this.player.x - x, this.player.z - z) < reach;
  }

  // ------------------------------------------------------------ what there is to do

  /** Whether what a player is aboard of is one of these. */
  carries(ownerId: string | undefined): boolean {
    return ownerId !== undefined && this.backs.some(({ id }) => id === ownerId);
  }

  /** Nobody walks over the bridge unless it is down. */
  get isRaised(): boolean {
    return this.bridge.phase !== 'down' && this.bridge.phase !== 'rings';
  }

  /** What is walked on and comes and goes. */
  get deck(): readonly THREE.Object3D[] {
    return this.isRaised ? [] : [this.sill];
  }

  /** At a stop, by a lift or by one of the machines. */
  boardUse(x: number, z: number): (LineUse & { away: number }) | undefined {
    const { rules, ask, stopFishing } = this.options;
    const { clock } = this;
    const uses: (LineUse & { away: number; stands: boolean })[] = [];
    for (const { id, platform } of rules.train.stops) {
      const away = Math.hypot(platform.x - x, platform.z - z);
      if (away > rules.train.reach) continue;
      const next = this.railway.nextAt(clock, id);
      if (!next.stands && next.seconds > SPOKEN) continue;
      const label = next.stands ? 'Board the train' : `Train in ${Math.ceil(next.seconds)} s`;
      const use = () => {
        if (!next.stands) return this.options.say('It is on its way. One can hear it.', 3);
        stopFishing();
        ask({ type: 'train', stop: id });
      };
      uses.push({ label, away, stands: next.stands, use });
    }
    for (const lift of rules.lifts.each) {
      for (const end of ['low', 'high'] as const) {
        const away = Math.hypot(lift[end].x - x, lift[end].z - z);
        if (away > rules.lifts.reach) continue;
        const wait = Math.ceil(liftIn(rules.lifts, lift, clock, end));
        const words = end === 'low' ? 'Ride up' : 'Ride down';
        const use = () => {
          if (wait > 0) return this.options.say('It comes by itself. Have a look at the wheel.', 3);
          stopFishing();
          ask({ type: 'lift', lift: lift.id });
        };
        uses.push({ label: wait > 0 ? `Lift in ${wait} s` : words, away, stands: wait === 0, use });
      }
    }
    for (const { id, label, reach, ...at } of rules.machines) {
      const away = Math.hypot(at.x - x, at.z - z);
      if (away <= reach)
        uses.push({ label, away, stands: true, use: () => ask({ type: 'machine', id }) });
    }
    // Whatever stands there comes first, and the other is the second button.
    uses.sort((a, b) => Number(b.stands) - Number(a.stands) || a.away - b.away);
    const [first, second] = uses;
    if (!first) return undefined;
    const { label, away, use } = first;
    return { label, away, use, ...(second && { also: { label: second.label, use: second.use } }) };
  }

  /** On one: getting off. */
  use(ownerId: string): LineUse | undefined {
    const { ask, rules } = this.options;
    const off = () => ask({ type: 'off' });
    const lifted = this.lifts.find(({ back }) => back.id === ownerId);
    if (lifted) {
      const { at } = liftAt(rules.lifts, lifted.lift, this.clock);
      return at && { label: 'Step out', use: off };
    }
    const train = this.trains.findIndex(({ cars }) => cars.some(({ id }) => id === ownerId));
    if (train < 0) return undefined;
    const now = this.railway.train(this.clock, train);
    if (now.stop) return { label: 'Get off here', use: off };
    const next = rules.train.stops.find(({ id }) => id === now.next)?.name ?? '';
    return { label: this.isLeaving ? 'Stay on after all' : `Off at ${next}`, use: off };
  }

  /** Real lights: the hanging lamps while they are awake, and those of the trains. */
  get lamps(): readonly THREE.Vector3[] {
    if (!this.group.visible) return [];
    return [
      ...this.trains.flatMap(({ cars }) =>
        cars.map(({ at, root }) => new THREE.Vector3(at.x, root.position.y + 2.6, at.z)),
      ),
      ...(this.strings.visible
        ? this.options.strings.map(([x, y, z]) => new THREE.Vector3(x, y - 1, z))
        : []),
    ];
  }

  /** The files to have ready. */
  wanted(x: number, z: number): string[] {
    const { middle, hall } = this.options;
    const isBy = (spot: HarbourSpot, reach: number) => Math.hypot(spot.x - x, spot.z - z) < reach;
    return isBy(middle, SENT_WITHIN) || isBy(hall, HALL) ? [PACK] : [];
  }

  // ------------------------------------------------------------ drawing

  /** The strings of lamps come in the town's own file, which may arrive after the moving things. */
  private hang(): void {
    const { models, strings } = this.options;
    if (this.strings.children.length || !models.ready('burn-lights')) return;
    for (const [x, y, z, turn] of strings) {
      const root = models.spawn('burn-lights');
      root.position.set(x, y, z);
      root.rotation.y = (turn * Math.PI) / 180;
      this.strings.add(root);
    }
  }

  private build(): boolean {
    if (this.isBuilt) return true;
    const { models, rules, quay, cogs } = this.options;
    if (!models.holds(PACK)) return false;
    this.isBuilt = true;
    const { top, hook, cable, ship } = this.crane;
    top.add(models.spawn('burn-crane-top'));
    top.position.set(rules.crane.x, quay + TURNS, rules.crane.z);
    hook.add(models.spawn('burn-hook'));
    cable.add(models.spawn('burn-cable'));
    ship.add(models.spawn('burn-ship'));
    this.trains.forEach(({ engine, cars }, train) => {
      engine.add(models.spawn('burn-engine-small'));
      for (const { root } of cars) root.add(models.spawn('burn-carriage', train));
    });
    for (const { back } of this.lifts) back.root.add(models.spawn('burn-cage'));
    this.leaves.forEach((leaf, i) => {
      const side = i === 0 ? -1 : 1;
      leaf.add(models.spawn('burn-leaf'));
      leaf.position.set(rules.bridge.x + (side * rules.bridge.long) / 2, quay, rules.bridge.z);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = i === 0 ? 0 : Math.PI;
    });
    rules.airships.forEach((_, i) => {
      const root = models.spawn('burn-airship', i);
      this.ships.push(root);
      this.group.add(root);
    });
    for (const [x, y, z, turn, variant] of cogs) {
      const root = models.spawn('burn-cog', variant);
      root.position.set(x, y, z);
      root.rotation.order = 'YXZ';
      root.rotation.y = (turn * Math.PI) / 180;
      this.cogs.push(root);
      this.group.add(root);
    }
    return true;
  }

  /** An airship lets a parcel down where something of theirs floats. */
  private drop({ airship, x, z }: { airship: number; x: number; z: number }): void {
    const { rules, models, say } = this.options;
    const ship = rules.airships[airship];
    if (!ship) return;
    say('An airship dips over you, and lets something down on a small striped parachute.', 6);
    if (!this.isBuilt) return;
    const { x: fromX, y, z: fromZ } = airshipAt(ship, this.clock);
    const root = models.spawn('burn-parcel');
    this.parcels.push({ root, from: new THREE.Vector3(fromX, y - 4, fromZ), to: { x, z }, age: 0 });
    this.group.add(root);
  }

  /** Before anybody moves, for what is on them goes along. `aboard`: what the player is aboard of. */
  walk(aboard: string | undefined): void {
    this.own = this.backs.find(({ id }) => id === aboard);
    if (!this.group.visible && !this.own) return;
    const { rules } = this.options;
    const { clock, railway } = this;
    this.trains.forEach(({ engine, cars }, train) => {
      const { s } = railway.train(clock, train);
      cars.forEach((back, carriage) => {
        back.put(railway.pose(railway.carriage(s, carriage)), rules.train.y);
      });
      const { x, z, facing } = railway.pose(railway.carriage(s, -1), 1.4);
      engine.position.set(x, rules.train.y, z);
      engine.rotation.y = facing;
    });
    for (const { lift, back } of this.lifts) {
      const { up } = liftAt(rules.lifts, lift, clock);
      back.put(lift, rules.lifts.low + (rules.lifts.high - rules.lifts.low) * up);
    }
  }

  update(delta: number, seconds: number, player: { x: number; z: number }): void {
    const { rules, middle, hall } = this.options;
    this.player = { x: player.x, z: player.z };
    this.group.visible =
      this.offset !== undefined &&
      (this.isNear(middle.x, middle.z, DRAWN_WITHIN) || this.isNear(hall.x, hall.z, HALL)) &&
      this.build();
    if (!this.group.visible) return;
    const { clock } = this;
    const shows = (root: THREE.Object3D, reach = NEAR): boolean => {
      root.visible = this.isNear(root.position.x, root.position.z, reach);
      return root.visible;
    };

    // Grand Patience, and what hangs from it.
    const { top, hook, cable, ship } = this.crane;
    const now = craneAt(rules.crane, clock);
    const turn = (now.turn * Math.PI) / 180;
    top.rotation.y = turn;
    const [x, z] = [
      rules.crane.x + Math.sin(turn) * rules.crane.reach,
      rules.crane.z + Math.cos(turn) * rules.crane.reach,
    ];
    const hangs = now.hook + SLUNG;
    hook.position.set(x, hangs, z);
    hook.rotation.y = (now.ship.turn * Math.PI) / 180;
    cable.position.set(x, rules.crane.beam, z);
    cable.rotation.y = turn;
    cable.scale.y = Math.max(0.1, rules.crane.beam - hangs);
    const rocks = now.ship.on === 'water' ? Math.sin(seconds * 0.9) : 0;
    ship.position.set(now.ship.x, now.ship.y + rocks * 0.06, now.ship.z);
    ship.rotation.set(0, (now.ship.turn * Math.PI) / 180, rocks * 0.012);
    for (const root of [hook, cable, ship]) shows(root);
    // Water runs off her as she comes out.
    if (now.ship.on === 'hook' && now.ship.y > 0.2 && now.ship.y < 9 && Math.random() < delta * 9) {
      this.options.splash(
        now.ship.x + (Math.random() - 0.5) * 8,
        now.ship.z + (Math.random() - 0.5) * 6,
        3,
        0.6,
      );
    }

    // The trains, and the lifts.
    for (const { engine, cars } of this.trains) {
      shows(engine);
      for (const { root } of cars) shows(root);
    }
    for (const { back } of this.lifts) shows(back.root);
    this.tellStops();

    // The Courtesy.
    const up = raisedBy(rules.bridge, this.bridge.phase, clock - this.bridge.since) * LEAF;
    for (const leaf of this.leaves) if (shows(leaf)) leaf.rotation.z = up;

    // The airships.
    rules.airships.forEach((one, i) => {
      const root = this.ships[i];
      if (!root) return;
      const at = airshipAt(one, clock);
      root.position.set(at.x, at.y, at.z);
      root.rotation.y = at.facing;
      shows(root, NEAR + 10);
    });
    this.options.cogs.forEach(([, , , , , speed], i) => {
      const root = this.cogs[i];
      if (root && shows(root)) root.rotation.z = ((clock % 3600) * speed) % (Math.PI * 2);
    });
    this.strings.visible = this.isAwake('lamps');
    if (this.strings.visible) this.hang();
    this.fall(delta);
    this.breathe(delta, seconds);
  }

  private fall(delta: number): void {
    for (const parcel of [...this.parcels]) {
      const { root, from, to } = parcel;
      parcel.age += delta;
      const share = parcel.age / FALLS;
      if (share >= 1) {
        this.options.splash(to.x, to.z, 10, 1.6);
        root.removeFromParent();
        this.parcels.splice(this.parcels.indexOf(parcel), 1);
        continue;
      }
      root.position.set(
        from.x + (to.x - from.x) * share + Math.sin(parcel.age * 2) * 0.5 * (1 - share),
        from.y * (1 - share),
        from.z + (to.z - from.z) * share,
      );
      root.rotation.set(0, parcel.age * 0.5, Math.sin(parcel.age * 2.2) * 0.12);
    }
  }

  /** A whistle from a train that leaves a stop near by, and a sigh as one stands. */
  private tellStops(): void {
    const { rules, play } = this.options;
    this.trains.forEach((_, train) => {
      const { stop } = this.railway.train(this.clock, train);
      const key = `${train}`;
      const at = rules.train.stops.find(({ id }) => id === stop);
      if (at && !this.stood.has(key)) {
        this.stood.add(key);
        if (this.isNear(at.x, at.z, 34)) play('steamSigh', at.x, at.z);
      }
      if (stop || !this.stood.delete(key)) return;
      const { x, z } = this.railway.pose(this.railway.train(this.clock, train).s);
      if (this.isNear(x, z, 34)) play('trainWhistle', x, z);
    });
  }

  /** White steam from the engines and the stacks, the fountains, and the warm water. */
  private breathe(delta: number, seconds: number): void {
    this.puffed += delta;
    const { jets, stacks, outflow } = this.options;
    if (this.puffed > 0.22) {
      this.puffed = 0;
      for (const { engine } of this.trains) {
        if (!engine.visible) continue;
        const { x, y, z } = engine.position;
        const way = engine.rotation.y;
        this.steam.add({
          x: x + Math.sin(way) * STACK.ahead,
          y: y + STACK.up,
          z: z + Math.cos(way) * STACK.ahead,
          ...{ vx: 0.3, vy: 1.3, vz: -0.2, life: 2.2, from: 0.24, to: 0.8 },
        });
      }
      for (const [x, y, z] of stacks) {
        if (Math.random() > 0.3 || !this.isNear(x, z, NEAR)) continue;
        this.steam.add({ x, y, z, vx: 0.5, vy: 1, vz: -0.3, life: 4.5, from: 0.4, to: 1.4 });
      }
      const [valveX, valveY, valveZ] = this.options.valve;
      if (Math.random() < 0.4 && this.isNear(valveX, valveZ, HALL)) {
        const [x, y, z] = [valveX, valveY, valveZ];
        this.steam.add({ x, y, z, vx: 0.1, vy: 0.8, vz: 0, life: 2, from: 0.2, to: 0.7 });
      }
      if (this.isAwake('outflow') && this.isNear(outflow.x, outflow.z, NEAR)) {
        const [x, z] = [
          outflow.x + (Math.random() - 0.5) * 9,
          outflow.z + (Math.random() - 0.5) * 9,
        ];
        this.steam.add({ x, y: 0.2, z, vx: 0.2, vy: 0.7, vz: 0, life: 3, from: 0.3, to: 0.9 });
        this.options.ripple(x, z);
      }
      if (this.isAwake('fountains')) {
        for (const { x, y, z, up } of jets) {
          if (!this.isNear(x, z, NEAR)) continue;
          const sway = Math.sin(seconds * 1.4 + x) * 0.25;
          const high = up * (0.85 + 0.15 * Math.sin(seconds * 0.8 + z));
          this.water.add({
            x,
            y,
            z,
            vx: sway,
            vy: high,
            vz: -sway,
            life: 1.3,
            from: 0.26,
            to: 0.4,
          });
        }
      }
    }
    this.steam.update(delta);
    this.water.update(delta);
  }
}
