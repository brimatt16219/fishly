import { ENOUGH, ENOUGH_GROUND } from '@fishly/content';
import { goldUnder, type MidwayMessage, type MidwayRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { WorksEffect } from '../audio/worksRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';
import {
  cornerWords,
  crabsAt,
  ENOUGH_MIDDLE,
  isOnEnough,
  type OnThePan,
  SCALES_AT,
} from './enough';

const { haze, scales, words } = ENOUGH;
const DRAWN_WITHIN = SEEN_FAR + 34;
/** The haze is spoken of from this near, and an arrow of a laid map ends this near. */
const SPOKEN_WITHIN = 46;
const IN_VIEW = 15;
const PIXEL = 1 / 16;

export interface GoldStanding {
  corners: readonly string[];
  laid: boolean;
}

export interface EnoughOptions {
  models: ModelLibrary;
  rest: (name: RestEffect | WorksEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
  level: () => number;
  /** The fish that would go on the scales. */
  pan: () => OnThePan | undefined;
  /** Whether an errand still asks for a fish on the scales, which then take it on any day. */
  asked: () => boolean;
  /** How the player stands with the map in five corners is news. */
  mapped: (standing: GoldStanding) => void;
  /** The room would not do something with it. */
  unlaid: () => void;
}

/** The rolls of the haze, each of one flat colour, and seen through. */
function inHaze(bank: THREE.Object3D): THREE.Object3D {
  const material = new THREE.MeshBasicNodeMaterial({
    ...{ vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false },
  });
  bank.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    part.material = material;
    part.castShadow = false;
    part.renderOrder = 3;
  });
  return bank;
}

/**
 * Enough as the page draws it: the bank of haze in the open sea, the crabs, and what the room
 * says of the map in five corners and of the scales.
 */
export class EnoughShow {
  readonly group = new THREE.Group();
  private gold: GoldStanding = { corners: [], laid: false };
  private weighed = 0;
  private bank: THREE.Object3D | undefined;
  /** Each crab in its two pictures. */
  private crabs: (readonly [THREE.Object3D, THREE.Object3D])[] = [];
  private isTold = false;
  private readonly at = { x: 0, z: 0 };

  constructor(private readonly options: EnoughOptions) {
    this.group.name = 'enough';
  }

  /** False if it is about something else. */
  hear(message: MidwayMessage): boolean {
    const { say, rest, mapped, unlaid } = this.options;
    switch (message.type) {
      case 'gold':
        this.gold = { corners: message.corners, laid: message.laid };
        this.weighed = message.weighed;
        mapped(this.gold);
        return true;
      case 'gold-corner':
        say(cornerWords(message.corner, this.gold.corners), 11);
        rest('crystalRing', this.at.x, this.at.z, 5);
        return true;
      case 'gold-laid':
        say(words.laid, 10);
        rest('crystalRing', this.at.x, this.at.z, 7);
        return true;
      case 'haze':
        say(message.guest ? words.guest : words[message.did], 8);
        // Whoever has been in it need not be told that it is there.
        this.isTold = true;
        return true;
      case 'weighed': {
        this.weighed = message.today;
        const isFull = message.drawer !== undefined;
        const more = isFull ? words.drawer : message.xp > 0 ? `${message.xp} XP.` : '';
        say(`${words.weighed} ${more}`.trim(), isFull ? 9 : 5);
        rest('chip', SCALES_AT.x, SCALES_AT.z);
        return true;
      }
      case 'refused':
        unlaid();
        return false;
      default:
        return false;
    }
  }

  clear(): void {
    this.gold = { corners: [], laid: false };
    this.weighed = 0;
  }

  /** The haze, on the chart of whoever has laid the map. */
  get spot(): { x: number; z: number } | undefined {
    return this.gold.laid ? { x: haze.x, z: haze.z } : undefined;
  }

  /** The same for an arrow at sea. */
  marks(x: number, z: number): { name: string; x: number; z: number; away: number }[] {
    if (!this.gold.laid || isOnEnough({ x, z })) return [];
    const away = Math.hypot(haze.x - x, haze.z - z) - haze.enters;
    return away < IN_VIEW ? [] : [{ name: 'The haze', x: haze.x, z: haze.z, away }];
  }

  /** The chair says something of itself only to whoever may find what is under it. */
  private get looks(): boolean {
    return this.options.level() >= ENOUGH.level && !this.gold.laid;
  }

  /** What there is to do where the player stands. */
  use(x: number, z: number): TrapUse | undefined {
    const { ask, say, stopFishing, pan, asked } = this.options;
    const corner = this.looks ? goldUnder(ENOUGH, { x, z }) : undefined;
    if (corner?.from.by === 'look' && !this.gold.corners.includes(corner.id)) {
      const { from } = corner;
      const look = (): void => {
        stopFishing();
        ask({ type: 'gold-look' });
      };
      // Before all else that a chair is good for, until it is found.
      return { label: from.label, away: 0, use: look };
    }
    const away = Math.hypot(SCALES_AT.x - x, SCALES_AT.z - z);
    if (away > scales.reach) return undefined;
    if (this.weighed >= scales.aDay && !asked()) {
      return { label: 'Gold scales', away, use: () => say(words.full, 5) };
    }
    const fish = pan();
    if (!fish) return { label: 'Gold scales', away, use: () => say(words.none, 7) };
    const label = `Lay down ${fish.name}`;
    if (fish.gilt) {
      return { label, away, use: () => say(words.gilt.replace('{fish}', fish.name), 7) };
    }
    const lay = (): void => {
      stopFishing();
      ask({ type: 'weigh', item: fish.id });
    };
    return { label, away, use: lay };
  }

  /** How it all stands, for tests and for looking at it. */
  get state() {
    return { ...this.gold, weighed: this.weighed };
  }

  update(seconds: number, player: THREE.Vector3): void {
    this.at.x = player.x;
    this.at.z = player.z;
    this.drawBank(seconds);
    this.drawCrabs(seconds);
  }

  private drawBank(seconds: number): void {
    const { models, say } = this.options;
    const away = Math.hypot(haze.x - this.at.x, haze.z - this.at.z);
    const isNear = away < DRAWN_WITHIN;
    if (isNear && !this.bank && models.ready('enough-haze')) {
      this.bank = inHaze(models.spawn('enough-haze'));
      this.group.add(this.bank);
    }
    if (this.bank) {
      this.bank.visible = isNear;
      const sways = Math.round(Math.sin(seconds * 0.4) * 2) * PIXEL;
      this.bank.position.set(haze.x, sways, haze.z);
    }
    if (!isNear && !isOnEnough(this.at)) this.isTold = false;
    if (away > SPOKEN_WITHIN || this.isTold) return;
    this.isTold = true;
    say(words.seen, 7);
  }

  private drawCrabs(seconds: number): void {
    const { models } = this.options;
    const isIn = isOnEnough(this.at);
    if (isIn && this.crabs.length === 0 && models.ready('enough-crab')) {
      this.crabs = crabsAt(seconds).map(
        () => [models.spawn('enough-crab', 0), models.spawn('enough-crab', 1)] as const,
      );
      for (const pair of this.crabs) this.group.add(...pair);
    }
    const now = isIn ? crabsAt(seconds) : [];
    this.crabs.forEach((pair, i) => {
      const crab = now[i];
      pair.forEach((model, step) => {
        model.visible = crab?.step === step;
        if (!crab) return;
        model.position.set(ENOUGH_MIDDLE.x + crab.x, ENOUGH_GROUND, ENOUGH_MIDDLE.z + crab.z);
        model.rotation.y = crab.facing;
      });
    });
  }
}
