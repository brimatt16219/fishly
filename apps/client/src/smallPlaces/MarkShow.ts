import { SEA_MARKS_RULES, type SeaMark } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { SmallEffect } from '../audio/smallRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { SEEN_FAR } from '../view/seen';

const { marks: MARKS, told: TOLD, sitter: SITTER } = SEA_MARKS_RULES;
/** Sent for and stood up within this of one, and taken for left behind past it. */
const DRAWN_WITHIN = SEEN_FAR + 34;
/** The seat of the chair, over the sea, and how far a rocking chair rocks, in radians. */
const SEAT = 1.62;
const ROCKS = { by: 0.13, takes: 1.5, stops: 7 } as const;
/** Pieces that the chain goes on up by, each so much higher: more than any picture has. */
const MORE_CHAIN = { pieces: 3, rise: 9.8 } as const;
/** The end of the tap, from its middle. */
const SPOUT = { z: 1.5 } as const;

export interface MarkOptions {
  models: ModelLibrary;
  sound: (name: SmallEffect, x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
}

/**
 * The eight sea marks, one at a time, as a boat comes by. On a night of fog
 * somebody sits on the chair with a light. Come close, and the chair is empty
 * and still rocking.
 */
export class MarkShow {
  readonly group = new THREE.Group();
  private near: SeaMark | undefined;
  private told: SeaMark | undefined;
  private standing: { mark: SeaMark; object: THREE.Object3D; chair?: THREE.Object3D } | undefined;
  private sitter: THREE.Object3D | undefined;
  /** Whether they got up from the chair, and when. */
  private leftAt: number | undefined;
  private due = 0;

  constructor(private readonly options: MarkOptions) {
    this.group.name = 'sea-marks';
  }

  /** Somebody is on the chair, for tests. */
  get isSatOn(): boolean {
    return this.sitter?.visible === true;
  }

  /** `foggy`: it is night, and there is fog. */
  update(seconds: number, player: THREE.Vector3, foggy: boolean): void {
    const away = (mark: SeaMark): number => Math.hypot(mark.x - player.x, mark.z - player.z);
    this.near = MARKS.find((mark) => away(mark) < DRAWN_WITHIN);
    const { near } = this;
    this.group.visible = near !== undefined;
    if (!near) {
      this.told = undefined;
      this.leftAt = undefined;
      return;
    }
    if (!this.stand(near)) return;
    const far = away(near);
    if (far <= TOLD && this.told !== near) {
      this.told = near;
      this.options.say(near.words, 6);
    }
    if (near.id === SITTER.mark) this.sit(seconds, far, foggy);
    if (seconds >= this.due) this.stir(near, seconds);
  }

  private stand(mark: SeaMark): boolean {
    if (this.standing?.mark === mark) return true;
    const { models } = this.options;
    if (!models.ready(`mark-${mark.id}`)) return false;
    this.group.clear();
    this.sitter = undefined;
    const object = models.spawn(`mark-${mark.id}`);
    object.position.set(mark.x, 0, mark.z);
    object.rotation.y = (mark.turn * Math.PI) / 180;
    this.group.add(object);
    this.standing = { mark, object };
    if (mark.id === 'chain') {
      for (let k = 0; k < MORE_CHAIN.pieces; k++) {
        const more = models.spawn('mark-chain-more');
        more.position.y = k * MORE_CHAIN.rise;
        object.add(more);
      }
    }
    if (mark.id !== SITTER.mark) return true;
    const chair = models.spawn('mark-chair-seat');
    chair.position.y = SEAT;
    this.sitter = models.spawn('mark-sitter');
    this.sitter.visible = false;
    chair.add(this.sitter);
    object.add(chair);
    this.standing.chair = chair;
    return true;
  }

  private sit(seconds: number, far: number, foggy: boolean): void {
    const { sitter, standing } = this;
    if (!sitter || !standing?.chair) return;
    if (far > SITTER.gone) this.leftAt = undefined;
    const sits = foggy && this.leftAt === undefined && far > SITTER.shy;
    if (sitter.visible && !sits) {
      this.leftAt = seconds;
      const { x, z } = standing.mark;
      if (foggy) this.options.sound('chairRocks', x, z);
    }
    sitter.visible = sits;
    const since = this.leftAt === undefined ? Number.POSITIVE_INFINITY : seconds - this.leftAt;
    // Rocked slowly by whoever sits in it, and by nobody for a little while after.
    const share = sits ? 0.35 : Math.max(0, 1 - since / ROCKS.stops);
    standing.chair.rotation.x = Math.sin((seconds / ROCKS.takes) * Math.PI) * ROCKS.by * share;
  }

  /** What each does by itself now and then. */
  private stir(mark: SeaMark, seconds: number): void {
    const { sound, splash, ripple } = this.options;
    const way = (mark.turn * Math.PI) / 180;
    if (mark.id === 'tap') {
      const [x, z] = [mark.x + Math.sin(way) * SPOUT.z, mark.z + Math.cos(way) * SPOUT.z];
      splash(x, z, 4, 0.8);
      ripple(x, z);
      this.due = seconds + 0.5;
      return;
    }
    if (mark.id === 'doorframe') {
      sound('markDoor', mark.x, mark.z);
      this.due = seconds + 21;
      return;
    }
    ripple(mark.x, mark.z);
    this.due = seconds + 4;
  }
}
