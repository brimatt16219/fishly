import {
  INSIDE_ROOMS,
  RAIN_IDS,
  type RainId,
  type RoomLook,
  SWELTER,
  TEMPLE,
  type TempleSpot,
} from '@fishly/content';
import {
  allBack,
  type TempleMessage,
  type TempleProblem,
  type TempleRequest,
} from '@fishly/shared';
import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { SwelterEffect } from '../audio/swelterRecipes';
import type { Sparks } from '../effects/Sparks';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { glows } from '../render/glow';
import type { TrapUse } from '../traps/TrapDesk';

const PACK = 'inside-swelter';
const OUTSIDE = 'islet-swelter-asking';
const YARD = 'islet-swelter-dry';
/** Things out of doors are looked after from this near. */
const NEAR = 45;
/** What moves in the rooms does so twelve times a second, as everything small does. */
const STEP = 1 / 12;

export interface TempleEvents {
  play: (effect: SwelterEffect, options?: { note?: number }) => void;
  playAt: (effect: SwelterEffect, x: number, z: number, size?: number) => void;
  say: (words: string) => void;
  /** Lines to be read in peace, on a panel. */
  read: (title: string, lines: readonly string[]) => void;
  ask: (request: TempleRequest) => void;
  isDone: (quest: string) => boolean;
}

export interface TempleFrame {
  delta: number;
  seconds: number;
  player: THREE.Vector3;
  camera: THREE.Camera;
  /** The room of an inside that the player is in, by its id. */
  room: string | undefined;
}

type Told<T extends TempleMessage['type']> = Extract<TempleMessage, { type: T }>;

