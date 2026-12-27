import { BRUSHWORK } from '@fishly/content';
import {
  beastAt,
  beastName,
  isRight,
  type MidwayMessage,
  type MidwayRequest,
  slotAt,
  squareAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';

const { slots, squares, kinds, words, y } = BRUSHWORK;
const PACK = 'islet-brushwork-cove';
const DRAWN_WITHIN = SEEN_FAR + 24;
const TOLD_WITHIN = 24;
/** The top of the table, and how low the animal lies in the water. */
const TABLE_TOP = 0.92;
const AFLOAT = -0.12;
const UNDER = -2.6;
/** How far each part of the living animal is from the middle of it, forwards. */
const ALONG = [1.5, 0, 0, -1.35] as const;

type Heard = Extract<MidwayMessage, { type: 'cove' | 'cove-bone' }>;
type Told = Extract<Heard, { type: 'cove' }>;

export interface BrushOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
}

const part = (slot: number, kind: number): number => slot * kinds + kind;

/**
 * Brushwork Cove as the page shows it: chalk that lies less high after each stroke, the bones
 * on the table, and at night the animal that they make, on its round through the cove.
 */
export class BrushShow {
  readonly group = new THREE.Group();
  private ahead = 0;
  private seconds = 0;
  private told: Told | undefined;
  private brushedAt = -10;
  private isTold = false;
  private bones: THREE.Object3D[] = [];
  private heaps: THREE.Object3D[][] = [];
  private readonly beast = new THREE.Group();
  private parts: THREE.Object3D[] = [];
  private swims: readonly number[] | undefined;
  private rippledAt = 0;

  constructor(private readonly options: BrushOptions) {
    this.group.name = 'brushwork-cove';
    this.group.visible = false;
    this.beast.visible = false;
    this.beast.position.y = UNDER;
    this.group.add(this.beast);
  }

  hear(message: Heard): void {
    const { say, rest, splash } = this.options;
    if (message.type === 'cove-bone') {
      const square = squares[message.square];
      if (square) rest('boneUp', square.x, square.z, 3);
      say(message.bone ? words.bone : words.none, 5);
      return;
    }
    const before = this.told;
    this.told = message;
    this.ahead = message.now - this.seconds;
    if (!before) return;
    const slot = message.laid.findIndex((kind, i) => kind !== before.laid[i]);
    const at = slots[slot];
    if (at) rest('boneUp', at.x, at.z, slot);
    const { beast } = message;
    const spot = beastAt(BRUSHWORK, message.now);
    if (beast && !before.beast) {
      const kind = isRight(beast) ? words.right : words.wrong;
      say(`${words.up} ${beastName(BRUSHWORK, beast)}. ${kind}`, 8);
      splash(spot.x, spot.z, 22, 1.9);
    } else if (!beast && before.beast) splash(spot.x, spot.z, 14, 1.3);
    if (!beast && before.beast && slot >= 0 && message.found.every((count) => count === 1))
      say(words.down, 6);
  }

  clear(): void {
    this.told = undefined;
  }

  /** How it stands, for tests and for looking at it. */
  get state() {
    return this.told;
  }

  use(x: number, z: number): TrapUse | undefined {
    const { told } = this;
    if (!told) return undefined;
    const { ask, stopFishing, rest, say } = this.options;
    const square = squareAt(BRUSHWORK, { x, z });
    const pit = squares[square ?? -1];
    if (pit) {
      return {
        label: told.squares[square ?? 0] === -1 ? 'Settling...' : 'Brush',
        away: Math.hypot(pit.x - x, pit.z - z),
        use: () => {
          if (this.seconds - this.brushedAt < BRUSHWORK.pause) return;
          if (told.squares[square ?? 0] === -1) {
            say(words.rests, 4);
            return;
          }
          this.brushedAt = this.seconds;
          stopFishing();
          rest('brush', pit.x, pit.z);
          ask({ type: 'brush' });
        },
      };
    }
    const slot = slotAt(BRUSHWORK, { x, z });
    const at = slots[slot ?? -1];
    if (!at) return undefined;
    return {
      label: `Another ${at.id}`,
      away: Math.hypot(at.x - x, at.z - z),
      use: () => {
        stopFishing();
        ask({ type: 'lay-bone' });
      },
    };
  }

  private build(): boolean {
    if (this.bones.length > 0) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    slots.forEach(({ x, z }, slot) => {
      for (let kind = 0; kind < kinds; kind++) {
        const bone = models.spawn('cove-bone', part(slot, kind));
        bone.position.set(x, y + TABLE_TOP, z);
        this.bones.push(bone);
        const alive = models.spawn('cove-part', part(slot, kind));
        // A model looks along +z.
        alive.position.z = ALONG[slot] ?? 0;
        this.parts.push(alive);
      }
    });
    this.heaps = squares.map(({ x, z }) =>
      [0, 1, 2].map((i) => {
        const heap = models.spawn('cove-heap', i);
        heap.position.set(x, y + 0.05, z);
        return heap;
      }),
    );
    this.beast.add(...this.parts);
    this.group.add(...this.bones, ...this.heaps.flat());
    return true;
  }

  update(seconds: number, player: THREE.Vector3): void {
    this.seconds = seconds;
    const away = Math.hypot(player.x - BRUSHWORK.x, player.z - BRUSHWORK.z);
    this.group.visible = away < DRAWN_WITHIN && this.build();
    if (!this.group.visible) {
      this.isTold = false;
      return;
    }
    if (!this.isTold && away < TOLD_WITHIN) {
      this.isTold = true;
      this.options.say(words.near, 8);
    }
    const laid = this.told?.laid ?? BRUSHWORK.first;
    this.bones.forEach((bone, i) => {
      const slot = Math.floor(i / kinds);
      bone.visible = laid[slot] === i % kinds;
    });
    this.heaps.forEach((heaps, square) => {
      const strokes = this.told?.squares[square] ?? 0;
      heaps.forEach((heap, i) => {
        heap.visible = strokes >= 0 && i === Math.min(2, strokes);
      });
    });
    this.swim(seconds);
  }

  private swim(seconds: number): void {
    const { beast } = this;
    const now = this.told?.beast;
    // The old one goes under whole before the new one comes up.
    if (now && beast.position.y <= UNDER + 0.05) this.swims = now;
    const isSame = now?.every((kind, i) => kind === this.swims?.[i]) ?? false;
    const to = isSame ? AFLOAT + Math.sin(seconds * 1.4) * 0.08 : UNDER;
    beast.position.y += Math.max(-0.06, Math.min(0.04, to - beast.position.y));
    beast.visible = this.swims !== undefined && beast.position.y > UNDER + 0.1;
    if (!beast.visible) return;
    const { x, z, turn } = beastAt(BRUSHWORK, seconds + this.ahead);
    beast.position.x = x;
    beast.position.z = z;
    beast.rotation.y = turn;
    this.parts.forEach((one, i) => {
      const slot = Math.floor(i / kinds);
      one.visible = this.swims?.[slot] === i % kinds;
      // It wags its tail, and looks about.
      if (slot === 3) one.rotation.y = Math.sin(seconds * 2.6) * 0.3;
      if (slot === 0) one.rotation.y = Math.sin(seconds * 0.7) * 0.22;
      if (slot === 2) one.rotation.x = Math.sin(seconds * 2.6) * 0.14;
    });
    if (seconds - this.rippledAt < 1.1) return;
    this.rippledAt = seconds;
    this.options.ripple(x, z);
  }
}
