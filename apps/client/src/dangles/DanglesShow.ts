import type { DangleBridge, DangleId, DangleIsle, DanglesRules, RoomLook } from '@fishly/content';
import { ISLETS } from '@fishly/content/lanternquay';
import {
  bridgesHeld,
  type DanglesMessage,
  type DanglesRequest,
  dangleIsle,
  type Hangs,
  hungAt,
  isleAt,
  isTimely,
  pondAt,
  postAt,
  swingOf,
  type Tugged,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { DanglesEffect } from '../audio/danglesRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { boxPaint, painted } from '../placetest/boxes';
import type { LampSpot } from '../sky/lamps';
import type { TrapUse } from '../traps/TrapDesk';
import { createRandom } from '../util/random';
import { moveLava } from '../water/level';
import { buildPools } from '../water/Pools';
import { LooseLine } from './LooseLine';
import { SeaBelow } from './SeaBelow';

/** The rim of an isle by the height it hangs at, the lowest first. */
const RIMS: readonly Paint[] = ['coralLavender', 'sunGold', 'paintWhite'];
const RIM_WORDS = ['violet', 'yellow', 'white'];
const PACKS = ['inside-dangles', 'islet-the-dangles'] as const;
/** How far up a line is drawn, in metres over its isle. */
const LINE = 72;
/** Pieces of a fall, and steps a second in which its water runs. */
const DROPS = 14;
const RUNS = 9;
const WATER: readonly Paint[] = ['choirFoam', 'spongeGlass', 'poolFilm'];
/** How far the weight at a post swings away from its plate, in metres, and how high it hangs. */
const SWINGS_OUT = 2.6;
const HANGS_AT = 2.6;
/** One pixel of the picture, in metres. */
const PIXEL = 1 / 16;
const snap = (metres: number): number => Math.round(metres / PIXEL) * PIXEL;

export interface DanglesEvents {
  say: (words: string, lasts?: number) => void;
  play: (effect: DanglesEffect | 'tug' | 'click-slow') => void;
  playAt: (effect: DanglesEffect, x: number, z: number) => void;
  ask: (request: DanglesRequest) => void;
  shake: (pixels: number, lasts: number) => void;
  darken: (seconds: number) => void;
  /** Whether a quest of the player's asks for a bait on the loose line. */
  wantsBait: () => boolean;
  ownId: () => string | undefined;
  /** Makes what draws a thing, before it is shown (`PixelPipeline.prepare`). */
  prepare: (thing: THREE.Object3D) => Promise<void>;
}

export interface DanglesFrame {
  /** The page's clock in seconds, and how much of the night there is. */
  seconds: number;
  dark: number;
  player: THREE.Vector3;
  /** The room of the Dangles that the player is in, if they are in one. */
  room: string | undefined;
  /** The sea of clouds has come up round them: they are out on it in a punt. */
  isCloudUp: boolean;
}

interface Lift {
  isle: DangleIsle;
  /** Everything that goes up and down, its own height at 0. */
  root: THREE.Group;
  ground: THREE.Object3D;
  rims: THREE.Mesh[];
  lamps: { spot: LampSpot; y: number }[];
  weight?: THREE.Group;
  /** Lit as a tug would be in time, and one for every good one so far. */
  cue?: THREE.Mesh;
  count: THREE.Mesh[];
}

interface Span {
  bridge: DangleBridge;
  whole: THREE.Object3D;
  /** What hangs at either end while it does not hold, with what stands across the gate. */
  halves: { isle: DangleId; root: THREE.Group }[];
}

interface Fall {
  from: DangleId;
  to: DangleId;
  start: THREE.Vector2;
  into: THREE.Vector2;
  drops: THREE.Mesh[];
  fish: THREE.Mesh;
}

const up = new THREE.Vector3(0, 1, 0);

/** One plain box of a colour, in the middle of itself. */
function block(paint: Paint, size: readonly [number, number, number]): THREE.Mesh {
  return new THREE.Mesh(painted(new THREE.BoxGeometry(...size), PALETTE[paint]), boxPaint());
}

/** A band round an isle, just below its edge. */
function band(outline: DangleIsle['outline'], mid: { x: number; z: number }, paint: Paint) {
  const corners: number[] = [];
  const out = outline.map(([x, z]) => [
    mid.x + (x - mid.x) * 1.006,
    mid.z + (z - mid.z) * 1.006,
  ]) as [number, number][];
  out.forEach(([ax, az], i) => {
    const [bx, bz] = out[(i + 1) % out.length] ?? [ax, az];
    corners.push(ax, -0.5, az, bx, -0.5, bz, bx, -0.04, bz);
    corners.push(ax, -0.5, az, bx, -0.04, bz, ax, -0.04, az);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
  const material = new THREE.MeshBasicNodeMaterial();
  material.color.set(PALETTE[paint]);
  material.side = THREE.DoubleSide;
  material.fog = false;
  return new THREE.Mesh(geometry, material);
}

/**
 * The Dangles above, as far as anything there moves: three isles with all that stands on
 * them, the bridges between them, the lines they hang on, the water that falls from one into
 * the pond of another, and the sea far below. How high each hangs is the room's to say
 * (`packages/shared/src/dangles.ts`); here it is drawn, by the room's clock.
 */
export class DanglesShow {
  readonly group = new THREE.Group();
  /** The lamps on the isles that move. */
  readonly lamps: LampSpot[] = [];
  private readonly lifts: Lift[] = [];
  private readonly spans: Span[] = [];
  private readonly falls: Fall[] = [];
  private readonly shades: { isle: DangleIsle; line: THREE.Mesh }[] = [];
  private readonly below = new SeaBelow();
  private readonly loose: LooseLine;
  /** The bank of cloud at the jetty, which is one with the rest while that is up. */
  private readonly bank = new THREE.Group();
  private hangs: Hangs = {};
  private tugged: Tugged = {};
  /** What to add to the page's clock for the room's. */
  private ahead: number | undefined;
  private rungAt: number | undefined;
  private isWithin = false;
  private twitched = 0;
  private isBuilt = false;
  private isReady = false;
  private wasRoom: string | undefined;
  private held = new Set<string>();
  private told = new Map<DangleId, number>();
  private at = { x: 0, z: 0 };
  private missedAt = -9;

  constructor(
    private readonly rules: DanglesRules,
    private readonly models: ModelLibrary,
    private readonly events: DanglesEvents,
  ) {
    this.group.name = 'dangles';
    this.group.visible = false;
    this.below.group.position.set(rules.at.x, 0, rules.at.z);
    this.group.add(this.below.group);
    this.loose = new LooseLine(rules, rules.lowest, events);
    this.group.add(this.loose.group, this.bank);
    // A bobber in a pond goes up and down with its isle.
    moveLava((_, x, z) => {
      const isle = this.group.visible ? pondAt(rules, x, z) : undefined;
      if (!isle?.post || !isle.pond) return undefined;
      return this.topOf(isle.id) - 0.25;
    });
  }

  /** The room's clock, in seconds. */
  get now(): number {
    return performance.now() / 1000 + (this.ahead ?? 0);
  }

  /** The bridges that hold, for the map the player walks by. */
  get level(): string[] {
    return bridgesHeld(this.rules, this.hangs, this.now);
  }

  /** What feet can stand on that comes and goes. */
  get deck(): readonly THREE.Object3D[] {
    if (!this.group.visible) return [];
    const { x, z } = this.at;
    // Only what is near: they are felt for every frame.
    return [
      ...this.lifts
        .filter(({ isle }) => Math.hypot(isle.x - x, isle.z - z) < isle.radius + 3)
        .map(({ ground }) => ground),
      ...this.spans
        .filter(({ bridge, whole }) => whole.visible && Math.hypot(bridge.x - x, bridge.z - z) < 7)
        .map(({ whole }) => whole),
    ];
  }

  private topOf(id: DangleId): number {
    const { rules } = this;
    return rules.lowest + hungAt(rules, this.hangs, id, this.now).height * rules.height;
  }

  // ------------------------------------------------------------ what the room says

  hear(message: DanglesMessage): void {
    if ('now' in message) {
      // The least that a message was ever under way is the nearest to none.
      const ahead = message.now - performance.now() / 1000;
      this.ahead = this.ahead === undefined ? ahead : Math.max(this.ahead, ahead);
    }
    const { events, rules } = this;
    if (message.type === 'view') {
      this.hangs = message.hangs;
      this.tugged = message.tugged;
      this.tell();
    } else if (message.type === 'ride') {
      if (this.rungAt !== message.at) this.twitched = 0;
      this.rungAt = message.at;
    } else if (message.type === 'bait') {
      this.loose.hear(message.news, this.now);
    } else if (message.type === 'caught') {
      this.rungAt = undefined;
      events.say('Something lifted you out of the sea. Two people are clapping.', 7);
    } else if (this.group.visible) {
      const isOwn = message.id === events.ownId();
      const post = dangleIsle(rules, message.isle)?.post;
      if (message.good) {
        if (isOwn) events.play('tug');
        else if (post) events.playAt('lineTugs', post.x, post.z);
      } else if (isOwn) {
        events.play('click-slow');
        // Once is enough to say it.
        if (this.now - this.missedAt > 8) events.say('Tug as the weight meets the gold plate.', 4);
        this.missedAt = this.now;
      }
    }
  }

  /** Words for whoever stands on an isle, or beside it, of what it is about to do. */
  private tell(): void {
    const { rules, events } = this;
    for (const { id, name, x, z, radius, post } of rules.isles) {
      const hang = this.hangs[id];
      if (!post || !hang) {
        this.told.delete(id);
        continue;
      }
      const isNews = hang.from !== hang.to && this.told.get(id) !== hang.to;
      if (!isNews || !this.group.visible || this.now > hang.at + 1) continue;
      this.told.set(id, hang.to);
      const isNear = Math.hypot(this.at.x - x, this.at.z - z) < radius + 12;
      if (!isNear) continue;
      const colour = RIM_WORDS[hang.to] ?? 'white';
      const called = name.charAt(0).toUpperCase() + name.slice(1);
      events.play('cloudStirs');
      events.say(
        hang.to > hang.from
          ? `A bite! ${called} goes up to where the rims are ${colour}. Mind the bridges.`
          : `The cloud loses interest. In a moment ${name} comes down to ${colour}. Mind the bridges.`,
        6,
      );
    }
  }

  // ------------------------------------------------------------ what the player does

  /** The button at a post. */
  use(x: number, z: number): TrapUse | undefined {
    if (!this.group.visible) return undefined;
    const isle = postAt(this.rules, x, z);
    if (!isle?.post) return this.loose.use(x, z);
    const { height, isStill } = hungAt(this.rules, this.hangs, isle.id, this.now);
    if (!isStill || height >= this.rules.heights) return undefined;
    return {
      label: 'Tug the line',
      away: Math.hypot(isle.post.x - x, isle.post.z - z),
      use: () => this.events.ask({ type: 'tug', at: this.now }),
    };
  }

  /** On the way up: there is nothing to press until one is there. */
  get isRiding(): boolean {
    return this.isWithin && this.rungAt !== undefined;
  }

  /** How the bobber looks from within while something pulls at it: the windows go under. */
  look(room: string): Partial<RoomLook> | undefined {
    if (room !== this.rules.bobber || this.rungAt === undefined) return undefined;
    const { under, seconds } = this.rules.ride;
    const gone = this.now - this.rungAt;
    if (gone < under || gone > seconds + 1) return undefined;
    // First the dark of the sea, then the white of a cloud.
    const isCloud = gone > seconds - 2.4;
    return {
      light: { color: isCloud ? 0xffffff : 0x4c7cc0, strength: isCloud ? 1.7 : 0.5 },
      soft: isCloud
        ? { above: 0xf4f8ff, below: 0xb4c5e8, strength: 1.8 }
        : { above: 0x34609c, below: 0x182c54, strength: 0.9 },
      dark: isCloud ? 0xdce6f8 : 0x0c1c40,
      motes: [
        {
          shape: isCloud ? 'dot' : 'ring',
          colors: isCloud ? [0xffffff, 0xe0e9f9] : [0xc4ecff, 0x6cb4e0, 0x2c5c98],
          every: 14,
          rise: isCloud ? -7 : 6,
        },
      ],
    };
  }

  /** The ride: twice it twitches, then everything goes down, and then up. */
  private rides(isInside: boolean): void {
    if (this.rungAt === undefined) return;
    const { twitches, under, seconds } = this.rules.ride;
    const gone = this.now - this.rungAt;
    if (gone > seconds + 2) {
      this.rungAt = undefined;
      return;
    }
    const beats = [...twitches, under, seconds - 2.4, seconds - 0.5];
    while (this.twitched < beats.length && gone >= (beats[this.twitched] ?? 0)) {
      const beat = this.twitched++;
      if (!isInside || gone > (beats[beat] ?? 0) + 1) continue;
      const { events } = this;
      if (beat < 2) {
        events.play('bobberTwitches');
        events.shake(beat + 1, 0.25);
        events.say(
          beat === 0 ? 'The bobber twitches.' : 'It twitches again. Hold on to something.',
          3,
        );
      } else if (beat === 2) {
        events.play('bobberUnder');
        events.shake(2, 0.9);
        events.say('Under! It pulls, and it is not down that it pulls.', 5);
      } else if (beat === 3) events.play('cloudStirs');
      else events.darken(0.9);
    }
  }

  /** How far under the water the bobber on the sea is now, in metres: for whoever is outside. */
  get dip(): number {
    if (this.rungAt === undefined) return 0;
    const { twitches, under, seconds } = this.rules.ride;
    const gone = this.now - this.rungAt;
    if (gone < 0 || gone > seconds + 4) return 0;
    for (const at of twitches) {
      const share = (gone - at) / 0.6;
      if (share > 0 && share < 1) return snap(Math.sin(share * Math.PI) * 0.9);
    }
    if (gone < under) return 0;
    const share = gone < seconds ? (gone - under) / 1.2 : 1 - (gone - seconds) / 1.4;
    return snap(Math.min(1, Math.max(0, share)) * 9.5);
  }

  // ------------------------------------------------------------ every frame

  update(frame: DanglesFrame): void {
    const { rules } = this;
    const { player, room } = frame;
    this.at = { x: player.x, z: player.z };
    this.isWithin = room === rules.bobber;
    this.rides(this.isWithin);
    // Put together on the way up, so that nobody waits for it once they are there.
    if (room === rules.bobber || room === rules.room) this.build();
    this.group.visible = room === rules.room && this.isReady;
    if (!this.group.visible) {
      this.wasRoom = room;
      for (const { lamps } of this.lifts) for (const { spot } of lamps) spot.y = -50;
      return;
    }
    this.below.update(frame.seconds, frame.dark);
    this.loose.update(this.now);
    this.bank.visible = !frame.isCloudUp;
    const isNew = this.wasRoom !== room;
    this.wasRoom = room;
    this.lift(player, isNew);
    this.fold();
    this.pour();
    this.hang();
  }

  /** Every isle to its height, a pixel at a time, and whoever stands on it with it. */
  private lift(player: THREE.Vector3, isNew: boolean): void {
    const { rules } = this;
    const now = this.now;
    for (const lift of this.lifts) {
      const { isle, root, rims, lamps } = lift;
      const y = snap(this.topOf(isle.id));
      const by = y - root.position.y;
      if (by !== 0) {
        root.position.y = y;
        root.updateMatrixWorld(true);
        const isOn = isleAt(rules, player.x, player.z)?.id === isle.id;
        // More than a step is a jump that nobody rides.
        if (isOn && !isNew && Math.abs(by) < 1) player.y += by;
      }
      const height = Math.round(hungAt(rules, this.hangs, isle.id, now).height);
      rims.forEach((rim, i) => {
        rim.visible = i === height;
      });
      for (const { spot, y: over } of lamps) spot.y = y + over;
      this.swing(lift, now);
    }
  }

  /** The weight at the end of the line, which meets its plate once in every swing. */
  private swing({ isle, weight, cue, count }: Lift, now: number): void {
    if (!weight || !cue) return;
    const { rules } = this;
    const { height, isStill } = hungAt(rules, this.hangs, isle.id, now);
    const share = (1 - Math.cos(swingOf(rules, now) * Math.PI * 2)) / 2;
    const isFree = isStill && height < rules.heights;
    // To the right as the first camera has it, and up a little as it goes.
    const out = isFree ? 0.5 + share * SWINGS_OUT : 1.2;
    const [x, y] = [
      snap(out * Math.SQRT1_2),
      snap(HANGS_AT + (isFree ? share * share * 0.7 : 0.5)),
    ];
    weight.position.set((isle.post?.x ?? 0) + x, y, (isle.post?.z ?? 0) - x);
    cue.visible = isFree && isTimely(rules, now);
    const good = this.tugged[isle.id]?.count ?? 0;
    count.forEach((light, i) => {
      light.visible = i < good;
    });
  }

  private fold(): void {
    const held = new Set(this.level);
    for (const { bridge, whole, halves } of this.spans) {
      const holds = held.has(bridge.id);
      whole.visible = holds;
      if (holds) whole.position.y = snap(this.topOf(bridge.a));
      whole.updateMatrixWorld();
      for (const { isle, root } of halves) {
        root.visible = !holds;
        root.position.y = snap(this.topOf(isle));
      }
      if (this.held.has(bridge.id) !== holds) {
        this.events.playAt(holds ? 'bridgeHolds' : 'bridgeFolds', bridge.x, bridge.z);
      }
    }
    this.held = held;
  }

  /** The water: into the pond of a lower isle, or off the end of the gutter into the cloud. */
  private pour(): void {
    const now = this.now;
    const step = Math.floor(now * RUNS);
    for (const { from, to, start, into, drops, fish } of this.falls) {
      const [y0, y1] = [this.topOf(from) - 0.1, this.topOf(to) - 0.2];
      const reaches = y0 > y1 + this.rules.height / 2;
      const place = (share: number, out: THREE.Vector3): THREE.Vector3 =>
        reaches
          ? out.set(
              start.x + (into.x - start.x) * share,
              y0 + (y1 - y0) * share * share + Math.sin(share * Math.PI) * 0.7,
              start.y + (into.y - start.y) * share,
            )
          : out.set(
              start.x + (into.x - start.x) * share * 0.1,
              y0 - share * share * (y0 - SeaBelow.cloudY),
              start.y + (into.y - start.y) * share * 0.1,
            );
      const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
      drops.forEach((drop, i) => {
        const piece = Math.floor(i / WATER.length);
        // Three of each piece, one for each shade, of which one shows.
        drop.visible = (((piece - step) % 3) + 3) % 3 === i % WATER.length;
        if (!drop.visible) return;
        place(piece / DROPS, a);
        place((piece + 1) / DROPS, b);
        drop.position.copy(a).add(b).multiplyScalar(0.5);
        drop.scale.set(reaches ? 1 : 0.5, a.distanceTo(b) + 0.06, 1);
        drop.quaternion.setFromUnitVectors(up, b.sub(a).normalize());
      });
      // Now and then a fish goes with it.
      const goes = (now % 5) / 1.1;
      fish.visible = reaches && goes < 1;
      if (fish.visible) {
        place(goes, fish.position);
        fish.position.set(
          snap(fish.position.x),
          snap(fish.position.y) + 0.2,
          snap(fish.position.z),
        );
        fish.rotation.y = (Math.floor(now * 8) % 8) * (Math.PI / 4);
      }
    }
  }

  /** The lines, each a little out of true, and the more the more it is tugged at. */
  private hang(): void {
    const now = this.now;
    for (const { isle, line } of this.shades) {
      const isTugged = this.tugged[isle.id] !== undefined;
      const sway = Math.sin(swingOf(this.rules, now) * Math.PI * 2) * (isTugged ? 0.03 : 0.008);
      line.position.y = this.topOf(isle.id);
      // In few steps, so that its edge does not crawl.
      line.rotation.z = Math.round(sway / 0.004) * 0.004;
    }
  }

  // ------------------------------------------------------------ building

  private build(): void {
    if (this.isBuilt) return;
    const missing = PACKS.filter((pack) => !this.models.holds(pack));
    for (const pack of missing) this.models.fetch(pack);
    if (missing.length > 0) return;
    this.isBuilt = true;
    const islet = ISLETS.find(({ id }) => id === this.rules.room);
    if (!islet) return;
    for (const isle of this.rules.isles) {
      const rest = this.rules.lowest + isle.rest * this.rules.height;
      const pool = islet.pools?.filter(({ habitat }) => habitat === isle.pond?.habitat) ?? [];
      const line = block(isle.id === 'loose' ? 'moonWhite' : 'paintWhite', [0.24, LINE, 0.24]);
      line.geometry.translate(0, LINE / 2 + (isle.id === 'first' ? 12.6 : 0), 0);
      line.position.set(isle.x, rest, isle.z);
      this.group.add(line);
      this.shades.push({ isle, line });
      this.shade(isle);
      if (isle.id === 'loose') this.puffs(isle);
      const lift = islet.lifts?.find(({ id }) => id === isle.id);
      const basin = new THREE.Group();
      const steps = buildPools(isle.id === 'loose' ? [] : pool, []);
      let step = steps.next();
      while (!step.done) step = steps.next();
      basin.add(step.value);
      if (!lift) {
        // The rim of one that never moves says how high the others have to hang.
        const rim = band(isle.outline, isle, RIMS[isle.rest] ?? 'paintWhite');
        rim.position.y = rest;
        this.group.add(basin, rim);
        continue;
      }
      basin.position.y = -rest;
      const root = new THREE.Group();
      root.position.y = rest;
      const down = <T extends { y: number }>(spot: T): T => ({ ...spot, y: spot.y - rest });
      const ground = this.models.place(
        islet.ground
          .filter(({ model }) => model === lift.ground)
          .map((spot) => ({ ...spot, y: spot.y - rest })),
      ).group;
      ground.traverse((part) => {
        part.castShadow = false;
      });
      const standing = [...islet.things, ...islet.lamps].filter(
        ({ x, z }) => isleAt(this.rules, x, z)?.id === isle.id,
      );
      const things = this.models.place(standing.map(down));
      const rims = RIMS.map((paint) => band(isle.outline, isle, paint));
      root.add(ground, things.group, basin, ...rims);
      const made: Lift = {
        ...{ isle, root, ground, rims, count: [] },
        lamps: things.lights.map((light) => ({ spot: light.clone() as LampSpot, y: light.y })),
      };
      this.lamps.push(...made.lamps.map(({ spot }) => spot));
      if (isle.post) this.post(made, isle.post);
      this.lifts.push(made);
      this.group.add(root);
    }
    for (const bridge of this.rules.bridges) if (!bridge.stair) this.span(bridge);
    for (const fall of this.rules.falls) this.fall(fall);
    this.held = new Set(this.level);
    this.below.build();
    this.group.updateMatrixWorld(true);
    void this.events.prepare(this.group).then(() => {
      this.isReady = true;
    });
  }

  /** What moves at a post: the weight on its line, the glow of the plate, and the lights for good tugs. */
  private post(lift: Lift, { x, z }: { x: number; z: number }): void {
    const weight = new THREE.Group();
    const lead = this.models.spawn('dangles-weight');
    const line = block('rope', [0.09, 12, 0.09]);
    line.position.y = 6;
    weight.add(lead, line);
    const cue = block('windowLit', [0.95, 0.14, 0.95]);
    cue.position.set(x, 1.72, z);
    lift.weight = weight;
    lift.cue = cue;
    // Four lights up the front of the post.
    for (let i = 0; i < this.rules.tugs; i++) {
      const light = block('sparkAqua', [0.22, 0.2, 0.22]);
      light.position.set(x + 0.16, 0.34 + i * 0.3, z + 0.16);
      lift.count.push(light);
    }
    lift.root.add(weight, cue, ...lift.count);
  }

  private span(bridge: DangleBridge): void {
    const turn = (bridge.turn * Math.PI) / 180;
    const whole = this.models.spawn('dangles-bridge');
    whole.position.set(bridge.x, 0, bridge.z);
    whole.rotation.y = turn;
    this.group.add(whole);
    const halves = [-1, 1].map((side) => {
      const root = new THREE.Group();
      const reach = 3.5 * side;
      root.position.set(bridge.x + Math.sin(turn) * reach, 0, bridge.z + Math.cos(turn) * reach);
      // Its boards hang outwards.
      root.rotation.y = side < 0 ? turn : turn + Math.PI;
      const barrier = this.models.spawn('dangles-barrier');
      barrier.position.z = -0.25;
      root.add(this.models.spawn('dangles-bridge-half'), barrier);
      this.group.add(root);
      return { isle: side < 0 ? bridge.a : bridge.b, root };
    });
    this.spans.push({ bridge, whole, halves });
  }

  private fall({ from, to, x, z, into }: DanglesRules['falls'][number]): void {
    const drops = Array.from({ length: DROPS }, () =>
      WATER.map((paint) => block(paint, [0.8, 1, 0.16])),
    ).flat();
    const fish = block('coralOrange', [0.3, 0.3, 0.62]);
    const start = new THREE.Vector2(x, z);
    this.falls.push({ from, to, start, into: new THREE.Vector2(into.x, into.z), drops, fish });
    this.group.add(...drops, fish);
  }

  /** The shadow of an isle, straight below it on the cloud. */
  private shade(isle: DangleIsle): void {
    const shape = new THREE.Shape(
      isle.outline.map(([x, z]) => new THREE.Vector2(x - isle.x, -(z - isle.z))),
    );
    const geometry = new THREE.ShapeGeometry(shape);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0.3 });
    material.color.set(PALETTE.deepInk);
    material.depthWrite = false;
    material.fog = false;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(isle.x, SeaBelow.cloudY + 0.1, isle.z);
    this.group.add(mesh);
  }

  /** The cloud that the jetty of the Loose End goes out into: heads of it, close together. */
  private puffs(isle: DangleIsle): void {
    const outline = isle.pond?.outline ?? [];
    const xs = outline.map(([x]) => x);
    const zs = outline.map(([, z]) => z);
    const random = createRandom(31);
    const y = this.rules.lowest - 1.2;
    const parts: { paint: Paint; geometry: THREE.BufferGeometry }[] = [];
    for (let i = 0; i < 700 && parts.length < 90; i++) {
      const x = Math.min(...xs) + random() * (Math.max(...xs) - Math.min(...xs));
      const z = Math.min(...zs) + random() * (Math.max(...zs) - Math.min(...zs));
      if (pondAt(this.rules, x, z)?.id !== 'loose') continue;
      const size = 1.5 + random() * 1.1;
      const geometry = new THREE.IcosahedronGeometry(size, 1);
      geometry.scale(1.15, 0.3, 1);
      geometry.translate(x, y - size * 0.3, z);
      parts.push({ paint: parts.length % 4 === 3 ? 'cloudBlue' : 'cloudWhite', geometry });
    }
    const floor = new THREE.ShapeGeometry(
      new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z))),
    );
    floor.rotateX(-Math.PI / 2);
    floor.translate(0, y - 0.24, 0);
    parts.push({ paint: 'cloudBlue', geometry: floor });
    for (const paint of ['cloudWhite', 'cloudBlue'] as const) {
      const corners = parts
        .filter((part) => part.paint === paint)
        .flatMap(({ geometry }) => {
          const flat = geometry.index ? geometry.toNonIndexed() : geometry;
          return [...(flat.getAttribute('position').array as Float32Array)];
        });
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
      geometry.computeVertexNormals();
      const material = new THREE.MeshLambertNodeMaterial({ color: PALETTE[paint] });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.receiveShadow = true;
      this.bank.add(mesh);
    }
  }
}
