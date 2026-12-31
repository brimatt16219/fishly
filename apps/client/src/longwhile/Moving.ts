import * as THREE from 'three/webgpu';
import { seenThrough } from '../behind/Loose';
import type { ModelLibrary } from '../models/ModelLibrary';
import { SEEN_FAR } from '../view/seen';
import { bowlAt } from './bowls';
import { seasonPaint } from './SeasonPaint';

interface Spot {
  x: number;
  z: number;
}
type Raised = Spot & { y: number };

/** Where on Longwhile something moves by itself (`LONGWHILE_CLOCKS.moves`). */
export interface Moves {
  carousel: Raised;
  bowls: Raised & { each: readonly (readonly [aside: number, up: number, wide: number])[] };
  /** The ridge that the pendulums hang from, along x. */
  hall: Raised & { long: number };
  cogs: readonly (Raised & { turn: number; size: number; variant: number; speed: number })[];
  floats: readonly (Raised & { variant: number })[];
}

const TURN = Math.PI * 2;
const DEGREES = Math.PI / 180;
const NEAR = SEEN_FAR + 14;
/** Seconds for one turn of the frozen carousel. */
const CAROUSEL_SECONDS = 76;
const PENDULUMS = 5;
/** Each of them swings a little slower than the one before it, so that they part and meet again. */
const SWINGS = { far: 0.4, seconds: 4.4, slower: 0.22 } as const;
/** How far a bowl leans when it is empty, and how a stream of water leaves it. */
const TIPS = 1.15;
const FLOATS = { up: 0.55, seconds: 11 } as const;

interface Bowl {
  tips: THREE.Group;
  water: THREE.Object3D;
  pour: THREE.Object3D;
  aside: number;
  wide: number;
}

/** What each quarter of Longwhile has built to the time, as far as it moves. All of it follows the room's clock. */
export class Moving {
  readonly group = new THREE.Group();
  private readonly carousel = new THREE.Group();
  private readonly clock = new THREE.Group();
  private readonly hall = new THREE.Group();
  private readonly bowls: Bowl[] = [];
  private readonly pendulums: THREE.Object3D[] = [];
  private readonly cogs: THREE.Group[] = [];
  private readonly floats: THREE.Object3D[] = [];

  constructor(
    private readonly models: ModelLibrary,
    private readonly moves: Moves,
  ) {
    this.group.add(this.carousel, this.clock, this.hall);
  }

  build(): void {
    const { models, moves } = this;
    const { carousel, bowls, hall } = moves;
    this.carousel.add(models.spawn('while-carousel'));
    this.carousel.position.set(carousel.x, carousel.y, carousel.z);
    seenThrough(this.carousel);

    this.clock.position.set(bowls.x, bowls.y, bowls.z);
    bowls.each.forEach(([aside, up, wide], i) => {
      const tips = new THREE.Group();
      const water = models.spawn('while-bowl-water', i);
      tips.add(models.spawn('while-bowl', i), water);
      tips.position.set(aside, up, 0.3);
      const pour = models.spawn('while-pour');
      // From its inner lip down into the next, or into the pool.
      const side = Math.sign(aside);
      const [nextAside, nextUp] = bowls.each[i + 1] ?? [-side * 1.2, 0.9];
      const from = aside - side * wide * 0.8;
      const [dx, dy] = [nextAside * 0.8 - from, up - 0.2 - nextUp];
      pour.position.set(from, up - 0.2, 0.3);
      pour.rotation.z = Math.atan2(dx, dy);
      pour.scale.y = Math.hypot(dx, dy);
      this.clock.add(tips, pour);
      this.bowls.push({ tips, water, pour, aside, wide });
    });

    this.hall.position.set(hall.x, hall.y, hall.z);
    for (let i = 0; i < PENDULUMS; i++) {
      const one = models.spawn('while-hall-pendulum', i % 2);
      one.position.x = ((i + 0.5) / PENDULUMS - 0.5) * hall.long;
      this.pendulums.push(one);
      this.hall.add(one);
    }

    seenThrough(this.clock);
    seenThrough(this.hall);

    for (const { x, y, z, turn, size, variant } of moves.cogs) {
      const root = new THREE.Group();
      root.add(models.spawn('while-cog', variant));
      root.position.set(x, y, z);
      root.rotation.order = 'YXZ';
      root.rotation.y = turn * DEGREES;
      root.scale.setScalar(size);
      this.cogs.push(root);
      this.group.add(root);
    }
    // They are painted for the quarter that they hang over, so each is built where it hangs.
    for (const { x, y, z, variant } of moves.floats) {
      const { group } = models.place([{ model: 'while-float', variant, x, y, z, turn: x }]);
      for (const _ of seasonPaint.dress(group)) void _;
      seenThrough(group);
      this.floats.push(group);
      this.group.add(group);
    }
  }

  update(clock: number, player: Spot): void {
    const { moves } = this;
    const isBy = ({ x, z }: Spot) => Math.hypot(player.x - x, player.z - z) < NEAR;
    const seconds = clock % 36_000;
    this.carousel.visible = isBy(moves.carousel);
    if (this.carousel.visible) this.carousel.rotation.y = (seconds / CAROUSEL_SECONDS) * TURN;
    this.clock.visible = isBy(moves.bowls);
    if (this.clock.visible) {
      this.bowls.forEach(({ tips, water, pour, aside, wide }, i) => {
        const { full, leans, pours } = bowlAt(clock, i);
        tips.rotation.z = Math.sign(aside) * leans * TIPS;
        water.visible = full > 0.04 && leans < 0.5;
        water.position.y = wide * (0.42 * full - 0.36);
        water.scale.setScalar(0.6 + 0.4 * full);
        pour.visible = pours;
      });
    }
    this.hall.visible = isBy(moves.hall);
    if (this.hall.visible) {
      this.pendulums.forEach((one, i) => {
        const takes = SWINGS.seconds + i * SWINGS.slower;
        one.rotation.x = Math.sin((seconds / takes) * TURN) * SWINGS.far;
      });
    }
    this.cogs.forEach((root, i) => {
      const cog = moves.cogs[i];
      root.visible = cog !== undefined && isBy(cog);
      const wheel = root.children[0];
      if (cog && wheel) wheel.rotation.z = (((seconds * cog.speed) / 60) % 1) * TURN;
    });
    this.floats.forEach((one, i) => {
      const spot = moves.floats[i];
      one.visible = spot !== undefined && isBy(spot);
      one.position.y = Math.sin((seconds / (FLOATS.seconds + i) + i * 0.3) * TURN) * FLOATS.up;
    });
  }
}
