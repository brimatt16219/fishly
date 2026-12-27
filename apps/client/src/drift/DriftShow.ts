import {
  type Boat,
  DRIFT_SPOTS,
  HIDDEN_PLACES,
  LANTERN_DRIFT,
  type Townsperson,
  WORLD_RULES,
} from '@fishly/content';
import {
  type DriftLights,
  DriftWay,
  driftWater,
  gapBeside,
  hitchedAt,
  isSlot,
  lightSpot,
  type MidwayMessage,
  nudgedOff,
  type Pose,
  slotLight,
  toSea,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect, EffectOptions } from '../audio/recipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { Townsfolk } from '../scene/Townsfolk';
import { SEEN_FAR } from '../view/seen';
import { DriftClock } from './DriftClock';

const PACK = 'islet-lantern-drift';
/** Nearer than this its models are sent for, and it is drawn. */
const DRAWN_WITHIN = 120;
/** The raft and the lights ride by whole steps of this, in metres, up and down once in so many seconds. */
const RIDES = { step: 0.05, raft: 5.6, light: 3.4 } as const;
/** A jelly draws itself in once in so many seconds, for this share of them. */
const PULSE = { every: 2.6, share: 0.35 } as const;
/** Seconds between two rings on the water about a light. */
const RINGS = 0.7;
const DIM = 2;

const { jellies, slots, words, rules } = {
  jellies: LANTERN_DRIFT.jellies,
  slots: LANTERN_DRIFT.slots,
  words: LANTERN_DRIFT.words,
  rules: LANTERN_DRIFT,
};
const LIGHTS = jellies.length + slots.length;
const FLAPS = HIDDEN_PLACES.filter(({ on }) => on === LANTERN_DRIFT.id);

export interface DriftWorld {
  models: ModelLibrary;
  /** The layer of name tags, drawn by the page over the game. */
  names: HTMLElement;
  ripple(x: number, z: number): void;
  playAt(effect: Effect, x: number, z: number, options?: EffectOptions): void;
  say(words: string): void;
  /** Darkens the screen for a moment: the raft comes or goes. */
  darken(): void;
  setLight(): void;
  find(place: string): void;
}

/** Something to do on the raft, and how far off it is. */
export interface DriftUse {
  label: string;
  away: number;
  use(): void;
}

/**
 * The Lantern Drift as this page shows it. The room says how far along its way it is, or that it
 * is day; where that is follows from the way. Whoever is on it, and every boat tied up to it, is
 * placed by `Boats` as on a boat's deck, so they go where it goes, and so do the lights.
 */
export class DriftShow {
  readonly id = LANTERN_DRIFT.id;
  readonly rules = rules;
  readonly boat: Boat = LANTERN_DRIFT.body;
  readonly group = new THREE.Group();
  readonly root = new THREE.Group();
  /** Where it is now, and where it was a frame ago. */
  readonly at: Pose = { x: 0, z: -7000, facing: 0 };
  readonly was: Pose = { x: 0, z: -7000, facing: 0 };
  /** Whether it is there: by night, once the room has said so. */
  isKnown = false;
  /** The people on it, where they are now in the world. The same objects, moved. */
  readonly people: Townsperson[] = LANTERN_DRIFT.people.map((person) => ({ ...person }));
  readonly folk: Townsfolk;
  /** Where its lamp and its bright lights are now, for the light that shines from them. */
  readonly lamps = Array.from({ length: LIGHTS + 1 }, () => new THREE.Vector3(0, -100, 0));
  private readonly way = new DriftWay(LANTERN_DRIFT, WORLD_RULES.dayLengthSeconds);
  private readonly clock = new DriftClock(this.way.night);
  private known: DriftLights = { set: [], mine: false, dim: [] };
  /** Page seconds until which lights are dim, by their number. */
  private readonly dims = new Map<number, number>();
  private lights: THREE.Object3D[][] = [];
  private ringAt = 0;
  private warned = false;
  private seconds = 0;

