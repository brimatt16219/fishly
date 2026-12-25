import { type StormDeed, type StormRules, type Weather, WORLD_RULES } from '@fishly/content';
import {
  brightBasins,
  inside,
  type StormMessage,
  type StormNow,
  type StormRequest,
  splinterOf,
  stormAt,
  treeOf,
} from '@fishly/shared';
import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { StormEffect } from '../audio/stormRecipes';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import type { TrapUse } from '../traps/TrapDesk';
import { crownShare } from './look';

export interface StormEvents {
  say: (words: string, lasts?: number) => void;
  playAt: (effect: StormEffect, x: number, z: number, size?: number) => void;
  play: (effect: StormEffect) => void;
  ask: (request: StormRequest) => void;
  prepare: (thing: THREE.Object3D) => Promise<void>;
}

export interface StormFrame {
  delta: number;
  seconds: number;
  hour: number;
  weather: Weather;
  player: THREE.Vector3;
  isOut: boolean;
  /** Nothing flashes: the bolt is left out, and its tree only glows. */
  calm: boolean;
}

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const SPRAY = ramp('sparkWhite', 'stormFoam', 'basinShallow');
const GOLD = ramp('sparkWhite', 'lampYellow', 'crownGold');
const EMBER = ramp('sparkWhite', 'lampYellow', 'emberGold');

/** Real seconds in an hour of the day. */
const HOUR = WORLD_RULES.dayLengthSeconds / 24;
/** The wave is seen so many seconds before it is there, out at sea, and goes at so many metres a second. */
const BEFORE = 2.4;
const PACE = 24;
/** Its line lies slantwise: so far back for each metre along. */
const SLANT = 0.22;
/** Pieces of its line, two deep, each so wide. */
const PIECE = 1.5;
/** The boats of Lee Harbour never feel it: it breaks on the wall. East and south of this, from the middle of the Eye. */
const HARBOUR = { x: -48, z: 120 } as const;
/** Pictures of it a second, like everything that moves by pixels. */
const STEPS = 12;
/** Seconds before a strike in which its tree begins to sing. */
const SINGS = 12;
/** Seconds that a bolt is seen. */
const BOLT = 0.34;

/** One island that the wave goes over: its line runs along x and comes from the side of +z. */
interface Sweep {
  west: number;
  east: number;
  south: number;
  north: number;
}

/** A flat many-sided shape in bands, one colour in the other. */
function bands(
  outline: readonly (readonly [number, number])[],
  middle: { x: number; z: number },
  y: number,
  paints: readonly { share: number; paint: Paint }[],
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colours: number[] = [];
  paints.forEach(({ share, paint }, layer) => {
    const { r, g, b } = new THREE.Color(PALETTE[paint]);
    const at = ([x, z]: readonly [number, number]): [number, number, number] => [
      middle.x + (x - middle.x) * share,
      y + layer * 0.012,
      middle.z + (z - middle.z) * share,
    ];
    outline.forEach((corner, i) => {
      const next = outline[(i + 1) % outline.length] ?? corner;
      positions.push(middle.x, y + layer * 0.012, middle.z, ...at(corner), ...at(next));
      for (let k = 0; k < 3; k++) colours.push(r, g, b);
    });
  });
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  // All of it looks up, whichever way round its outline is written.
  const up = positions.map((_, i) => (i % 3 === 1 ? 1 : 0));
  shape.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3));
  return shape;
}

const FULL = [
  { share: 0.97, paint: 'stormFoam' },
  { share: 0.86, paint: 'basinShallow' },
  { share: 0.5, paint: 'poolTurquoise' },
] as const satisfies readonly { share: number; paint: Paint }[];
const BRIGHT = [
  { share: 0.97, paint: 'crownGoldLight' },
  { share: 0.84, paint: 'crownGold' },
  { share: 0.5, paint: 'lampYellow' },
] as const satisfies readonly { share: number; paint: Paint }[];

