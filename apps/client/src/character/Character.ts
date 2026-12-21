import * as THREE from 'three/webgpu';
import type { CharacterSlot, Piece } from '../models/ModelLibrary';
import { faceted, ToonMaterial, toon } from '../render/toon';
import {
  CAST_RELEASE,
  CAST_SECONDS,
  castPose,
  fishingPose,
  idlePose,
  STRIDE_METRES,
  WIND_UP_ENDS,
  walkPose,
} from './animations';
import type { CharacterLook } from './look';
import { blendPose, copyPose, type Pose, restPose } from './pose';

const THIGH = 0.34;
const SHIN = 0.32;
const TORSO = 0.6;
const HEAD = 0.46;
const UPPER_ARM = 0.3;
const FOREARM = 0.3;
const ROD_LENGTH = 1.9;
const ROD_POINTS = 6;
/** Seconds to ease from one action's pose into the next. */
const CHANGE_SECONDS = 0.18;
const ROD_COLOR = 0x3a2a1e;

export type CharacterAction = 'free' | 'casting' | 'fishing' | 'reeling';

/** Where a character's worn and body parts come from: the Blender-built models. */
export interface PartLibrary {
  has(name: string): boolean;
  partsOf(name: string): readonly Piece[];
}

/** Model surfaces painted in Blender, for the fixed colours of a part. */
const painted = new ToonMaterial({ vertexColors: true });

function joint(parent: THREE.Object3D): THREE.Group {
  const group = new THREE.Group();
  parent.add(group);
  return group;
}

