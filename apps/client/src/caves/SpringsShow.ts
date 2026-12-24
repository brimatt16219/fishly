import { CAVES, INSIDE_ROOMS } from '@fishly/content';
import { ISLETS } from '@fishly/content/lanternquay';
import { type Springs, springsAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { LampSpot } from '../sky/lamps';
import { moveLava } from '../water/level';
import { buildPools } from '../water/Pools';

const PACK = 'inside-the-springs';
const PLACE = INSIDE_ROOMS.find(({ room }) => room.id === 'the-springs');
const FLOOR = PLACE?.room.shape.floor ?? 1;
const PIXEL = 1 / 16;
/** The springs that go up and down with him, two on each side, round the room's middle. */
const COILS = [
  { x: -8.4, z: -5.6, side: 0 },
  { x: -9.6, z: 3.4, side: 0 },
  { x: 8.6, z: -5.4, side: 1 },
  { x: 8.2, z: 4.4, side: 1 },
] as const;
/** How much of its height a spring has with all of his weight on it. He lies on the side whose water has gone. */
const PRESSED = 0.52;
/** Where the light of the full water falls from, round the room's middle, on the first side. */
const SHINES = [
  { x: -6, z: 3.4 },
  { x: -2.4, z: -4.6 },
] as const;
const TURQUOISE = 0x8ff4ea;
/** Puffs of steam a second over the water that is full. */
const PUFFS = 4;

export interface SpringsFrame {
  delta: number;
  hour: number;
  isHere: boolean;
}

export interface SpringsEvents {
  playAt: (effect: Effect, x: number, z: number) => void;
  say: (words: string) => void;
  /** The picture shakes a little, for whoever has not turned that off. */
  tremble: () => void;
}

/**
 * The Springs: two hot pools of which one sinks as the other fills, and the
 * coils that the giant lies on. It follows from the hour of the day alone, as
 * the room reckons it.
 */
export class SpringsShow {
  readonly group = new THREE.Group();
  /** The light of the water, on the side where it is. */
  readonly lamps: readonly LampSpot[] = SHINES.map(() =>
    Object.assign(new THREE.Vector3(), { color: TURQUOISE }),
  );
  private readonly pools: THREE.Object3D[] = [];
  private readonly coils: THREE.Object3D[] = [];
  private readonly steam = new Steam(36, 0xf4fffc);
  private readonly levels: [number, number] = [CAVES.springs.level.high, CAVES.springs.level.low];
  private was: Springs['state'] | undefined;
  private due = 0;

  constructor(
    private readonly models: ModelLibrary,
    private readonly events: SpringsEvents,
  ) {
    this.group.visible = false;
    this.group.add(this.steam.mesh);
    // Whatever lies in one of them goes up and down with it.
    moveLava((habitat) => this.levels[CAVES.springs.waters.indexOf(habitat)]);
  }

  update({ delta, hour, isHere }: SpringsFrame): void {
    this.group.visible = isHere;
    if (!isHere) this.was = undefined;
    if (!isHere || !PLACE || !this.build()) return;
    const { x, z } = PLACE.sea;
    const now = springsAt(CAVES, hour);
    const { low, high } = CAVES.springs.level;
    now.heights.forEach((share, i) => {
      // Slower at either end, and a pixel at a time.
      const height = share * share * (3 - 2 * share);
      const level = Math.round((low + (high - low) * height) / PIXEL) * PIXEL;
      this.levels[i as 0 | 1] = level;
      const pool = this.pools[i];
      if (pool) pool.position.y = level - high;
    });
    this.coils.forEach((coil, i) => {
      const share = now.heights[COILS[i]?.side ?? 0];
      // It gives a little more than it has to, and comes back.
      const swing = now.state === 'turns' ? Math.sin(share * Math.PI * 3) * 0.07 : 0;
      const shiver = now.state === 'groans' ? Math.sin(hour * 900 + i) * 0.03 : 0;
      const tall = PRESSED + (1 - PRESSED) * share + swing + shiver;
      coil.scale.y = Math.round(tall * 32) / 32;
    });
    const side = now.full === 0 ? 1 : -1;
    this.lamps.forEach((lamp, i) => {
      const at = SHINES[i];
      if (at) lamp.set(x + at.x * side, FLOOR + 0.7, z + at.z);
    });
    if (now.state !== this.was) {
      if (this.was !== undefined) this.turned(now.state, x, z);
      this.was = now.state;
    }
    this.smoke(delta, now, x, z);
  }

  /** Puts up what moves, once its models are here. Says whether it stands. */
  private build(): boolean {
    if (this.pools.length > 0) return true;
    if (!PLACE || !this.models.holds(PACK)) return false;
    const { x, z } = PLACE.sea;
    const own = ISLETS.find(({ id }) => id === 'the-springs')?.pools ?? [];
    for (const habitat of CAVES.springs.waters) {
      const steps = buildPools(
        own.filter((pool) => pool.habitat === habitat),
        [],
      );
      let step = steps.next();
      while (!step.done) step = steps.next();
      this.pools.push(step.value);
      this.group.add(step.value);
    }
    for (const at of COILS) {
      const coil = this.models.spawn('spring-coil');
      coil.position.set(x + at.x, FLOOR, z + at.z);
      this.coils.push(coil);
      this.group.add(coil);
    }
    return true;
  }

  private turned(state: Springs['state'], x: number, z: number): void {
    const { playAt, say, tremble } = this.events;
    if (state === 'groans') {
      playAt('ironGroan', x, z);
      say('The iron groans. He is about to turn over.');
    } else if (state === 'turns') {
      playAt('turnsOver', x, z);
      tremble();
      say('He turns over! One pool sinks, and the other fills.');
    }
  }

  /** Steam off the water that is full. */
  private smoke(delta: number, { full, heights }: Springs, x: number, z: number): void {
    for (this.due += PUFFS * heights[full] * delta; this.due >= 1; this.due--) {
      const way = Math.random() * Math.PI * 2;
      const out = Math.sqrt(Math.random()) * 3;
      this.steam.add({
        x: x + (full === 0 ? -6 : 6) + Math.cos(way) * out,
        y: this.levels[full] + 0.1,
        z: z - 1.2 + Math.sin(way) * out,
        vx: (Math.random() - 0.5) * 0.2,
        vy: 0.45 + Math.random() * 0.3,
        vz: (Math.random() - 0.5) * 0.2,
        life: 2 + Math.random(),
        from: 0.12,
        to: 0.4,
      });
    }
    this.steam.update(delta);
  }
}