const PROBLEMS: Record<TempleProblem, string> = {
  away: 'Go closer.',
  busy: 'Reel in first.',
  trading: 'Finish your trade first.',
  shut: 'It does not move. Some of its five fields are still dry.',
};
const colours = (...paints: Paint[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const LOUD = colours('sparkWhite', 'sunGold', 'tentOrange');
const DULL = colours('poolFilm', 'poolTurquoise', 'shoreBlueDark');
const FALLS = colours('sparkWhite', 'poolFilm');
const RIGHT = colours('sparkWhite', 'poolMint', 'poolTurquoise');
const WRONG = colours('sparkWhite', 'parasolRed', 'parasolDark');
const DUST = colours('sparkWhite', 'dustWhite', 'dustShade');

/** How the light of the cave is by what falls into it. */
const CAVE_LOOKS: Readonly<Record<RainId, Partial<RoomLook>>> = {
  drizzle: {},
  downpour: {
    light: { color: 0xa8b8f4, strength: 0.95 },
    soft: { above: 0x5a70c0, below: 0x283868, strength: 1.35 },
  },
  steam: {
    light: { color: 0xffd8c4, strength: 1 },
    soft: { above: 0xd89080, below: 0x683c3c, strength: 1.35 },
  },
  dew: {
    light: { color: 0xe8ffc4, strength: 1 },
    soft: { above: 0x98c070, below: 0x3c5c38, strength: 1.35 },
  },
  dry: {
    light: { color: 0xfff0d0, strength: 1.05 },
    soft: { above: 0xd0c098, below: 0x6c6048, strength: 1.35 },
  },
};
/** Which way each field of the wheel lies, in degrees, as its door does. */
const FIELDS: Readonly<Record<RainId, number>> = {
  drizzle: 270,
  downpour: 225,
  steam: 180,
  dew: 135,
  dry: 90,
};
const DEGREE = Math.PI / 180;

/** From one course of the shaft to the next, from one height of the raft to the next, and how high a figure is read. */
const COURSE = 0.94;
const RISE = 2.2;
const READ_AT = 0.95;
/** The web of the dew: how long half a thread is drawn, how far one hangs under the other, and the lean of one. */
const HALF = 0.8;
const UNDER = 0.6;
const LEAN = 0.24;
/** Seconds a drop takes along half a thread, and from one to the next. */
const RUNS = 0.7;
const DROPS = 0.3;

const spotOf = (room: string): { x: number; z: number; floor: number } => {
  const place = INSIDE_ROOMS.find((one) => one.room.id === room);
  if (!place) throw new Error(`No room ${room}`);
  return { x: place.sea.x, z: place.sea.z, floor: place.room.shape.floor };
};
const roomOf = (rain: RainId): string => TEMPLE.rains.find(({ id }) => id === rain)?.room ?? '';

/**
 * The temple of Swelter from inside, for this player: drops that make a stone ring,
 * walls that sink past a raft, writing in steam, drops that run together, and the wheel
 * in the hall. The room on the server decides all of it and tells it a piece at a time
 * (`apps/server/src/room/Temple.ts`); out of doors, what each rain has left.
 */
export class TempleShow {
  readonly group = new THREE.Group();
  back: readonly RainId[] = [];
  wheel: RainId | null = null;
  private readonly models: ModelLibrary;
  private readonly sparks: Sparks;
  private readonly events: TempleEvents;
  private readonly steam = new Steam(70, PALETTE.sparkWhite);
  private readonly rooms = new Map<string, THREE.Group>();
  private seconds = 0;
  private room: string | undefined;
  private heardRains = false;

  private stones: Told<'drizzle'> | undefined;
  private lights: THREE.InstancedMesh | undefined;
  private readonly flash = new Map<number, { until: number; loud: boolean }>();
  private nextStone = 0;
  private due = 0;
  private readonly landing: { stone: number; at: number }[] = [];

  private flood: Told<'downpour'> | undefined;
  private level = 0;
  private shaft: {
    side: THREE.Group;
    normal: THREE.Vector3;
    courses: THREE.Object3D[];
    plaques: { plaque: THREE.Object3D; figures: THREE.Object3D[] }[];
  }[] = [];
  /** Which figure was seen at each height, so that it is still there on the way past. */
  private readonly seen = new Map<number, number>();
  private struck: THREE.Mesh[] = [];

  private vents: Told<'steam'> | undefined;
  private plates: THREE.Object3D[][] = [];
  private dials: THREE.Object3D[][] = [];
  private readonly written: THREE.Object3D[] = [];

  private web: Told<'dew'> | undefined;
  private hook: THREE.Group | undefined;
  private threads: { bar: THREE.Mesh; lean: number }[] = [];
  private threadPaints: { white: THREE.Material; gold: THREE.Material } | undefined;
  private drop: THREE.Object3D | undefined;
  private run = { thread: 0, at: 0 };

  private damp: THREE.Mesh | undefined;
  private falls: { drop: THREE.Object3D; at: number } | undefined;
  private stillFor = 0;
  private readonly stood = new THREE.Vector3();

  private hand: THREE.Object3D | undefined;
  private doors: THREE.Object3D[] | undefined;
  private leaves: THREE.Object3D[] | undefined;
  private readonly toward = new THREE.Vector3();
  private readonly dummy = new THREE.Object3D();

  constructor(models: ModelLibrary, sparks: Sparks, events: TempleEvents) {
    this.models = models;
    this.sparks = sparks;
    this.events = events;
    this.group.name = 'temple';
    this.group.add(this.steam.mesh);
  }

  // ------------------------------------------------------------ what the room says

  hear(message: TempleMessage): void {
    const { events } = this;
    switch (message.type) {
      case 'rains': {
        const turned = this.heardRains && this.wheel !== null && message.wheel !== this.wheel;
        this.back = message.back;
        this.wheel = message.wheel;
        this.heardRains = true;
        if (turned) events.play('wheelTurns');
        return;
      }
      case 'drizzle':
        this.stones = message;
        if (message.rang) {
          events.play('stoneRings', { note: 0 });
          events.say('It rang. Listen which of them do, and begin again.');
        } else if (message.rows > 0) events.play('stoneDull', { note: message.rows });
        return;
      case 'downpour': {
        const before = this.flood;
        this.flood = message;
        if (message.mark !== null) this.seen.set(message.level, message.mark);
        if (before && before.level !== message.level) events.play('gutterRuns');
        if (message.wrong) this.burstAt(TEMPLE.downpour.chain, WRONG, 1.2);
        else if (before && message.struck.length > before.struck.length) {
          const at = TEMPLE.downpour.stones[message.struck.at(-1) ?? 0];
          if (at) this.burstAt(at, RIGHT, 0.7);
          events.play('stoneDull', { note: message.struck.length });
        }
        if (message.wrong) events.play('stoneRings', { note: 0 });
        return;
      }
      case 'steam':
        if (this.vents && this.vents.open.join() !== message.open.join()) events.play('ventSighs');
        else if (this.vents) events.play('stoneDull', { note: 2 });
        this.vents = message;
        return;
      case 'dew':
        if (this.web) events.play('threadTips');
        this.web = message;
        return;
      case 'back':
        this.isBack(message);
        return;
      case 'refused':
        events.say(PROBLEMS[message.problem]);
    }
  }

  private isBack({ rain, coins, xp }: Told<'back'>): void {
    const { events } = this;
    const found = TEMPLE.rains.find(({ id }) => id === rain);
    if (!found) return;
    events.play('rainBack');
    if (rain === 'dry') this.letFall();
    const got = `You got ${coins.toLocaleString('en-GB')} coins, ${xp.toLocaleString('en-GB')} XP.`;
    const all = allBack(this)
      ? ['All five are back. In the hall behind these rooms something heavy has begun to turn.']
      : [];
    events.read(`${found.name} is back`, [...found.reads, ...all, got]);
  }

  /** The connection is gone: whatever is told next is no news. */
  left(): void {
    this.heardRains = false;
    this.stones = undefined;
    this.flood = undefined;
    this.vents = undefined;
    this.web = undefined;
  }

  // ------------------------------------------------------------ what one can do

  /** What there is to put a hand on where the player stands. */
  use(x: number, z: number): TrapUse | undefined {
    const { ask } = this.events;
    const rain = TEMPLE.rains.find(({ room }) => room === this.room);
    if (this.room === 'round-hall') return this.useWheel(x, z);
    if (!rain || this.back.includes(rain.id)) return undefined;
    const nearest = (spots: readonly TempleSpot[]) => {
      let best: { at: number; away: number } | undefined;
      spots.forEach((spot, at) => {
        const away = Math.hypot(spot.x - x, spot.z - z);
        if (away <= TEMPLE.reach && away < (best?.away ?? Number.POSITIVE_INFINITY)) {
          best = { at, away };
        }
      });
      return best;
    };
    const hand = (
      type: 'stone' | 'vent' | 'dial' | 'thread',
      spots: readonly TempleSpot[],
      label: (at: number) => string,
    ): TrapUse | undefined => {
      const found = nearest(spots);
      return (
        found && {
          label: label(found.at),
          away: found.away,
          use: () => ask({ type, at: found.at }),
        }
      );
    };
    switch (rain.id) {
      case 'downpour': {
        const { chain, stones, marks } = TEMPLE.downpour;
        const away = Math.hypot(chain.x - x, chain.z - z);
        const level = this.flood?.level ?? 0;
        if (away <= TEMPLE.reach) {
          const up = { label: 'Pull: let it in', use: () => ask({ type: 'chain', up: true }) };
          const down = { label: 'Let it out', use: () => ask({ type: 'chain', up: false }) };
          if (level >= marks) return { ...down, away };
          return { ...up, away, ...(level > 0 && { also: down }) };
        }
        return hand('stone', stones, (at) => `Touch the ${TEMPLE.figures[at] ?? 'stone'}`);
      }
      case 'steam': {
        const dial = hand('dial', TEMPLE.steam.dials, () => 'Turn the dial');
        const vent = hand('vent', TEMPLE.steam.vents, (at) =>
          this.vents?.open[at] ? 'Shut the vent' : 'Open the vent',
        );
        return dial && (!vent || dial.away < vent.away) ? dial : vent;
      }
      case 'dew':
        return hand('thread', TEMPLE.dew.pegs, () => 'Tilt this thread');
      default:
        return undefined;
    }
  }

  private useWheel(x: number, z: number): TrapUse | undefined {
    const { wheel } = TEMPLE;
    const away = Math.hypot(wheel.x - x, wheel.z - z);
    if (away > wheel.reach) return undefined;
    const { ask, say } = this.events;
    if (!allBack(this)) {
      const left = RAIN_IDS.length - this.back.length;
      const words = `It gives a little, and stops. ${left} of its five fields ${left === 1 ? 'is' : 'are'} still dry.`;
      return { label: 'Try the wheel', away, use: () => say(words) };
    }
    const at = RAIN_IDS.indexOf(this.wheel ?? 'drizzle');
    const beside = (by: number) => {
      const rain = TEMPLE.rains[(at + by + RAIN_IDS.length) % RAIN_IDS.length];
      if (!rain) return undefined;
      return { label: `Turn it to ${rain.name}`, use: () => ask({ type: 'wheel', rain: rain.id }) };
    };
    const [next, before] = [beside(1), beside(-1)];
    return next && { ...next, away, ...(before && { also: before }) };
  }

  /** How the cave looks under what falls there now, over how it always does. */
  look(room: string): Partial<RoomLook> | undefined {
    return room === TEMPLE.cave ? CAVE_LOOKS[this.wheel ?? 'drizzle'] : undefined;
  }

  // ------------------------------------------------------------ the picture

  update(frame: TempleFrame): void {
    const { room, seconds, delta } = frame;
    this.seconds = seconds;
    if (room !== this.room) {
      this.room = room;
      this.level = 0;
      this.seen.clear();
      this.landing.length = 0;
      this.flash.clear();
      this.run = { thread: 0, at: seconds };
      this.stillFor = 0;
      // What the room has told of the one they are in now may have come before this.
      if (room !== roomOf('drizzle')) this.stones = undefined;
      if (room !== roomOf('downpour')) this.flood = undefined;
      if (room !== roomOf('steam')) this.vents = undefined;
      if (room !== roomOf('dew')) this.web = undefined;
    }
    const isIn = room === 'round-hall' || room === TEMPLE.cave;
    const rain = TEMPLE.rains.find((one) => one.room === room)?.id;
    if ((rain || isIn) && room && !this.rooms.has(room)) this.build(room);
    for (const [id, group] of this.rooms) group.visible = id === room;
    if (rain && this.rooms.has(room ?? '')) {
      if (rain === 'drizzle') this.drip(frame);
      if (rain === 'downpour') this.float(frame);
      if (rain === 'steam') this.blow(frame);
      if (rain === 'dew') this.weave(frame);
      if (rain === 'dry') this.wait(frame);
    }
    if (room === 'round-hall') this.turnHand(delta);
    if (room === TEMPLE.cave) this.pourIn(frame);
    if (room === undefined) this.outside(frame.player);
    this.steam.update(delta);
  }

  private build(room: string): void {
    if (!this.models.holds(PACK)) return;
    const { x, z, floor } = spotOf(room);
    const group = new THREE.Group();
    group.position.set(x, floor, z);
    if (room === roomOf('drizzle')) group.add(this.buildStones());
    if (room === roomOf('downpour')) this.buildShaft(group);
    if (room === roomOf('steam')) this.buildPlates(group);
    if (room === roomOf('dew')) this.buildWeb(group);
    if (room === roomOf('dry')) {
      this.damp = new THREE.Mesh(
        new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2),
        new THREE.MeshBasicNodeMaterial({ color: PALETTE.shoreTrunkDark }),
      );
      this.damp.position.y = 0.105;
      const drop = this.models.spawn('dew-drop');
      drop.visible = false;
      drop.scale.setScalar(1.5);
      this.falls = { drop, at: Number.NEGATIVE_INFINITY };
      group.add(this.damp, drop);
    }
    if (room === 'round-hall') {
      this.hand = this.models.spawn('wheel-hand');
      this.hand.position.y = 0.83;
      this.hand.rotation.y = FIELDS[this.wheel ?? 'drizzle'] * DEGREE;
      group.add(this.hand);
    }
    this.rooms.set(room, group);
    this.group.add(group);
  }

  private lit(paint: Paint, strength = 0.7): THREE.MeshBasicNodeMaterial {
    const material = new THREE.MeshBasicNodeMaterial({ color: PALETTE[paint] });
    const light = uniform(new THREE.Color(PALETTE[paint]).multiplyScalar(strength));
    glows(material, light as unknown as THREE.Node<'vec3'>);
    return material;
  }

  private burstAt({ x, z }: TempleSpot, ramp: THREE.Color[], up: number): void {
    const { floor } = spotOf(this.room ?? roomOf('downpour'));
    for (let i = this.sparks.howMany(9); i > 0; i--) {
      const a = Math.random() * Math.PI * 2;
      this.sparks.add({
        x: x + Math.cos(a) * 0.3,
        y: floor + up,
        z: z + Math.sin(a) * 0.3,
        vx: Math.cos(a) * 1.2,
        vy: 1.4 + Math.random(),
        vz: Math.sin(a) * 1.2,
        life: 0.7,
        gravity: 3,
        ramp,
        shapes: ['star', 'plus', 'dot'],
      });
    }
  }

  // ---- Drizzle: a drop falls on one stone after another, and some of them ring.

  private middleOf(stone: number): TempleSpot {
    const { first, columns, size } = TEMPLE.drizzle;
    return {
      x: first.x + (stone % columns) * size,
      z: first.z - Math.floor(stone / columns) * size,
    };
  }

  private buildStones(): THREE.InstancedMesh {
    const { columns, rows, size } = TEMPLE.drizzle;
    const side = size - 0.2;
    const mesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(side, 0.02, side),
      new THREE.MeshBasicNodeMaterial(),
      columns * rows,
    );
    mesh.frustumCulled = false;
    for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, DULL[2] ?? new THREE.Color());
    this.lights = mesh;
    return mesh;
  }

  private drip({ player }: TempleFrame): void {
    const { lights, stones, seconds } = this;
    const { columns, rows } = TEMPLE.drizzle;
    const { floor, x, z } = spotOf(roomOf('drizzle'));
    const isDone = this.back.includes('drizzle');
    if (stones && !isDone && seconds >= this.due) {
      this.due = seconds + 0.2;
      // On the row they stand on and the two before them, so that one can stop and listen.
      const from = Math.max(0, Math.min(rows - 1, stones.rows - 1));
      const span = Math.min(3, rows - from) * columns;
      // Scattered, and yet each once in a while.
      this.nextStone = (this.nextStone + 7) % span;
      const stone = from * columns + this.nextStone;
      const at = this.middleOf(stone);
      this.landing.push({ stone, at: seconds + 0.4 });
      this.sparks.add({
        x: at.x,
        y: floor + 2.6,
        z: at.z,
        vy: -6.4,
        life: 0.42,
        ramp: FALLS,
        shapes: ['pair'],
      });
    }
    while (this.landing[0] && this.landing[0].at <= seconds) {
      const { stone } = this.landing.shift() ?? { stone: 0 };
      const loud = this.stones?.rings[stone] === true;
      this.flash.set(stone, { until: seconds + (loud ? 0.7 : 0.45), loud });
      const at = this.middleOf(stone);
      const near = Math.hypot(at.x - player.x, at.z - player.z) < 4.2;
      if (near) this.events.playAt(loud ? 'stoneRings' : 'stoneDull', at.x, at.z);
      for (let i = this.sparks.howMany(loud ? 4 : 2); i > 0; i--) {
        this.sparks.add({
          x: at.x,
          y: floor + 0.12,
          z: at.z,
          vx: (Math.random() - 0.5) * 1.6,
          vy: loud ? 1.6 + Math.random() : 0.8,
          vz: (Math.random() - 0.5) * 1.6,
          life: loud ? 0.6 : 0.3,
          gravity: 4,
          ramp: loud ? LOUD : DULL,
          shapes: loud ? ['ring', 'star', 'plus'] : ['dot'],
        });
      }
    }
    if (!lights) return;
    for (let stone = 0; stone < lights.count; stone++) {
      const flash = this.flash.get(stone);
      const isLit = flash !== undefined && seconds < flash.until;
      const row = Math.floor(stone / columns);
      const isBehind = !isDone && this.stones?.rings[stone] === false && row < this.stones.rows;
      const { x: mx, z: mz } = this.middleOf(stone);
      this.dummy.position.set(mx - x, 0.045, mz - z);
      this.dummy.scale.setScalar(isLit || isBehind ? 1 : 0);
      this.dummy.updateMatrix();
      lights.setMatrixAt(stone, this.dummy.matrix);
      const paint = isLit ? (flash.loud ? LOUD[1] : DULL[2]) : RIGHT[2];
      if (paint) lights.setColorAt(stone, paint);
    }
    lights.instanceMatrix.needsUpdate = true;
    if (lights.instanceColor) lights.instanceColor.needsUpdate = true;
  }

  // ---- Downpour: the raft lies still, and the walls go down past it.

  private buildShaft(group: THREE.Group): void {
    const wall = 4.6;
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const side = new THREE.Group();
      side.rotation.y = angle;
      side.position.set(-Math.sin(angle) * wall, 0, -Math.cos(angle) * wall);
      const courses = Array.from({ length: 6 }, () => this.models.spawn('flood-course'));
      const plaques = Array.from({ length: TEMPLE.downpour.marks }, () => {
        const plaque = this.models.spawn('flood-plaque');
        plaque.position.x = 3;
        const figures = TEMPLE.figures.map((_, figure) => {
          const mark = this.models.spawn('figure-mark', figure);
          mark.rotation.x = Math.PI / 2;
          mark.position.set(0, 0.86, 0.16);
          mark.scale.setScalar(1.5);
          mark.visible = false;
          plaque.add(mark);
          return mark;
        });
        return { plaque, figures };
      });
      side.add(...courses, ...plaques.map(({ plaque }) => plaque));
      group.add(side);
      const normal = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle));
      this.shaft.push({ side, normal, courses, plaques });
    }
    const ring = new THREE.RingGeometry(0.6, 0.72, 16).rotateX(-Math.PI / 2);
    const { x, z } = spotOf(roomOf('downpour'));
    this.struck = TEMPLE.downpour.stones.map((spot) => {
      const mesh = new THREE.Mesh(ring, this.lit('poolMint'));
      mesh.position.set(spot.x - x, 0.06, spot.z - z);
      mesh.visible = false;
      group.add(mesh);
      return mesh;
    });
  }

  private float({ delta, camera }: TempleFrame): void {
    const wanted = this.flood?.level ?? this.level;
    // A height in a little over a second: one feels it, and never waits for it.
    const by = delta * 0.85;
    this.level += Math.max(-by, Math.min(by, wanted - this.level));
    const sunk = this.level * RISE;
    camera.getWorldDirection(this.toward);
    for (const { side, normal, courses, plaques } of this.shaft) {
      // A wall before the camera is left out, and what hangs on it with it.
      side.visible = normal.dot(this.toward) < -0.05;
      if (!side.visible) continue;
      courses.forEach((course, i) => {
        const whole = COURSE * courses.length;
        const y = (((i * COURSE - sunk) % whole) + whole) % whole;
        course.position.y = Math.round((y - 0.9) * 16) / 16;
        course.visible = y - 0.9 < 4.2;
      });
      plaques.forEach(({ plaque, figures }, i) => {
        const y = READ_AT + (i + 1) * RISE - sunk;
        plaque.position.y = Math.round(y * 16) / 16;
        plaque.visible = y < 2.7 && y > -1.9;
        const figure = this.seen.get(i + 1);
        figures.forEach((mark, one) => {
          mark.visible = one === figure;
        });
      });
    }
    this.struck.forEach((mesh, figure) => {
      mesh.visible = this.flood?.struck.includes(figure) === true;
    });
  }

  // ---- Steam: writing that shows for as long as steam lies on it.

  private buildPlates(group: THREE.Group): void {
    const { x, z } = spotOf(roomOf('steam'));
    const lay = (spot: TempleSpot, y: number, scale: number) => {
      const holder = new THREE.Group();
      holder.position.set(spot.x - x, y, spot.z - z);
      group.add(holder);
      this.written.push(holder);
      return TEMPLE.figures.map((_, figure) => {
        const mark = this.models.spawn('figure-mark', figure);
        mark.scale.setScalar(scale);
        mark.visible = false;
        holder.add(mark);
        return mark;
      });
    };
    this.plates = TEMPLE.steam.plates.map((spot) => lay(spot, 0.09, 1.6));
    this.dials = TEMPLE.steam.dials.map((spot) => lay(spot, 0.62, 1.25));
  }

  private blow({ seconds, camera }: TempleFrame): void {
    const { vents } = this;
    // Whichever way one looks, it is the right way up.
    camera.getWorldDirection(this.toward);
    const turn = Math.atan2(-this.toward.x, -this.toward.z);
    for (const holder of this.written) holder.rotation.y = turn;
    // Once it is done the picture stays as it was: the room says no more.
    this.plates.forEach((figures, i) => {
      figures.forEach((mark, figure) => {
        mark.visible = vents?.reads[i] === figure;
      });
    });
    this.dials.forEach((figures, i) => {
      figures.forEach((mark, figure) => {
        mark.visible = (vents?.dials[i] ?? 0) === figure;
      });
    });
    if (!vents || seconds < this.due) return;
    this.due = seconds + 0.14;
    const { floor } = spotOf(roomOf('steam'));
    const puff = ({ x, z }: TempleSpot, wide: number, thick: number): void => {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * wide;
      this.steam.add({
        x: x + Math.cos(a) * r,
        y: floor + 0.12,
        z: z + Math.sin(a) * r,
        vx: 0,
        vy: 0.35 + Math.random() * 0.3,
        vz: 0,
        life: 0.8 + thick * 0.5,
        from: 0.05,
        to: 0.1 + thick * 0.16,
      });
    };
    TEMPLE.steam.vents.forEach((vent, i) => {
      if (vents.open[i]) puff(vent, 0.4, 0.6);
    });
    TEMPLE.steam.plates.forEach((plate, i) => {
      const many = [vents.open[i], vents.open[(i + 1) % vents.open.length]].filter(Boolean).length;
      // A veil round the writing for one vent, and a cloud for two.
      if (many === 1 && Math.random() < 0.35) puff(plate, 1, 0.2);
      if (many === 2) for (let k = 0; k < 3; k++) puff(plate, 0.9, 1.5);
    });
  }

  // ---- Dew: a web that turns to whoever looks at it, and one drop that runs down it.

  private buildWeb(group: THREE.Group): void {
    const hook = new THREE.Group();
    // Two pixels thick, and lit: a thread as thin as one would be is not seen on a phone.
    const line = new THREE.BoxGeometry(HALF * 2, 0.1, 0.1);
    const knot = new THREE.BoxGeometry(0.17, 0.17, 0.17);
    const [white, gold, pink] = [
      this.lit('sparkWhite', 0.35),
      this.lit('sunGold', 0.8),
      this.lit('oddRose', 0.4),
    ];
    this.threadPaints = { white, gold };
    this.threads = TEMPLE.dew.pegs.map(() => {
      const bar = new THREE.Mesh(line, white);
      for (const end of [-1, 1]) {
        const bead = new THREE.Mesh(knot, pink);
        bead.position.x = end * HALF;
        bar.add(bead);
      }
      hook.add(bar);
      return { bar, lean: 0 };
    });
    this.drop = this.models.spawn('dew-drop');
    hook.add(this.drop);
    group.add(hook);
    this.hook = hook;
  }

  /** Where the middle of each thread hangs, so that whatever runs right ends over the bowl. */
  private hangs(): { x: number; y: number }[] {
    const ends = this.web?.hangs ?? [];
    const way = (end: 0 | 1): number => (end === 0 ? -HALF : HALF);
    let x = -ends.reduce((sum: number, end) => sum + way(end), 0);
    return ends.map((end, i) => {
      const at = { x, y: 4 - i * UNDER };
      x += way(end);
      return at;
    });
  }

  private weave({ delta, player, camera }: TempleFrame): void {
    const { hook, web, drop } = this;
    if (!hook || !drop) return;
    if (!web) {
      hook.visible = false;
      return;
    }
    hook.visible = true;
    camera.getWorldDirection(this.toward);
    hook.rotation.y = Math.atan2(-this.toward.x, -this.toward.z);
    const spots = this.hangs();
    this.threads.forEach((thread, i) => {
      const { x = 0, y = 0 } = spots[i] ?? {};
      const wanted = web.tilts[i] === 0 ? LEAN : -LEAN;
      const by = delta * 2.4;
      thread.lean += Math.max(-by, Math.min(by, wanted - thread.lean));
      thread.bar.position.set(x, y, 0);
      thread.bar.rotation.z = thread.lean;
      const peg = TEMPLE.dew.pegs[i];
      const isNear = peg && Math.hypot(peg.x - player.x, peg.z - player.z) <= TEMPLE.reach;
      // The one they have a hand on stands out.
      const { threadPaints } = this;
      if (threadPaints) thread.bar.material = isNear ? threadPaints.gold : threadPaints.white;
    });
    this.runDrop(drop, web, spots);
  }

  private runDrop(
    drop: THREE.Object3D,
    web: Told<'dew'>,
    spots: readonly { x: number; y: number }[],
  ): void {
    const since = this.seconds - this.run.at;
    const { thread } = this.run;
    const from = spots[thread];
    if (!from) {
      // Past the last of them: into the bowl.
      const last = spots.at(-1)?.y ?? 0;
      drop.position.set(0, last - 0.2 - since * 3, 0);
      drop.scale.setScalar(1.9);
      if (drop.position.y < 0.5) this.run = { thread: 0, at: this.seconds + 0.5 };
      return;
    }
    if (since < 0) {
      drop.visible = false;
      return;
    }
    drop.visible = true;
    drop.scale.setScalar(1.1 + thread * 0.22);
    const way = web.tilts[thread] === 0 ? -1 : 1;
    const gone = Math.min(1, since / RUNS);
    const x = from.x + way * HALF * gone * gone;
    drop.position.set(x, from.y + 0.2 - Math.abs(x - from.x) * LEAN, 0);
    if (since < RUNS) return;
    const falls = since - RUNS;
    if (web.tilts[thread] === web.hangs[thread]) {
      drop.position.y -= Math.min(1, falls / DROPS) * (UNDER * 0.7);
      if (falls >= DROPS) this.run = { thread: thread + 1, at: this.seconds };
      return;
    }
    // Nothing hangs under this end. It goes all the way down.
    drop.position.y -= falls * falls * 6;
    if (drop.position.y > 0.1) return;
    drop.visible = false;
    const { x: rx, z: rz } = spotOf(roomOf('dew'));
    this.events.playAt('stoneDull', rx, rz);
    this.run = { thread: 0, at: this.seconds + 0.6 };
  }

  // ---- Dry: nothing happens.

  private wait({ delta, player }: TempleFrame): void {
    const { damp, falls, seconds } = this;
    if (!damp || !falls) return;
    const { x, z, reach, seconds: whole } = TEMPLE.dry;
    const moved = Math.hypot(player.x - this.stood.x, player.z - this.stood.z) > 0.03;
    this.stood.copy(player);
    const isThere = Math.hypot(player.x - x, player.z - z) <= reach;
    this.stillFor =
      moved || !isThere ? Math.max(0, this.stillFor - delta * 30) : this.stillFor + delta;
    const isDone = this.back.includes('dry');
    // A damp spot between the feet, by whole pixels: the only thing in here that grows.
    const share = isDone ? 1 : Math.min(1, this.stillFor / whole);
    damp.visible = share > 0.08;
    damp.scale.setScalar(Math.max(0.01, Math.round(share * 0.72 * 16) / 16));
    if (moved && isThere && seconds >= this.due) {
      this.due = seconds + 0.12;
      const { floor } = spotOf(roomOf('dry'));
      this.sparks.add({
        x: player.x + (Math.random() - 0.5) * 0.5,
        y: floor + 0.1,
        z: player.z + (Math.random() - 0.5) * 0.5,
        vy: 0.5,
        life: 0.9,
        drag: 0.6,
        ramp: DUST,
        shapes: ['pair', 'dot'],
      });
    }
    const since = seconds - falls.at;
    falls.drop.visible = since < 0.7;
    falls.drop.position.set(0, 3.2 - since * since * 6.2, 0);
  }

  private letFall(): void {
    if (this.falls) this.falls.at = this.seconds;
    this.burstAt(TEMPLE.dry, RIGHT, 0.2);
  }

  // ---- The wheel, and what falls in the cave.

  private turnHand(delta: number): void {
    const { hand } = this;
    if (!hand) return;
    const wanted = FIELDS[this.wheel ?? 'drizzle'] * DEGREE;
    const off = Math.atan2(Math.sin(wanted - hand.rotation.y), Math.cos(wanted - hand.rotation.y));
    const by = delta * 2.2;
    hand.rotation.y += Math.max(-by, Math.min(by, off));
  }

  private pourIn({ seconds }: TempleFrame): void {
    if (seconds < this.due) return;
    this.due = seconds + STEP;
    const { x, z, floor } = spotOf(TEMPLE.cave);
    const rain = this.wheel ?? 'drizzle';
    const fall = (wide: number, vy: number, ramp: THREE.Color[], shape: 'dot' | 'pair' | 'star') =>
      this.sparks.add({
        x: x + (Math.random() - 0.5) * wide,
        y: floor + 3.4,
        z: z - 1.2 + (Math.random() - 0.5) * wide * 0.7,
        vy,
        life: 3.5 / Math.abs(vy),
        ramp,
        shapes: [shape],
      });
    if (rain === 'drizzle') fall(4.4, -4, FALLS, 'dot');
    if (rain === 'downpour')
      for (let i = this.sparks.howMany(4); i > 0; i--) fall(3, -8, DULL, 'pair');
    if (rain === 'dew' && Math.random() < 0.08) fall(1.6, -2.2, RIGHT, 'star');
    if (rain === 'steam' && Math.random() < 0.6) {
      this.steam.add({
        x: x + (Math.random() - 0.5) * 5,
        y: floor - 0.15,
        z: z - 1.2 + (Math.random() - 0.5) * 3.4,
        vx: 0.05,
        vy: 0.45,
        vz: 0,
        life: 2.2,
        from: 0.06,
        to: 0.3,
      });
    }
  }

  // ---- Out of doors: a cup that runs over at each door, and the shoot in the Dry Yard.

  private outside(player: THREE.Vector3): void {
    const { temple } = SWELTER;
    const byDoors = Math.hypot(player.x - temple.x, player.z - temple.head) < NEAR;
    if (byDoors && !this.doors && this.models.holds(OUTSIDE)) {
      this.doors = RAIN_IDS.map((_, i) => {
        const cup = this.models.spawn('door-rain', i);
        const door = temple.doors[i] ?? { x: 0, z: 0 };
        cup.position.set(door.x + 1.5, temple.floor, temple.head + 0.5);
        this.group.add(cup);
        return cup;
      });
    }
    this.doors?.forEach((cup, i) => {
      cup.visible = byDoors && this.back.includes(RAIN_IDS[i] ?? 'dry');
    });
    const { shoot } = TEMPLE;
    const byShoot = Math.hypot(player.x - shoot.x, player.z - shoot.z) < NEAR;
    if (byShoot && !this.leaves && this.models.holds(YARD)) {
      const most = RAIN_IDS.length + shoot.quests.length;
      this.leaves = Array.from({ length: most + 1 }, (_, i) => {
        const leaf = this.models.spawn(i === most ? 'shoot-bloom' : 'shoot-leaf');
        leaf.position.set(shoot.x + 0.04, shoot.y + 0.6 + i * 0.2, shoot.z);
        leaf.rotation.y = i * 2.4;
        if (i < most) leaf.scale.setScalar(1.15 - i * 0.05);
        this.group.add(leaf);
        return leaf;
      });
    }
    if (!this.leaves) return;
    const grown = this.back.length + shoot.quests.filter((id) => this.events.isDone(id)).length;
    const most = this.leaves.length - 1;
    this.leaves.forEach((leaf, i) => {
      leaf.visible = byShoot && (i < most ? i < grown : grown >= most);
    });
  }
}
