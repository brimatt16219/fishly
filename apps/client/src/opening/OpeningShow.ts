import { type Boat, GUIDE, OPENING, TOWNSFOLK } from '@fishly/content';
import {
  type GuideMessage,
  type GuideRequest,
  guideStep,
  type Pose,
  toBoat,
  toSea,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Carrier } from '../boats/Boats';
import { rideSwell } from '../boats/swell';
import type { FishingStage } from '../fishing/FishingLoop';
import type { ModelLibrary } from '../models/ModelLibrary';
import { turnBetween } from '../online/Glide';
import { modelOfPerson } from '../scene/folkModels';
import { Course } from './course';

const RADIANS = Math.PI / 180;
const PACK = 'opening';
/** Seconds of one stroke, and the share of it that the blades are in the water. */
const STROKE = 2.5;
const PULLS = 0.45;
/** How far the oars swing fore and aft, how deep the blades go and how high they come out, in radians. */
const SWING = 0.5;
const DIPS = -0.26;
const LIFTS = -0.06;
/** How far he leans into it. */
const LEANS = 0.3;
/** Metres of the blade out from its lock. */
const BLADE = 1.7;
/** Radians a second at which it comes round to where it lies. */
const COMES_ROUND = 0.5;
const SAYS_SECONDS = 6;
/** Share of the way in at which the mist begins to lift. */
const MISTY = 0.3;
/** Share of the way in, before its end, at which the picture comes back to the boat. */
const LEADS_TILL = 0.2;
/** Seconds the first fish is looked at before he rows on by himself: not everybody finds what puts a card away. */
const ADMIRED = 9;
/** Seconds after which the dark is lifted, whatever has not come. */
const PATIENCE = 12;

export interface OpeningStage {
  models: ModelLibrary;
  say(words: string, lasts: number): void;
  play(effect: 'ropeCreak' | 'plunk'): void;
  ripple(x: number, z: number): void;
  foam(x: number, z: number, from: number, to: number, life: number): void;
  ask(request: GuideRequest): void;
  /** Puts the fish and its card away. */
  putAway(): void;
  /** Turns the player this way, in radians on the deck. */
  turn(facing: number): void;
  /** Asks whoever has done this before whether to go straight ashore. */
  offer(): void;
}

type Part = 'comes' | 'rests' | 'lands' | 'landed';

/**
 * The story opening at this page: Old Bascombe rows a new character in, waits while they
 * catch their first fish, and sets them down on the pier. The room keeps the step and
 * decides the fish (`apps/server/src/room/Opening.ts`); the way over the water is this
 * page's alone, and nobody else sees it.
 */
export class OpeningShow implements Carrier {
  readonly id = OPENING.id;
  readonly boat: Boat = OPENING.boat;
  readonly at: Pose;
  readonly root = new THREE.Group();
  readonly isKnown = true;
  readonly parts = 0;
  private readonly comes = new Course(OPENING.comes, OPENING.boat.speed);
  private readonly lands = new Course(OPENING.lands, OPENING.boat.speed);
  private readonly rests: Pose;
  private part: Part | undefined;
  private spent = 0;
  private waited = 0;
  private stroke = 0;
  private pulling = false;
  private said = -1;
  private heard: FishingStage = 'idle';
  private fishIsOn = false;
  private isCaught = false;
  private admired = 0;
  private readonly told = new Set<string>();
  private readonly rower = new THREE.Group();
  private readonly oars: { hold: THREE.Group; side: number }[] = [];

  constructor(private readonly stage: OpeningStage) {
    const { x, z, facing } = OPENING.rests;
    this.rests = { x, z, facing: facing * RADIANS };
    this.at = { ...this.rests };
    this.root.name = this.id;
    this.root.visible = false;
  }

  get isOn(): boolean {
    return this.part !== undefined;
  }

  /** Nobody casts from it while he rows, nor once the first fish is in. */
  get goes(): boolean {
    return this.isOn && (this.part !== 'rests' || this.isCaught);
  }

  /** On the way in and out there is more to see than the boat. */
  get isWide(): boolean {
    return this.isOn && this.part !== 'rests';
  }

  /** Moves what the camera looks at towards the land that he rows by. */
  lead(focus: THREE.Vector3, most: number): void {
    if (this.part !== 'comes' || !this.isBuilt) return;
    const { share } = this;
    const [first, last] = OPENING.sees;
    const x = first[0] + (last[0] - first[0]) * share - this.at.x;
    const z = first[1] + (last[1] - first[1]) * share - this.at.z;
    const by = Math.min(1, (1 - share) / LEADS_TILL) * Math.min(1, most / Math.hypot(x, z));
    focus.x += x * by;
    focus.z += z * by;
  }

