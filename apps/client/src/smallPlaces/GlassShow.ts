import { PLACE_TRICKS } from '@fishly/content';
import {
  liftSlab,
  type MidwayMessage,
  type MidwayRequest,
  runningPan,
  wheelAt,
} from '@fishly/shared';
import {
  abs,
  attribute,
  fract,
  mix,
  mx_noise_float,
  positionWorld,
  sin,
  step,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { WorksEffect } from '../audio/worksRecipes';
import { levelOf } from '../hunts/glow';
import { clock } from '../midway/clock';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';
import { poolShape, rippleRings } from '../water/Pools';

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;

const { sand, slab } = PLACE_TRICKS;
const PACK = 'islet-upturned-glass';
const DRAWN_WITHIN = SEEN_FAR + 34;
const HEARD_WITHIN = 30;
const PIXEL = 1 / 16;
/** How high the slab goes, and the step it goes by. */
const LIFTS = 2.5;
/** Seconds in which the sand of one half comes to rest, and that of the other begins. */
const TURNS = 3;
/** What lies in the sand, and shows while it is still: in which half, where from its middle, how it is turned, and which. */
const RUINS = [
  { pan: 0, x: -3.6, z: -0.6, turn: 20, model: 0 },
  { pan: 0, x: 3, z: 0.6, turn: -34, model: 1 },
  { pan: 1, x: 3.4, z: -0.8, turn: -50, model: 0 },
  { pan: 1, x: -3, z: 0.4, turn: 24, model: 1 },
] as const;
const RUIN_DOWN = 2.6;
/** Turns of a wheel while the slab comes all the way up. */
const WINDS = 5;

export interface GlassOptions {
  models: ModelLibrary;
  rest: (name: RestEffect | WorksEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
}

const colour = (paint: Paint): Vec3Node => {
  const { r, g, b } = new THREE.Color(PALETTE[paint]);
  return vec3(r, g, b);
};

/** Sand: ridges that the wind has laid, and while it runs, bands of it that go east to the neck or from it, with dimples. */
function sandMaterial(
  runs: ReturnType<typeof levelOf>,
  time: ReturnType<typeof levelOf>,
  way: number,
): ToonMaterial {
  const material = new ToonMaterial();
  const { xz } = positionWorld;
  const seconds = time as unknown as FloatNode;
  const isRun = runs as unknown as FloatNode;
  const inward = attribute('inward', 'float') as unknown as FloatNode;
  const bend = mx_noise_float(xz.mul(0.35)).mul(0.9);
  let look: Vec3Node = mix(colour('sand'), colour('lagoonSand'), step(0.7, inward.add(bend)));
  // At rest: ridges close together, which do not move.
  const ridge = step(
    fract(
      xz.y
        .mul(1.5)
        .add(sin(xz.x.mul(0.8)).mul(0.22))
        .add(bend.mul(0.6)),
    ),
    0.22,
  );
  look = mix(look, colour('sand'), ridge.mul(step(isRun, 0.5)));
  // Running: long streaks, darker and lighter, that slide along the glass.
  const slide = xz.x.mul(uniform(way) as unknown as FloatNode).sub(seconds.mul(1.5));
  const streak = mx_noise_float(vec3(vec2(slide.mul(0.45), xz.y.mul(1.9)), seconds.mul(0.05)));
  const awake = step(0.5, isRun);
  look = mix(look, colour('sunGold'), step(0.18, streak).mul(awake).mul(0.55));
  look = mix(look, colour('plank'), step(streak, -0.3).mul(awake).mul(0.6));
  // Something goes by under it.
  const under = step(abs(mx_noise_float(vec3(xz.mul(0.5), seconds.mul(0.16)))), 0.03);
  look = mix(look, colour('paintWhite'), under.mul(awake).mul(0.5));
  // A little light of its own, so that one sees after dark in which half it runs.
  material.emissiveNode = look.mul(awake).mul(0.24);
  material.colorNode = mix(look, colour('plank'), rippleRings().mul(0.6));
  return material;
}

/**
 * What moves at the Upturned Glass: the sand, which runs in one half at a time and lays
 * bare what lies in the other, and the slab under the neck with its two wheels.
 */
export class GlassShow {
  readonly group = new THREE.Group();
  private readonly time = levelOf(0);
  private readonly runs = sand.pans.map(() => levelOf(0));
  private readonly ruins: { object: THREE.Object3D; pan: number; bare: number }[] = [];
  private stone: THREE.Object3D | undefined;
  private readonly wheels: THREE.Object3D[] = [];
  private told: { up: number; wheels: number; stays?: number; mine?: true; at: number } = {
    up: 0,
    wheels: 0,
    at: 0,
  };
  /** Where the slab is drawn, and which half ran when last looked at. */
  private drawn = 0;
  private pan: string | undefined;
  private creaked = 0;

  constructor(private readonly options: GlassOptions) {
    this.group.name = 'upturned-glass';
    this.group.visible = false;
    sand.pans.forEach((pan, i) => {
      const pool = { habitat: sand.habitat, y: sand.y, outline: pan.outline };
      const level = this.runs[i] ?? levelOf(0);
      const mesh = new THREE.Mesh(
        poolShape(pool as Parameters<typeof poolShape>[0]),
        sandMaterial(level, this.time, i === 0 ? 1 : -1),
      );
      mesh.receiveShadow = true;
      mesh.raycast = () => {};
      this.group.add(mesh);
    });
  }

  hear(message: Extract<MidwayMessage, { type: 'slab' }>): void {
    const before = this.told;
    const { type: _, ...told } = message;
    this.told = { ...told, at: clock() };
    if (!this.group.visible) return;
    const { say, rest } = this.options;
    const { words } = slab;
    if (told.stays !== undefined && before.stays === undefined) {
      rest('chip', slab.x, slab.z);
      say(words.up, 6);
    } else if (told.stays === undefined && before.stays !== undefined) {
      rest('iceBreaks', slab.x, slab.z);
      say(words.falls, 5);
    } else if (told.mine && (!before.mine || before.wheels !== told.wheels)) {
      say(told.wheels > 1 ? words.both : words.alone, 5);
    }
  }

  clear(): void {
    this.told = { up: 0, wheels: 0, at: 0 };
    this.pan = undefined;
  }

  /** Whether one may go under it, as the room would say. */
  get isUp(): boolean {
    const { stays, at } = this.told;
    return stays !== undefined && clock() - at < stays;
  }

  /** How it stands, for tests and for looking at it. */
  get state(): { up: number; isUp: boolean; wheels: number; runs: string | undefined } {
    return { up: this.up, isUp: this.isUp, wheels: this.told.wheels, runs: this.pan };
  }

  /** How far up it is now, between what the room says once a second. */
  private get up(): number {
    const { up, wheels, stays, at } = this.told;
    if (stays !== undefined) return this.isUp ? 1 : 0;
    const held = new Set(Array.from({ length: wheels }, (_, i) => i));
    return liftSlab(slab, up, held, Math.min(1, clock() - at));
  }

  use(x: number, z: number): TrapUse | undefined {
    const index = wheelAt(slab, x, z);
    const wheel = index === undefined ? undefined : slab.wheels[index];
    if (!wheel || this.isUp) return undefined;
    const { ask, stopFishing } = this.options;
    const { mine } = this.told;
    return {
      label: mine ? `Let go (${Math.floor(this.up * 100)}% up)` : 'Turn the wheel',
      away: Math.hypot(wheel.x - x, wheel.z - z),
      use: () => {
        if (!mine) stopFishing();
        ask({ type: 'wheel', on: !mine });
      },
    };
  }

  private build(): boolean {
    if (this.stone) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    this.stone = models.spawn('hour-slab');
    this.stone.position.set(slab.x, slab.y, slab.z + 0.2);
    this.group.add(this.stone);
    for (const { x, z } of slab.wheels) {
      const wheel = models.spawn('hour-wheel');
      wheel.position.set(x, slab.y + 0.98, z + 0.12);
      this.group.add(wheel);
      this.wheels.push(wheel);
    }
    for (const { pan, x, z, turn, model } of RUINS) {
      const object = models.spawn('hour-ruin', model);
      const side = pan === 0 ? -14.2 : 14.2;
      object.position.set(sand.x + side + x, sand.y - RUIN_DOWN, sand.z - 1 + z);
      object.rotation.y = THREE.MathUtils.degToRad(turn);
      this.group.add(object);
      this.ruins.push({ object, pan, bare: 0 });
    }
    return true;
  }

  update(seconds: number, delta: number, hour: number, player: THREE.Vector3): void {
    const away = Math.hypot(player.x - sand.x, player.z - sand.z);
    const was = this.group.visible;
    this.group.visible = away < DRAWN_WITHIN && this.build();
    if (!this.group.visible) {
      this.pan = undefined;
      return;
    }
    this.time.value = seconds;
    const runs = runningPan(sand, hour);
    if (this.pan !== undefined && runs !== this.pan && away < HEARD_WITHIN) {
      this.options.rest('ropeCreak', player.x, player.z);
      this.options.say(sand.words.turns, 6);
    }
    this.pan = runs;
    sand.pans.forEach(({ id }, i) => {
      const level = this.runs[i];
      if (level) level.value = id === runs ? 1 : 0;
    });
    for (const ruin of this.ruins) {
      const goal = sand.pans[ruin.pan]?.id === runs ? 0 : 1;
      const by = was ? delta / TURNS : 1;
      ruin.bare = goal ? Math.min(1, ruin.bare + by) : Math.max(0, ruin.bare - by);
      const down = RUIN_DOWN * (1 - ruin.bare);
      ruin.object.position.y = sand.y - Math.round(down / PIXEL) * PIXEL;
      ruin.object.visible = ruin.bare > 0;
    }
    this.lift(seconds, delta, was);
  }

  /** The slab goes up as the room says, and comes down all at once. */
  private lift(seconds: number, delta: number, was: boolean): void {
    const goal = this.up;
    const fast = goal < this.drawn ? 3 : 1.5;
    const gap = goal - this.drawn;
    this.drawn = was ? this.drawn + Math.sign(gap) * Math.min(Math.abs(gap), fast * delta) : goal;
    if (this.stone) {
      this.stone.position.y = slab.y + Math.round((this.drawn * LIFTS) / PIXEL) * PIXEL;
    }
    // By eighths of a turn, as everything that turns is drawn in steps.
    const turn = Math.round(this.drawn * WINDS * 24) / 24;
    this.wheels.forEach((wheel, i) => {
      wheel.rotation.z = (i === 0 ? -1 : 1) * turn * Math.PI * 2;
    });
    if (this.told.wheels > 0 && !this.isUp && seconds - this.creaked > 1.1) {
      this.creaked = seconds;
      const { x, z } = slab.wheels[0] ?? sand;
      this.options.rest('ropeCreak', x, z);
    }
  }
}
