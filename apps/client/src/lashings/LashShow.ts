import { LASHINGS_SHOW } from '@fishly/content';
import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { LashEffect } from '../audio/lashRecipes';
import { Gulls } from '../dawdler/Gulls';
import type { Sparks } from '../effects/Sparks';
import { levelOf, ON_WATER } from '../hunts/glow';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { opensRound } from '../render/giveWay';
import { glows } from '../render/glow';
import { underwaterLight } from './light';
import { lashingsShare } from './look';

export interface LashEvents {
  playAt: (effect: LashEffect, x: number, z: number, size?: number) => void;
  ripple: (x: number, z: number) => void;
}

export interface LashFrame {
  delta: number;
  seconds: number;
  dark: number;
  /** How hard it blows, 0 to 1. */
  wind: number;
  player: THREE.Vector3;
  camera: THREE.Camera;
  /** Whether anything of the world out of doors is seen at all. */
  isOut: boolean;
  /** What the dead of the town owed has been paid, by this player: a light in every window. */
  isPaid: boolean;
}

const PACK = 'islet-lashings';
const GULLS = 'flotsam';
const { hung: HUNG, windows: WINDOWS, drop: DROP, pump: PUMP, bell: BELL } = LASHINGS_SHOW;
const { chimneys: CHIMNEYS, chimneyTop: CHIMNEY_TOP, pot: POT } = LASHINGS_SHOW;
/** Puffs a second out of each chimney, and off the pot. */
const PUFFS = 1.6;
const SOUP = 1.6;
/** Her pieces, each built about the middle of her keel. */
const PIECES: readonly (readonly [model: string, variant?: number])[] = [
  ['lash-hung-hull', 0],
  ['lash-hung-hull', 1],
  ['lash-hung-hull', 2],
  ['lash-hung-gallery'],
  ['lash-hung-cabin'],
  ['lash-hung-mid'],
  ['lash-hung-fore'],
];
/** She is drawn, and what moves here with her, within this of the middle of the town. */
const DRAWN_WITHIN = 170;
/** Heard and dripped on within this. */
const NEAR = 46;
const RADIANS = Math.PI / 180;
/** How wide she opens round whoever walks behind her, in metres. */
const OPEN = 5.2;

/** Seconds from one window to the next. */
const CANDLE_STAYS = 7;
/** How far before the glass the candle's light is drawn. */
const CANDLE_OUT = 0.1;
const GRAVITY = 9;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const DROPS = ramp('sparkWhite', 'poolFilm', 'poolTurquoise');

/**
 * What moves at Lashings: the ship that hangs over the Drop and sways, a candle
 * that goes from window to window in her, what drips off her, the light of the
 * lamps under water, the pump and the bell of the Dregs.
 */
export class LashShow {
  readonly group = new THREE.Group();
  /** About the crowns of the shears, which she swings from. */
  private readonly ship = new THREE.Group();
  private readonly candle: THREE.Mesh;
  /** One behind every window, for whoever has paid what was owed. */
  private readonly lit = new THREE.Group();
  private readonly opened = levelOf(0);
  private readonly shine = levelOf(0);
  private readonly time = levelOf(0);
  private readonly smoke = new Steam(34, 0xb9b2aa);
  private readonly soup = new Steam(8, 0xf0e8d8);
  private gulls: Gulls | undefined;
  private puffs = { smoke: 0, soup: 0, chimney: 0 };
  private readonly pale = levelOf(0);
  private beam: THREE.Group | undefined;
  private bell: THREE.Group | undefined;
  private stands = false;
  private due = { drip: 0, chair: 0, bell: 0 };
  private readonly fallen: { at: number; x: number; z: number }[] = [];
  private stroke = 0;
  private readonly aim = new THREE.Vector3();
  private readonly flame = uniform(new THREE.Color(PALETTE.lantern));

