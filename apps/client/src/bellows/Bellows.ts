import { BREATH, SEA_MAP } from '@fishly/content';
import { CHEST, ISLETS, inChest } from '@fishly/content/lanternquay';
import { type Breath, breathAt, inside, insideOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import type { Sparks } from '../effects/Sparks';
import type { PlaceLook } from '../fen/look';
import type { IsleEvents } from '../isles/IslesShow';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { ringLava, runLava } from '../water/Lava';
import { moveLava } from '../water/level';
import { buildPools } from '../water/Pools';

/** Whether a spot is in the Bellows. */
export const inBellows = (x: number, z: number): boolean => insideOf(x, z) === 'bellows';

const PACK = 'islet-bellows';
const PIXEL = 1 / 16;
/** Stone and flesh move in steps, so many a second. */
const STEPS = 12;
/** His lungs, and the heart, as the place is written: their middles, how high, and which model. */
const LUNGS = [
  { ...inChest(-9.4, -17.6), y: 0.4, variant: 0 },
  { ...inChest(2.2, -18.2), y: 0.4, variant: 1 },
] as const;
const HEART = { ...inChest(12.4, -13.8), y: 4.8 } as const;
/** How large a lung is drawn when it is empty, and when it is full. */
const LUNG = { empty: 0.82, full: 1.12 } as const;
/** One beat, and he takes his time over it: seconds from one to the next, as Phyllida's errand counts them. */
const BEAT = 9;
/** How much larger the heart is at each of the two strokes of a beat, at how many seconds, and for how long. */
const STROKES = [
  { at: 0, by: 0.1, lasts: 0.22 },
  { at: 0.3, by: 0.05, lasts: 0.2 },
] as const;
/** The seam of it is heard from this near. */
const HEARD_WITHIN = 26;
/** Embers a second over the lake with the lava low, and high. */
const EMBERS = { low: 4, high: 18 } as const;
const WITHIN = 17;
/** Where a rib drips into the pool of dew, and seconds from one drop to the next. */
const DRIPS = { ...inChest(12.4, 8.3), every: 2.6 } as const;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
const EMBER = ramp('sparkWhite', 'coralYellow', 'coralOrange', 'paintRed', 'roofDark');
const DROP = ramp('sparkWhite', 'sparkAqua');

/** With the lava low it is dim and red-brown; as it rises the whole chest lights up. */
const LOW: PlaceLook = {
  light: 0.75,
  ambient: 1.9,
  saturation: 1.05,
  tint: [1.05, 0.96, 0.94],
  sun: [0.95, 0.55, 0.38],
  sunShare: 0.85,
  sky: [0.42, 0.2, 0.2],
  skyShare: 0.85,
  shafts: 0,
  mist: 0,
  mistTop: 1.5,
  mistColor: [0.3, 0.14, 0.12],
  glow: [0.3, 0.14, 0.1],
  glowShare: 0.9,
  lanterns: 1,
  houses: 0,
  bell: 0,
};
const HIGH: PlaceLook = {
  ...LOW,
  light: 1.15,
  ambient: 2.7,
  saturation: 1.12,
  tint: [1.08, 0.98, 0.9],
  sun: [1, 0.7, 0.42],
  sky: [0.66, 0.32, 0.2],
};

const mixed = (share: number): PlaceLook =>
  Object.fromEntries(
    Object.entries(LOW).map(([key, value]) => {
      const other = HIGH[key as keyof PlaceLook];
      return [
        key,
        typeof value === 'number' && typeof other === 'number'
          ? value + (other - value) * share
          : (value as number[]).map(
              (part, i) => part + (((other as readonly number[])[i] ?? part) - part) * share,
            ),
      ];
    }),
  ) as unknown as PlaceLook;

export interface BellowsFrame {
  delta: number;
  seconds: number;
  hour: number;
  player: THREE.Vector3;
}

/**
 * What moves in the Bellows: the lake that rises and sinks, his lungs, his heart,
 * and the light of it all. All but the heart follows from the hour of the day, as
 * the room reckons it.
 */
export class BellowsShow {
  readonly group = new THREE.Group();
  look: PlaceLook = LOW;
  private readonly lake = new THREE.Group();
  private readonly lungs: THREE.Object3D[] = [];
  private heart: THREE.Object3D | undefined;
  private readonly steam = new Steam(40, 0xf4e8dc);
  private was: Breath['state'] | undefined;
  private level: number = CHEST.high;
  private beaten = -1;
  private due = 0;
  private nextBubble = 0;
  private nextDrip = 0;
  private wasHere = false;

  constructor(
    private readonly models: ModelLibrary,
    private readonly events: Pick<IsleEvents, 'splash' | 'ripple' | 'say' | 'tremble'> & {
      playAt(effect: Effect, x: number, z: number): void;
    },
    private readonly sparks: Sparks,
  ) {
    this.group.name = 'bellows';
    this.group.visible = false;
    this.group.add(this.lake, this.steam.mesh);
    // Whatever lies in the lake goes up and down with it.
    const his = new Set(BREATH.turns.map(({ habitat }) => habitat));
    moveLava((habitat) => (his.has(habitat) ? this.level : undefined));
  }

  /** Sends for what is down there, as a player comes near the hatch. */
  prepare(): void {
    if (!this.models.holds(PACK)) this.models.fetch(PACK);
  }

  update(frame: BellowsFrame): void {
    const { player, delta, seconds, hour } = frame;
    const here = inBellows(player.x, player.z);
    const now = breathAt(BREATH, hour);
    const { low, high } = BREATH.level;
    // Slower at either end, and a pixel at a time.
    const height = now.height * now.height * (3 - 2 * now.height);
    this.level = Math.round((low + (high - low) * height) / PIXEL) * PIXEL;
    this.group.visible = here;
    if (!here) {
      this.wasHere = false;
      return;
    }
    if (!this.build()) return;
    this.lake.position.y = this.level - high;
    this.look = mixed(Math.round(height * 20) / 20);
    // The sound of it, and a word the first time and whenever it matters.
    if (now.state !== this.was) {
      if (this.wasHere) this.turned(now.state, player);
      this.was = now.state;
    }
    this.wasHere = true;
    const warning = now.state === 'warns' ? 0.25 + 0.25 * Math.sin(seconds * 7) : 0;
    runLava(seconds, 0.8 + 0.5 * height + warning, 1);
    const fill = LUNG.empty + (LUNG.full - LUNG.empty) * (1 - height);
    const size = Math.round(fill * 48) / 48;
    for (const lung of this.lungs) lung.scale.set(size, size, size);
    this.beat(seconds, player);
    this.smoulder(delta, seconds, height, player);
    this.steam.update(delta);
  }

  /** Puts up what moves, once its models are here. Says whether it stands. */
  private build(): boolean {
    if (this.heart) return true;
    if (!this.models.holds(PACK)) return false;
    for (const { x, y, z, variant } of LUNGS) {
      const lung = this.models.spawn('giant-lung', variant);
      lung.position.set(x, y, z);
      lung.rotation.y = Math.PI / 4;
      this.lungs.push(lung);
      this.group.add(lung);
    }
    this.heart = this.models.spawn('giant-heart');
    this.heart.position.set(HEART.x, HEART.y, HEART.z);
    this.heart.rotation.y = Math.PI / 4;
    this.group.add(this.heart);
    const pools = ISLETS.find(({ id }) => id === 'bellows')?.pools ?? [];
    const steps = buildPools(
      pools.filter(({ moves }) => moves),
      [],
    );
    for (let step = steps.next(); ; step = steps.next()) {
      if (!step.done) continue;
      this.lake.add(step.value);
      return true;
    }
  }

  private turned(state: Breath['state'], { x, z }: THREE.Vector3): void {
    if (state === 'in') {
      this.events.playAt('breathIn', x, z);
      this.events.say('He breathes in. The lava sinks, and there are ledges.');
    } else if (state === 'warns') {
      this.events.playAt('breathWarns', x, z);
      this.events.say('A deep sound. Off the ledges: he is about to breathe out.');
      this.events.tremble?.();
    } else {
      this.events.playAt('breathOut', x, z);
      this.events.say('He breathes out. The great fish come up with it.');
    }
  }

  private beat(seconds: number, player: THREE.Vector3): void {
    const beat = Math.floor(seconds / BEAT);
    const since = seconds - beat * BEAT;
    let size = 1;
    for (const { at, by, lasts } of STROKES) {
      if (since >= at && since < at + lasts) {
        size += by * Math.sin(((since - at) / lasts) * Math.PI);
      }
    }
    this.heart?.scale.setScalar(Math.round(size * 40) / 40);
    if (beat === this.beaten) return;
    this.beaten = beat;
    if (Math.hypot(HEART.x - player.x, HEART.z - player.z) < HEARD_WITHIN) {
      this.events.playAt('heartbeat', HEART.x, HEART.z);
    }
  }

  /** Embers and bubbles off the lake near the player, and the rib that drips. */
  private smoulder(delta: number, seconds: number, height: number, player: THREE.Vector3): void {
    const inLake = (): { x: number; z: number } | undefined => {
      const way = Math.random() * Math.PI * 2;
      const out = Math.sqrt(Math.random()) * WITHIN;
      const [x, z] = [player.x + Math.sin(way) * out, player.z + Math.cos(way) * out];
      return LAKE(x, z) ? { x, z } : undefined;
    };
    const rate = this.sparks.howMany(EMBERS.low + (EMBERS.high - EMBERS.low) * height);
    for (this.due += rate * delta; this.due >= 1; this.due--) {
      const spot = inLake();
      if (!spot) continue;
      this.sparks.add({
        x: spot.x,
        y: this.level + 0.1,
        z: spot.z,
        vx: (Math.random() - 0.5) * 0.5,
        vy: 0.9 + Math.random() * 1.1,
        vz: (Math.random() - 0.5) * 0.5,
        gravity: -0.2,
        life: 1.8 + Math.random() * 1.6,
        ramp: EMBER,
        shapes: ['dot', 'plus', 'dot'],
      });
    }
    if (seconds >= this.nextBubble) {
      this.nextBubble = seconds + 0.5 + Math.random() * 0.9;
      const spot = inLake();
      if (spot) {
        ringLava(spot.x, spot.z);
        this.events.splash(spot.x, spot.z, 4, 0.7);
        if (Math.random() < 0.25) this.events.playAt('gulp', spot.x, spot.z);
      }
    }
    if (seconds < this.nextDrip) return;
    this.nextDrip = seconds + DRIPS.every * (0.7 + Math.random() * 0.6);
    this.sparks.add({
      x: DRIPS.x,
      y: CHEST.floor + 3.2,
      z: DRIPS.z,
      vy: -2,
      gravity: 6,
      life: 0.62,
      ramp: DROP,
      shapes: ['dot'],
    });
    this.events.ripple(DRIPS.x, DRIPS.z);
    if (Math.hypot(DRIPS.x - player.x, DRIPS.z - player.z) < 8) {
      this.events.playAt('nibble', DRIPS.x, DRIPS.z);
    }
  }
}

const LAKE_POOLS = (SEA_MAP.pools ?? []).filter(({ habitat }) =>
  BREATH.turns.some((turn) => turn.habitat === habitat),
);
/** Whether a spot lies in his lake. */
const LAKE = (x: number, z: number): boolean =>
  LAKE_POOLS.some(({ outline }) => inside(outline, x, z));
