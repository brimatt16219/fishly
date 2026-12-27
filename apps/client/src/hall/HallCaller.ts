import { type AquariumRules, HALL_GUESTS, type Tank, type Townsperson } from '@fishly/content';
import {
  HALL_AT,
  type HallView,
  hallGuestWords,
  type TankFish,
  type WalkMap,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { Townsfolk } from '../scene/Townsfolk';
import type { IndoorFrame } from './Indoors';

/** Metres before the glass they stand, and between two spots looked at for one that is free. */
const BEFORE = 1;
const SPOT_STEP = 0.4;
/** How fast they go, how long they look, and how they bob as they walk: in whole steps. */
const PACE = 0.8;
const LOOKS = 7;
const BOB = { by: 0.05, often: 5 };
const TALK_WITHIN = 1.9;

interface Spot {
  x: number;
  z: number;
}

/** Whom the guest came to see, in which tank. */
interface Visit {
  person: Townsperson;
  tank: Tank;
  words: string;
  from: Spot;
  to: Spot;
}

/**
 * Whoever of the townsfolk has come to look at an aquarium today: they go up and down before
 * the tank of the fish they speak of. Who that is and which fish is the room's to say.
 */
export class HallCaller {
  readonly group = new THREE.Group();
  private readonly folk = new Map<string, { person: Townsperson; townsfolk: Townsfolk }>();
  private visit: Visit | undefined;
  /** How far along their way they are, which way they go, and how long they still look. */
  private along = 0;
  private way: 1 | -1 = 1;
  private rest = LOOKS;

  constructor(
    private readonly rules: AquariumRules,
    private readonly models: ModelLibrary,
    private readonly people: readonly Townsperson[],
    private readonly greetReach: number,
    private readonly names: HTMLElement,
    private readonly fishName: (fish: TankFish) => string,
  ) {
    // It stands in the world's own metres, beside the hall and not in it.
    this.group.position.set(-HALL_AT.x, 0, -HALL_AT.z);
  }

  set(view: HallView | undefined, walk: WalkMap): void {
    const before = this.visit;
    this.visit = view && this.visitOf(view, walk);
    // The same as before: they go on where they are.
    if (before && this.visit && before.words === this.visit.words) {
      if (before.from.x === this.visit.from.x && before.to.x === this.visit.to.x) return;
    }
    this.along = 0;
    this.way = 1;
    this.rest = LOOKS;
  }

  private visitOf({ guest, tanks }: HallView, walk: WalkMap): Visit | undefined {
    const person = this.people.find(({ id }) => id === guest?.person);
    const tank = this.rules.tanks.find(({ id }) => id === guest?.tank);
    const fish = tanks
      .find(({ id }) => id === guest?.tank)
      ?.fish.find(({ id }) => id === guest?.fish);
    if (!guest || !person || !tank || !fish) return undefined;
    const spots = this.before(tank, walk);
    const [from] = spots;
    const to = spots.at(-1);
    if (!from || !to) return undefined;
    const words = hallGuestWords(HALL_GUESTS, guest, this.fishName(fish));
    return { person, tank, words, from, to };
  }

  /** The longest stretch before a tank that one can walk along, in the world's metres. */
  private before(tank: Tank, walk: WalkMap): Spot[] {
    const [width, depth] = tank.size;
    const z = HALL_AT.z + tank.z + depth / 2 + BEFORE;
    let best: Spot[] = [];
    let run: Spot[] = [];
    for (let x = -width / 2 - 0.4; x <= width / 2 + 0.4; x += SPOT_STEP) {
      const spot = { x: HALL_AT.x + tank.x + x, z };
      run = walk.fits(spot.x, spot.z) ? [...run, spot] : [];
      if (run.length > best.length) best = run;
    }
    return best;
  }

  private folkOf(person: Townsperson) {
    const known = this.folk.get(person.id);
    if (known) return known;
    const greeting = HALL_GUESTS.find((one) => one.person === person.id)?.greeting;
    const { asleep: _asleep, pose: _pose, ...awake } = person;
    const inside = { ...awake, y: 0, ...(greeting && { greeting }) } as Townsperson;
    const townsfolk = new Townsfolk(this.models, [inside], this.greetReach, this.names);
    this.group.add(townsfolk.group);
    const made = { person: inside, townsfolk };
    this.folk.set(person.id, made);
    return made;
  }

  update(at: IndoorFrame, room: string | undefined): void {
    const { visit } = this;
    const isHere = visit !== undefined && visit.tank.room === room;
    for (const [id, { townsfolk }] of this.folk) {
      if (isHere && id === visit.person.id) continue;
      townsfolk.group.visible = false;
      townsfolk.update(0, at.now, undefined, at.camera, at.canvas);
    }
    if (!isHere) return;
    const { person, townsfolk } = this.folkOf(visit.person);
    const { from, to } = visit;
    const long = Math.hypot(to.x - from.x, to.z - from.z);
    const away = Math.hypot(at.player.x - person.x, at.player.z - person.z);
    // They stop for whoever comes to talk.
    const stands = away < TALK_WITHIN || long < 0.5;
    if (this.rest > 0 || stands) this.rest = Math.max(0, this.rest - at.delta);
    else {
      this.along += this.way * PACE * at.delta;
      if (this.along <= 0 || this.along >= long) {
        this.along = Math.max(0, Math.min(long, this.along));
        this.way = this.way === 1 ? -1 : 1;
        this.rest = LOOKS;
      }
    }
    const isWalking = this.rest <= 0 && !stands;
    const share = long > 0 ? this.along / long : 0;
    Object.assign(person, {
      x: from.x + (to.x - from.x) * share,
      z: from.z + (to.z - from.z) * share,
      y: isWalking && Math.floor(at.seconds * BOB.often) % 2 === 1 ? BOB.by : 0,
    });
    // Along their way, or with their face to the glass.
    townsfolk.stand(person.id, isWalking ? (this.way * Math.PI) / 2 : Math.PI);
    townsfolk.group.visible = true;
    townsfolk.update(at.delta, at.now, at.player, at.camera, at.canvas);
  }

  /** Whoever is here to be talked to, and what they say. */
  talk(x: number, z: number): { person: Townsperson; words: string; away: number } | undefined {
    const { visit } = this;
    const person = visit && this.folk.get(visit.person.id)?.person;
    if (!visit || !person) return undefined;
    const away = Math.hypot(person.x - x, person.z - z);
    return away <= TALK_WITHIN ? { person: visit.person, words: visit.words, away } : undefined;
  }

  /** Who is in the hall today, for whoever comes in. */
  get here(): string | undefined {
    return this.visit?.person.name;
  }
}
