import { ENCHANTS, type GearEffect, type GearEffectKind, RODS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { createRandom } from '../util/random';
import type { Spark, Sparks } from './Sparks';

/*
 * The small lights that a rod gives off in the hand and a bobber on the water.
 * Which has any, in what colours and how many, is game data; how each kind
 * moves is here. The first tools a player has give off nothing.
 */

/** How one spark of each kind leaves the spot it starts from. */
const KINDS: Record<
  GearEffectKind,
  (between: (least: number, most: number) => number) => Omit<Spark, 'x' | 'y' | 'z' | 'ramp'>
> = {
  glint: (between) => ({
    life: between(0.4, 0.6),
    shapes: ['dot', 'plus', 'star', 'plus', 'dot'],
  }),
  drip: (between) => ({
    vy: -between(0.1, 0.4),
    gravity: 4,
    life: between(0.5, 0.7),
    shapes: ['pair', 'dot', 'dot'],
  }),
  bubbles: (between) => ({
    vx: between(-0.25, 0.25),
    vy: between(0.35, 0.6),
    vz: between(-0.25, 0.25),
    drag: 0.4,
    life: between(1, 1.5),
    // It grows as it rises, then pops.
    shapes: ['dot', 'pair', 'ring', 'ring', 'plus'],
  }),
  petals: (between) => ({
    vx: between(-0.35, 0.35),
    vy: -between(0.15, 0.3),
    vz: between(-0.35, 0.35),
    life: between(1.2, 1.7),
    shapes: ['pair', 'dot', 'pair', 'pair', 'dot'],
  }),
  embers: (between) => ({
    vx: between(-0.15, 0.15),
    vy: between(0.4, 0.8),
    vz: between(-0.15, 0.15),
    drag: 0.3,
    life: between(0.7, 1.1),
    shapes: ['plus', 'dot', 'pair', 'dot'],
  }),
};

const random = createRandom(211);
const between = (least: number, most: number) => least + random() * (most - least);

const ramps = new Map<GearEffect, THREE.Color[]>();
function rampOf(effect: GearEffect): THREE.Color[] {
  let ramp = ramps.get(effect);
  if (!ramp) {
    ramp = effect.colors.map((color) => new THREE.Color(color));
    ramps.set(effect, ramp);
  }
  return ramp;
}

/** What a rod gives off: the sparks of the first of these enchants that has any, or else its own. */
export function rodEffectOf(
  rodId: string,
  enchants: readonly (string | undefined)[],
): GearEffect | undefined {
  for (const id of enchants) {
    const effect = ENCHANTS.find((one) => one.id === id)?.effect;
    if (effect) return effect;
  }
  return RODS.find((rod) => rod.id === rodId)?.effect;
}

/** How far along a rod its sparks start, from the hand at 0: none by the face. */
export const ROD_SPARKS_FROM = 0.3;

/** The sparks of one rod or one bobber. */
export class GearSparks {
  /** The part of the next spark that is due. */
  private due = 0;
  private readonly at = new THREE.Vector3();

  constructor(private readonly sparks: Sparks) {}

  /**
   * Throws what is due since the last frame. `place` puts the spot a spark
   * starts from into its argument, given a number from 0 to 1 to choose it by.
   */
  update(
    delta: number,
    effect: GearEffect | undefined,
    place: (chosen: number, out: THREE.Vector3) => void,
  ): void {
    if (!effect) return;
    // Lower quality throws fewer. After a pause, the sparks missed are not made up.
    this.due = Math.min(1.5, this.due + delta * effect.rate * this.sparks.share);
    if (this.due < 1) return;
    this.due -= 1;
    place(random(), this.at);
    const { x, y, z } = this.at;
    this.sparks.add({ x, y, z, ramp: rampOf(effect), ...KINDS[effect.kind](between) });
  }

  /** The handful thrown out at a bite. */
  burst(effect: GearEffect | undefined, { x, y, z }: THREE.Vector3): void {
    if (!effect?.burst) return;
    const count = this.sparks.howMany(effect.burst);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + random() * 0.4;
      const speed = between(0.8, 1.6);
      this.sparks.add({
        x,
        y: y + 0.2,
        z,
        vx: Math.cos(angle) * speed,
        vy: between(1.2, 2.2),
        vz: Math.sin(angle) * speed,
        gravity: 3.5,
        drag: 0.8,
        life: between(0.6, 0.9),
        ramp: rampOf(effect),
        shapes: KINDS[effect.kind](between).shapes,
      });
    }
  }
}
