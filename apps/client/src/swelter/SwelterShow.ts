import { type Corner, HAZARDS, SWELTER, SWELTER_RAIN, type Weather } from '@fishly/content';
import { ISLETS } from '@fishly/content/lanternquay';
import { type HazardRequest, type PourRequest, type RainNow, rainAt } from '@fishly/shared';
import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { SwelterEffect } from '../audio/swelterRecipes';
import type { Sparks } from '../effects/Sparks';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { GreatRoof, givesWay } from '../render/giveWay';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import type { TrapUse } from '../traps/TrapDesk';
import { raiseWater } from '../water/level';
import { fallMaterial, fallShape } from '../water/Pools';
import { Flood, type Reach, RISES } from './Flood';
import { HuffShow } from './HuffShow';
import { JugShow } from './JugShow';
import { swelterShare } from './look';

export interface SwelterEvents {
  say: (words: string, lasts?: number) => void;
  playAt: (effect: SwelterEffect, x: number, z: number, size?: number) => void;
  play: (effect: SwelterEffect) => void;
  pour: (request: PourRequest) => void;
  pick: (request: HazardRequest) => void;
  /** The player's own id in the room, and what they have on over their clothes. */
  self: () => string | undefined;
  worn: () => string;
  /** Makes the shaders of something that is still hidden, beside the game. */
  prepare: (thing: THREE.Object3D) => Promise<void>;
}

export interface SwelterFrame {
  delta: number;
  seconds: number;
  hour: number;
  weather: Weather;
  /** 0 by day to 1 by night. */
  dark: number;
  player: THREE.Vector3;
  camera: THREE.Camera;
  /** Out of doors, in the world. */
  isOut: boolean;
}

type FloatNode = THREE.Node<'float'>;
const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const SPRAY = ramp('sparkWhite', 'poolFilm', 'poolMint', 'poolTurquoise');
const DUST = ramp('sparkWhite', 'sunGold', 'mothDusk', 'nightViolet');
/** Within this of the temple its water is heard. */
const ROARS = 34;
/** Reaches of the river, from the court down, and what colour each is in flood. */
const COLOURS: readonly Paint[] = [
  'poolDeep',
  'poolDeep',
  'bronze',
  'bronze',
  'bronzeDark',
  'riverTea',
  'riverTeaDeep',
];
/** The Night Bed opens in so many goes, one bank of flowers after another. */
const BANKS = 5;

/** The heights and reaches of the river as the game data has them, top to bottom. */
function reachesOf(): Reach[] {
  const pools = ISLETS.filter(({ part }) => part?.of === SWELTER.place)
    .flatMap(({ pools = [] }) => pools)
    .filter(({ flow }) => flow)
    .sort((a, b) => b.y - a.y);
  return pools.map(({ outline, flow = [], y }, i) => {
    // All but the court's are written as so many cross sections; its pool is taken by its middle line.
    const regular = outline.length === flow.length * 2;
    const left: Corner[] = regular ? [...outline.slice(0, flow.length)] : [];
    const right: Corner[] = regular ? [...outline.slice(flow.length)].reverse() : [];
    if (!regular) {
      flow.forEach(([x, z], k) => {
        const [bx, bz] = flow[k + 1] ?? [x, z];
        const [ax, az] = flow[k - 1] ?? [x, z];
        const long = Math.hypot(bx - ax, bz - az) || 1;
        const half = 3.4;
        const [nx, nz] = [(-(bz - az) / long) * half, ((bx - ax) / long) * half];
        left.push([x + nx, z + nz]);
        right.push([x - nx, z - nz]);
      });
    }
    return { left, right, y, colour: COLOURS[i] ?? 'riverTea' };
  });
}

