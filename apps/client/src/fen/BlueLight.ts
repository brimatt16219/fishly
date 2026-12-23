import { SHRINE } from '@fishly/content';
import { lightAt } from '@fishly/shared';
import { uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { Sparks } from '../effects/Sparks';
import { glows } from '../render/glow';
import { SEEN_FAR } from '../view/seen';

/** How high it hangs over the water, and how far it rises and sinks. */
const HEIGHT = 1.15;
const BOB = 0.16;
/** Farther off than this it is out of the picture, in metres. */
const SEEN_WITHIN = SEEN_FAR;
const SPARKS_EVERY = 0.35;
const COLORS = [0xffffff, 0xa8d8ff, 0x6fa8e8].map((color) => new THREE.Color(color));

/**
 * The round blue light that hangs by night just past one of the ways that
 * stop short. Whoever follows it wakes at the shrine. It is effect and no
 * thing: a small ball of light, three pixels across, with a ring of its own.
 */
export class BlueLight {
  readonly group = new THREE.Group();
  private readonly strength = uniform(0);
  private nextSpark = 0;
  private at = -1;

  constructor(private readonly sparks: Sparks) {
    const part = (radius: number, share: number): THREE.Mesh => {
      const material = new THREE.MeshBasicNodeMaterial();
      const light = vec3(0.66, 0.85, 1).mul(share);
      material.colorNode = light;
      glows(material, light.mul(this.strength).mul(1.4));
      return new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), material);
    };
    this.group.add(part(0.13, 1.25));
    this.group.visible = false;
  }

  /** The place in the list of the light that hangs now, if any. */
  update(
    hour: number,
    player: { x: number; z: number },
    seconds: number,
    dark: number,
  ): number | undefined {
    const index = lightAt(SHRINE, hour);
    const light = index === undefined ? undefined : SHRINE.lights[index]?.light;
    const near = light && Math.hypot(light.x - player.x, light.z - player.z) < SEEN_WITHIN;
    this.group.visible = near === true;
    if (!light || !near || index === undefined) return index;
    this.strength.value = 0.35 + 0.65 * dark;
    const y = HEIGHT + Math.sin(seconds * 1.3) * BOB;
    this.group.position.set(light.x, y, light.z);
    if (index !== this.at || seconds > this.nextSpark) {
      this.at = index;
      this.nextSpark = seconds + SPARKS_EVERY;
      drift(this.sparks, light.x, y, light.z);
    }
    return index;
  }
}

/** One mote of light coming off it and sinking to the water. */
function drift(sparks: Sparks, x: number, y: number, z: number): void {
  const angle = Math.random() * Math.PI * 2;
  sparks.add({
    x: x + Math.cos(angle) * 0.2,
    y,
    z: z + Math.sin(angle) * 0.2,
    vx: Math.cos(angle) * 0.15,
    vy: -0.12,
    vz: Math.sin(angle) * 0.15,
    life: 1.8,
    ramp: COLORS,
    shapes: ['plus', 'dot', 'dot'],
  });
}