/** A jagged line from the cloud to the top of a tree, as flat pieces that are seen from any side. */
function boltShape(): THREE.BufferGeometry {
  const joints: [number, number][] = [
    [0, 0],
    [0.7, 3.2],
    [-0.5, 5.6],
    [0.5, 9.4],
    [-0.8, 12.4],
    [0.3, 17],
    [-0.4, 24],
  ];
  const positions: number[] = [];
  const quad = (a: [number, number], b: [number, number], wide: number, turned: boolean): void => {
    // The other way round, so that from the way one mostly looks the two lie on one line.
    const at = ([x, y]: [number, number], side: number): [number, number, number] =>
      turned ? [0, y, -x - side * wide] : [x + side * wide, y, 0];
    const [p, q, r, s] = [at(a, -1), at(a, 1), at(b, 1), at(b, -1)];
    positions.push(...p, ...q, ...r, ...p, ...r, ...s);
  };
  for (const turned of [false, true]) {
    joints.forEach((joint, i) => {
      const next = joints[i + 1];
      if (next) quad(joint, next, 0.16, turned);
    });
    // One fork, part of the way.
    quad([-0.5, 5.6], [-2.2, 3.4], 0.1, turned);
    quad([-2.2, 3.4], [-1.9, 1.8], 0.08, turned);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.computeVertexNormals();
  return shape;
}

/**
 * All that comes and goes on the Stormcrown Isles: the line of the seventh wave over
 * the Terraces, the basins that it leaves full, lightning on the glass trees and what
 * lies under them. It follows from the hour and the weather (`packages/shared/src/storm.ts`),
 * as the room has it too. What the room decides, it sends (`Storm.ts` there).
 */
export class StormShow {
  readonly group = new THREE.Group();
  /** The struck tree, and the pool that it has woken. */
  readonly lamps: THREE.Vector3[] = [];

  private now: StormNow | undefined;
  private seen: { set: number; count: number; strike: number } | undefined;
  private readonly fulls: THREE.Mesh[];
  private readonly brights: THREE.Mesh[];
  private readonly woken: THREE.Mesh;
  private readonly crest: THREE.InstancedMesh;
  private readonly body: THREE.InstancedMesh;
  private readonly bolt: THREE.Mesh;
  private splinter: THREE.Group | undefined;
  private readonly sweeps: Sweep[];
  private readonly dummy = new THREE.Object3D();
  private built: 'no' | 'made' | 'shown' = 'no';
  /** The strike whose splinter this player has, and when a bolt came down last. */
  private had: number | undefined;
  private boltAt = -10;
  private step = -1;
  private due = { gold: 0, sing: 0 };
  private told = false;
  private rang = -10;
  private clock = 0;

  constructor(
    private readonly rules: StormRules,
    pool: { x: number; z: number; y: number; outline: readonly (readonly [number, number])[] },
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
    private readonly events: StormEvents,
  ) {
    this.group.name = 'stormcrown';
    // Full is brighter than empty, also under the darkest cloud.
    const water = this.lit('basinShallow', 0.42);
    water.vertexColors = true;
    water.color.set(0xffffff);
    const gold = this.lit('crownGold', 0.3);
    gold.vertexColors = true;
    gold.color.set(0xffffff);
    const laid = (material: THREE.Material, paints: typeof FULL | typeof BRIGHT) =>
      rules.basins.map((basin) => {
        const mesh = new THREE.Mesh(bands(basin.outline, basin, basin.y - 0.05, paints), material);
        mesh.receiveShadow = true;
        return mesh;
      });
    this.fulls = laid(water, FULL);
    this.brights = laid(gold, BRIGHT);
    this.woken = new THREE.Mesh(bands(pool.outline, pool, pool.y - 0.05, BRIGHT), gold);

    const all = rules.reaches.flatMap(({ outline }) => outline);
    // Two islands, told apart by the strait between them.
    const middles = rules.reaches.map(({ outline }) => ({
      outline,
      x: outline.reduce((sum, [x]) => sum + x, 0) / outline.length,
      z: outline.reduce((sum, [, z]) => sum + z, 0) / outline.length,
    }));
    const split = (Math.min(...all.map(([, z]) => z)) + Math.max(...all.map(([, z]) => z))) / 2;
    this.sweeps = [
      middles.filter(({ z }) => z >= split + 8),
      middles.filter(({ z }) => z < split + 8),
    ]
      .filter((one) => one.length > 0)
      .map((isle) => {
        const corners = isle.flatMap(({ outline }) => outline);
        const xs = corners.map(([x]) => x);
        const zs = corners.map(([, z]) => z);
        return {
          west: Math.min(...xs) - 3,
          east: Math.max(...xs) + 3,
          south: Math.max(...zs) + 2,
          north: Math.min(...zs) - 2,
        };
      });
    const pieces = this.sweeps.reduce(
      (sum, { west, east }) => sum + Math.ceil((east - west) / PIECE),
      0,
    );
    const lump = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const foam = new ToonMaterial({ color: PALETTE.stormFoam });
    this.crest = new THREE.InstancedMesh(lump, foam, pieces);
    this.body = new THREE.InstancedMesh(
      lump,
      new ToonMaterial({ color: PALETTE.basinShallow }),
      pieces,
    );
    this.bolt = new THREE.Mesh(boltShape(), this.lit('lampYellow', 0.8));
    for (const mesh of [
      ...this.fulls,
      ...this.brights,
      this.woken,
      this.crest,
      this.body,
      this.bolt,
    ]) {
      mesh.raycast = () => {};
      mesh.visible = false;
      this.group.add(mesh);
    }
    this.crest.frustumCulled = false;
    this.body.frustumCulled = false;
    this.group.visible = false;
  }

  private lit(paint: Paint, strength: number): THREE.MeshBasicNodeMaterial {
    const material = new THREE.MeshBasicNodeMaterial({
      color: PALETTE[paint],
      side: THREE.DoubleSide,
    });
    const colour = new THREE.Color(PALETTE[paint]).multiplyScalar(strength);
    glows(material, uniform(colour) as unknown as THREE.Node<'vec3'>);
    return material;
  }

  hear(message: StormMessage): void {
    const { say, playAt } = this.events;
    switch (message.type) {
      case 'tolled': {
        const { bell } = this.rules;
        playAt('crownRings', bell.x, bell.z, message.right ? 2 : 1);
        if (message.right) {
          this.throw(bell.x, bell.y + 2.6, bell.z, GOLD, 10, 2.4, 2.2);
          if (message.own) say('With the seventh! It goes through the whole wall.', 3);
        } else if (message.own) say('Too soon, or too late. The seventh is the great one.', 3);
        return;
      }
      case 'glass':
        this.had = this.now?.strike;
        say('It is still warm, and has the shape of where it went.', 3);
        return;
      case 'washed':
        this.events.play('waveBreaks');
        say('The seventh has carried you down to the stairs. Oilskins would hold.', 5);
        return;
      case 'stood':
        say('It goes over you, and you are still there.', 3);
        return;
      case 'struck':
        say('Every hair stands up. So does the rod.', 4);
        return;
      case 'refused':
        if (message.problem === 'none') say('It has gone cold: that is only sand again.', 3);
        else if (message.problem === 'taken') say('You have the splinter of this one already.', 3);
        else say('Step a little closer.', 2);
    }
  }

  /** What the player can do where they stand: the button comes and goes with the storm. */
  use(x: number, z: number): TrapUse | undefined {
    const { bell, reach } = this.rules;
    const uses: TrapUse[] = [];
    const toBell = Math.hypot(bell.x - x, bell.z - z);
    if (toBell < bell.reach && this.clock - this.rang > 1.2) {
      const count = this.now?.count ?? 0;
      const label = count === 0 ? 'Ring the bell' : `Ring the bell (${count} of 7)`;
      const use = (): void => {
        this.rang = this.clock;
        this.events.ask({ type: 'toll' });
      };
      uses.push({ label, away: toBell, use });
    }
    const splinter = this.splinterNow();
    if (splinter) {
      const away = Math.hypot(splinter.x - x, splinter.z - z);
      const use = (): void => this.events.ask({ type: 'glass' });
      if (away < reach) uses.push({ label: 'Take the splinter', away, use });
    }
    return uses.sort((a, b) => a.away - b.away)[0];
  }

  private splinterNow() {
    const { now } = this;
    return now?.awake && this.had !== now.strike ? splinterOf(this.rules, now) : undefined;
  }

  /** Where what a quest asks for is to be done. */
  spotFor(
    from: { x: number; z: number },
    what: StormDeed,
  ): { x: number; z: number; reach: number } | undefined {
    const { bell, basins, reach, near, trees, splinters } = this.rules;
    if (what === 'toll') return bell;
    if (what === 'glass') {
      // Before a strike, to where its splinter will fall.
      const next = this.next();
      const spot = this.splinterNow() ?? (next && splinterOf(this.rules, next)) ?? splinters[0];
      return spot && { ...spot, reach };
    }
    if (what === 'struck') {
      const next = this.nextTree() ?? trees[0];
      return next && { ...next, reach: near };
    }
    const low = basins.filter(({ high }) => !high);
    const away = (one: { x: number; z: number }): number =>
      Math.hypot(one.x - from.x, one.z - from.z);
    const [nearest] = low.sort((a, b) => away(a) - away(b));
    return nearest && { x: nearest.x, z: nearest.z, reach: 8 };
  }

  /** The tree that lightning goes to next. */
  /** The storm as it is after the next strike, as far as trees and splinters go. */
  private next(): StormNow | undefined {
    const { now, rules } = this;
    const sets = Math.round(24 / rules.clock.every);
    return now && { ...now, strike: (now.strike + 1) % sets };
  }

  private nextTree() {
    const next = this.next();
    return next && treeOf(this.rules, next);
  }

  update(frame: StormFrame): void {
    const { seconds, hour, weather, player, isOut } = frame;
    const near = isOut && crownShare(player.x, player.z) > 0;
    this.clock = seconds;
    this.group.visible = near && this.built === 'shown';
    this.lamps.length = 0;
    if (!near) {
      this.seen = undefined;
      this.now = undefined;
      return;
    }
    if (this.built === 'no') this.build();
    const now = stormAt(this.rules, hour, weather);
    this.now = now;
    this.fill(now, frame);
    this.sweep(now, seconds);
    this.strikes(now, frame);
    this.sounds(now, player);
    this.seen = { set: now.set, count: now.count, strike: now.strike };
  }

  private build(): void {
    if (!this.models.ready('hot-splinter')) return;
    this.built = 'made';
    this.splinter = this.models.spawn('hot-splinter');
    this.splinter.visible = false;
    this.group.add(this.splinter);
    this.events.prepare(this.group).then(() => {
      this.built = 'shown';
    });
  }

  private fill(now: StormNow, { seconds, player }: StormFrame): void {
    const { basins } = this.rules;
    const gold = brightBasins(this.rules, now);
    // It is there once the line of the wave has gone over it.
    const since = now.since * HOUR;
    basins.forEach((basin, i) => {
      const isFull = now.full && (!basin.high || now.high) && since > this.arrives(basin);
      const isGold = isFull && (basin.high || gold.includes(i));
      const [full, bright] = [this.fulls[i], this.brights[i]];
      if (full) full.visible = isFull && !isGold;
      if (!bright) return;
      if (isGold && !bright.visible) this.throw(basin.x, basin.y, basin.z, GOLD, 8, 3, 3);
      bright.visible = isGold;
      if (isGold) this.lamps.push(new THREE.Vector3(basin.x, basin.y + 0.6, basin.z));
    });
    if (seconds < this.due.gold) return;
    this.due.gold = seconds + 0.16;
    const open = basins.filter((_, i) => this.brights[i]?.visible);
    const one = open[Math.floor(Math.random() * open.length)];
    if (one && Math.hypot(one.x - player.x, one.z - player.z) < 40) {
      const a = Math.random() * Math.PI * 2;
      this.throw(one.x + Math.cos(a) * 1.8, one.y, one.z + Math.sin(a) * 1.4, GOLD, 1, 0.4, 1.6);
    }
  }

  /** Seconds after the seventh at which its line comes to a spot. */
  private arrives({ x, z }: { x: number; z: number }): number {
    const isle = this.sweeps.find((one) => z <= one.south && z >= one.north) ?? this.sweeps[0];
    return isle ? (isle.south - z + (x - isle.west) * SLANT) / PACE : 0;
  }

  /** One line of foam over the Terraces, from the sea and back into it. */
  private sweep(now: StormNow, seconds: number): void {
    const since = now.since * HOUR;
    const left = now.left * HOUR;
    const t = left < BEFORE ? -left : since;
    const longest = Math.max(
      ...this.sweeps.map(
        ({ south, north, west, east }) => (south - north + (east - west) * SLANT) / PACE,
      ),
    );
    const shown = t < longest + 0.6;
    this.crest.visible = shown;
    this.body.visible = shown;
    const step = Math.floor(seconds * STEPS);
    if (!shown || step === this.step) return;
    this.step = step;
    const { eye } = this.rules;
    const at = Math.floor(t * STEPS) / STEPS;
    let i = 0;
    for (const isle of this.sweeps) {
      const count = Math.ceil((isle.east - isle.west) / PIECE);
      for (let k = 0; k < count; k++, i++) {
        const x = isle.west + (k + 0.5) * PIECE;
        const jag = Math.sin(k * 2.7) * 0.3 + Math.sin(k * 0.61 + 2) * 0.7;
        const z = isle.south - at * PACE + (x - isle.west) * SLANT + jag;
        const ground = this.groundAt(x, z, now);
        const isIn = z < isle.south + BEFORE * PACE + 4 && z > isle.north - 2;
        const isHarbour = x > eye.x + HARBOUR.x && z > eye.z + HARBOUR.z;
        // Out at sea it is low, on the land it stands up.
        const tall = !isIn || isHarbour || ground === undefined ? 0 : ground > 0.2 ? 0.95 : 0.6;
        const bob = 0.75 + 0.25 * Math.sin(k * 1.9 + step * 1.3);
        this.put(this.body, i, x, (ground ?? 0) - 0.1, z - 0.7, PIECE, tall * bob, 2.4);
        this.put(
          this.crest,
          i,
          x,
          (ground ?? 0) + tall * bob - 0.16,
          z - 1.1,
          PIECE,
          tall === 0 ? 0 : 0.28 + 0.24 * bob,
          1.5,
        );
        if (tall > 0.9 && (k + step) % 9 === 0)
          this.throw(x, (ground ?? 0) + 0.8, z, SPRAY, 1, 2, 2.4);
      }
    }
    this.body.instanceMatrix.needsUpdate = true;
    this.crest.instanceMatrix.needsUpdate = true;
  }

  private put(
    mesh: THREE.InstancedMesh,
    i: number,
    x: number,
    y: number,
    z: number,
    wide: number,
    tall: number,
    deep: number,
  ): void {
    this.dummy.position.set(x, y, z);
    this.dummy.scale.set(tall > 0 ? wide : 0, tall, tall > 0 ? deep : 0);
    this.dummy.updateMatrix();
    mesh.setMatrixAt(i, this.dummy.matrix);
  }

  /** How high the ground stands that it runs over: 0 at sea, and nothing where it does not come up to. */
  private groundAt(x: number, z: number, now: StormNow): number | undefined {
    let top = 0;
    for (const { outline, high, y } of this.rules.reaches) {
      if (!inside(outline, x, z)) continue;
      if (high && !now.high) return undefined;
      top = Math.max(top, y);
    }
    return top;
  }

  private strikes(now: StormNow, { seconds, player, calm }: StormFrame): void {
    const { rules } = this;
    const struck = treeOf(rules, now);
    if (this.seen && this.seen.strike !== now.strike && now.struck * HOUR < 4 && struck) {
      this.boltAt = seconds;
      this.bolt.position.set(struck.x, struck.y + 4.6, struck.z);
      this.throw(struck.x, struck.y + 4.4, struck.z, EMBER, 14, 5, 4);
      const away = Math.hypot(struck.x - player.x, struck.z - player.z);
      if (away < 70) this.events.playAt('glassSings', struck.x, struck.z, 2);
    }
    this.bolt.visible = !calm && seconds - this.boltAt < BOLT;
    this.woken.visible = now.awake;
    if (now.awake && struck) {
      this.lamps.push(new THREE.Vector3(struck.x, struck.y + 3, struck.z));
    }
    const lies = this.splinterNow();
    if (this.splinter) {
      this.splinter.visible = lies !== undefined;
      if (lies) {
        this.splinter.position.set(lies.x, lies.y, lies.z);
        this.lamps.push(new THREE.Vector3(lies.x, lies.y + 0.8, lies.z));
      }
    }
    // The next one sings before it is struck, so that whoever wants to be there can be.
    const until = (now.struck < rules.clock.every ? rules.clock.every - now.struck : 0) * HOUR;
    const next = this.nextTree();
    if (seconds < this.due.sing) return;
    this.due.sing = seconds + 0.22;
    if (lies && Math.random() < 0.5) this.throw(lies.x, lies.y + 0.5, lies.z, EMBER, 1, 0.5, 1.4);
    if (next && until < SINGS && Math.hypot(next.x - player.x, next.z - player.z) < 50) {
      this.throw(next.x, next.y + 1.5 + Math.random() * 3, next.z, GOLD, 2, 1.6, 1);
      if (Math.random() < 0.2) this.events.playAt('glassSings', next.x, next.z, 1);
    }
  }

  /** Six that one can count by ear, and the seventh. */
  private sounds(now: StormNow, player: THREE.Vector3): void {
    const { seen } = this;
    if (!seen || crownShare(player.x, player.z) < 1) return;
    const { eye } = this.rules;
    // In the Eye one hears nothing of it.
    if (Math.hypot(player.x - eye.x, player.z - eye.z) < eye.radius) return;
    if (seen.set !== now.set) {
      this.events.play('waveBreaks');
      if (!this.told) {
        this.told = true;
        this.events.say('The seventh! What it brings stays in the basins for a while.', 5);
      }
    } else if (seen.count !== now.count) {
      this.events.play(now.count === 6 ? 'waveSixth' : 'waveCounts');
    }
  }

  private throw(
    x: number,
    y: number,
    z: number,
    colours: THREE.Color[],
    count: number,
    out: number,
    up: number,
  ): void {
    for (let i = this.sparks.howMany(count); i > 0; i--) {
      this.sparks.add({
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * out,
        vy: up * (0.6 + Math.random() * 0.7),
        vz: (Math.random() - 0.5) * out,
        life: 0.4 + Math.random() * 0.5,
        gravity: 4,
        ramp: colours,
        shapes: ['dot', 'dot'],
      });
    }
  }
}