/** What runs over the temple while it rains: out of the bowl, off its roof, down its steps. */
function templeFalls() {
  const { x, floor, bowl, head } = SWELTER.temple;
  const falls: Parameters<typeof fallShape>[0][number][] = [];
  const rim = bowl.y + 3.35;
  // Between the petals: two over the front, two at the sides, onto the roof and down past it.
  for (const side of [-1, 1]) {
    falls.push(
      { x: x + side * 3.35, z: bowl.z + 8, out: 1.1, from: rim, to: floor - 0.4, width: 3 },
      { x: x + side * 8, z: bowl.z + 3.3, out: 1, from: rim, to: floor + 5, width: 2.6 },
    );
  }
  for (const door of SWELTER.temple.doors) {
    falls.push({ x: door.x, z: head + 0.55, out: 0.4, from: floor + 4.95, to: floor, width: 3 });
  }
  for (let step = 0; step < 5; step++) {
    const wide = 30 - step * 1.2;
    const z = head + 6.5 - step * 1.3;
    const y = floor - 2.5 + step * 0.5;
    for (let k = 0; k < 5; k++) {
      const w = wide / 5;
      falls.push({
        x: x - wide / 2 + w * (k + 0.5),
        z: z + 0.03,
        out: 0.22,
        from: y + 0.55,
        to: y,
        width: w - 0.3,
      });
    }
  }
  return falls;
}