function smooth(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/**
 * A person built from boxes hung on joints, about 1.8 metres tall and facing
 * along +Z. The joints never change; a look only swaps the boxes, so every
 * outfit and body shape shares one set of animations.
 */
export class Character {
  readonly root = new THREE.Group();
  action: CharacterAction = 'free';
  /** Called at the moment in a cast when the line leaves the rod. */
  onRelease: (() => void) | undefined;

  private readonly hips = joint(this.root);
  private readonly torso = joint(this.hips);
  private readonly head = joint(this.torso);
  private readonly backMount = joint(this.torso);
  private readonly shoulderL = joint(this.torso);
  private readonly elbowL = joint(this.shoulderL);
  private readonly shoulderR = joint(this.torso);
  private readonly elbowR = joint(this.shoulderR);
  private readonly hipL = joint(this.hips);
  private readonly kneeL = joint(this.hipL);
  private readonly hipR = joint(this.hips);
  private readonly kneeR = joint(this.hipR);
  private readonly rod: THREE.Line;
  /** Boxes made for the current look, whose shapes are thrown away with it. */
  private readonly parts: THREE.Mesh[] = [];
  /** Copies of model parts, whose shapes belong to the model library. */
  private readonly worn: THREE.Mesh[] = [];

  private readonly target = restPose();
  private readonly shown = restPose();
  private readonly changeFrom = restPose();
  private sinceChange = CHANGE_SECONDS;
  private sinceAction = 0;
  private walkPhase = 0;
  private walkAmount = 0;
  private released = false;
  /** True while a charging cast keeps the rod drawn back. */
  private holdingBack = false;
  private rodBend = 0;

  constructor(
    look: CharacterLook,
    private readonly library: PartLibrary,
  ) {
    this.head.position.y = TORSO;
    this.elbowL.position.y = -UPPER_ARM;
    this.elbowR.position.y = -UPPER_ARM;
    this.kneeL.position.y = -THIGH;
    this.kneeR.position.y = -THIGH;

    this.rod = this.buildRod();
    this.rod.position.y = -FOREARM;
    this.elbowR.add(this.rod);

    this.setLook(look);
    copyPose(idlePose(0), this.shown);
    this.applyPose(this.shown);
  }

  /** Swaps the body parts and colours. The joints and the current pose stay. */
  setLook(look: CharacterLook): void {
    for (const part of this.parts) {
      part.removeFromParent();
      part.geometry.dispose();
    }
    this.parts.length = 0;
    for (const part of this.worn) part.removeFromParent();
    this.worn.length = 0;

    const sturdy = look.build === 'sturdy';
    const torsoWidth = sturdy ? 0.6 : 0.5;
    const torsoDepth = sturdy ? 0.34 : 0.3;
    const arm = sturdy ? 0.17 : 0.15;
    const leg = sturdy ? 0.21 : 0.19;

    const shoulderX = torsoWidth / 2 + arm / 2;
    this.shoulderL.position.set(shoulderX, TORSO - 0.06, 0);
    this.shoulderR.position.set(-shoulderX, TORSO - 0.06, 0);
    const hipX = leg / 2 + 0.03;
    this.hipL.position.set(hipX, 0, 0);
    this.hipR.position.set(-hipX, 0, 0);

    // Body
    this.part(this.torso, torsoWidth, TORSO, torsoDepth, look.top, 0, TORSO / 2, 0);
    this.part(this.torso, torsoWidth + 0.02, 0.14, torsoDepth + 0.02, look.bottom, 0, 0.07, 0);

    // Head; the face, hair and hat are models hung from the neck.
    this.part(this.head, 0.46, HEAD, 0.42, look.skin, 0, HEAD / 2 + 0.02, 0);
    const colours: Record<CharacterSlot, number | undefined> = {
      tint: undefined,
      skin: look.skin,
      hair: look.hair,
      // A hat hides the top of the hair.
      crown: look.hat === 'none' ? look.hair : undefined,
    };
    this.wear(this.head, `face-${look.face}`, colours);
    this.wear(this.head, `hairStyle-${look.hairStyle}`, { ...colours, tint: look.hair });
    this.wear(this.head, `hat-${look.hat}`, { ...colours, tint: look.hatColor });

    // Arms: sleeve above the elbow, bare forearm below
    for (const [shoulder, elbow] of [
      [this.shoulderL, this.elbowL],
      [this.shoulderR, this.elbowR],
    ] as const) {
      this.part(shoulder, arm, UPPER_ARM, arm, look.top, 0, -UPPER_ARM / 2, 0);
      this.part(elbow, arm - 0.02, FOREARM, arm - 0.02, look.skin, 0, -FOREARM / 2, 0);
    }

    // Legs and shoes
    for (const [hip, knee] of [
      [this.hipL, this.kneeL],
      [this.hipR, this.kneeR],
    ] as const) {
      this.part(hip, leg, THIGH, leg, look.bottom, 0, -THIGH / 2, 0);
      this.part(knee, leg - 0.02, SHIN - 0.08, leg - 0.02, look.bottom, 0, -(SHIN - 0.08) / 2, 0);
      this.part(knee, leg, 0.1, leg + 0.08, look.shoes, 0, -SHIN + 0.05, 0.04);
    }

    // Something carried on the back, hung from the back's surface.
    this.backMount.position.z = -torsoDepth / 2;
    this.wear(this.backMount, `back-${look.back}`, { ...colours, tint: look.backColor });
  }

  /**
   * Hangs a model part from a joint, its surfaces in the look's colours. A
   * surface with no colour given is left off. `none` styles have no model.
   */
  private wear(
    joint: THREE.Object3D,
    model: string,
    colours: Record<CharacterSlot, number | undefined>,
  ): void {
    if (!this.library.has(model)) return;
    for (const { slot, geometry } of this.library.partsOf(model)) {
      let material: THREE.Material = painted;
      if (slot === 'tint' || slot === 'skin' || slot === 'hair' || slot === 'crown') {
        const colour = colours[slot];
        if (colour === undefined) continue;
        material = toon(colour);
      }
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      joint.add(mesh);
      this.worn.push(mesh);
    }
  }

  /**
   * Begins a cast, if the character is free to. With `hold` the rod is drawn
   * back and kept there until `throwCast`, for a cast that is charged.
   */
  startCast(hold = false): boolean {
    if (this.action !== 'free') return false;
    this.changeAction('casting');
    this.released = false;
    this.holdingBack = hold;
    return true;
  }

  /** Lets a held cast go. */
  throwCast(): void {
    this.holdingBack = false;
  }

  /** Lowers the rod again without throwing. Only a cast still held back can be called off. */
  cancelCast(): void {
    if (this.action === 'casting' && this.holdingBack) {
      this.holdingBack = false;
      this.changeAction('free');
    }
  }

  startReel(): void {
    if (this.action === 'fishing' || this.action === 'casting') this.changeAction('reeling');
  }

  /** Returns to walking around, once the line is back. */
  finishFishing(): void {
    if (this.action !== 'free') this.changeAction('free');
  }

  /** How far the rod tip is pulled down, in metres. A fish on the line bends it. */
  setRodBend(metres: number): void {
    if (metres === this.rodBend) return;
    this.rodBend = metres;
    const positions = this.rod.geometry.getAttribute('position');
    for (let i = 0; i < ROD_POINTS; i++) {
      const along = i / (ROD_POINTS - 1);
      positions.setXYZ(i, 0, -metres * along * along, along * ROD_LENGTH);
    }
    positions.needsUpdate = true;
  }

  /** Where the tip of the rod is in the world. */
  rodTip(out: THREE.Vector3): THREE.Vector3 {
    this.rod.updateWorldMatrix(true, false);
    return out.set(0, -this.rodBend, ROD_LENGTH).applyMatrix4(this.rod.matrixWorld);
  }

  /**
   * Advances the animation. `movedMetres` is how far the character walked this
   * frame, which keeps the feet in time with the ground.
   */
  update(deltaSeconds: number, seconds: number, movedMetres: number): void {
    this.sinceAction += deltaSeconds;
    this.sinceChange += deltaSeconds;
    this.walkPhase += movedMetres / STRIDE_METRES;
    const walking = movedMetres > 1e-6 ? 1 : 0;
    this.walkAmount += (walking - this.walkAmount) * Math.min(1, deltaSeconds * 12);

    if (this.action === 'free') {
      blendPose(idlePose(seconds), walkPose(this.walkPhase), this.walkAmount, this.target);
    } else if (this.action === 'casting') {
      // A held cast stops with the rod drawn back.
      if (this.holdingBack) {
        this.sinceAction = Math.min(this.sinceAction, WIND_UP_ENDS * CAST_SECONDS);
      }
      const progress = Math.min(1, this.sinceAction / CAST_SECONDS);
      copyPose(castPose(progress), this.target);
      if (!this.released && progress >= CAST_RELEASE) {
        this.released = true;
        this.onRelease?.();
      }
      if (progress >= 1) {
        // The cast ends in exactly the waiting pose, so no easing is needed.
        this.action = 'fishing';
        this.sinceAction = 0;
      }
    } else {
      copyPose(fishingPose(this.sinceAction, this.action === 'reeling'), this.target);
    }

    const eased = smooth(this.sinceChange / CHANGE_SECONDS);
    const pose = eased < 1 ? blendPose(this.changeFrom, this.target, eased) : this.target;

    copyPose(pose, this.shown);
    this.applyPose(this.shown);
  }

  private changeAction(action: CharacterAction): void {
    copyPose(this.shown, this.changeFrom);
    this.sinceChange = 0;
    this.sinceAction = 0;
    this.action = action;
  }

  private applyPose(pose: Pose): void {
    this.hips.position.y = THIGH + SHIN + pose.bob;
    this.torso.rotation.set(pose.lean, pose.twist, 0);
    this.head.rotation.set(pose.headPitch, pose.headYaw, 0);
    this.shoulderL.rotation.set(-pose.armLSwing, 0, pose.armLOut);
    this.elbowL.rotation.x = -pose.armLElbow;
    this.shoulderR.rotation.set(-pose.armRSwing, 0, -pose.armROut);
    this.elbowR.rotation.x = -pose.armRElbow;
    this.hipL.rotation.x = -pose.legLSwing;
    this.kneeL.rotation.x = pose.legLKnee;
    this.hipR.rotation.x = -pose.legRSwing;
    this.kneeR.rotation.x = pose.legRKnee;
    this.rod.rotation.x = -pose.rodTilt;
  }

  private part(
    parent: THREE.Object3D,
    width: number,
    height: number,
    depth: number,
    color: number,
    x: number,
    y: number,
    z: number,
  ): void {
    const mesh = new THREE.Mesh(faceted(new THREE.BoxGeometry(width, height, depth)), toon(color));
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    this.parts.push(mesh);
  }

  /** The rod is a line one game pixel wide, so it never breaks up or thickens. */
  private buildRod(): THREE.Line {
    const positions = new Float32Array(ROD_POINTS * 3);
    const normals = new Float32Array(ROD_POINTS * 3);
    for (let i = 0; i < ROD_POINTS; i++) {
      positions[i * 3 + 2] = (i / (ROD_POINTS - 1)) * ROD_LENGTH;
      normals[i * 3 + 1] = 1;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    const rod = new THREE.Line(geometry, new THREE.LineBasicNodeMaterial({ color: ROD_COLOR }));
    rod.frustumCulled = false;
    return rod;
  }
}
