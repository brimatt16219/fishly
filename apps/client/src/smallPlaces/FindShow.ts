import { FIRST_BOTTLE, LOST_BUTTON, ROOF_CRABS, SEA } from '@fishly/content';
import { byButton, type MidwayMessage, type QuestRecord } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';

const PACK = 'finds';
const DRAWN_WITHIN = 60;
/** Where a hat is on a crab's head, and in its claw. */
const WORN = { x: 0, y: 0.46, z: 0 } as const;
const HELD = { x: 0.5, y: 0.86, z: 0.12 } as const;
/** A crab that knows the player lifts its hat when they come this near. */
const GREETS_WITHIN = 7;

export interface FindOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
  /** While the player has their first lesson, which no news from elsewhere breaks into. */
  learning: () => boolean;
  ask: (request: { type: 'button' }) => void;
  stopFishing: () => void;
  groundAt: (x: number, z: number) => number | undefined;
}

interface Crab {
  group: THREE.Group;
  sits: THREE.Object3D;
  lifts: THREE.Object3D;
  hat: THREE.Object3D;
}

const spotOf = (id: string | undefined) => LOST_BUTTON.spots.find((spot) => spot.id === id);

/** What there is to find on land that is known: the crabs in hats, the first bottle and the giant's button. */
export class FindShow {
  readonly group = new THREE.Group();
  private nodded: readonly string[] = [];
  private readonly crabs = new Map<string, Crab>();
  private bottle: THREE.Object3D | undefined;
  /** Not before the room has said which quests the player has. */
  private isBottleThere = false;
  private button: THREE.Object3D | undefined;
  private spot: string | undefined;

  constructor(private readonly options: FindOptions) {
    this.group.name = 'finds';
  }

  /** The player's quests, and the hidden places they have found. */
  set(records: readonly QuestRecord[], places: readonly string[]): void {
    this.nodded = places;
    this.isBottleThere = !records.some(({ quest }) => quest === FIRST_BOTTLE.id);
  }

  clear(): void {
    this.isBottleThere = false;
    this.spot = undefined;
  }

  hear(message: Extract<MidwayMessage, { type: 'button' }>): void {
    const { say, rest } = this.options;
    const { words } = LOST_BUTTON;
    const before = spotOf(this.spot);
    this.spot = message.spot;
    const { lasts, by, paid } = message;
    if (lasts !== undefined) {
      if (before) rest('buttonUp', before.x, before.z);
      const minutes = Math.max(1, Math.round(lasts / 60));
      const how = `Fish bite sooner for everybody, for ${minutes} minute${minutes === 1 ? '' : 's'}`;
      say(
        paid
          ? `A button, off somebody very large. ${how}. You got ${paid.coins} coins and ${paid.xp} XP.`
          : `${by || 'Somebody'} has found the giant’s button. ${how}.`,
        9,
      );
      return;
    }
    if (message.over) say(words.over, 5);
    const place = SEA.places.find(({ id }) => id === spotOf(message.spot)?.place);
    if (message.fell && place && !this.options.learning())
      say(words.fell.replace('{place}', place.name), 9);
  }

  use(x: number, z: number): TrapUse | undefined {
    const spot = spotOf(this.spot);
    if (!byButton(LOST_BUTTON, spot, x, z)) return undefined;
    return {
      label: 'Pick up the button',
      away: Math.hypot(spot.x - x, spot.z - z),
      use: () => {
        this.options.stopFishing();
        this.options.ask({ type: 'button' });
      },
    };
  }

  update(seconds: number, player: THREE.Vector3): void {
    const away = (at: { x: number; z: number }) => Math.hypot(player.x - at.x, player.z - at.z);
    for (const [i, at] of ROOF_CRABS.entries()) {
      const far = away(at);
      const isNear = far < DRAWN_WITHIN;
      const crab = this.crabs.get(at.id) ?? (isNear ? this.buildCrab(at) : undefined);
      if (!crab) continue;
      crab.group.visible = isNear;
      if (!isNear) continue;
      const lifts = far < GREETS_WITHIN && this.nodded.includes(at.id);
      crab.sits.visible = !lifts;
      crab.lifts.visible = lifts;
      const { x, y, z } = lifts ? HELD : WORN;
      crab.hat.position.set(x, y, z);
      // Now and then it looks a little to one side.
      crab.group.rotation.y =
        THREE.MathUtils.degToRad(at.turn) + (Math.floor(seconds / 2.5 + i) % 3 === 0 ? 0.3 : 0);
    }

    const { sight } = FIRST_BOTTLE.starts;
    if (this.isBottleThere && away(sight) < DRAWN_WITHIN) this.bottle ??= this.spawn('sand-bottle');
    if (this.bottle) {
      this.bottle.position.set(sight.x, sight.y, sight.z);
      this.bottle.visible = this.isBottleThere;
    }

    const spot = spotOf(this.spot);
    const ground =
      spot && away(spot) < DRAWN_WITHIN ? this.options.groundAt(spot.x, spot.z) : undefined;
    if (ground !== undefined) this.button ??= this.spawn('lost-button');
    if (!this.button) return;
    this.button.visible = ground !== undefined;
    if (spot && ground !== undefined) this.button.position.set(spot.x, ground, spot.z);
  }

  private get isReady(): boolean {
    const { models } = this.options;
    if (models.holds(PACK)) return true;
    models.fetch(PACK);
    return false;
  }

  private spawn(name: string): THREE.Object3D | undefined {
    if (!this.isReady) return undefined;
    const model = this.options.models.spawn(name);
    this.group.add(model);
    return model;
  }

  private buildCrab({ id, hat, x, y, z }: (typeof ROOF_CRABS)[number]): Crab | undefined {
    if (!this.isReady) return undefined;
    const { models } = this.options;
    const crab: Crab = {
      group: new THREE.Group(),
      sits: models.spawn('roof-crab', 0),
      lifts: models.spawn('roof-crab', 1),
      hat: models.spawn('crab-hat', hat),
    };
    crab.group.add(crab.sits, crab.lifts, crab.hat);
    crab.group.position.set(x, y, z);
    this.group.add(crab.group);
    this.crabs.set(id, crab);
    return crab;
  }
}
