import { ITHMERE } from '@fishly/content';
import { HALF_SIDE, type Mark, outAlong } from '@fishly/shared';
import {
  atan,
  float,
  fract,
  length,
  max,
  mix,
  normalWorld,
  positionLocal,
  sin,
  step,
  uniform,
  uv,
  vec3,
  vertexColor,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { FEN_AT } from '../fen/look';
import type { ModelLibrary } from '../models/ModelLibrary';
import { glows } from '../render/glow';
import type { SerpentHooks } from './Serpent';

/**
 * What is round the serpent and moves with it: the gate's roots and its three
 * faces, whose eyes open as the meter fills; the water of the basin, which
 * turns; and what comes down on the marks: spouts out of the wells, beams of
 * moonlight and pale hands.
 */

const GATE = { x: FEN_AT.x - 6.36, y: 1.2, z: FEN_AT.z - 6.36, turn: Math.PI / 4 } as const;
/** Where the faces hang on the gate: across it, and up. */
const FACES = [
  [-2.15, 2.75],
  [0, 3.15],
  [2.15, 2.75],
] as const;
const MOST_HANDS = 72;
/** Seconds hands take to rise, hold and sink; a spout to stand and fall; a beam to burn. */
const HAND_SECONDS = 1.5;
const SPOUT_SECONDS = 1.1;
const BEAM_SECONDS = 0.42;

const ease = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

interface Risen {
  at: number;
  lasts: number;
}

export class Lair {
  readonly group = new THREE.Group();
  /** How much the basin turns, 0 to 1. */
  readonly swirl = uniform(0);
  private readonly seconds = uniform(0);
  private readonly basin: THREE.Mesh;

  private roots: { shut: THREE.Group; aside: THREE.Group } | undefined;
  private faces: THREE.Group[][] = [];
  private open = 0;
  private fled = 0;
  private seen = false;

  private hands: THREE.InstancedMesh[] = [];
  private readonly reaching: (Risen & { x: number; z: number; turn: number; size: number })[] = [];
  private readonly spouts: { model: THREE.Group; risen: Risen | undefined }[] = [];
  private readonly beams: { mesh: THREE.Mesh; at: number }[] = [];
  private readonly burn = uniform(1);
  private readonly matrix = new THREE.Matrix4();
  private readonly turnTo = new THREE.Quaternion();
  private readonly size = new THREE.Vector3();
  private readonly spot = new THREE.Vector3();
  private readonly upright = new THREE.Vector3(0, 1, 0);

  constructor(
    private readonly models: ModelLibrary,
    private readonly hooks: SerpentHooks,
  ) {
    this.group.name = 'lair';
    this.basin = this.buildBasin();
    this.group.add(this.basin);
    const beam = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    beam.side = THREE.DoubleSide;
    beam.fog = false;
    const across = uv().x.sub(0.5).abs().mul(2);
    const core = step(across, float(0.45));
    const light = mix(vec3(0.62, 0.82, 1), vec3(1, 1, 0.94), core);
    beam.colorNode = light;
    beam.maskNode = max(core, float(1).sub(across).mul(0.8))
      .mul(this.burn)
      .greaterThan(bayerThreshold());
    glows(beam, light.mul(0.8).mul(this.burn));
    const { outer } = ITHMERE.arena;
    for (let i = 0; i < 8; i++) {
      // Standing up on its long edge, and lying: seen from every side.
      const shape = new THREE.PlaneGeometry(ITHMERE.marks.lane.size * 0.9, outer - 1.5);
      shape.rotateX(-Math.PI / 2).translate(0, 0.35, (outer + 1.5) / 2);
      const mesh = new THREE.Mesh(shape, beam);
      mesh.position.set(ITHMERE.arena.x, ITHMERE.arena.y, ITHMERE.arena.z);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 5;
      this.group.add(mesh);
      this.beams.push({ mesh, at: Number.NEGATIVE_INFINITY });
    }
  }

  /** Once the Fen's own models and the serpent's are here. */
  build(): void {
    if (this.roots) return;
    const { models } = this;
    if (!models.holds('islet-mistmere-fen') || !models.holds('ithmere')) return;
    const gate = new THREE.Group();
    gate.position.set(GATE.x, GATE.y, GATE.z);
    gate.rotation.y = GATE.turn;
    this.roots = { shut: models.spawn('gate-roots', 0), aside: models.spawn('gate-roots', 1) };
    gate.add(this.roots.shut, this.roots.aside);
    this.faces = FACES.map(([x, y]) => {
      const looks = [0, 1, 2].map((look) => {
        const face = models.spawn('gate-mask', look);
        face.position.set(x, y, 0.62);
        gate.add(face);
        return face;
      });
      return looks;
    });
    this.group.add(gate);
    this.hands = models.partsOf('ithmere-hand', 1).flatMap(({ geometry }) => {
      const material = new THREE.MeshBasicNodeMaterial();
      // Lit from below, so that the fingers stand out from one another.
      const face = step(0.35, normalWorld.y)
        .mul(0.22)
        .add(step(0.2, normalWorld.x.abs()).mul(0.16));
      const pale = vertexColor().rgb.mul(face.add(0.52));
      material.colorNode = pale;
      glows(material, pale.mul(0.16));
      const mesh = new THREE.InstancedMesh(geometry, material, MOST_HANDS);
      mesh.count = 0;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      return [mesh];
    });
    for (let i = 0; i < 8; i++) {
      const model = models.spawn('ithmere-spout');
      model.visible = false;
      this.group.add(model);
      this.spouts.push({ model, risen: undefined });
    }
  }

  /** The water of the basin: black, with thin arms of light winding in to the middle as it turns. */
  private buildBasin(): THREE.Mesh {
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    const at = positionLocal.xz;
    const far = length(at);
    const turn = atan(at.y, at.x).div(Math.PI * 2);
    const wound = turn.mul(3).add(far.max(0.4).log().mul(1.35)).add(this.seconds.mul(0.42));
    const torn = sin(far.mul(5.1).add(turn.mul(37)).add(this.seconds.mul(1.3))).mul(0.05);
    const arm = fract(wound.add(torn));
    const thin = step(arm, mix(float(0.05), float(0.13), far.div(9)));
    const inner = step(fract(wound.mul(2).add(0.3).add(torn)), 0.05);
    const strong = max(thin, inner.mul(0.6)).mul(step(1.1, far));
    const light = mix(vec3(0.29, 0.49, 0.68), vec3(0.81, 0.86, 0.96), step(arm, 0.05));
    material.colorNode = light;
    material.maskNode = strong.mul(this.swirl).greaterThan(bayerThreshold());
    glows(material, light.mul(0.3).mul(this.swirl));
    const plane = new THREE.CircleGeometry(8.9 / Math.cos(Math.PI / 8), 8, Math.PI / 8);
    plane.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(plane, material);
    mesh.position.set(ITHMERE.arena.x, 0.16, ITHMERE.arena.z);
    mesh.renderOrder = 1;
    mesh.visible = false;
    return mesh;
  }

  /** Something lands: what is seen of it. */
  strike(mark: Mark, phase: number, now: number): void {
    const { y } = ITHMERE.arena;
    switch (mark.kind) {
      case 'circle': {
        if (phase === 2 || (phase === 3 && mark.id % 2 === 0)) {
          this.reach(mark.x, mark.z, mark.size * 0.72, 7, now);
          break;
        }
        const free = this.spouts.find(({ risen }) => !risen) ?? this.spouts[0];
        if (!free) break;
        free.risen = { at: now, lasts: Math.max(SPOUT_SECONDS, mark.lasts ?? 0) };
        free.model.position.set(mark.x, y - 0.1, mark.z);
        this.hooks.splash(mark.x, mark.z, 14, 1.6);
        break;
      }
      case 'lane': {
        const free = this.beams.find(({ at }) => now - at > BEAM_SECONDS) ?? this.beams[0];
        if (!free) break;
        free.at = now;
        free.mesh.rotation.y = mark.angle;
        break;
      }
      case 'band': {
        const { inner } = ITHMERE.arena;
        const from = inner + (mark.outer ? 3 : 0);
        for (let i = 0; i < 12; i++) {
          const out = from + 0.5 + (i % 3);
          const along = ((i + 0.5) / 12 - 0.5) * 2 * out * HALF_SIDE * 0.92;
          const { x, z } = outAlong(ITHMERE, mark.angle, out);
          this.raise(
            x + Math.cos(mark.angle) * along,
            z - Math.sin(mark.angle) * along,
            now + (i % 4) * 0.03,
            0.8 + (i % 3) * 0.16,
          );
        }
        break;
      }
      case 'grasp':
        for (let i = 0; i < 56; i++) {
          const angle = i * 2.39996;
          const out = 9.6 + ((i * 0.618) % 1) * 4.8;
          const { x, z } = outAlong(ITHMERE, angle, out);
          if (mark.safe?.some((one) => Math.hypot(one.x - x, one.z - z) < mark.size + 0.4))
            continue;
          this.raise(x, z, now + (i % 5) * 0.03, 0.8 + (i % 4) * 0.14);
        }
        break;
      case 'lunge':
        for (let out = 9.5; out < 15; out += 1.6) {
          const { x, z } = outAlong(ITHMERE, mark.angle, out);
          this.hooks.splash(x, z, 8, 2.2);
        }
        break;
    }
  }

  /** Hands round a spot, all reaching in. */
  private reach(x: number, z: number, wide: number, count: number, now: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      this.raise(x + Math.sin(angle) * wide, z + Math.cos(angle) * wide, now, 0.95, angle);
    }
  }

  private raise(x: number, z: number, at: number, size: number, turn = x * 7 + z * 3): void {
    if (this.reaching.length >= MOST_HANDS) this.reaching.shift();
    this.reaching.push({ at, lasts: HAND_SECONDS, x, z, turn, size });
  }

  update(
    options: {
      seconds: number;
      now: number;
      delta: number;
      /** Sixths of the meter that are full, for the six eyes. */
      stir: number;
      /** It is awake: the faces are gone from the gate. */
      awake: boolean;
      /** The gate lets this player through. */
      open: boolean;
      /** How fast the basin turns. */
      swirl: number;
    },
    near: boolean,
  ): void {
    const { seconds, now, delta, stir, awake, open, swirl } = options;
    this.group.visible = near;
    if (!near) {
      this.seen = false;
      return;
    }
    this.build();
    this.seconds.value = seconds;
    this.swirl.value += (swirl - this.swirl.value) * Math.min(1, delta * 0.8);
    this.basin.visible = this.swirl.value > 0.03;

    const towards = (value: number, to: boolean, within: number): number =>
      Math.min(1, Math.max(0, value + ((to ? 1 : -1) * delta) / within));
    // On coming here it is simply as it is; after that it moves.
    this.open = this.seen ? towards(this.open, open, 1.1) : Number(open);
    this.fled = this.seen ? towards(this.fled, awake, 1.8) : Number(awake);
    this.seen = true;
    if (this.roots) {
      const { shut, aside } = this.roots;
      const drawn = ease(this.open);
      shut.visible = drawn < 0.98;
      shut.scale.set(1, Math.max(0.02, 1 - drawn), 1);
      aside.visible = drawn > 0.3;
      aside.scale.set(1, Math.max(0.02, drawn), 1);
    }
    this.faces.forEach((looks, i) => {
      const eyes = Math.min(2, Math.max(0, Math.floor(stir * 6 + 1e-6) - i * 2));
      looks.forEach((face, look) => {
        face.visible = look === (awake ? 2 : eyes) && this.fled < 1;
        // They fly up and in to the basin, one after another.
        const away = ease(this.fled * 1.5 - i * 0.2);
        const [x, y] = FACES[i] ?? [0, 0];
        face.position.set(x * (1 - away * 0.6), y + away * 5 - away * away * 2, 0.62 - away * 16);
        face.rotation.y = away * 9;
      });
    });
    this.showHands(now);
    for (const spout of this.spouts) {
      const { risen, model } = spout;
      const since = risen ? now - risen.at : 0;
      model.visible = risen !== undefined;
      if (!risen) continue;
      const tall = ease(since / 0.16) * (1 - ease((since - risen.lasts + 0.35) / 0.35));
      model.scale.set(0.9 + tall * 0.35, Math.max(0.03, tall * 1.15), 0.9 + tall * 0.35);
      model.rotation.y = -seconds * 7;
      if (since > risen.lasts) spout.risen = undefined;
    }
    let brightest = 0;
    for (const { mesh, at } of this.beams) {
      const since = now - at;
      mesh.visible = since >= 0 && since < BEAM_SECONDS;
      if (mesh.visible) brightest = Math.max(brightest, 1 - since / BEAM_SECONDS);
    }
    // It goes out in steps.
    this.burn.value = Math.ceil(brightest * 5) / 5;
  }

  private showHands(now: number): void {
    const { reaching } = this;
    while (reaching[0] && now - reaching[0].at > reaching[0].lasts) reaching.shift();
    let count = 0;
    for (const { at, lasts, x, z, turn, size } of reaching) {
      const since = now - at;
      if (since < 0 || since > lasts) continue;
      const up = ease(since / 0.12) * (1 - ease((since - lasts + 0.5) / 0.5));
      this.turnTo.setFromAxisAngle(this.upright, turn);
      this.spot.set(x, ITHMERE.arena.y - 2 * size * (1 - up), z);
      this.matrix.compose(this.spot, this.turnTo, this.size.setScalar(size));
      for (const mesh of this.hands) mesh.setMatrixAt(count, this.matrix);
      count++;
    }
    for (const mesh of this.hands) {
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
