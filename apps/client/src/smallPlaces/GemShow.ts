import { GEMS, PARTS } from '@fishly/content';
import { type MidwayMessage, seamAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';

const PACK = 'inside-gem-seams';
const DRAWN_WITHIN = 45;
/** The gems in the order in which the model has them; as many versions on, the same seam is bare. */
const KINDS = ['plum-quartz', 'honey-agate', 'pond-beryl'];

export interface GemOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: { type: 'chip' }) => void;
  stopFishing: () => void;
}

/** The seams of gems in cave walls, each as full or bare as it is for this player today. */
export class GemShow {
  readonly group = new THREE.Group();
  private bare: readonly string[] = [];
  private readonly shown = new Map<string, { full: THREE.Object3D; bare: THREE.Object3D }>();

  constructor(private readonly options: GemOptions) {
    this.group.name = 'gem-seams';
  }

  hear(message: Extract<MidwayMessage, { type: 'seams' | 'gem' }>): void {
    if (message.type === 'seams') {
      this.bare = message.bare;
      return;
    }
    const { rest, say } = this.options;
    const seam = GEMS.seams.find(({ id }) => id === message.seam);
    if (seam) rest('chip', seam.x, seam.z);
    const name = PARTS.find(({ id }) => id === message.gem)?.name ?? message.gem;
    say(`${name}, for your pouch.${message.first ? ` ${GEMS.words.first}` : ''}`, 7);
  }

  use(x: number, z: number): TrapUse | undefined {
    const seam = seamAt(GEMS, x, z);
    if (!seam || this.bare.includes(seam.id)) return undefined;
    return {
      label: 'Chip at the seam',
      away: Math.hypot(seam.x - x, seam.z - z),
      use: () => {
        this.options.stopFishing();
        this.options.ask({ type: 'chip' });
      },
    };
  }

  update(player: THREE.Vector3): void {
    for (const seam of GEMS.seams) {
      const isNear = Math.hypot(player.x - seam.x, player.z - seam.z) < DRAWN_WITHIN;
      const shown = this.shown.get(seam.id) ?? (isNear ? this.build(seam) : undefined);
      if (!shown) continue;
      const isBare = this.bare.includes(seam.id);
      shown.full.visible = isNear && !isBare;
      shown.bare.visible = isNear && isBare;
    }
  }

  private build({ id, gem, x, y, z, turn }: (typeof GEMS.seams)[number]) {
    const { models } = this.options;
    if (!models.holds(PACK)) {
      models.fetch(PACK);
      return undefined;
    }
    const kind = Math.max(0, KINDS.indexOf(gem));
    const shown = {
      full: models.spawn('gem-seam', kind),
      bare: models.spawn('gem-seam', kind + KINDS.length),
    };
    for (const model of [shown.full, shown.bare]) {
      model.position.set(x, y, z);
      model.rotation.y = THREE.MathUtils.degToRad(turn);
      this.group.add(model);
    }
    this.shown.set(id, shown);
    return shown;
  }
}