  constructor(private readonly world: DriftWorld) {
    this.group.name = 'lantern-drift';
    this.folk = new Townsfolk(world.models, this.people, 4.5, world.names);
    this.group.add(this.root, this.folk.group);
    this.group.visible = false;
  }

  /** The room says how far along its way it is, or -1 by day. `paused`: the clock of the sea stands still. */
  hear(along: number, now: number, paused: boolean): void {
    this.clock.hear(along, now, paused);
  }

  /** What the room said, if it is about this: the lights near by, or where one was put at dawn. */
  told(message: MidwayMessage): boolean {
    if (message.type === 'drift') {
      const isMine = message.mine && !this.known.mine;
      const more = message.set.length > this.known.set.length;
      this.known = message;
      this.dims.clear();
      for (const [light, left] of message.dim) this.dims.set(light, this.seconds + left);
      if (more && this.group.visible) {
        const slot = message.set.at(-1) ?? 0;
        const [x, z] = lightSpot(rules, slotLight(rules, slot)) ?? [0, 0];
        const at = toSea(this.at, x, z);
        this.world.ripple(at.x, at.z);
        this.world.playAt('plunk', at.x, at.z);
      }
      if (isMine && more) this.world.say(words.set);
      return true;
    }
    if (message.type !== 'drift-dawn') return false;
    this.world.say(message.into === 'boat' ? words.boat : words.shore);
    return true;
  }

  /** How many times something has been built onto it: once, when its models came. */
  get parts(): number {
    return this.lights.length > 0 ? 1 : 0;
  }

  away(x: number, z: number): number {
    return this.isKnown ? Math.hypot(this.at.x - x, this.at.z - z) : Number.POSITIVE_INFINITY;
  }

  canClimb(boat: Boat, at: Pose): boolean {
    return this.isKnown && gapBeside(rules, this.at, boat, at) <= rules.climb;
  }

  hitched(boat: Boat, spot: number): Pose {
    return hitchedAt(rules, this.at, boat, spot);
  }

  keepOff(boat: Boat, at: Pose): Pose | undefined {
    return this.isKnown ? nudgedOff(rules, this.at, boat, at) : undefined;
  }

  /** Whether a spot on the sea is under its boards, where no bobber lies. */
  covers(x: number, z: number): boolean {
    return this.isKnown && driftWater(rules, this.at, { x, z }, () => false) === null;
  }

  /** Works out where it is. First in the frame, before anything that it carries. */
  walk(now: number, player: { x: number; z: number }): void {
    const along = this.clock.at(now);
    if (along === undefined) {
      if (!this.isKnown) return;
      if (this.away(player.x, player.z) < SEEN_FAR) this.world.darken();
      this.isKnown = false;
      this.warned = false;
      this.known = { set: [], mine: false, dim: [] };
      this.dims.clear();
      // Out of everybody's way, as the room has it: people who are not there are not talked to.
      Object.assign(this.at, { x: 0, z: -7000 });
      Object.assign(this.was, this.at);
      return;
    }
    const next = this.way.at(along);
    Object.assign(this.was, this.isKnown ? this.at : next);
    Object.assign(this.at, next);
    if (!this.isKnown && this.away(player.x, player.z) < SEEN_FAR) this.world.darken();
    this.isKnown = true;
    this.root.position.set(next.x, 0, next.z);
    this.root.rotation.y = next.facing;
    this.root.updateMatrix();
  }

  /** What there is to do where a player stands on it. */
  uses(on: { x: number; z: number }): DriftUse[] {
    const away = (spot: { x: number; z: number }) => Math.hypot(spot.x - on.x, spot.z - on.z);
    const uses: DriftUse[] = [];
    const { rack } = rules;
    if (!this.known.mine && away(rack) <= rack.reach - 0.2) {
      uses.push({
        label: 'Set a light down',
        away: away(rack),
        use: () => this.world.setLight(),
      });
    }
    for (const flap of FLAPS) {
      if (away(flap) > flap.reach - 0.2) continue;
      uses.push({
        label: flap.label ?? '',
        away: away(flap),
        use: () => this.world.find(flap.id),
      });
    }
    return uses;
  }