  constructor(
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
    private readonly events: LashEvents,
  ) {
    this.group.name = 'lashings';
    this.group.visible = false;
    this.ship.position.set(HUNG.x, HUNG.from, HUNG.z);
    this.ship.rotation.order = 'YXZ';
    this.ship.rotation.y = HUNG.turn * RADIANS;

    const light = underwaterLight(PALETTE.windowLit, DROP.reach, this.shine, this.time);
    const lamps = new THREE.InstancedMesh(light.geometry, light.material, DROP.lamps.length);
    DROP.lamps.forEach(({ x, z }, i) => {
      lamps.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, ON_WATER, z));
    });
    lamps.frustumCulled = false;
    lamps.renderOrder = 2;
    const under = underwaterLight(PALETTE.ghostWall, 12, this.pale, this.time);
    // One copy, for the light is written for copies.
    const hers = new THREE.InstancedMesh(under.geometry, under.material, 1);
    hers.setMatrixAt(0, new THREE.Matrix4());
    hers.frustumCulled = false;
    hers.position.set(HUNG.x, ON_WATER - 0.02, HUNG.z);
    hers.rotation.y = HUNG.turn * RADIANS;
    hers.scale.set(0.62, 1, 1.25);
    hers.renderOrder = 1;

    const material = new THREE.MeshBasicNodeMaterial();
    material.colorNode = this.flame;
    glows(material, this.flame.mul(this.pale.mul(0.8)) as unknown as THREE.Node<'vec3'>);
    opensRound(material, this.opened as unknown as THREE.Node<'float'>);
    this.candle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.36), material);
    this.ship.add(this.candle);
    for (const [z, y, x] of WINDOWS) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.6), material);
      pane.position.set(x + CANDLE_OUT, HUNG.y - HUNG.from + y + 0.2, z);
      this.lit.add(pane);
    }
    this.lit.visible = false;
    this.ship.add(this.lit);
    this.group.add(this.ship, lamps, hers, this.smoke.mesh, this.soup.mesh);
  }

  /** Puts up what moves, once its file is here. Says whether it stands. */
  private raise(): boolean {
    if (this.stands) return true;
    if (!this.models.holds(PACK)) {
      this.models.fetch(PACK);
      return false;
    }
    this.stands = true;
    const { group } = this.models.place(
      PIECES.map(([model, variant = 0]) => ({ model, variant, x: 0, y: HUNG.y - HUNG.from, z: 0 })),
    );
    // Materials of her own, so that she can open before whoever walks behind her.
    const own = new Map<THREE.Material, THREE.Material>();
    group.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      const shared = part.material as THREE.NodeMaterial;
      let mine = own.get(shared) as THREE.NodeMaterial | undefined;
      if (!mine) {
        mine = shared.clone() as THREE.NodeMaterial;
        opensRound(mine, this.opened as unknown as THREE.Node<'float'>);
        own.set(shared, mine);
      }
      part.material = mine;
    });
    this.ship.add(group);
    // What she hangs in is made fast above, and does not swing by as much as can be seen.
    const slings = this.models.spawn('lash-hung-slings');
    slings.position.y = HUNG.y - HUNG.from;
    this.ship.add(slings);

    this.beam = this.models.spawn('lash-pump-beam');
    this.beam.rotation.order = 'YXZ';
    this.beam.position.set(PUMP.x, PUMP.y, PUMP.z);
    this.beam.rotation.y = PUMP.turn * RADIANS;
    this.bell = this.models.spawn('lash-bell-cup');
    this.bell.rotation.order = 'YXZ';
    this.bell.position.set(BELL.x, BELL.y, BELL.z);
    this.bell.rotation.y = BELL.turn * RADIANS;
    this.group.add(this.beam, this.bell);
    return true;
  }

  update(frame: LashFrame): void {
    const { player, seconds, dark, wind } = frame;
    const away = Math.hypot(player.x - HUNG.x, player.z - HUNG.z);
    this.group.visible = frame.isOut && away < DRAWN_WITHIN && this.raise();
    if (!this.group.visible) return;
    const share = lashingsShare(player.x, player.z);

    // She swings by whole steps, as something that heavy does, and more in a wind.
    const step = (value: number): number => Math.round(value * 5) / 5;
    const wide = 0.006 + wind * 0.012;
    this.ship.rotation.z = step(Math.sin(seconds * 0.42)) * wide;
    this.ship.rotation.x = step(Math.sin(seconds * 0.31 + 1)) * wide * 0.5;
    this.open(frame);

    this.shine.value = dark * (0.86 + 0.14 * Math.sin(seconds * 0.7));
    this.pale.value = dark * (0.62 + 0.12 * Math.sin(seconds * 0.43 + 2));
    this.time.value = seconds;
    this.breathe(frame);
    this.fly(seconds);
    this.lit.visible = frame.isPaid;
    if (frame.isPaid) this.candle.visible = false;
    else this.carry(seconds);
    this.rock(seconds, share, wind);
    if (away < NEAR) {
      // Then she has stopped. Nobody knew that it was them.
      if (!frame.isPaid) this.drip(seconds);
      if (seconds > this.due.chair) {
        if (this.due.chair > 0) this.events.playAt('chairAbove', HUNG.x, HUNG.z);
        this.due.chair = seconds + 34 + Math.random() * 50;
      }
    }
  }

  /** How wide she is open: while she is between the camera and the player, and not otherwise. */
  private open({ camera, player, delta }: LashFrame): void {
    camera.getWorldDirection(this.aim).negate();
    const { x: dx, y: dy, z: dz } = this.aim;
    const [sin, cos] = [Math.sin(HUNG.turn * RADIANS), Math.cos(HUNG.turn * RADIANS)];
    let hides = false;
    // Up along the line from the player's chest to the camera, wherever she could be.
    for (let y = HUNG.y - 0.5; y <= HUNG.y + HUNG.tall && !hides; y += 0.5) {
      const t = (y - player.y - 1) / dy;
      if (t <= 0) continue;
      const [x, z] = [player.x + dx * t - HUNG.x, player.z + dz * t - HUNG.z];
      const long = x * sin + z * cos;
      const across = x * cos - z * sin;
      hides = Math.abs(long) < HUNG.half.long && Math.abs(across) < HUNG.half.wide;
    }
    const aim = hides ? OPEN : 0;
    const step = delta * OPEN * 2.4;
    this.opened.value += Math.max(-step, Math.min(step, aim - this.opened.value));
  }

  /** The candle goes along the row, waits at a window, and goes on. */
  private carry(seconds: number): void {
    const [from, to] = [
      Math.floor(seconds / CANDLE_STAYS),
      (seconds % CANDLE_STAYS) / CANDLE_STAYS,
    ];
    const at = (step: number) => {
      const turn = step % (WINDOWS.length * 2 - 2);
      return WINDOWS[turn < WINDOWS.length ? turn : WINDOWS.length * 2 - 2 - turn] ?? WINDOWS[0];
    };
    const [[az, ay, ax], [bz, by, bx]] = [at(from), at(from + 1)];
    const walk = Math.max(0, (to - 0.7) / 0.3);
    // Between two windows there is a wall, and nothing is seen of it.
    this.candle.visible = walk <= 0.12 || walk >= 0.88;
    this.candle.position.set(
      ax + (bx - ax) * walk + CANDLE_OUT,
      HUNG.y - HUNG.from + ay + (by - ay) * walk + 0.2,
      az + (bz - az) * walk,
    );
  }

  /** Smoke off the roofs, and what rises from the pot, both leaning with the wind. */
  private breathe({ delta, wind }: LashFrame): void {
    const lean = 0.25 + wind * 1.2;
    for (this.puffs.smoke += PUFFS * CHIMNEYS.length * delta; this.puffs.smoke >= 1; ) {
      this.puffs.smoke--;
      const roof = CHIMNEYS[this.puffs.chimney++ % CHIMNEYS.length];
      if (!roof) continue;
      const vx = lean * (0.8 + Math.random() * 0.4);
      const life = 2.4 + Math.random() * 1.4;
      const from = { x: roof.x, y: CHIMNEY_TOP, z: roof.z };
      this.smoke.add({ ...from, vx, vy: 0.8, vz: -vx * 0.6, life, from: 0.16, to: 0.5 });
    }
    for (this.puffs.soup += SOUP * delta; this.puffs.soup >= 1; ) {
      this.puffs.soup--;
      const x = POT.x + (Math.random() - 0.5) * 0.5;
      const z = POT.z + (Math.random() - 0.5) * 0.5;
      const up = { vx: lean * 0.4, vy: 0.6, vz: -lean * 0.2, life: 1.4, from: 0.08, to: 0.24 };
      this.soup.add({ x, y: POT.y, z, ...up });
    }
    this.smoke.update(delta);
    this.soup.update(delta);
  }

  /** Round and round over the fish buyer, once their own file is here. */
  private fly(seconds: number): void {
    if (!this.gulls) {
      if (!this.models.holds(GULLS)) {
        this.models.fetch(GULLS);
        return;
      }
      this.gulls = new Gulls(this.models);
      this.gulls.group.position.set(LASHINGS_SHOW.gulls.x, 0, LASHINGS_SHOW.gulls.z);
      this.group.add(this.gulls.group);
    }
    this.gulls.update(seconds);
  }

  private rock(seconds: number, share: number, wind: number): void {
    if (this.beam) {
      const turn = seconds * 1.9;
      this.beam.rotation.z = Math.sin(turn) * 0.2;
      const stroke = Math.floor(turn / Math.PI);
      if (stroke !== this.stroke) {
        this.stroke = stroke;
        if (share > 0.5 && stroke % 2 === 0) this.events.playAt('pumpStroke', PUMP.x, PUMP.z);
      }
    }
    if (this.bell) {
      this.bell.rotation.z = Math.sin(seconds * 1.1) * (0.05 + wind * 0.1);
      if (seconds > this.due.bell) {
        if (this.due.bell > 0 && share > 0.5) this.events.playAt('dregsBell', BELL.x, BELL.z);
        this.due.bell = seconds + 9 + Math.random() * (16 - wind * 8);
      }
    }
  }

  /** What still runs out of her, after all these years. */
  private drip(seconds: number): void {
    for (const [i, { at, x, z }] of [...this.fallen.entries()].reverse()) {
      if (seconds < at) continue;
      this.fallen.splice(i, 1);
      this.events.ripple(x, z);
      if (Math.random() < 0.4) this.events.playAt('bilgeDrip', x, z);
    }
    if (seconds < this.due.drip) return;
    this.due.drip = seconds + 0.35 + Math.random() * 0.9;
    const long = (Math.random() * 2 - 1) * 11;
    const across = (Math.random() * 2 - 1) * 2.6;
    const [sin, cos] = [Math.sin(HUNG.turn * RADIANS), Math.cos(HUNG.turn * RADIANS)];
    const x = HUNG.x + long * sin + across * cos;
    const z = HUNG.z + long * cos - across * sin;
    const falls = Math.sqrt((2 * (HUNG.y - 0.6)) / GRAVITY);
    for (let i = 0; i < 2; i++) {
      this.sparks.add({
        x,
        y: HUNG.y - 0.4 - i * 0.25,
        z,
        vx: 0,
        vy: 0,
        vz: 0,
        gravity: GRAVITY,
        life: falls,
        ramp: DROPS,
        shapes: ['dot'],
      });
    }
    this.fallen.push({ at: seconds + falls, x, z });
  }
}
