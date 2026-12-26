import { HEARTH, INSIDE_ROOMS } from '@fishly/content';
import { STOVE } from '@fishly/content/lanternquay';
import { bandsOpen, type HearthState, hearthNow, hearthWater } from '@fishly/shared';
import { positionLocal, step, uniform, uv } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import { levelOf } from '../hunts/glow';
import { underwaterLight } from '../lashings/light';
import { clock } from '../midway/clock';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { glows } from '../render/glow';
import type { TrapUse } from '../traps/TrapDesk';

type Vec3Node = THREE.Node<'vec3'>;

const PACK = 'inside-rest-of-winter';
const room = (id: string) => INSIDE_ROOMS.find((one) => one.room.id === id)?.sea ?? { x: 0, z: 0 };
const HOLLOW = room(HEARTH.room);
const CABIN = room('winter-cabin');
const DRAWN_WITHIN = 60;
/** How much has thawed as each plate of ice goes, three to a band; the last of each opens it. */
const PLATES = HEARTH.bands
  .slice(1)
  .flatMap(({ from }, i) => [2, 1, 0].map((left) => from - left * (i === 0 ? 0.12 : 0.17)));
/** Seconds in which a plate goes under or comes back, and how far down that is. */
const GOES = 0.7;
const UNDER = 0.36;
/** The curtains of light over the far end: round the middle of the hollow, how wide and high, and how fast they wave. */
const CURTAINS = [
  { x: -4.6, z: -13.6, wide: 13, foot: 2.6, high: 3.6, color: PALETTE.glimLight, pace: 0.5 },
  { x: 5.2, z: -14.4, wide: 12, foot: 3.1, high: 4, color: PALETTE.glimCap, pace: 0.37 },
  { x: 0.6, z: -15, wide: 17, foot: 3.8, high: 4.2, color: PALETTE.marrowBlue, pace: 0.28 },
] as const;
/** How solid a curtain is from its hem to its top: flat steps, never a wash. */
const HEMS = [
  [0, 0.5],
  [0.12, -0.12],
  [0.38, -0.13],
  [0.64, -0.13],
  [0.86, -0.08],
] as const;
/** Where the lights lie on the pool, once it is all open. */
const SHINES = [
  { x: -5, z: -8.6, size: 0.8 },
  { x: 0.8, z: -10, size: 1 },
  { x: 6.2, z: -8.4, size: 0.75 },
] as const;
/** The fire burns lower for the last so many seconds. */
const LOW = 60;

export interface HearthOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: { type: 'wood' | 'feed' }) => void;
  stopFishing: () => void;
}

/**
 * The fire in the cabin of the Rest of Winter, and what it does to the pool outside. The
 * room says how things stood; what is left of the fire and the ice follows from that.
 */
export class HearthShow {
  readonly group = new THREE.Group();
  private was = { fuel: 0, thaw: 0, at: 0 };
  private carries = false;
  private readonly plates: { object: THREE.Object3D; gone: number }[] = [];
  private fire: THREE.Object3D | undefined;
  private readonly lamp = Object.assign(new THREE.Vector3(CABIN.x + STOVE.x, 1.6, CABIN.z), {
    color: PALETTE.lantern,
  });
  private readonly time = levelOf(0);
  private readonly bright = levelOf(0.5);
  private readonly shine = levelOf(0);
  private seen: { open: number; burns: boolean } | undefined;

  constructor(private readonly options: HearthOptions) {
    this.group.name = 'rest-of-winter';
    this.lamp.z = CABIN.z + STOVE.z + 0.8;
    for (const one of CURTAINS) this.group.add(this.curtain(one));
    SHINES.forEach(({ x, z, size }, i) => {
      const color = i === 1 ? PALETTE.glimLight : PALETTE.glimCap;
      const { geometry, material } = underwaterLight(color, 4.4 * size, this.shine, this.time);
      const mesh = new THREE.InstancedMesh(geometry, material, 1);
      mesh.setMatrixAt(0, new THREE.Matrix4());
      mesh.position.set(HOLLOW.x + x, 0.66, HOLLOW.z + z);
      mesh.frustumCulled = false;
      mesh.renderOrder = 2;
      this.group.add(mesh);
    });
  }

