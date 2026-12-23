import { HOLD_HATCH } from '@fishly/content';
import { HOLD } from '@fishly/content/lanternquay';
import { HOLD_AT, insideOf } from '@fishly/shared';
import { float, positionLocal, sin, step, uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { PlaceLook } from '../fen/look';
import type { ModelLibrary } from '../models/ModelLibrary';
import { glows } from '../render/glow';
import { skyAt } from '../sky/dayCycle';

/** Whether a spot is in the Low Hold. */
export const inHold = (x: number, z: number): boolean => insideOf(x, z) === 'hold';

/** How the hold looks with the player's own lamp lit: brown and warm, and black past its reach. */
const LIT: PlaceLook = {
  light: 0.8,
  ambient: 2.3,
  saturation: 1.05,
  tint: [1.03, 0.99, 0.95],
  sun: [0.9, 0.72, 0.5],
  sunShare: 0.8,
  sky: [0.44, 0.34, 0.28],
  skyShare: 0.85,
  shafts: 0,
  mist: 0,
  mistTop: 1.5,
  mistColor: [0.2, 0.2, 0.24],
  glow: [0.3, 0.24, 0.18],
  glowShare: 0.9,
  lanterns: 1,
  houses: 0,
  bell: 0,
};
/** And with it out: what comes down the hatch, and what shines by itself. */
const DARK: PlaceLook = {
  ...LIT,
  light: 1,
  ambient: 2.2,
  saturation: 0.9,
  tint: [0.94, 1, 1.08],
  sun: [0.42, 0.6, 0.78],
  sky: [0.22, 0.34, 0.5],
  glow: [0.06, 0.13, 0.2],
};

const mixed = (from: PlaceLook, to: PlaceLook, share: number): PlaceLook =>
  Object.fromEntries(
    Object.entries(from).map(([key, value]) => {
      const other = to[key as keyof PlaceLook];
      return [
        key,
        typeof value === 'number' && typeof other === 'number'
          ? value + (other - value) * share
          : (value as number[]).map(
              (part, i) => part + (((other as readonly number[])[i] ?? part) - part) * share,
            ),
      ];
    }),
  ) as unknown as PlaceLook;

const PACK = 'islet-low-hold';
/** Seconds a lamp takes to catch, or to die down. */
const TURNS = 0.5;
/** How a lamp hangs by a player: to the side, up, and how far over them its light is. */
const HANGS = { aside: 0.42, up: 0.62, light: 1.5 } as const;
/** As many lights as there are for lamps. Those not needed lie where nobody is. */
const MOST_LIGHTS = 8;
/** The shaft slants this far aside and towards the near side on its way down. */
const SLANT = { x: 0.7, z: 0.9 } as const;
/** Eyes in the water, which are there only in the dark. Where, and how far apart the two are. */
const EYES: readonly { x: number; z: number; apart: number; beat: number }[] = [
  { x: -8.2, z: -1.2, apart: 0.32, beat: 5.1 },
  { x: -5.2, z: -0.4, apart: 0.28, beat: 7.3 },
  { x: -1.6, z: -2.6, apart: 0.38, beat: 6.2 },
  { x: 4.6, z: -0.7, apart: 0.29, beat: 8.4 },
  { x: 7.8, z: -2.4, apart: 0.34, beat: 5.8 },
  { x: 1.2, z: -4.8, apart: 0.28, beat: 9.2 },
];

export interface HoldFrame {
  delta: number;
  seconds: number;
  hour: number;
  player: THREE.Vector3;
  facing: number;
  /** Whether the player's own lamp is lit, as the room has it. */
  lit: boolean;
  /** Everybody else down there whose lamp is lit. */
  lamps: readonly { x: number; y: number; z: number; facing: number }[];
}

/**
 * What moves in the Low Hold: the light that falls through its hatch, by day and
 * by night, the lamps that players carry, and eyes in the water once a lamp is out.
 */
export class HoldShow {
  readonly group = new THREE.Group();
  /** Where the lamps down there shine from, for the lights to go to. */
  readonly spots: THREE.Vector3[] = Array.from(
    { length: MOST_LIGHTS },
    (_, i) => new THREE.Vector3(HOLD_AT.x + 200 + i, -50, HOLD_AT.z),
  );
  look: PlaceLook = LIT;
  private readonly lamps: THREE.Object3D[] = [];
  private readonly shaft = uniform(0.3);
  private readonly shaftColor = uniform(new THREE.Color());
  private readonly seconds = uniform(0);
  private readonly eyes: { mesh: THREE.Group; of: (typeof EYES)[number] }[];
  private out = 0;
  private nextMote = 0;

  constructor(
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
  ) {
    this.group.name = 'low hold';
    this.group.visible = false;
    this.group.add(this.buildShaft());
    const material = new THREE.MeshBasicNodeMaterial({ color: 0xd8ff9a });
    glows(material, uniform(new THREE.Color(0x5a7a30)) as unknown as THREE.Node<'vec3'>);
    const dot = new THREE.PlaneGeometry(0.1, 0.1);
    this.eyes = EYES.map((of) => {
      const mesh = new THREE.Group();
      for (const side of [-0.5, 0.5]) {
        const eye = new THREE.Mesh(dot, material);
        eye.position.set((side * of.apart) / Math.SQRT2, 0, (-side * of.apart) / Math.SQRT2);
        eye.rotation.set(-0.6, Math.PI / 4, 0, 'YXZ');
        mesh.add(eye);
      }
      this.group.add(mesh);
      return { mesh, of };
    });
  }

  /** Sends for what is down there, as a player comes near the hatch. */
  prepare(): void {
    if (!this.models.holds(PACK)) this.models.fetch(PACK);
  }

  update(frame: HoldFrame): void {
    const { player, delta, seconds, hour, lit } = frame;
    this.group.visible = inHold(player.x, player.z);
    if (!this.group.visible) {
      this.out = lit ? 0 : 1;
      return;
    }
    this.seconds.value = seconds;
    this.out = Math.min(1, Math.max(0, this.out + ((lit ? -1 : 1) * delta) / TURNS));
    this.look = mixed(LIT, DARK, this.out);
    this.shine(hour, seconds);
    this.carry(frame);
    for (const { mesh, of } of this.eyes) {
      const turn = (seconds / of.beat) * Math.PI * 2;
      // They look for a while, blink, and go under to come up a little farther on.
      const open = this.out === 1 && Math.sin(turn * 0.31 + of.x) > -0.35 && turn % 7 > 0.35;
      mesh.visible = open;
      mesh.position.set(
        HOLD_AT.x + of.x + Math.round(Math.sin(turn * 0.31) * 8) / 16,
        0.17,
        HOLD_AT.z + of.z + Math.round(Math.cos(turn * 0.23) * 8) / 16,
      );
    }
  }

  /** The light in the hatch is the sky's own by the hour. */
  private shine(hour: number, seconds: number): void {
    const { lightColor, lanterns } = skyAt(hour);
    this.shaftColor.value.setRGB(...lightColor, THREE.SRGBColorSpace);
    if (lanterns > 0.5) this.shaftColor.value.lerp(MOON, 0.6);
    this.shaft.value = 0.34 - 0.12 * lanterns;
    if (seconds < this.nextMote) return;
    this.nextMote = seconds + 0.3;
    if (Math.random() > this.sparks.share) return;
    const down = Math.random();
    this.sparks.add({
      x: HOLD_HATCH.x + SLANT.x * down + (Math.random() - 0.5) * 1.5,
      y: HOLD_HATCH.y * (1 - down) + 0.2,
      z: HOLD_HATCH.z + SLANT.z * down + (Math.random() - 0.5) * 1.5,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.06 - Math.random() * 0.06,
      vz: (Math.random() - 0.5) * 0.12,
      life: 26 * SPARK_STEP + Math.random() * 2,
      ramp: MOTES,
      shapes: ['dot'],
    });
  }

  private carry({ player, facing, lit, lamps }: HoldFrame): void {
    if (!this.models.holds(PACK)) return;
    const all = [...(lit ? [{ ...player, facing }] : []), ...lamps].slice(0, MOST_LIGHTS);
    const { x, y, z } = player;
    if (lit) all[0] = { x, y, z, facing };
    all.forEach((at, index) => {
      let lamp = this.lamps[index];
      if (!lamp) {
        lamp = this.models.spawn('hold-lamp');
        this.lamps.push(lamp);
        this.group.add(lamp);
      }
      const [right, on] = [Math.cos(at.facing), Math.sin(at.facing)];
      lamp.visible = true;
      lamp.position.set(at.x + right * HANGS.aside, at.y + HANGS.up, at.z - on * HANGS.aside);
      lamp.rotation.y = at.facing;
      this.spots[index]?.set(at.x, at.y + HANGS.light, at.z);
    });
    for (let i = all.length; i < MOST_LIGHTS; i++) {
      const lamp = this.lamps[i];
      if (lamp) lamp.visible = false;
      this.spots[i]?.set(HOLD_AT.x + 200 + i, -50, HOLD_AT.z);
    }
  }

  /** A slanting box of light from the hatch to the water, and the square it makes there, in whole pixels. */
  private buildShaft(): THREE.Object3D {
    const { half } = HOLD.hatch;
    const top = HOLD_HATCH.y;
    const geometry = new THREE.BoxGeometry(half * 2, top, half * 2, 1, 1, 1);
    const spots = geometry.getAttribute('position');
    for (let i = 0; i < spots.count; i++) {
      if (spots.getY(i) > 0) continue;
      spots.setX(i, spots.getX(i) + SLANT.x);
      spots.setZ(i, spots.getZ(i) + SLANT.z);
    }
    const beam = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    beam.colorNode = this.shaftColor;
    // Fainter towards its foot in three flat steps, and never quite the same.
    const down = float(0.5).sub(positionLocal.y.div(top));
    const breathes = sin(this.seconds.mul(0.7)).mul(0.03);
    const steps = float(1).sub(down.mul(3).floor().mul(0.22));
    beam.opacityNode = float(this.shaft).add(breathes).mul(steps).mul(0.32);
    const shaft = new THREE.Mesh(geometry, beam);
    shaft.position.set(HOLD_HATCH.x, top / 2, HOLD_HATCH.z);
    shaft.renderOrder = 3;

    const pool = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    pool.colorNode = this.shaftColor;
    pool.opacity = 0.62;
    const ripple = sin(positionLocal.x.mul(5).add(this.seconds.mul(1.3))).mul(
      sin(positionLocal.z.mul(7).sub(this.seconds)),
    );
    pool.maskNode = step(-0.35, ripple).mul(this.shaft).mul(1.9).greaterThan(bayerThreshold());
    const square = new THREE.PlaneGeometry(half * 2, half * 2);
    square.rotateX(-Math.PI / 2);
    const lit = new THREE.Mesh(square, pool);
    lit.position.set(HOLD_HATCH.x + SLANT.x, 0.16, HOLD_HATCH.z + SLANT.z);
    lit.renderOrder = 2;
    const both = new THREE.Group();
    both.add(shaft, lit);
    return both;
  }
}

const MOON = new THREE.Color(0x8fb0f0);
const MOTES = [0xffffff, 0xf4e8c0, 0xa89a78].map((color) => new THREE.Color(color));