/** Drops that run off the rim of the leaf, all the way round but at its stalk. */
function rimShape(): THREE.BufferGeometry {
  const { x, z, halfX, halfZ, y } = SWELTER.leaf;
  const positions: number[] = [];
  const uvs: number[] = [];
  const edges: number[] = [];
  const shares: number[] = [];
  const index: number[] = [];
  const count = 56;
  const foot = 1.1;
  let along = 0;
  let last: Corner | undefined;
  for (let i = 0; i <= count; i++) {
    const a = Math.PI * 2 * (0.06 + (0.88 * i) / count);
    const front = Math.max(0, -Math.cos(a));
    const at: Corner = [
      x + Math.sin(a) * halfX * (1 - 0.2 * front ** 2),
      z - Math.cos(a) * halfZ * (1 + 0.5 * front ** 12),
    ];
    if (last) along += Math.hypot(at[0] - last[0], at[1] - last[1]);
    last = at;
    for (const share of [0, 1]) {
      positions.push(at[0], y - 0.1 + (foot - y) * share, at[1]);
      uvs.push(along, (y - foot) * share);
      edges.push(1);
      shares.push(share * 0.8);
    }
    if (i > 0) {
      const to = i * 2;
      index.push(to - 2, to - 1, to, to, to - 1, to + 1);
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  shape.setAttribute('edge', new THREE.Float32BufferAttribute(edges, 1));
  shape.setAttribute('share', new THREE.Float32BufferAttribute(shares, 1));
  shape.setAttribute('cold', new THREE.Float32BufferAttribute(new Float32Array(shares.length), 1));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}

const inWords = (hours: number): string => {
  // An hour of the day is a minute of whoever reads this.
  const seconds = Math.round(hours * 60);
  if (seconds < 50) return `in ${Math.max(5, Math.round(seconds / 5) * 5)} seconds`;
  const minutes = Math.round(hours);
  return minutes <= 1 ? 'in a minute' : `in ${minutes} minutes`;
};

/**
 * Everything on Swelter that moves, opens or runs: the leaf over the town, its
 * clock, the temple as it turns into a waterfall, the river as it rises, the
 * jugs that light up as they fill, the garden that opens after dusk, and how all
 * of it dries again. It follows from the hour and the weather, so nothing is sent.
 */
export class SwelterShow {
  readonly group = new THREE.Group();
  readonly roof: GreatRoof;
  /** Lamps that are no model's: the open flowers of the Night Bed. */
  readonly lamps: THREE.Vector3[] = [];
  /** What the rain does now. */
  rain: RainNow = rainAt(SWELTER_RAIN, 0);

  readonly jugs: JugShow;
  private readonly huff: HuffShow;
  private hour = 0;

  private readonly flood = new Flood(reachesOf());
  private readonly runs = uniform(0);
  private readonly drips = uniform(0);
  private readonly temple: THREE.Mesh;
  private readonly rim: THREE.Mesh;
  private readonly moths: THREE.InstancedMesh;
  private readonly steam = new Steam(60, PALETTE.poolFilm);
  private built: 'no' | 'made' | 'shown' = 'no';
  private readonly flowers: { shut: THREE.Group; open: THREE.Group; lights: THREE.Vector3[] }[] =
    [];
  private float: THREE.Group | undefined;
  private opened = 0;
  private level = 0;
  private was: RainNow['state'] | undefined;
  private due = { spray: 0, runs: 0, puff: 0, moth: 0 };
  private told = false;
  private readonly dummy = new THREE.Object3D();

  constructor(
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
    private readonly events: SwelterEvents,
  ) {
    this.group.name = 'swelter';
    this.roof = new GreatRoof(new ToonMaterial({ vertexColors: true }), SWELTER.leaf);
    const falls = fallMaterial(this.runs as unknown as FloatNode);
    // Whoever stands behind the water is seen all the same.
    falls.maskNode = givesWay();
    this.temple = new THREE.Mesh(fallShape(templeFalls()), falls);
    this.temple.receiveShadow = true;
    const drops = fallMaterial(this.drips as unknown as FloatNode);
    drops.maskNode = givesWay();
    this.rim = new THREE.Mesh(rimShape(), drops);
    const { say, playAt, self, pour, pick } = events;
    this.jugs = new JugShow(models, sparks, { say, playAt, self, ask: pour });
    this.huff = new HuffShow(HAZARDS, sparks, { playAt, pick });
    this.moths = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.13, 0.13),
      this.lit('sunGold', 0.8),
      14,
    );
    for (const mesh of [this.temple, this.rim, this.moths]) {
      mesh.raycast = () => {};
      mesh.visible = false;
    }
    this.moths.frustumCulled = false;
    this.group.add(
      this.flood.mesh,
      this.temple,
      this.rim,
      this.jugs.group,
      this.huff.group,
      this.moths,
      this.steam.mesh,
    );
    this.group.visible = false;
    // Only the river rises: the Basin runs over, and the pool in the Huff would not dream of it.
    raiseWater((area, habitat) =>
      area === SWELTER.place && habitat === 'steeped-river' ? this.level * RISES : 0,
    );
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

  private falling = 0;

  /** How hard its own rain falls at a spot, for the light there: nothing where it is dry. */
  wetAt(x: number, z: number): number {
    if (swelterShare(x, z) <= 0) return 0;
    const dry = SWELTER.shelters.some(
      (one) => Math.hypot((x - one.x) / one.halfX, (z - one.z) / one.halfZ) < 1,
    );
    return dry ? 0 : this.falling;
  }

  /** What the player can do where they stand. */
  use(x: number, z: number): TrapUse | undefined {
    const { clock } = SWELTER;
    const away = Math.hypot(clock.x - x, clock.z - z);
    const other = this.jugs.use(x, z) ?? this.huff.use(x, z, this.hour, this.events.worn());
    if (other && other.away < away) return other;
    if (away > 2.4) return undefined;
    return { label: 'Read the clock', away, use: () => this.events.say(this.words(), 5) };
  }

  private words(): string {
    const { state, left, next } = this.rain;
    if (state === 'falls') {
      return `The float is at the top. It goes on raining for ${inWords(left).replace('in ', '')}.`;
    }
    const river = state === 'dries' ? ' The river is still up.' : '';
    return `The next rain comes ${inWords(next)}.${river}`;
  }

  update(frame: SwelterFrame): void {
    const { delta, seconds, hour, weather, player, isOut } = frame;
    this.hour = hour;
    const middle = SWELTER.leaf;
    const near = isOut && swelterShare(player.x, player.z) > 0;
    this.group.visible = near && this.built === 'shown';
    this.rain = rainAt(SWELTER_RAIN, hour, weather);
    // A change of weather moves the clock on; the water still takes its time.
    const by = delta / 9;
    this.level += Math.min(by, Math.max(-by, this.rain.level - this.level));
    const falls = this.rain.state === 'falls' ? 1 : 0;
    this.falling += Math.min(delta / 5, Math.max(-delta / 5, falls - this.falling));
    if (!near) {
      this.was = undefined;
      this.lamps.length = 0;
      this.jugs.gone();
      return;
    }
    if (this.built === 'no') this.build();
    this.roof.update(delta, player, frame.camera);
    this.flood.level = this.level;
    // The bowl holds a little back: it runs over some seconds after the rain has begun, and to the last drop.
    this.runs.value = Math.round(Math.max(0, (this.level - 0.12) / 0.88) * 12) / 12;
    this.temple.visible = this.runs.value > 0;
    this.drips.value =
      Math.round(Math.max(this.falling * 0.3, this.rain.state === 'dries' ? 0.1 : 0) * 40) / 40;
    this.rim.visible = this.drips.value > 0;
    this.jugs.update({ delta, seconds, rain: this.rain, player });
    this.huff.update(delta, seconds, player, this.events.worn() === 'sweet-nod');
    this.runClock();
    this.openFlowers(frame);
    this.tellAndSound(frame);
    this.spray(seconds, player, middle);
    this.steam.update(delta);
  }

  private build(): void {
    if (!this.models.ready('great-leaf') || !this.models.ready('night-flower')) return;
    if (!this.jugs.ready) return;
    this.jugs.build();
    this.built = 'made';
    const { leaf, clock, flowers } = SWELTER;
    const blade = this.models.spawn('great-leaf');
    blade.traverse((part) => {
      if (part instanceof THREE.Mesh) {
        part.material = this.roof.material;
        part.raycast = () => {};
      }
    });
    blade.position.set(leaf.x, leaf.y, leaf.z);
    this.float = this.models.spawn('drip-float');
    this.float.rotation.y = (24 * Math.PI) / 180;
    this.float.position.set(clock.x, clock.y + clock.from, clock.z);
    this.group.add(blade, this.float);
    for (let bank = 0; bank < BANKS; bank++) {
      const here = flowers
        .filter((_, i) => i % BANKS === bank)
        .map((flower) => ({
          ...flower,
          turn: (flower.turn * Math.PI) / 180,
          model: 'night-flower',
        }));
      const shut = this.models.place(here.map((one) => ({ ...one, variant: 0 })));
      const open = this.models.place(here.map((one) => ({ ...one, variant: 1 })));
      this.group.add(shut.group, open.group);
      this.flowers.push({ shut: shut.group, open: open.group, lights: open.lights });
    }
    // Its waters are kinds of surface that nothing else has. A boat is still far off.
    this.events.prepare(this.group).then(() => {
      this.built = 'shown';
    });
  }

  /** The float rides up the clock as the next rain comes near, and sinks while it falls. */
  private runClock(): void {
    if (!this.float) return;
    const { clock } = SWELTER;
    const { state, share, next } = this.rain;
    const whole = SWELTER_RAIN.every - SWELTER_RAIN.falls;
    const up = state === 'falls' ? 1 - share : 1 - Math.min(1, next / whole);
    // By whole pixels, like all that moves here.
    const y = clock.from + (clock.to - clock.from) * up;
    this.float.position.y = clock.y + Math.round(y * 16) / 16;
  }

  private openFlowers({ hour, seconds, delta, player, dark }: SwelterFrame): void {
    const { from, to, takes } = SWELTER.opens;
    const since = (((hour - from) % 24) + 24) % 24;
    const night = (((to - from) % 24) + 24) % 24;
    this.opened =
      since < night ? Math.min(1, since / takes) : Math.max(0, 1 - (since - night) / takes);
    this.lamps.length = 0;
    this.flowers.forEach(({ shut, open, lights }, bank) => {
      const isOpen = this.opened * BANKS > bank + 0.5;
      if (isOpen !== open.visible || shut.visible === open.visible) {
        const [spot] = lights;
        if (
          spot &&
          open.visible !== isOpen &&
          Math.hypot(spot.x - player.x, spot.z - player.z) < 30
        ) {
          this.events.playAt('petalsStir', spot.x, spot.z, 1);
        }
        open.visible = isOpen;
        shut.visible = !isOpen;
      }
      if (isOpen && dark > 0.2) this.lamps.push(...lights);
    });
    // Gold moths go round and round the open ones.
    const flowers = SWELTER.flowers;
    this.moths.visible = this.opened > 0.5;
    if (!this.moths.visible) return;
    const t = Math.floor(seconds * 12) / 12;
    for (let i = 0; i < this.moths.count; i++) {
      const flower = flowers[i % flowers.length];
      if (!flower) continue;
      const a = t * (0.5 + (i % 5) * 0.13) + i * 2.1;
      const out = 1.2 + 0.7 * Math.sin(t * 0.31 + i);
      this.dummy.position.set(
        flower.x + Math.cos(a) * out,
        flower.y + 3.4 + 0.6 * Math.sin(t * 0.9 + i * 1.7),
        flower.z + Math.sin(a) * out,
      );
      this.dummy.scale.setScalar(Math.sin(t * 14 + i) > -0.3 ? 1 : 0.5);
      this.dummy.rotation.set(-0.5, Math.PI / 4, 0);
      this.dummy.updateMatrix();
      this.moths.setMatrixAt(i, this.dummy.matrix);
    }
    this.dummy.rotation.set(0, 0, 0);
    this.moths.instanceMatrix.needsUpdate = true;
    this.due.moth -= delta;
    if (this.due.moth <= 0) {
      this.due.moth = 0.5;
      const flower = flowers[Math.floor(Math.random() * flowers.length)];
      if (flower && Math.hypot(flower.x - player.x, flower.z - player.z) < 24) {
        this.throw(flower.x, flower.y + 3.3, flower.z, DUST, 2, 0.3, 0.4);
      }
    }
  }

  /** The leaves roll before it begins; it begins; it is over. */
  private tellAndSound({ seconds, player }: SwelterFrame): void {
    const { state } = this.rain;
    const { temple } = SWELTER;
    const ashore = swelterShare(player.x, player.z) >= 1;
    const away = Math.hypot(player.x - temple.x, player.z - temple.head);
    if (this.was !== undefined && this.was !== state && ashore) {
      if (state === 'comes') this.events.play('leavesRoll');
      if (state === 'falls') {
        if (away < ROARS * 2.4) this.events.playAt('bowlSpills', player.x, player.z, 2);
        if (!this.told) {
          this.told = true;
          this.events.say('It rains. Up on the hill the temple begins to run.', 5);
        }
      }
      if (state === 'dries') this.events.play('lastDrop');
    }
    this.was = state;
    if (away < ROARS && this.runs.value > 0.2 && seconds > this.due.runs) {
      this.due.runs = seconds + 1.9;
      this.events.playAt('stepsRun', temple.x, temple.head, 1 + 2 * this.runs.value);
    }
  }

  /** Drops where the water lands, and steam where the ground gives it back. */
  private spray(seconds: number, player: THREE.Vector3, leaf: { x: number; z: number }): void {
    const { temple } = SWELTER;
    if (this.runs.value > 0.3 && seconds > this.due.spray) {
      this.due.spray = seconds + 0.12;
      if (Math.hypot(player.x - temple.x, player.z - temple.head) < 46) {
        const [x, y, z] =
          Math.random() < 0.5
            ? [
                temple.x + (Math.random() < 0.5 ? -3.35 : 3.35) + (Math.random() - 0.5) * 2.4,
                temple.floor - 0.4,
                temple.bowl.z + 9.2,
              ]
            : [temple.x + (Math.random() - 0.5) * 20, temple.floor - 2.5, temple.head + 12.6];
        this.throw(x, y, z, SPRAY, 3, 1.6, 1.8);
      }
    }
    if (this.rain.state !== 'dries' || seconds <= this.due.puff) return;
    this.due.puff = seconds + 0.22;
    const a = Math.random() * Math.PI * 2;
    const far = 3 + Math.random() * 13;
    const [x, z] = [player.x + Math.cos(a) * far, player.z + Math.sin(a) * far];
    if (swelterShare(x, z) < 1 || Math.hypot(x - leaf.x, z - leaf.z) < 18) return;
    this.steam.add({
      x,
      y: player.y + 0.1,
      z,
      vx: 0.12,
      vy: 0.7 + Math.random() * 0.4,
      vz: -0.06,
      life: 2 + Math.random(),
      from: 0.04,
      to: 0.2 + Math.random() * 0.12,
    });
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
        vz: (Math.random() - 0.3) * out,
        life: 0.4 + Math.random() * 0.4,
        gravity: 5,
        ramp: colours,
        shapes: ['dot', 'dot'],
      });
    }
  }
}
