import { windowAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, type Sighted, towards } from './beast';
import { type Level, levelOf, ON_WATER, shade } from './glow';

/** How high its floor is carried, and its hips under that. */
const CARRIED = 1.3;
const HIPS = { x: 1.4, y: -0.12, z: [1.8, 0, -1.8] } as const;
/** Where a lit window stands on its wall: its foot over the floor, and how far out. */
const PANE = { x: 1.54, y: 0.8 } as const;
/** Two steps of a leg, in seconds. */
const STEP = 1.5;

/** The House That Left: a drowned cottage that somebody with six legs has slept under. */
export class HouseThatLeft extends Beast {
  private readonly whole = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly panes: { pane: THREE.Group; pool: THREE.Mesh; level: Level }[] = [];
  private readonly dark = levelOf(0);
  private under: THREE.Mesh | undefined;
  private shown: readonly number[] = [];
  private stepped = 0;

  constructor(world: BeastWorld) {
    super(world, 0.2);
  }

  protected build(): void {
    this.whole.add(this.dressed('house-left'), this.dressed('house-under'));
    for (const side of [1, -1]) {
      HIPS.z.forEach((z, i) => {
        const leg = new THREE.Group();
        leg.add(this.dressed('house-leg', i % 2));
        leg.position.set(HIPS.x * side, HIPS.y, z);
        leg.rotation.order = 'YXZ';
        this.legs.push(leg);
        this.whole.add(leg);
      });
    }
    this.group.add(this.whole);
    this.under = this.flat(shade(PALETTE.serpentDeep, this.dark), 6.5, 8.5);
    for (let i = 0; i < 2; i++) this.spots.push(new THREE.Vector3(0, -100, 0));
  }

  private glaze({ hunt: { thing } }: Sighted): void {
    if (thing.kind !== 'windows' || this.panes.length > 0) return;
    for (const [across, ahead] of thing.windows) {
      const pane = this.dressed('house-window');
      const side = Math.sign(across);
      pane.position.set(PANE.x * side, PANE.y, ahead);
      pane.rotation.y = side > 0 ? 0 : Math.PI;
      this.whole.add(pane);
      const level = levelOf(0);
      this.panes.push({ pane, level, pool: this.pool(PALETTE.windowLit, 2.1, level) });
    }
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { mood, since, at, hunt, taken } = sees;
    this.glaze(sees);
    this.there.value = 1;
    const isOver = mood === 'lands' || mood === 'leaves';
    const up = ease(this.age / 3.5) * (isOver ? 1 - ease((since - 1) / 5) : 1);
    const walk = isOver ? 0 : 1;
    const phase = (seconds / STEP) * Math.PI * 2;
    const sways = Math.sin(phase) * 0.035 * walk;
    this.whole.position.set(
      at.x,
      CARRIED * up - 1.6 * (1 - up) + Math.abs(Math.sin(phase)) * 0.09 * walk,
      at.z,
    );
    this.whole.rotation.set(sways * 0.6, at.heading, sways, 'YXZ');
    this.legs.forEach((leg, i) => {
      const side = i < 3 ? 1 : -1;
      // Three on the ground and three in the air, as anything with six does it.
      const own = phase + ((i + (side < 0 ? 1 : 0)) % 2 ? Math.PI : 0);
      const lift = Math.max(0, Math.sin(own)) * 0.22 * walk;
      leg.rotation.set(0, (side > 0 ? 0 : Math.PI) + Math.cos(own) * 0.24 * walk * -side, lift);
    });
    this.under?.position.set(at.x, ON_WATER - 0.02, at.z);
    if (this.under) this.under.rotation.y = at.heading;
    this.dark.value = 0.55 * up;

    const { thing } = hunt;
    if (thing.kind !== 'windows') return;
    const lit = isOver ? [] : taken;
    this.panes.forEach(({ pane, pool, level }, i) => {
      const isLit = lit.includes(i);
      pane.visible = isLit;
      level.value = towards(level.value, isLit ? 0.95 : 0, 7, delta);
      const { x, z } = windowAt(thing, at, i);
      pool.position.set(x, ON_WATER, z);
      if (isLit && !this.shown.includes(i)) this.world.playAt('huntLatch', x, z);
    });
    this.shown = lit;
    this.spots.forEach((spot, i) => {
      const one = lit[i];
      const { x, z } = windowAt(thing, at, one ?? 0);
      spot.set(x, one === undefined ? -100 : 2, z);
    });
    const step = Math.floor((seconds / STEP) * 2);
    if (step === this.stepped || isOver) return;
    this.stepped = step;
    this.world.playAt('huntStep', at.x, at.z, step % 2 ? 0 : 3);
    const side = step % 2 ? 3 : -3;
    this.world.ripple(at.x + Math.cos(at.heading) * side, at.z - Math.sin(at.heading) * side);
  }

  protected override turned({ at }: Sighted): void {
    this.world.playAt('huntCreak', at.x, at.z);
    this.splashes(at, 2.5, 8);
  }

  hook({ at }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.set(at.x, 1.8, at.z);
  }
}