  /** Dark until there is a boat to sit in. */
  get isWaiting(): boolean {
    return this.isOn && this.waited < PATIENCE && !this.isBuilt;
  }

  /** The hour over the boat, whatever the room has. */
  get hour(): number | undefined {
    const [first, last] = OPENING.hours;
    return this.isOn ? first + (last - first) * this.share : undefined;
  }

  get weather(): 'fog' | 'clear' | undefined {
    if (!this.isOn) return undefined;
    return this.share < MISTY ? 'fog' : 'clear';
  }

  /** How much of the way in is done. */
  private get share(): number {
    return this.part === 'comes' ? this.comes.after(this.spent) / this.comes.length : 1;
  }

  carries(ownerId: string | undefined): boolean {
    return ownerId === this.id;
  }

  covers(x: number, z: number): boolean {
    const spot = toBoat(this.at, x, z);
    return Math.abs(spot.x) < this.boat.beam / 2 && Math.abs(spot.z) < this.boat.length / 2;
  }

  /** Nobody ties up to it. */
  hitched(): Pose {
    return this.at;
  }

  /** The room's word on the step. Heard again after a lost connection, it changes nothing. */
  hear({ step, again, knows }: GuideMessage): void {
    const now = guideStep(GUIDE, step);
    if (!now?.aboard) {
      this.part = undefined;
      return;
    }
    if (this.isOn) return;
    this.waited = 0;
    this.said = -1;
    this.admired = 0;
    this.told.clear();
    this.part = now.doneBy === 'ashore' ? 'rests' : 'comes';
    // As far as it had come after so long, near enough: the pace is even in between.
    this.spent = again ? this.comes.takes * OPENING.again : 0;
    if (again) this.said = OPENING.says.length - 1;
    if (this.part === 'comes' && knows) this.stage.offer();
  }

  /** The line the fish got away from. */
  lost(): void {
    if (this.isOn) this.tell(OPENING.teaches.lost);
  }

  /** What there is to do now, for the goal's line. */
  goal(stage: FishingStage, isTouch: boolean): string | undefined {
    if (!this.isOn) return undefined;
    const { goals } = OPENING;
    if (this.fishIsOn) return goals.landed;
    if (this.goes) return goals.comes;
    switch (stage) {
      case 'idle':
      case 'charging':
        return isTouch ? goals.cast.touch : goals.cast.keys;
      case 'bite':
        return goals.strike;
      case 'hooking':
      case 'fighting':
        return goals.fight;
      default:
        return goals.wait;
    }
  }

  private get isBuilt(): boolean {
    return this.oars.length > 0;
  }

  private build(): void {
    const { models } = this.stage;
    const person = TOWNSFOLK.people.find(({ id }) => id === GUIDE.guide);
    const head = person && `${modelOfPerson(person)}-head`;
    const pack = head && models.entry(head).group;
    models.fetch(PACK);
    if (pack) models.fetch(pack);
    if (!models.holds(PACK) || !head || !pack || !models.holds(pack)) return;
    this.root.add(models.spawn('boat-bascombe'));
    const { rower, oars } = OPENING;
    this.rower.position.set(0, rower.y, rower.z);
    this.rower.rotation.order = 'YXZ';
    this.rower.rotation.y = Math.PI;
    const face = models.spawn(head);
    face.position.y = rower.neck;
    this.rower.add(models.spawn('rower-bascombe'), face);
    this.root.add(this.rower);
    for (const side of [1, -1]) {
      const hold = new THREE.Group();
      hold.position.set(side * oars.x, oars.y, oars.z);
      hold.rotation.order = 'YZX';
      hold.add(models.spawn('bascombe-oar'));
      this.root.add(hold);
      this.oars.push({ hold, side });
    }
  }

  private tell(line: string): void {
    this.stage.say(`Old Bascombe: "${line}"`, SAYS_SECONDS);
  }

  private once(line: string): void {
    if (this.told.has(line)) return;
    this.told.add(line);
    this.tell(line);
  }

  update(frame: {
    delta: number;
    seconds: number;
    /** Whether the player is in it yet, as the room has it. */
    isAboard: boolean;
    step: number;
    stage: FishingStage;
    /** A catch is still being looked at. */
    hasFish: boolean;
    /** A question or a window is open over it. */
    isHeld: boolean;
  }): void {
    const { delta, seconds, step, stage, hasFish } = frame;
    this.root.visible = this.isOn && this.isBuilt;
    if (!this.isOn) return;
    if (!this.isBuilt) this.build();
    this.waited += delta;
    this.fishIsOn = hasFish;
    this.isCaught = guideStep(GUIDE, step)?.doneBy === 'ashore';
    if (!this.isBuilt) return;
    if (!frame.isHeld && frame.isAboard) this.go(delta, stage);
    this.lie(delta, seconds);
    this.row(delta, this.isWide && this.part !== 'landed' && !frame.isHeld);
  }

