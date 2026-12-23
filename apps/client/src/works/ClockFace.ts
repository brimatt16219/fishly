import type { SeaPlace } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { IsleEvents, IsleShow, IslesFrame } from '../isles/IslesShow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { handsAt, runTo, type WorksState } from './state';

/** Which way twelve lies on the dial, in degrees, as its model is turned. */
const TWELVE = 45;
const radians = (degrees: number): number => (degrees * Math.PI) / 180;
/** The wheels in the water: where each lies towards twelve and towards three, and how it turns to the hour hand's one. */
const COGS = [
  { up: 2.55, right: 1.15, ratio: 1.5 },
  { up: -1.75, right: -2.15, ratio: -2.42 },
  { up: 0.75, right: -3.45, ratio: 3.95 },
] as const;
/** How high each hand goes round, the short one under the long one, just over the enamel. */
const HIGH = [0.68, 0.84] as const;
/** The hands go in steps, this many to a second: a clock ticks. */
const TICKS = 6;
/** Nearer than this the works are heard. */
const HEARD_WITHIN = 13;

/** The hands on the great face of Stopclock, and the wheels turning in the water under them. */
export class ClockFace implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly hands: THREE.Object3D[];
  private readonly cogs: THREE.Object3D[];
  private shown: number | undefined;
  private drawn = Number.NaN;
  private nextTick = 0;

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
    private readonly events: IsleEvents,
    private readonly state: WorksState,
  ) {
    this.place = at.id;
    this.group.name = 'clock-face';
    this.group.position.set(at.x, 0, at.z);
    this.hands = HIGH.map((y, which) => {
      const hand = models.spawn('clock-hand', which);
      hand.position.y = y;
      return hand;
    });
    this.cogs = COGS.map(({ up, right }, i) => {
      const cog = models.spawn('clock-cog', i);
      cog.position.set((right - up) * Math.SQRT1_2, 0, (-up - right) * Math.SQRT1_2);
      return cog;
    });
    this.group.add(...this.hands, ...this.cogs);
  }

  update({ delta, seconds, hour, player }: IslesFrame): void {
    const { state } = this;
    for (const hand of this.hands) hand.visible = state.hasHands;
    const wanted = state.hasHands ? (handsAt(state) ?? hour) : 0;
    const before = this.shown ?? wanted;
    // With no hands it still tries, and gets nowhere.
    this.shown = state.hasHands
      ? runTo(before, wanted, delta)
      : Math.floor(seconds * 2) % 2 === 0
        ? 0
        : 0.03;
    // Going with the sun it moves too little to see; being set, it runs.
    const runs = state.hasHands && Math.abs(this.shown - wanted) > 0.05;
    const step = runs ? this.shown : Math.round(this.shown * 60) / 60;
    if (step !== this.drawn) this.turn(step);
    const near = Math.hypot(player.x - this.at.x, player.z - this.at.z) < HEARD_WITHIN;
    if (!near || seconds < this.nextTick || !(runs || !state.hasHands)) return;
    this.nextTick = seconds + (runs ? 1 / TICKS : 1);
    this.events.playAt('clockTick', this.at.x, this.at.z);
  }

  private turn(hour: number): void {
    this.drawn = hour;
    const [short, long] = this.hands;
    // Clockwise, seen from above, is the other way about for three.js.
    if (short) short.rotation.y = radians(TWELVE - (hour % 12) * 30);
    if (long) long.rotation.y = radians(TWELVE - (hour % 1) * 360);
    this.cogs.forEach((cog, i) => {
      cog.rotation.y = -radians(hour * 30 * (COGS[i]?.ratio ?? 1));
    });
  }
}