  /** Draws it. `isOn` is whether the player goes where it goes. */
  update(
    delta: number,
    seconds: number,
    now: number,
    player: THREE.Vector3,
    isOn: boolean,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
    this.seconds = seconds;
    const drawn = this.isKnown && this.away(player.x, player.z) < DRAWN_WITHIN;
    const { models } = this.world;
    if (drawn && this.lights.length === 0) {
      if (models.holds(PACK)) this.build();
      else models.fetch(PACK);
    }
    this.group.visible = drawn && this.lights.length > 0;
    this.standPeople();
    this.folk.update(delta, seconds, isOn ? player : undefined, camera, canvas);
    if (isOn) this.warn(now);
    if (!this.group.visible) {
      for (const lamp of this.lamps) lamp.y = -100;
      return;
    }
    const ride = Math.round(Math.sin((seconds / RIDES.raft) * Math.PI * 2) * 1.2) * RIDES.step;
    this.root.position.y = ride;
    this.root.updateMatrix();
    this.lamps[LIGHTS]?.set(...DRIFT_SPOTS.lamp).applyMatrix4(this.root.matrix);
    for (let light = 0; light < LIGHTS; light++) this.shine(light, seconds, ride);
    if (seconds < this.ringAt) return;
    this.ringAt = seconds + RINGS;
    // One light after another has a ring about it, so that it is seen to float.
    const [x, z] = jellies[Math.floor(Math.random() * jellies.length)] ?? [0, 0];
    const at = toSea(this.at, x, z);
    this.world.ripple(at.x, at.z);
  }

  /** One light: which of its pictures shows, how it rides, and whether anything shines from it. */
  private shine(light: number, seconds: number, ride: number): void {
    const lamp = this.lamps[light];
    const [x, z] = lightSpot(rules, light) ?? [0, 0];
    const isSet = isSlot(rules, light);
    const isThere = !isSet || this.known.set.includes(light - jellies.length);
    const isDim = (this.dims.get(light) ?? 0) > seconds;
    const phase = seconds + light * 0.77;
    const drawnIn = (phase / PULSE.every) % 1 < PULSE.share;
    const bright = isSet || !drawnIn ? 0 : 1;
    const picture = isDim ? (isSet ? 1 : DIM) : bright;
    const up = Math.round(Math.sin((phase / RIDES.light) * Math.PI * 2) * 1.2) * RIDES.step;
    this.lights[light]?.forEach((one, i) => {
      one.visible = isThere && i === picture;
      // On the water, and not on the raft, which rides by itself.
      one.position.y = up - ride;
    });
    if (!lamp) return;
    if (isThere && !isDim) lamp.set(x, 0.5, z).applyMatrix4(this.root.matrix);
    else lamp.y = -100;
  }

  private build(): void {
    const { models } = this.world;
    this.root.add(models.spawn('isle-drift-raft'));
    this.lights = Array.from({ length: LIGHTS }, (_, light) => {
      const [x, z] = lightSpot(rules, light) ?? [0, 0];
      const [name, count] = isSlot(rules, light) ? ['drift-set', 2] : ['drift-jelly', 3];
      return Array.from({ length: Number(count) }, (_, picture) => {
        const one = models.spawn(String(name), picture);
        one.position.set(x, 0, z);
        one.rotation.y = light * 0.9;
        one.visible = false;
        this.root.add(one);
        return one;
      });
    });
  }

  private standPeople(): void {
    LANTERN_DRIFT.people.forEach((person, i) => {
      const live = this.people[i];
      if (!live) return;
      const { x, z } = toSea(this.at, person.x, person.z);
      Object.assign(live, { x, z, y: person.y + this.root.position.y });
      this.folk.stand(person.id, this.at.facing + (person.turn * Math.PI) / 180);
    });
  }

  /** Whoever is on it hears that it is nearly day, once. */
  private warn(now: number): void {
    const along = this.clock.at(now);
    if (along === undefined || this.warned || this.way.left(along) > rules.warns) return;
    this.warned = true;
    this.world.playAt('bell', this.at.x, this.at.z);
    this.world.say(words.warns);
  }
}