  private go(delta: number, stage: FishingStage): void {
    const { teaches, says } = OPENING;
    if (this.isWide) this.spent += delta;
    switch (this.part) {
      case 'comes': {
        const next = says[this.said + 1];
        if (next && this.share >= next.at) {
          this.said += 1;
          this.tell(next.line);
        }
        if (this.spent >= this.comes.takes) this.part = 'rests';
        break;
      }
      case 'rests': {
        if (this.isCaught) {
          this.admired += delta;
          if (this.fishIsOn && this.admired > ADMIRED) this.stage.putAway();
          if (this.fishIsOn || stage !== 'idle') break;
          this.part = 'lands';
          this.spent = 0;
          this.tell(teaches.landed);
          break;
        }
        if (!this.told.has(teaches.cast))
          this.stage.turn(OPENING.casts * RADIANS - this.rests.facing);
        this.once(teaches.cast);
        if (stage !== this.heard && stage === 'waiting') this.once(teaches.wait);
        if (stage !== this.heard && stage === 'fighting') this.once(teaches.fight);
        break;
      }
      case 'lands':
        if (this.lands.takes - this.spent < 3) this.once(teaches.lands);
        if (this.spent >= this.lands.takes) {
          this.part = 'landed';
          this.spent = 0;
          this.stage.ask({ type: 'ashore' });
        }
        break;
      case 'landed':
        // Lost on the way, as when the connection dropped: asked again.
        if (this.spent > 3) {
          this.spent = 0;
          this.stage.ask({ type: 'ashore' });
        }
        break;
    }
    this.heard = stage;
  }

  /** Puts it where it is on its way, on the drawn waves. */
  private lie(delta: number, seconds: number): void {
    const { at } = this;
    const to =
      this.part === 'comes'
        ? this.comes.at(this.comes.after(this.spent))
        : this.part === 'rests'
          ? this.rests
          : this.lands.at(
              this.part === 'landed' ? this.lands.length : this.lands.after(this.spent),
            );
    const turn = turnBetween(at.facing, to.facing);
    const isFresh = Math.hypot(at.x - to.x, at.z - to.z) > 4;
    Object.assign(at, {
      x: to.x,
      z: to.z,
      facing: isFresh
        ? to.facing
        : at.facing + Math.max(-COMES_ROUND * delta, Math.min(COMES_ROUND * delta, turn)),
    });
    const { lift, pitch, roll } = rideSwell(this.boat, at, seconds);
    this.root.position.set(at.x, lift, at.z);
    this.root.rotation.set(pitch, at.facing, roll, 'YXZ');
    this.root.updateMatrix();
  }

  /** He sits looking aft, so the blades go from the bow to the stern while he pulls. */
  private row(delta: number, isRowing: boolean): void {
    // A stroke once begun is finished.
    if (isRowing || this.stroke > 0) this.stroke += delta / STROKE;
    if (this.stroke >= 1) this.stroke = isRowing ? this.stroke - 1 : 0;
    const isPulling = this.stroke > 0 && this.stroke < PULLS;
    const along = isPulling
      ? this.stroke / PULLS
      : 1 - Math.max(0, this.stroke - PULLS) / (1 - PULLS);
    const way = this.stroke === 0 ? 0 : 0.5 - Math.cos(along * Math.PI) / 2;
    const depth = isPulling ? Math.sin((this.stroke / PULLS) * Math.PI) : 0;
    const swing = SWING * (0.5 - way) * 2;
    const dip = LIFTS + (DIPS - LIFTS) * depth;
    for (const { hold, side } of this.oars) {
      hold.rotation.set(0, side > 0 ? -swing : Math.PI + swing, dip);
      if (isPulling === this.pulling) continue;
      const blade = toSea(this.at, side * (OPENING.oars.x + BLADE), OPENING.oars.z + swing * BLADE);
      this.stage.ripple(blade.x, blade.z);
      if (isPulling) this.stage.foam(blade.x, blade.z, 0.25, 0.7, 1.4);
    }
    if (isPulling !== this.pulling) this.stage.play(isPulling ? 'plunk' : 'ropeCreak');
    this.pulling = isPulling;
    this.rower.rotation.x = LEANS * (0.5 - way);
  }
}
