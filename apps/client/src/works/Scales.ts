import type { SeaPlace } from '@fishly/content';
import { ISLETS, LEVEL_BASIN, SCALES } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { IsleEvents, IsleShow, IslesFrame } from '../isles/IslesShow';
import { Veil } from '../isles/veil';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { faceted, ToonMaterial } from '../render/toon';
import { buildPools } from '../water/Pools';
import type { WorksState } from './state';

/** How far the ends of the beam go up and down, in metres. */
const SWINGS = 0.9;
/** Seconds the beam takes from one side to the other, and the basin to fill or to run dry. */
const TILTS = 1.6;
const FILLS = 2.2;
/** Steps to a second in which stone moves: it grinds, and does not glide. */
const STEPS = 12;
/** A stone of so many grams is drawn as built. It is never less than so much of that, or more than so much. */
const STONE_AS_BUILT = 22_000;
const STONE_SIZES = [0.72, 1.25] as const;
/** The water's bands, from the rim to the middle: how wide, how high over the first, and its colour. */
const BANDS = [
  [1, 0, PALETTE.poolMint],
  [0.84, 0.012, PALETTE.poolTurquoise],
  [0.56, 0.024, PALETTE.poolDeep],
] as const;
/** Nearer than this a player hears the stone and is told of the water. */
const NEAR = 17;

/** The beam, the bowls and the basin of the Weighhouse, as they stand for the player at this page. */
export class Scales implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly veil = new Veil(1.3, 2.4);
  private readonly beam: THREE.Object3D;
  private readonly bowls: { root: THREE.Group; side: -1 | 1 }[];
  private readonly stone: THREE.Object3D;
  private readonly fish: THREE.Object3D;
  private readonly water = new THREE.Group();
  private lean = -1;
  private level = 0;
  private wasFull: boolean | undefined;
  private nextGrind = 0;

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
    private readonly events: IsleEvents,
    private readonly state: WorksState,
  ) {
    this.place = at.id;
    this.group.name = 'scales';
    this.group.position.set(at.x, 0, at.z);
    const spawn = (name: string): THREE.Object3D => {
      const model = models.spawn(name);
      this.veil.cover(model);
      return model;
    };
    this.beam = spawn('scale-beam');
    this.beam.rotation.order = 'YXZ';
    this.beam.position.set(SCALES.x, SCALES.y, SCALES.z);
    this.stone = spawn('scale-stone');
    this.fish = spawn('scale-catch');
    this.bowls = ([-1, 1] as const).map((side) => {
      const root = new THREE.Group();
      root.rotation.y = (SCALES.turn * Math.PI) / 180;
      const inside = side < 0 ? this.fish : this.stone;
      inside.position.y = -SCALES.drop + 0.4;
      root.add(spawn('scale-bowl'), inside);
      return { root, side };
    });
    for (const [share, over, color] of BANDS) {
      const disc = new THREE.CircleGeometry(LEVEL_BASIN.radius * share, share === 1 ? 28 : 13);
      disc.rotateX(-Math.PI / 2);
      const band = new THREE.Mesh(faceted(disc), new ToonMaterial({ color }));
      band.position.set(LEVEL_BASIN.x, over, LEVEL_BASIN.z);
      band.raycast = () => {};
      this.water.add(band);
    }
    const pool = ISLETS.find(({ id }) => id === at.id)?.pools?.find((one) => one.comesAndGoes);
    if (pool) {
      const shifted = { ...pool, y: 0.04 };
      const steps = buildPools([shifted], []);
      let done = steps.next();
      while (!done.done) done = steps.next();
      // Its corners are in the sea, and this group is round the place's middle.
      done.value.position.set(-at.x, 0, -at.z);
      this.water.add(done.value);
    }
    this.group.add(this.beam, ...this.bowls.map(({ root }) => root), this.water);
    this.hang(-1);
  }

  update({ delta, seconds, player, camera }: IslesFrame): void {
    this.veil.round(player, camera);
    const { state } = this;
    const isFull = seconds < state.basinUntil;
    const wanted = isFull ? 0 : state.lean;
    const before = this.lean;
    const most = (delta * 2) / TILTS;
    this.lean += Math.max(-most, Math.min(most, wanted - this.lean));
    const near = Math.hypot(player.x - this.at.x, player.z - this.at.z) < NEAR;
    if (this.lean !== before) {
      this.hang(Math.round(this.lean * STEPS) / STEPS);
      if (near && seconds >= this.nextGrind) {
        this.nextGrind = seconds + 0.9;
        this.events.playAt('stoneTurn', this.at.x + SCALES.x, this.at.z + SCALES.z);
      }
    }
    this.fish.visible = isFull || state.hasFish;
    const [least, largest] = STONE_SIZES;
    const size = Math.max(least, Math.min(largest, Math.cbrt(state.stone / STONE_AS_BUILT)));
    this.stone.scale.setScalar(size);
    this.fill(delta, isFull, near);
  }

  private fill(delta: number, isFull: boolean, near: boolean): void {
    if (this.wasFull !== undefined && this.wasFull !== isFull && near) {
      this.events.say(
        isFull
          ? 'The bowls hang level, and the basin fills. Ten minutes!'
          : 'The stone comes down, and the basin runs dry.',
      );
      if (isFull) {
        this.events.playAt('basinFills', this.at.x + LEVEL_BASIN.x, this.at.z + LEVEL_BASIN.z);
      }
    }
    this.wasFull = isFull;
    const step = delta / FILLS;
    this.level += Math.max(-step, Math.min(step, (isFull ? 1 : 0) - this.level));
    this.water.visible = this.level > 0;
    this.water.position.y =
      LEVEL_BASIN.dry + (LEVEL_BASIN.full - LEVEL_BASIN.dry - 0.03) * this.level;
    if (isFull && this.level < 1 && near) {
      const angle = Math.random() * Math.PI * 2;
      const out = Math.sqrt(Math.random()) * LEVEL_BASIN.radius * 0.8;
      this.events.splash(
        this.at.x + LEVEL_BASIN.x + Math.cos(angle) * out,
        this.at.z + LEVEL_BASIN.z + Math.sin(angle) * out,
        2,
        0.6,
      );
    }
  }

  /** Hangs it all as far over as `lean`: the stone, at the beam's +x end, is down at -1. */
  private hang(lean: number): void {
    const down = lean * SWINGS;
    this.beam.rotation.y = (SCALES.turn * Math.PI) / 180;
    this.beam.rotation.z = Math.asin(down / SCALES.reach);
    const across = Math.sqrt(SCALES.reach * SCALES.reach - down * down);
    for (const { root, side } of this.bowls) {
      const out = side * across * Math.SQRT1_2;
      root.position.set(SCALES.x + out, SCALES.y - 0.6 + side * down, SCALES.z - out);
    }
  }
}