  private curtain({ x, z, wide, foot, high, color, pace }: (typeof CURTAINS)[number]): THREE.Mesh {
    const geometry = new THREE.PlaneGeometry(wide, high, 40, 1);
    geometry.translate(0, high / 2, 0);
    const material = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    });
    material.blending = THREE.AdditiveBlending;
    const tone = uniform(new THREE.Color(color)) as unknown as Vec3Node;
    // It hangs in folds, which walk along it.
    const along = positionLocal.x.mul(0.62).add(this.time.mul(pace));
    const fold = along.sin().add(along.mul(1.7).add(1.3).sin().mul(0.5));
    material.positionNode = positionLocal.add(
      (uniform(new THREE.Vector3(0, 0, 1)) as unknown as Vec3Node).mul(fold.mul(0.7)),
    );
    const up = uv().y;
    // The hem goes up and down by whole steps along it.
    const hem = up.sub(positionLocal.x.mul(1.4).floor().mul(2.4).sin().mul(0.06).add(0.07));
    const solid = HEMS.map(([from, more]) => step(from, hem).mul(more)).reduce((a, b) => a.add(b));
    const lit = step(0.25, fold).mul(0.35).add(0.65);
    // Neither end is cut off.
    const ends = step(0.04, uv().x).mul(step(uv().x, 0.96));
    material.colorNode = tone.mul(solid.max(0)).mul(lit).mul(ends).mul(this.bright);
    glows(material, tone.mul(solid.max(0)).mul(ends).mul(this.bright).mul(0.3));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(HOLLOW.x + x, foot, HOLLOW.z + z);
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    return mesh;
  }

  hear({ fuel, thaw, ago }: HearthState, by: string | undefined): void {
    this.was = { fuel, thaw, at: clock() - ago };
    if (by !== undefined && this.group.visible) {
      this.options.rest('fireFed', HEARTH.stove.x, HEARTH.stove.z);
    }
  }

  /** The player has an armful now, or has put it in. */
  loaded(carries: boolean): void {
    const { rest, say } = this.options;
    if (carries && !this.carries) {
      rest('woodUp', HEARTH.pile.x, HEARTH.pile.z);
      say(HEARTH.words.took, 5);
    } else if (!carries && this.carries) say(HEARTH.words.fed, 5);
    this.carries = carries;
  }

  clear(): void {
    this.was = { fuel: 0, thaw: 0, at: 0 };
    this.carries = false;
    this.seen = undefined;
  }

  /** How it stands now. */
  get state(): { fuel: number; thaw: number; carries: boolean } {
    const now = hearthNow(HEARTH, { ...this.was, ago: clock() - this.was.at });
    return { ...now, carries: this.carries };
  }

  get lamps(): readonly THREE.Vector3[] {
    return this.group.visible && this.state.fuel > 0 ? [this.lamp] : [];
  }

  /** What the water is at a spot, and nothing under ice. */
  water<W extends Parameters<typeof hearthWater>[1]>(water: W, { z }: { z: number }) {
    return hearthWater(HEARTH, water, z, this.state.thaw);
  }

  /** What there is to do where the player stands: taking wood, or feeding the fire with it. */
  use(x: number, z: number): TrapUse | undefined {
    const { ask, stopFishing } = this.options;
    const { pile, stove } = HEARTH;
    const at = this.carries ? stove : pile;
    const away = Math.hypot(at.x - x, at.z - z);
    if (away > at.reach) return undefined;
    const type = this.carries ? 'feed' : 'wood';
    return {
      label: this.carries ? 'Feed the fire' : 'Take an armful of wood',
      away,
      use: () => {
        stopFishing();
        ask({ type });
      },
    };
  }

  private build(): boolean {
    if (this.fire) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    const { thaw } = this.state;
    PLATES.forEach((at, i) => {
      const object = models.spawn('rest-ice', i);
      object.position.set(HOLLOW.x, 0, HOLLOW.z);
      this.group.add(object);
      this.plates.push({ object, gone: thaw >= at ? 1 : 0 });
    });
    this.fire = models.spawn('rest-fire');
    this.fire.position.set(CABIN.x + STOVE.x, 1, CABIN.z + STOVE.z);
    this.group.add(this.fire);
    return true;
  }

  update(seconds: number, delta: number, player: THREE.Vector3): void {
    const away = Math.min(
      Math.hypot(player.x - HOLLOW.x, player.z - HOLLOW.z),
      Math.hypot(player.x - CABIN.x, player.z - CABIN.z),
    );
    this.group.visible = away < DRAWN_WITHIN && this.build();
    if (!this.group.visible) {
      this.seen = undefined;
      return;
    }
    this.time.value = seconds;
    const { fuel, thaw } = this.state;
    // They come down lower and brighter over open water, a step at a time.
    this.bright.value = Math.round((0.5 + 0.4 * thaw) * 10) / 10;
    this.shine.value = thaw >= (HEARTH.bands.at(-1)?.from ?? 1) ? 0.5 : 0;
    this.plates.forEach((plate, i) => {
      const goal = thaw >= (PLATES[i] ?? 1) ? 1 : 0;
      if (plate.gone === goal) return;
      if (plate.gone === 0) this.breaks(i);
      const by = delta / GOES;
      plate.gone = goal === 1 ? Math.min(1, plate.gone + by) : Math.max(0, plate.gone - by);
      plate.object.visible = plate.gone < 1;
      plate.object.position.y = -Math.round(plate.gone * 5) * (UNDER / 5);
    });
    for (const { object, gone } of this.plates) object.visible = gone < 1;
    if (this.fire) {
      this.fire.visible = fuel > 0;
      const flicker = Math.floor(seconds * 6) % 3 === 0 ? 0.88 : 1;
      this.fire.scale.set(1, (fuel < LOW ? 0.6 : 1) * flicker, 1);
    }
    this.tell(thaw, fuel > 0);
  }

  private breaks(plate: number): void {
    const [x, z] = [HOLLOW.x + (plate % 3) * 4 - 4, HOLLOW.z + (plate < 3 ? -4 : -9)];
    this.options.rest('iceBreaks', x, z);
    this.options.splash(x, z, 5, 0.5);
  }

  private tell(thaw: number, burns: boolean): void {
    const now = { open: bandsOpen(HEARTH, thaw), burns };
    const before = this.seen;
    this.seen = now;
    if (!before) return;
    const { say } = this.options;
    if (now.open > before.open) say(HEARTH.words.open[now.open - 1] ?? '', 6);
    else if (now.open < before.open) say(HEARTH.words.shut, 5);
    if (before.burns && !burns) say(HEARTH.words.out, 5);
  }
}
