import { ISLES, type SeaPlace } from '@fishly/content';
import { LAMP_HEIGHT } from '@fishly/content/lanternquay';
import { beamAngle } from '@fishly/shared';
import { abs, atan, length, positionLocal, step, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import { glows } from '../render/glow';
import type { IsleShow, IslesFrame } from './IslesShow';

const { near, far, half } = ISLES.beam;
const HALF = (half * Math.PI) / 180;
/** Just over the water, so that the rocks stand in it. */
const LIES = 0.13;
/** Seconds the lamp takes to come up, and to go out. */
const FADES = 1.8;
/** Pieces the beam is cut into from side to side. */
const PIECES = 14;
/** Seconds from one moth of light to the next. */
const MOTH_EVERY = 0.22;

const MOTHS = [0xffffff, 0xffe9a0, 0xffc060, 0xb8784a].map((color) => new THREE.Color(color));

/** A fan from `inner` to `outer` metres, its middle to +z, at these heights. */
function fan(inner: number, outer: number, innerY: number, outerY: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= PIECES; i++) {
    const angle = -HALF + (2 * HALF * i) / PIECES;
    const [x, z] = [Math.sin(angle), Math.cos(angle)];
    positions.push(x * inner, innerY, z * inner, x * outer, outerY, z * outer);
    if (i === PIECES) continue;
    const at = i * 2;
    indices.push(at, at + 1, at + 2, at + 2, at + 1, at + 3);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  return shape;
}

/**
 * The lamp of the Snuffed Light while it burns: its flame, and its beam going
 * round by the clock, as light lying on the water where fish bite sooner and
 * as a thin sheet of it in the air. All of it is whole pixels, thinned by a
 * pattern.
 */
export class Beam implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly there = uniform(0);
  private readonly turning = new THREE.Group();
  private readonly flame: THREE.Mesh;
  private nextMoth = 0;

  constructor(
    private readonly at: SeaPlace,
    private readonly sparks: Sparks,
  ) {
    this.place = at.id;
    this.group.name = 'beam';
    this.group.position.set(at.x, 0, at.z);

    const away = length(positionLocal.xz);
    // How far to the side of its middle, from 0 to 1 at its edge.
    const aside = abs(atan(positionLocal.x, positionLocal.z)).div(HALF);
    const within = (reach: number): THREE.Node<'float'> => step(aside, reach);

    // On the water: brightest down the middle, with a clear edge to either side and at its end.
    const water = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    const rim = step(0.965, aside).max(step(far - 0.35, away));
    const strength = within(0.35)
      .mul(0.14)
      .add(within(0.7).mul(0.1))
      .add(0.16)
      .add(rim.mul(0.3))
      .mul(step(near, away));
    water.colorNode = vec3(1, 0.93, 0.68);
    water.maskNode = strength.mul(this.there).greaterThan(bayerThreshold());
    glows(water, vec3(0.34, 0.28, 0.14));
    const lying = new THREE.Mesh(fan(near, far, LIES, LIES), water);
    lying.renderOrder = 2;

    // In the air: thin, and thinner the farther it is from the lamp.
    const air = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    air.fog = false;
    air.colorNode = vec3(1, 0.95, 0.76);
    const thins = away.div(far).oneMinus().mul(0.2).add(0.04).mul(within(0.8).mul(0.5).add(0.5));
    air.maskNode = thins.mul(this.there).greaterThan(bayerThreshold());
    glows(air, vec3(0.2, 0.17, 0.1));
    const sheet = new THREE.Mesh(fan(0.45, far, LAMP_HEIGHT, LIES + 0.05), air);
    sheet.renderOrder = 3;
    this.turning.add(lying, sheet);

    const fire = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    fire.fog = false;
    fire.colorNode = vec3(1, 0.96, 0.8);
    fire.maskNode = this.there.greaterThan(bayerThreshold());
    glows(fire, vec3(1, 0.8, 0.45));
    this.flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.44), fire);
    this.flame.position.y = LAMP_HEIGHT;
    this.flame.renderOrder = 4;
    this.group.add(this.turning, this.flame);
    this.group.traverse((part) => {
      part.raycast = () => {};
    });
  }

  update({ delta, seconds, hour, lampLit }: IslesFrame): void {
    const step = delta / FADES;
    this.there.value = Math.min(1, Math.max(0, this.there.value + (lampLit ? step : -step)));
    const shines = this.there.value > 0;
    this.turning.visible = shines;
    this.flame.visible = shines;
    if (!shines) return;
    const angle = beamAngle(ISLES, hour);
    this.turning.rotation.y = angle;
    const beat = Math.floor(seconds * 8);
    this.flame.scale.set(1, 1.5 + ((beat * 7) % 5) * 0.09, 1);
    this.flame.rotation.y = beat * 0.7;
    if (seconds < this.nextMoth) return;
    this.nextMoth = seconds + MOTH_EVERY;
    if (Math.random() > this.sparks.share) return;
    const way = angle + (Math.random() * 2 - 1) * HALF * 0.85;
    const out = near + Math.sqrt(Math.random()) * (far - near) * 0.85;
    this.sparks.add({
      x: this.at.x + Math.sin(way) * out,
      y: 0.25,
      z: this.at.z + Math.cos(way) * out,
      vy: 0.3 + Math.random() * 0.4,
      life: 14 * SPARK_STEP + Math.random() * 0.6,
      ramp: MOTHS,
      shapes: ['plus', 'dot'],
    });
  }
}
