import { TOWNSFOLK, type Townsperson } from '@fishly/content';
import { type QuestRecord, whereNow } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { SmallEffect } from '../audio/smallRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { SevenShow } from './SevenShow';

export interface SmallPlacesOptions {
  models: ModelLibrary;
  sound: (name: SmallEffect, x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  /** Stands somebody where their game data has them now, turned some way in radians. */
  stand: (person: string, turn: number) => void;
}

/**
 * What the small places of tasks 5.73.1, 5.73.2 and 5.73.7 have that nowhere
 * else has, in one thing for the page to hold.
 */
export class SmallPlaces {
  readonly group = new THREE.Group();
  readonly seven: SevenShow;
  /** Those who go elsewhere for a player who has finished something, as the game data has them. */
  private readonly movers = TOWNSFOLK.people
    .filter(({ later }) => later)
    .map((person) => ({ live: person, home: { ...person } }));

  constructor(private readonly options: SmallPlacesOptions) {
    this.group.name = 'small-places';
    this.seven = new SevenShow(options);
    this.group.add(this.seven.group);
  }

  /** What there is to stand on that comes and goes. */
  get deck(): readonly THREE.Object3D[] {
    return this.seven.deck;
  }

  /** How things stand with the player's quests, and which ways are open to them for good. */
  quests(records: readonly QuestRecord[], open: readonly string[]): void {
    this.seven.set(open, records);
    const done = records.filter((record) => record.done).map(({ quest }) => quest);
    for (const { live, home } of this.movers) {
      const { x, y, z, turn } = whereNow<Townsperson>(home, done);
      if (live.x === x && live.z === z) continue;
      // The same object, moved: names, marks and buttons all look at it.
      Object.assign(live, { x, y, z, turn });
      this.options.stand(live.id, (turn * Math.PI) / 180);
    }
  }

  update(seconds: number, player: THREE.Vector3): void {
    this.seven.update(seconds, player.x, player.z);
  }
}
