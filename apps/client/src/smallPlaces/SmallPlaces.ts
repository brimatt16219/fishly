import { QUESTS, TOWNSFOLK, type Townsperson } from '@fishly/content';
import { type QuestRecord, stepOf, whereNow } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { SmallEffect } from '../audio/smallRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { MarkShow } from './MarkShow';
import { SevenShow } from './SevenShow';
import { ToadShow } from './ToadShow';

/** A letter is thrown towards its net from this near, if the player faces it at all: this far to either side, in radians. */
const LETTER = { within: 10.5, aside: 1.2 } as const;

export interface SmallPlacesOptions {
  models: ModelLibrary;
  sound: (name: SmallEffect, x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  /** Stands somebody where their game data has them now, turned some way in radians. */
  stand: (person: string, turn: number) => void;
  say: (words: string, lasts?: number) => void;
}

/**
 * What the small places of tasks 5.73.1, 5.73.2 and 5.73.7 have that nowhere
 * else has, in one thing for the page to hold.
 */
export class SmallPlaces {
  readonly group = new THREE.Group();
  readonly seven: SevenShow;
  readonly toads: ToadShow;
  readonly marks: MarkShow;
  /** Those who go elsewhere for a player who has finished something, as the game data has them. */
  private readonly movers = TOWNSFOLK.people
    .filter(({ later }) => later)
    .map((person) => ({ live: person, home: { ...person } }));

  constructor(private readonly options: SmallPlacesOptions) {
    this.group.name = 'small-places';
    this.seven = new SevenShow(options);
    this.toads = new ToadShow(options);
    this.marks = new MarkShow(options);
    this.group.add(this.seven.group, this.toads.group, this.marks.group);
  }

  /** Where a letter in hand is meant for, when the player winds up to throw one its way. */
  private nets: { x: number; z: number; reach: number }[] = [];

  /** What there is to stand on that comes and goes. */
  get deck(): readonly THREE.Object3D[] {
    return [...this.seven.deck, ...this.toads.deck];
  }

  /** Whether a line that comes down here brings a letter to its net. */
  takesLetter(x: number, z: number): boolean {
    return this.nets.some((net) => Math.hypot(net.x - x, net.z - z) <= net.reach);
  }

  /** Which way to face to throw the letter in hand into its net, or nothing if it is far off or behind them. */
  letterWay(x: number, z: number, facing: number): number | undefined {
    for (const net of this.nets) {
      if (Math.hypot(net.x - x, net.z - z) > LETTER.within) continue;
      const way = Math.atan2(net.x - x, net.z - z);
      const aside = Math.atan2(Math.sin(way - facing), Math.cos(way - facing));
      if (Math.abs(aside) <= LETTER.aside) return way;
    }
    return undefined;
  }

  /** Where lamps burn that are not there for everybody. */
  get lamps(): readonly THREE.Vector3[] {
    return this.seven.lamps;
  }

  /** How things stand with the player's quests, and which ways are open to them for good. */
  quests(records: readonly QuestRecord[], open: readonly string[]): void {
    this.seven.set(open, records);
    this.nets = records.flatMap((record) => {
      const quest = QUESTS.find(({ id }) => id === record.quest);
      const task = quest && stepOf(quest, record)?.task;
      return task?.by === 'post' ? [{ x: task.x, z: task.z, reach: task.reach }] : [];
    });
    const done = records.filter((record) => record.done).map(({ quest }) => quest);
    for (const { live, home } of this.movers) {
      const { x, y, z, turn } = whereNow<Townsperson>(home, done);
      if (live.x === x && live.z === z) continue;
      // The same object, moved: names, marks and buttons all look at it.
      Object.assign(live, { x, y, z, turn });
      this.options.stand(live.id, (turn * Math.PI) / 180);
    }
  }

  /** `foggy`: it is night, and there is fog. */
  update(seconds: number, player: THREE.Vector3, foggy: boolean): void {
    this.seven.update(seconds, player.x, player.z);
    this.toads.update(seconds, player);
    this.marks.update(seconds, player, foggy);
  }
}
