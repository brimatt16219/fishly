import { POUR, type PourJug } from '@fishly/content';
import { isSpent, type PourMessage, type PourRequest, type RainNow } from '@fishly/shared';
import {
  abs,
  attribute,
  float,
  floor,
  fract,
  mix,
  mx_noise_float,
  positionWorld,
  sin,
  step,
  uniformArray,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { SwelterEffect } from '../audio/swelterRecipes';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { givesWay } from '../render/giveWay';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import type { TrapUse } from '../traps/TrapDesk';
import { poolSeconds } from '../water/Pools';

export interface JugEvents {
  say: (words: string, lasts?: number) => void;
  playAt: (effect: SwelterEffect, x: number, z: number, size?: number) => void;
  ask: (request: PourRequest) => void;
  /** The player's own id in the room. */
  self: () => string | undefined;
}

export interface JugFrame {
  delta: number;
  seconds: number;
  rain: RainNow;
  player: THREE.Vector3;
}

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;

/** What each road into the Basin looks like, from the left: its water, and the light on it. */
const ROAD_PAINTS: readonly (readonly [body: Paint, light: Paint])[] = [
  ['lantern', 'sunGold'],
  ['poolTurquoise', 'poolMint'],
  ['oddRose', 'lampRose'],
  ['poolFilm', 'sparkWhite'],
  ['nightViolet', 'nightPetal'],
  ['inkIndigo', 'nightIce'],
];
const colour = (paint: Paint): THREE.Color => new THREE.Color(PALETTE[paint]);
const RAMPS = ROAD_PAINTS.map(([body, light]) => ['sparkWhite' as const, light, body].map(colour));
const SPLASH = (['sparkWhite', 'poolFilm', 'poolMint'] as const).map(colour);

/** The mouth of a jug: how high it is over its foot, and how wide (`tools/models/place_swelter_pour.py`). */
const MOUTH = { y: 3.27, radius: 0.92, lip: 1.45 } as const;
/** How far a jug leans over, in radians, and seconds from upright and back. */
const LEANS = { by: 0.62, takes: 1.5 } as const;
/** Where the falls of the lowest shelf come down in the Basin. */
const FOOT = { z: -6.2, y: 1.84 } as const;
/** The middle of the place: the Basin is written round it. */
const MIDDLE_Z = Math.round((POUR.jugs[POUR.jugs.length - 1]?.z ?? 0) + 10.3);
/** Seconds the water runs out of a jug, and more for each jug's worth that is in it. */
const RUNS = { least: 0.7, each: 0.09, most: 1.6 } as const;
/** Pieces along an arc of water. */
const ARC = 16;
/** Dots that show the way the water would take. */
const DOTS = 18;
/** Seconds until a stretch of the Basin has turned from the wall to its rim. */
const TURNS = 3.2;
const SEEN = 46;

interface Arc {
  mesh: THREE.Mesh;
  /** On the clock of the game: when it has all come down. */
  ends: number;
  lands: number;
  landed: boolean;
  at: THREE.Vector3;
  road: number | undefined;
  water: number;
}

/** Where water leaves a jug and where it comes down, and how high it leaps between. */
function pathOf(from: PourJug, to: PourJug | undefined): [THREE.Vector3, THREE.Vector3, number] {
  const start = new THREE.Vector3(from.x, from.y + MOUTH.y - 0.1, from.z);
  const end = to
    ? new THREE.Vector3(to.x, to.y + MOUTH.y, to.z)
    : new THREE.Vector3(from.x, FOOT.y, MIDDLE_Z + FOOT.z);
  const way = end.clone().sub(start).setY(0);
  const far = way.length();
  start.addScaledVector(way.normalize(), MOUTH.lip);
  return [start, end, to ? 1.5 + far * 0.09 : 0.35];
}

function along([start, end, leap]: ReturnType<typeof pathOf>, t: number, out: THREE.Vector3) {
  out.lerpVectors(start, end, t);
  out.y += 4 * leap * t * (1 - t);
  return out;
}

/** An arc of water as a square rod that narrows at both its ends. */
function arcShape(path: ReturnType<typeof pathOf>, wide: number, begin: number, runs: number) {
  const positions: number[] = [];
  const downs: number[] = [];
  const times: number[] = [];
  const index: number[] = [];
  const at = new THREE.Vector3();
  const next = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3();
  let far = 0;
  const last = new THREE.Vector3();
  for (let i = 0; i <= ARC; i++) {
    const t = i / ARC;
    along(path, t, at);
    along(path, Math.min(1, t + 0.02), next);
    if (t > 0.98) next.copy(at).add(at.clone().sub(along(path, t - 0.02, side.clone())));
    if (i > 0) far += at.distanceTo(last);
    last.copy(at);
    const way = next.clone().sub(at).normalize();
    side.set(-way.z, 0, way.x).normalize();
    if (side.lengthSq() < 0.5) side.set(1, 0, 0);
    up.crossVectors(way, side).normalize();
    const w = wide * (0.72 + 0.28 * Math.sin(t * Math.PI));
    for (const [a, b] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ] as const) {
      positions.push(
        at.x + (side.x * a + up.x * b * 0.7) * w,
        at.y + (side.y * a + up.y * b * 0.7) * w,
        at.z + (side.z * a + up.z * b * 0.7) * w,
      );
      downs.push(far, a * 0.5 + b * 1.7);
      times.push(t, begin, runs);
    }
    if (i === 0) continue;
    const to = i * 4;
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      index.push(to - 4 + k, to + k, to - 4 + n, to - 4 + n, to + k, to + n);
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setAttribute('down', new THREE.Float32BufferAttribute(downs, 2));
  shape.setAttribute('time', new THREE.Float32BufferAttribute(times, 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}

const tinted = (shape: THREE.BufferGeometry, body: THREE.Color, light: THREE.Color): void => {
  const count = shape.getAttribute('position').count;
  const fill = (one: THREE.Color): THREE.Float32BufferAttribute =>
    new THREE.Float32BufferAttribute(
      Array.from({ length: count }, () => [one.r, one.g, one.b]).flat(),
      3,
    );
  shape.setAttribute('tint', fill(body));
  shape.setAttribute('shine', fill(light));
};

/** Water in the air: there from its head to its tail, in streaks that fall with it. */
function arcMaterial(): ToonMaterial {
  const material = new ToonMaterial({ side: THREE.DoubleSide });
  const time = attribute('time', 'vec3') as unknown as Vec3Node;
  const down = attribute('down', 'vec2') as unknown as THREE.Node<'vec2'>;
  const tint = attribute('tint', 'vec3') as unknown as Vec3Node;
  const shine = attribute('shine', 'vec3') as unknown as Vec3Node;
  const since = poolSeconds.sub(time.y);
  const head = since.div(POUR.flight);
  const tail = since.sub(time.z).div(POUR.flight);
  const strand = floor(down.y.mul(4));
  const chance = fract(sin(strand.mul(12.9898)).mul(43758.5453));
  const run = down.x.sub(since.mul(chance.mul(2).add(6)));
  const streak = step(fract(run.mul(0.5).add(chance.mul(7))), 0.42);
  const white = step(fract(run.mul(0.8).add(chance.mul(3.3))), 0.14).max(
    step(abs(head.sub(time.x)), 0.05),
  );
  const body = mix(mix(tint, shine, streak), vec3(1, 1, 1), white);
  material.colorNode = body;
  material.maskNode = step(time.x, head)
    .mul(step(tail, time.x))
    .greaterThan(0.5)
    .and(givesWay()) as unknown as THREE.Node<'bool'>;
  glows(material, body.mul(0.3) as unknown as Vec3Node);
  return material;
}

/**
 * The jugs of Swelter as they are tipped: which are full, the water that leaps
 * from one to the next, the dots that show where it would go, and the Basin,
 * whose stretches turn as a pour comes down. The room says all of it
 * (`packages/shared/src/pour.ts`).
 */
export class JugShow {
  readonly group = new THREE.Group();
  /** What the room last said, with the page's own clock for what runs out. */
  private spent = 0;
  private loads = new Map<number, { water: number; mine: boolean; from: number }>();
  private runs = new Map<number, { until: number; water: number; from: number }>();

  private jugs: THREE.InstancedMesh[] = [];
  private readonly water: THREE.InstancedMesh;
  private readonly tints: THREE.InstancedBufferAttribute;
  private readonly dots: THREE.InstancedMesh;
  private readonly basin: THREE.Mesh;
  private readonly turned: number[] = POUR.roads.map(() => 0);
  private readonly turnedOf = uniformArray(POUR.roads.map(() => 0));
  private readonly spills: THREE.Mesh;
  private readonly arcs: Arc[] = [];
  private readonly arcMaterial = arcMaterial();
  /** Jugs that lean, by when they began to and which way. */
  private readonly leaning = new Map<number, { from: number; way: THREE.Vector3 }>();
  private seconds = 0;
  private rain: RainNow | undefined;
  private changed = true;
  private near: { jug: number; side: 0 | 1 } | undefined;
  private toldCarry = false;
  private due = 0;
  private readonly dummy = new THREE.Object3D();
  private readonly spot = new THREE.Vector3();

  constructor(
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
    private readonly events: JugEvents,
  ) {
    const count = POUR.jugs.length;
    const disc = new THREE.CircleGeometry(MOUTH.radius, 10).rotateX(-Math.PI / 2);
    this.tints = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
    disc.setAttribute('tint', this.tints);
    const wet = new THREE.MeshBasicNodeMaterial();
    const tint = attribute('tint', 'vec4') as unknown as THREE.Node<'vec4'>;
    wet.colorNode = tint.xyz;
    wet.maskNode = givesWay();
    glows(wet, tint.xyz.mul(tint.w) as unknown as Vec3Node);
    this.water = new THREE.InstancedMesh(disc, wet, count);

    const dot = new THREE.MeshBasicNodeMaterial({ color: PALETTE.sparkWhite });
    glows(dot, vec3(0.7, 0.9, 0.8) as unknown as Vec3Node);
    this.dots = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), dot, DOTS * 2);

    this.basin = new THREE.Mesh(this.basinShape(), this.basinMaterial());
    this.basin.receiveShadow = true;
    this.spills = new THREE.Mesh(this.spillShape(), this.spillMaterial());
    for (const mesh of [this.water, this.dots, this.basin, this.spills]) {
      mesh.raycast = () => {};
      mesh.frustumCulled = false;
      this.group.add(mesh);
    }
    this.dots.visible = false;
  }

  /** Whether its models are here. Asking sends for them. */
  get ready(): boolean {
    return this.models.ready('pour-jug');
  }

  build(): void {
    const { jugs } = POUR;
    const bases = new THREE.InstancedBufferAttribute(
      new Float32Array(jugs.flatMap(({ x, y, z }) => [x, y, z])),
      3,
    );
    this.jugs = this.models.growth('pour-jug').map(({ geometry, material, glows: isLit }) => {
      geometry.setAttribute('base', bases);
      const mesh = new THREE.InstancedMesh(geometry, material, jugs.length);
      mesh.castShadow = !isLit;
      mesh.receiveShadow = !isLit;
      mesh.frustumCulled = false;
      mesh.raycast = () => {};
      this.group.add(mesh);
      return mesh;
    });
    this.changed = true;
  }

  // ------------------------------------------------------------ what the room says

  hear(message: PourMessage): void {
    if (message.type === 'refused') {
      this.refused(message);
      return;
    }
    if (message.type === 'jugs') {
      this.spent = message.spent;
      this.loads = new Map(
        message.loads.map(({ jug, water, mine, own }) => [
          jug,
          // While it is still in the air it is its pourer's for longer than it will be in the jug.
          { water, mine, from: this.seconds + Math.max(0, own - POUR.own) },
        ]),
      );
      const before = this.runs;
      this.runs = new Map(
        message.runs.map(({ road, left, water }) => [
          road,
          {
            until: this.seconds + left,
            water,
            // One that was not there before comes down with the arc that brings it.
            from: before.get(road)?.from ?? this.seconds + (this.arcTo(road)?.left ?? 0),
          },
        ]),
      );
      this.changed = true;
      return;
    }
    this.poured(message);
  }

  private arcTo(road: number): { left: number } | undefined {
    const arc = this.arcs.find((one) => one.road === road && !one.landed);
    return arc && { left: arc.lands - this.seconds };
  }

  private poured(message: Extract<PourMessage, { type: 'poured' }>): void {
    const from = POUR.jugs[message.from];
    if (!from) return;
    const to = message.to === undefined ? undefined : POUR.jugs[message.to];
    const path = pathOf(from, to);
    const runs = Math.min(RUNS.most, RUNS.least + RUNS.each * message.water);
    const begin = this.seconds + 0.25;
    const wide = Math.min(0.62, 0.24 + 0.05 * message.water);
    const shape = arcShape(path, wide, begin, runs);
    const [body, light] = ROAD_PAINTS[message.road ?? -1] ?? ['poolTurquoise', 'poolMint'];
    tinted(shape, colour(body), colour(light));
    const mesh = new THREE.Mesh(shape, this.arcMaterial);
    mesh.raycast = () => {};
    this.group.add(mesh);
    this.arcs.push({
      mesh,
      lands: begin + POUR.flight - 0.25,
      ends: begin + POUR.flight + runs + 0.1,
      landed: false,
      at: path[1].clone(),
      road: message.road,
      water: message.water,
    });
    const way = path[1]
      .clone()
      .sub(new THREE.Vector3(from.x, 0, from.z))
      .setY(0)
      .normalize();
    this.leaning.set(message.from, { from: this.seconds, way });
    this.events.playAt('jugPours', from.x, from.z, Math.min(3, 0.6 + message.water * 0.35));
    if (message.by !== this.events.self()) return;
    if (message.road !== undefined) {
      const { words } = POUR.roads[message.road] ?? { words: '' };
      const great = message.water >= POUR.whole;
      const count = message.water === 1 ? 'One jug.' : `${message.water} jugs at once.`;
      this.events.say(
        great ? `${count} ${words} Something large came with it.` : `${count} ${words}`,
        5,
      );
    } else if (!this.toldCarry) {
      this.toldCarry = true;
      this.events.say(
        'It waits in the jug below. Go down and tip that one too: it adds its own.',
        6,
      );
    }
  }

  private refused({ problem, left, name }: Extract<PourMessage, { type: 'refused' }>): void {
    const words: Record<typeof problem, string> = {
      away: 'Stand closer to the jug.',
      busy: 'Pull your line in first.',
      dry: this.dryWords(),
      comes: 'It is still coming down.',
      theirs: `${name ?? 'Somebody'} is carrying that down. In ${Math.max(1, Math.ceil(left ?? 1))} seconds it is anybody's.`,
      trading: 'Finish your trade first.',
      unknown: 'That is no jug.',
    };
    this.events.say(words[problem], 4);
  }

  private dryWords(): string {
    const minutes = Math.max(1, Math.ceil(this.rain?.next ?? 1));
    const when = minutes === 1 ? 'within a minute' : `in ${minutes} minutes`;
    return this.rain?.state === 'falls'
      ? 'You have had this one. The rain is filling it now.'
      : `You have had this one. It rains again ${when}.`;
  }

  // ------------------------------------------------------------ what the player does

  private canTip(jug: number): boolean {
    return !isSpent(this.spent, jug) || this.loads.has(jug);
  }

  use(x: number, z: number): TrapUse | undefined {
    let best: { jug: number; away: number } | undefined;
    POUR.jugs.forEach((one, jug) => {
      const away = Math.hypot(one.x - x, one.z - z);
      if (away <= POUR.reach && away < (best?.away ?? Infinity)) best = { jug, away };
    });
    this.near = undefined;
    const jug = best && POUR.jugs[best.jug];
    if (!best || !jug) return undefined;
    const { jug: at, away } = best;
    if (!this.canTip(at)) {
      return { label: 'Look in the jug', away, use: () => this.events.say(this.dryWords(), 4) };
    }
    // One pushes it over: from the left it goes to the right.
    const side: 0 | 1 = x < jug.x ? 1 : 0;
    this.near = { jug: at, side };
    const tip = (to: 0 | 1) => () => this.events.ask({ type: 'tip', jug: at, side: to });
    if (!jug.to) return { label: 'Tip it into the Basin', away, use: tip(0) };
    const other = side === 1 ? 0 : 1;
    return {
      label: 'Tip the jug',
      away,
      use: tip(side),
      also: { label: 'The other way', use: tip(other) },
    };
  }

  /** Words for a cast into the Basin, by where it lies: nothing where no pour runs. */
  runAt(x: number): { road: number; left: number } | undefined {
    for (const [road, { until }] of this.runs) {
      const middle = POUR.roads[road]?.x ?? 0;
      if (Math.abs(middle - x) < 2.25 && until > this.seconds) {
        return { road, left: until - this.seconds };
      }
    }
    return undefined;
  }

  // ------------------------------------------------------------ each frame

  update({ delta, seconds, rain, player }: JugFrame): void {
    this.seconds = seconds;
    this.rain = rain;
    this.runBasin(delta, seconds);
    this.runArcs(seconds, player);
    this.lean(seconds);
    this.fill(seconds);
    this.showWay(seconds);
    if (seconds < this.due) return;
    this.due = seconds + 0.16;
    // Foam where the falls of the roads come down, and a glint over water that waits for the player.
    for (const [road, { until, from }] of this.runs) {
      const x = POUR.roads[road]?.x ?? 0;
      if (
        until < seconds ||
        seconds < from ||
        Math.hypot(x - player.x, MIDDLE_Z - 6 - player.z) > 30
      ) {
        continue;
      }
      if (Math.random() < 0.6)
        this.throw(x, FOOT.y, MIDDLE_Z + FOOT.z, RAMPS[road] ?? SPLASH, 1, 1);
    }
    for (const [jug, { mine, from }] of this.loads) {
      const at = POUR.jugs[jug];
      if (!mine || seconds < from || !at || Math.random() > 0.5) continue;
      this.sparks.add({
        x: at.x + (Math.random() - 0.5) * 1.4,
        y: at.y + MOUTH.y + 0.1,
        z: at.z + (Math.random() - 0.5) * 1.4,
        vy: 0.9,
        life: 1.1,
        ramp: SPLASH,
        shapes: ['plus', 'dot'],
      });
    }
  }

  private lean(seconds: number): void {
    const moves = this.leaning.size > 0;
    if (!moves && !this.changed) return;
    POUR.jugs.forEach(({ x, y, z }, i) => {
      const lean = this.leaning.get(i);
      const { dummy } = this;
      dummy.position.set(x, y, z);
      dummy.quaternion.identity();
      dummy.scale.setScalar(1);
      if (lean) {
        const share = (seconds - lean.from) / LEANS.takes;
        if (share >= 1) this.leaning.delete(i);
        else {
          // Over in a third of the time, held, and back; in steps, as all that moves here.
          const by = Math.min(1, share * 3, (1 - share) * 3);
          const angle = (Math.round(by * 5) / 5) * LEANS.by;
          dummy.quaternion.setFromAxisAngle(this.spot.set(lean.way.z, 0, -lean.way.x), angle);
        }
      }
      dummy.updateMatrix();
      for (const mesh of this.jugs) mesh.setMatrixAt(i, dummy.matrix);
      // The water lies level in it, and is out of sight while it runs out.
      dummy.quaternion.identity();
      dummy.position.y += MOUTH.y;
      dummy.scale.setScalar(this.leaning.has(i) ? 0 : 1);
      dummy.updateMatrix();
      this.water.setMatrixAt(i, dummy.matrix);
    });
    for (const mesh of this.jugs) mesh.instanceMatrix.needsUpdate = true;
    this.water.instanceMatrix.needsUpdate = true;
  }

  /** What stands in each jug: the player's own share, somebody's pour, or nothing for them. */
  private fill(seconds: number): void {
    const beats = Math.floor(seconds * 3) % 2 === 0;
    if (!this.changed && this.loads.size === 0) return;
    this.changed = false;
    const mint = colour('poolMint');
    const deep = colour('steamDark');
    const gold = colour('sunGold');
    const white = colour('sparkWhite');
    POUR.jugs.forEach(({ road }, i) => {
      const waits = this.loads.get(i);
      const load = waits && seconds >= waits.from ? waits : undefined;
      const [body = 'poolMint'] = ROAD_PAINTS[road ?? -1] ?? [];
      const full = road === undefined ? mint : colour(body);
      const paint = load ? (load.mine && beats ? gold : white) : this.canTip(i) ? full : deep;
      const glow = load ? 0.7 : this.canTip(i) ? 0.3 : 0;
      this.tints.setXYZW(i, paint.r, paint.g, paint.b, glow);
    });
    this.tints.needsUpdate = true;
  }

  private runArcs(seconds: number, player: THREE.Vector3): void {
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      const arc = this.arcs[i];
      if (!arc) continue;
      if (!arc.landed && seconds >= arc.lands) {
        arc.landed = true;
        const { at, road, water } = arc;
        const colours = road === undefined ? SPLASH : (RAMPS[road] ?? SPLASH);
        if (Math.hypot(at.x - player.x, at.z - player.z) < SEEN) {
          this.throw(
            at.x,
            at.y + 0.1,
            at.z,
            colours,
            6 + Math.min(10, water * 2),
            1.4 + water * 0.12,
          );
          this.events.playAt(
            road === undefined ? 'jugGlugs' : 'basinTurns',
            at.x,
            at.z,
            Math.min(3, 0.8 + water * 0.4),
          );
        }
      }
      if (seconds < arc.ends) continue;
      this.group.remove(arc.mesh);
      arc.mesh.geometry.dispose();
      this.arcs.splice(i, 1);
    }
  }

  private runBasin(delta: number, seconds: number): void {
    const { turned } = this;
    let any = false;
    POUR.roads.forEach((_, road) => {
      const run = this.runs.get(road);
      const isOn = run !== undefined && seconds >= run.from && seconds < run.until;
      const before = turned[road] ?? 0;
      // It drains back from the rim to the wall, twice as slowly as it came.
      const now = isOn
        ? Math.min(1, before + delta / TURNS)
        : Math.max(0, before - delta / (TURNS * 2));
      turned[road] = now;
      (this.turnedOf.array as number[])[road] = Math.round(now * 24) / 24;
      any ||= now > 0;
    });
    this.basin.visible = any;
    this.spills.visible = any;
  }

  /**
   * Dots along the way the water would take from the jug the player stands at, and
   * smaller ones along the other way.
   */
  private showWay(seconds: number): void {
    const from = this.near && POUR.jugs[this.near.jug];
    this.dots.visible = from !== undefined;
    if (!this.near || !from) return;
    const { side } = this.near;
    const march = (Math.floor(seconds * 8) / 8) * 0.9;
    const ways = from.to ? [from.to[side], from.to[side === 1 ? 0 : 1]] : [undefined];
    this.dots.count = ways.length * DOTS;
    ways.forEach((way, k) => {
      const path = pathOf(from, way === undefined ? undefined : POUR.jugs[way]);
      for (let i = 0; i < DOTS; i++) {
        const t = (((i + march) % DOTS) + 0.5) / DOTS;
        along(path, t, this.dummy.position);
        this.dummy.quaternion.identity();
        this.dummy.scale.setScalar(k > 0 ? (i % 2 ? 0 : 0.55) : t > 0.86 ? 1.7 : 1);
        this.dummy.updateMatrix();
        this.dots.setMatrixAt(k * DOTS + i, this.dummy.matrix);
      }
    });
    this.dots.instanceMatrix.needsUpdate = true;
  }

  /** The player is away: nothing of it is near them. */
  gone(): void {
    this.near = undefined;
    this.dots.visible = false;
  }

  private throw(
    x: number,
    y: number,
    z: number,
    ramp: readonly THREE.Color[],
    count: number,
    up: number,
  ) {
    for (let i = this.sparks.howMany(count); i > 0; i--) {
      this.sparks.add({
        x: x + (Math.random() - 0.5) * 0.9,
        y,
        z: z + (Math.random() - 0.5) * 0.6,
        vx: (Math.random() - 0.5) * 1.8,
        vy: up * (0.8 + Math.random()),
        vz: (Math.random() - 0.4) * 1.6,
        life: 0.5 + Math.random() * 0.4,
        gravity: 5,
        ramp,
        shapes: ['pair', 'dot', 'dot'],
      });
    }
  }

  // ------------------------------------------------------------ the Basin

  /** A flat sheet just under the surface of the Basin, whose corners know their road. */
  private basinShape(): THREE.BufferGeometry {
    const xs = POUR.roads.map(({ x }) => x);
    const [least = 0, most = 0] = [Math.min(...xs) - 1.4, Math.max(...xs) + 1.4];
    const shape = new THREE.PlaneGeometry(most - least, 7.4).rotateX(-Math.PI / 2);
    shape.translate((most + least) / 2, FOOT.y - 0.055, MIDDLE_Z - 4.1);
    return shape;
  }

  private basinMaterial(): ToonMaterial {
    const material = new ToonMaterial();
    const { x, z } = positionWorld as unknown as { x: FloatNode; z: FloatNode };
    const first = POUR.roads[0]?.x ?? 0;
    const gap = (POUR.roads[1]?.x ?? 1) - first;
    const drift = mx_noise_float(vec3(x.mul(0.8), z.mul(0.8), poolSeconds.mul(0.35))) as FloatNode;
    // Which stretch it is, with an edge that wanders.
    const at = x.sub(first).div(gap).add(drift.mul(0.12));
    const road = floor(at.add(0.5))
      .clamp(0, POUR.roads.length - 1)
      .toInt();
    const share = this.turnedOf.element(road) as unknown as FloatNode;
    const off = at.sub(floor(at.add(0.5))).mul(gap);
    const away = vec3(off, z.sub(MIDDLE_Z + FOOT.z), 0)
      .length()
      .add(drift.mul(0.7));
    const bodies = uniformArray(ROAD_PAINTS.map(([body]) => colour(body)));
    const lights = uniformArray(ROAD_PAINTS.map(([, light]) => colour(light)));
    // Rings that run out from where it comes down, and slow long glints.
    const ring = step(fract(away.mul(0.9).sub(poolSeconds.mul(0.7))), 0.11).mul(step(away, 3.4));
    const glint = step(
      0.42,
      mx_noise_float(vec3(x.mul(0.8), z.mul(2.6), poolSeconds.mul(0.3))) as FloatNode,
    );
    const lit = ring.max(glint);
    const body = mix(
      bodies.element(road) as unknown as Vec3Node,
      lights.element(road) as unknown as Vec3Node,
      lit.mul(0.6),
    );
    material.colorNode = body;
    material.maskNode = away
      .lessThan(share.mul(8.6))
      .and(share.greaterThan(0.01)) as unknown as THREE.Node<'bool'>;
    glows(material, body.mul(0.18) as unknown as Vec3Node);
    return material;
  }

  /** What still runs out of the jug over a stretch for as long as it is turned: one thin fall to each. */
  private spillShape(): THREE.BufferGeometry {
    const parts = POUR.jugs
      .filter(({ road }) => road !== undefined)
      .map((jug) => {
        const shape = arcShape(pathOf(jug, undefined), 0.2, 0, 1);
        const [body = 'poolMint', light = 'poolMint'] = ROAD_PAINTS[jug.road ?? 0] ?? [];
        tinted(shape, colour(body), colour(light));
        const count = shape.getAttribute('position').count;
        const road = new Float32Array(count).fill(jug.road ?? 0);
        shape.setAttribute('road', new THREE.BufferAttribute(road, 1));
        return shape;
      });
    return joined(parts);
  }

  private spillMaterial(): ToonMaterial {
    const material = new ToonMaterial({ side: THREE.DoubleSide });
    const down = attribute('down', 'vec2') as unknown as THREE.Node<'vec2'>;
    const road = (attribute('road', 'float') as unknown as FloatNode).add(0.5).toInt();
    const share = this.turnedOf.element(road) as unknown as FloatNode;
    const run = down.x.sub(poolSeconds.mul(5));
    const streak = step(fract(run.mul(0.7).add(down.y.mul(1.3))), 0.4);
    const body = mix(
      attribute('tint', 'vec3') as unknown as Vec3Node,
      attribute('shine', 'vec3') as unknown as Vec3Node,
      streak,
    );
    material.colorNode = body;
    material.maskNode = share
      .greaterThan(0.3)
      .and(float(0.12).lessThan(fract(run.mul(0.45))))
      .and(givesWay()) as unknown as THREE.Node<'bool'>;
    glows(material, body.mul(0.25) as unknown as Vec3Node);
    return material;
  }
}

/** Some shapes with the same attributes as one. */
function joined(parts: readonly THREE.BufferGeometry[]): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  const names = Object.keys(parts[0]?.attributes ?? {});
  for (const name of names) {
    const all = parts.map((part) => part.getAttribute(name));
    const array = new Float32Array(all.flatMap((one) => [...(one?.array ?? [])]));
    out.setAttribute(name, new THREE.BufferAttribute(array, all[0]?.itemSize ?? 1));
  }
  let passed = 0;
  const index: number[] = [];
  for (const part of parts) {
    for (const at of part.getIndex()?.array ?? []) index.push(at + passed);
    passed += part.getAttribute('position').count;
    part.dispose();
  }
  out.setIndex(index);
  return out;
}
