import { FIRSTS, FISH, isWonder, RARITIES } from '@fishly/content';
import type { FirstsMessage, Pennant } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { formatWeight } from '../fishing/format';
import type { ModelLibrary } from '../models/ModelLibrary';
import { waterLevel } from '../water/level';
import { gotWords } from './words';

export interface FirstsDeskOptions {
  models: ModelLibrary;
  say: (words: string, lasts?: number) => void;
  /** What the player has changed: the book shows it, and the titles it earns. */
  changed: () => void;
}

/** From how far a pennant can be read, in metres: about as far as a line goes. */
const REACH = 12;
/** Whatever else is to do here comes before reading one. */
const LAST = 100;

/** Which of the model's flags flies for a fish: gold, violet, or one with all the colours. */
const FLAGS = { legendary: 0, mythic: 1 } as Record<string, number>;

/**
 * The Firsts at this page (`packages/content/src/firsts.ts`): which ones the player has, the
 * words as one comes, and the pennants on the water. The room decides all of it.
 */
export class FirstsDesk {
  readonly group = new THREE.Group();
  /** The day of each that the player has, by its id. */
  has: ReadonlyMap<string, number> = new Map();
  private fly: { pennant: Pennant; model?: THREE.Object3D }[] = [];

  constructor(private readonly options: FirstsDeskOptions) {
    this.group.name = 'pennants';
  }

  hear(message: FirstsMessage): void {
    switch (message.type) {
      case 'firsts':
        this.has = new Map(message.has);
        this.options.changed();
        break;
      case 'got': {
        const got = FIRSTS.filter(({ id }) => message.ids.includes(id));
        const words = gotWords(got, message.before === true);
        if (words) this.options.say(words, 6);
        break;
      }
      case 'pennants': {
        const known = new Map(this.fly.map((one) => [one.pennant.id, one]));
        for (const { pennant, model } of this.fly) {
          if (!message.fly.some(({ id }) => id === pennant.id)) model?.removeFromParent();
        }
        this.fly = message.fly.map((pennant) => known.get(pennant.id) ?? { pennant });
      }
    }
  }

  /** Another room: everything is sent again. */
  left(): void {
    for (const { model } of this.fly) model?.removeFromParent();
    this.fly = [];
    this.has = new Map();
  }

  get pennants(): Pennant[] {
    return this.fly.map(({ pennant }) => pennant);
  }

  use(x: number, z: number): { label: string; away: number; use: () => void } | undefined {
    const [nearest] = this.fly
      .map(({ pennant }) => ({ pennant, away: Math.hypot(pennant.x - x, pennant.z - z) }))
      .filter(({ away }) => away <= REACH)
      .sort((a, b) => a.away - b.away);
    if (!nearest) return undefined;
    const { name, fishId, grams } = nearest.pennant;
    const species = FISH.find(({ id }) => id === fishId);
    const rarity = RARITIES.find(({ id }) => id === species?.rarity)?.name ?? '';
    const words = `${name} landed a ${species?.name ?? 'great fish'} here. ${rarity}, ${formatWeight(grams)}.`;
    return {
      label: 'Read the pennant',
      away: nearest.away + LAST,
      use: () => this.options.say(words, 6),
    };
  }

  /** They ride on the water, and turn a little as buoys do. */
  update(seconds: number): void {
    const { models } = this.options;
    if (this.fly.length === 0 || !models.ready('pennant')) return;
    this.fly.forEach((one, i) => {
      const { fishId, x, z } = one.pennant;
      if (!one.model) {
        const species = FISH.find(({ id }) => id === fishId);
        const flag = species && isWonder(species.rarity) ? 2 : (FLAGS[species?.rarity ?? ''] ?? 0);
        one.model = models.spawn('pennant', flag);
        this.group.add(one.model);
      }
      one.model.position.set(x, waterLevel(x, z, seconds), z);
      one.model.rotation.y = 0.5 * Math.sin(seconds * 0.7 + i * 1.9);
      one.model.rotation.z = 0.08 * Math.sin(seconds * 1.3 + i * 2.3);
    });
  }
}
