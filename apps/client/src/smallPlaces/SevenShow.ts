import { SEA_MAP } from '@fishly/content';
import {
  onRock,
  placements,
  SEVEN_ALONE,
  SEVEN_NETS,
  SEVEN_QUEST,
  SEVEN_ROCKS,
} from '@fishly/content/lanternquay';
import type { QuestRecord } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { SmallEffect } from '../audio/smallRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { SEEN_FAR } from '../view/seen';

const PACK = 'islet-seven-alone';
const { sea } = SEVEN_ALONE;
/** Drawn within this of the middle of the ring, and heard within less. */
const DRAWN_WITHIN = SEEN_FAR + 42;
const HEARD_WITHIN = 52;
/** A plank that has just been laid: how high it is let go of, and seconds until it lies. */
const DROP = { from: 1.5, takes: 0.42, bounce: 0.18 } as const;
/** Seconds between two verses, and from her verse to his. */
const REST = { least: 13, most: 24 } as const;
const ANSWERS_AFTER = 3.1;
/** Where the lights are tied to a palm, from the middle of its rock, and how long a string is as it is made. */
const PALMS = [
  [1.2, 2.6],
  [2.3, -0.8],
  [2.4, 1.1],
  [2.4, -0.6],
  [0.7, 2.8],
  [1.5, 0.2],
  [2.3, 1.3],
] as const;
const STRING = 22;
const SINGER = 1;
const ANSWERER = 2;

export interface SevenOptions {
  models: ModelLibrary;
  sound: (name: SmallEffect, x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
}

interface Laid {
  group: THREE.Object3D;
  /** When it was let go of, by the clock of the frames. Without one it has always lain there. */
  at?: number;
}

/**
 * What of Seven Alone is each player's own: the planks that the seven lay as
 * their letters come, the raft in the middle with its supper and lights, and
 * the tune that is sung on one rock and answered on the next.
 */
export class SevenShow {
  readonly group = new THREE.Group();
  /** The planks and the raft, to stand on. */
  readonly deck: THREE.Object3D[] = [];
  /** Over the supper, once there is one. */
  lamps: readonly THREE.Vector3[] = [];
  private readonly laid = new Map<string, Laid>();
  private open: readonly string[] = [];
  private step = -1;
  private isDone = false;
  private seconds = 0;
  private verse = 0;
  private singsAt = 6;
  private answersAt: number | undefined;

  constructor(private readonly options: SevenOptions) {
    this.group.name = 'seven-alone';
  }

  /** The ways open to the player and how far they are with the post. The first word of it is only how things stand. */
  set(open: readonly string[], records: readonly QuestRecord[]): void {
    const record = records.find(({ quest }) => quest === SEVEN_QUEST);
    const step = !record ? 0 : record.done ? Number.POSITIVE_INFINITY : record.step;
    // Every other step is a letter that has come down in its net.
    if (this.step >= 0 && step === this.step + 1 && step % 2 === 1) {
      const net = SEVEN_NETS[((step + 1) / 2) % SEVEN_ROCKS.length];
      if (net) {
        const [x, z] = [sea.x + net.x, sea.z + net.z];
        this.options.sound('letterLands', x, z);
        this.options.splash(x, z, 5, 0.6);
      }
    }
    this.open = open.filter((id) => id.startsWith('seven-'));
    this.isDone = record?.done === true;
    this.lamps = this.isDone ? [new THREE.Vector3(sea.x, 2.6, sea.z)] : [];
    this.lay(this.step >= 0);
    this.step = step;
  }

  /** Puts up what is open now, and takes away what is not. `isNews` lets it be seen to come. */
  private lay(isNews: boolean): void {
    const { models } = this.options;
    if (!models.holds(PACK)) return;
    for (const [id, { group }] of this.laid) {
      if (this.open.includes(id)) continue;
      group.removeFromParent();
      this.laid.delete(id);
    }
    for (const id of this.open) {
      if (this.laid.has(id)) continue;
      const way = SEA_MAP.ways?.find((one) => one.id === id);
      if (!way) continue;
      const group = models.place(way.walkways).group;
      if (id === 'seven-supper') group.add(this.supper());
      this.group.add(group);
      this.laid.set(id, isNews ? { group, at: this.seconds + 0.5 } : { group });
    }
    this.deck.length = 0;
    this.deck.push(...[...this.laid.values()].map(({ group }) => group));
  }

  private supper(): THREE.Object3D {
    const strings = PALMS.map(([out, on], index) => {
      const { x, z } = onRock(index, out, on);
      const long = Math.hypot(x, z) / STRING;
      return { turn: (Math.atan2(x, z) * 180) / Math.PI, long, variant: index % 2 };
    });
    const { group } = this.options.models.place(
      placements([
        ['seven-table', sea.x, 0.55, sea.z],
        ['seven-mast', sea.x, 0.55, sea.z],
        ...strings.map(
          ({ turn, long, variant }) =>
            ['seven-lights', sea.x, 0.55, sea.z, turn, variant, long] as const,
        ),
      ]),
    );
    // Nobody stands on a table, or on a string.
    group.traverse((part) => {
      part.raycast = () => {};
    });
    return group;
  }

  update(seconds: number, x: number, z: number): void {
    this.seconds = seconds;
    const away = Math.hypot(sea.x - x, sea.z - z);
    this.group.visible = away < DRAWN_WITHIN;
    if (!this.group.visible) return;
    if (this.laid.size < this.open.length) this.lay(false);
    for (const laid of this.laid.values()) this.falls(laid);
    if (away < HEARD_WITHIN) this.sing();
  }

  private falls(laid: Laid): void {
    const { group, at } = laid;
    if (at === undefined) return;
    const { sound, splash } = this.options;
    const since = this.seconds - at;
    group.visible = since >= 0;
    if (since < 0) return;
    const share = since / DROP.takes;
    if (share < 1) {
      group.position.y = DROP.from * (1 - share * share);
      return;
    }
    // Once more, a hand high.
    const again = (share - 1) * 1.9;
    group.position.y = again < 1 ? DROP.bounce * 4 * again * (1 - again) : 0;
    if (again < 1) return;
    delete laid.at;
    const box = new THREE.Box3().setFromObject(group);
    const middle = box.getCenter(new THREE.Vector3());
    sound('plankDown', middle.x, middle.z);
    for (const side of [-0.3, 0, 0.3]) {
      const size = box.getSize(new THREE.Vector3());
      splash(middle.x + size.x * side, middle.z + size.z * side, 5, 0.8);
    }
  }

  /** She sings half a verse, and he has the other half. At the supper it comes from one side of the table. */
  private sing(): void {
    const { sound } = this.options;
    const from = (index: number) => {
      const spot = this.isDone ? { x: 0, z: 0 } : (SEVEN_ROCKS[index] ?? { x: 0, z: 0 });
      return [sea.x + spot.x, sea.z + spot.z] as const;
    };
    if (this.answersAt !== undefined && this.seconds >= this.answersAt) {
      this.answersAt = undefined;
      sound('aloneAnswer', ...from(ANSWERER), 1);
    }
    if (this.seconds < this.singsAt) return;
    this.verse += 1;
    sound('aloneHum', ...from(SINGER), 0);
    this.answersAt = this.seconds + ANSWERS_AFTER;
    const rest = REST.least + ((this.verse * 7) % (REST.most - REST.least));
    this.singsAt = this.answersAt + rest;
  }
}
