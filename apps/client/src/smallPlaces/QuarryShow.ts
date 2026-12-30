import { QUARRY } from '@fishly/content';
import { ISLETS, LOWERING_AT } from '@fishly/content/lanternquay';
import { dryLedges, fingersDown, isFilling, quarryLevel, quarryWater } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import { SEEN_FAR } from '../view/seen';
import { moveLava } from '../water/level';
import { buildPools } from '../water/Pools';

type Corner = readonly [number, number];

const PACK = 'islet-the-lowering';
const DRAWN_WITHIN = SEEN_FAR + 34;
const HEARD_WITHIN = 30;
const PIXEL = 1 / 16;
const CARRIED = 1.6;
/** How fast the water that is seen follows the water there is, in metres a second. */
const SINKS = 0.09;
/**
 * The water, by how much of it stands over what is under it: a few flat steps, so that a
 * ledge shows through as it comes near. The last colour is what the pit has at its bottom.
 */
const DEPTHS = [
  { under: 0.16, color: PALETTE.poolMint, opacity: 0.3 },
  { under: 0.55, color: PALETTE.poolTurquoise, opacity: 0.5 },
  { under: 1.1, color: PALETTE.poolDeep, opacity: 0.68 },
  { under: 1.8, color: PALETTE.deepWater, opacity: 0.8 },
  { under: Number.POSITIVE_INFINITY, color: PALETTE.iceBlack, opacity: 0.88 },
] as const;

export interface QuarryOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
}

const shapeOf = (outline: readonly Corner[], hole?: readonly Corner[]): THREE.BufferGeometry => {
  const flat = ([x, z]: Corner) => new THREE.Vector2(x, -z);
  const shape = new THREE.Shape(outline.map(flat));
  if (hole) shape.holes.push(new THREE.Path(hole.map(flat)));
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
};

/**
 * The water of the Lowering. The room says how many fish have been landed since dawn; how
 * high the water stands follows from that and the hour, as the room reckons it. It is
 * drawn as one flat piece over each ledge, as dark as it is deep there, and foam runs
 * along whichever wall it has come down to.
 */
export class QuarryShow {
  readonly group = new THREE.Group();
  private landed = 0;
  private hour = 12;
  private level = QUARRY.brim;
  private readonly rings: { mesh: THREE.Mesh; material: ToonMaterial; bed: number }[] = [];
  /** The foam along each wall, the widest first. */
  private readonly foam: THREE.Object3D[] = [];
  private filling: ReturnType<typeof buildPools> | undefined;
  /** How many ledges were out when it was last looked at from near by, and whether it was coming back. */
  private seen: { out: number; fills: boolean; x: number; z: number } | undefined;

  constructor(private readonly options: QuarryOptions) {
    this.group.name = 'the-lowering';
    const { ledges, sump } = QUARRY;
    const outlines = [...ledges.map(({ outline }) => outline), sump];
    outlines.forEach((outline, i) => {
      const material = new ToonMaterial({ transparent: true });
      material.depthWrite = false;
      const mesh = new THREE.Mesh(shapeOf(outline, outlines[i + 1]), material);
      mesh.receiveShadow = true;
      mesh.renderOrder = 1;
      this.group.add(mesh);
      this.rings.push({ mesh, material, bed: ledges[i]?.y ?? QUARRY.low - 1.4 });
    });
    moveLava((habitat, x, z) => {
      const isIts = habitat === QUARRY.habitat && this.near(x, z) < 30;
      return isIts ? this.level : undefined;
    });
  }

  private near(x: number, z: number): number {
    return Math.hypot(x - LOWERING_AT.x, z - LOWERING_AT.z);
  }

  hear(landed: number): void {
    this.landed = landed;
  }

  clear(): void {
    this.landed = 0;
    this.seen = undefined;
  }

  /** The ledges that one can walk on, as the room has it. */
  dry(hour: number): string[] {
    return dryLedges(QUARRY, this.landed, hour);
  }

  /** What the water is at a spot, and nothing over dry stone. */
  water<W extends Parameters<typeof quarryWater>[1]>(
    water: W,
    spot: { x: number; z: number },
  ): W | undefined {
    return quarryWater(QUARRY, water, spot, this.landed, this.hour);
  }

  /** How it stands, for tests and for looking at it. */
  get state(): { landed: number; fingers: number; level: number; dry: string[] } {
    return {
      landed: this.landed,
      fingers: fingersDown(QUARRY, this.landed, this.hour),
      level: this.level,
      dry: this.dry(this.hour),
    };
  }

  update(seconds: number, delta: number, hour: number, player: THREE.Vector3): void {
    this.hour = hour;
    const away = this.near(player.x, player.z);
    const goal = quarryLevel(QUARRY, this.landed, hour);
    this.group.visible = away < DRAWN_WITHIN && this.options.models.holds(PACK);
    if (!this.group.visible) {
      this.level = goal;
      this.seen = undefined;
      return;
    }
    const gap = goal - this.level;
    this.level += Math.sign(gap) * Math.min(Math.abs(gap), SINKS * delta);
    if (Math.abs(gap) > 1) this.level = goal;
    this.draw(seconds);
    if (away < HEARD_WITHIN) this.tell(hour, player);
    else this.seen = undefined;
  }

  private draw(seconds: number): void {
    // It breathes by a little, or it would look like glass.
    const swell = Math.sin(seconds * 0.7) > 0.55 ? PIXEL / 4 : 0;
    const top = this.level + swell;
    for (const { mesh, material, bed } of this.rings) {
      const deep = this.level - bed;
      mesh.visible = deep > 0.02;
      mesh.position.y = top;
      const step = DEPTHS.find(({ under }) => deep < under);
      if (!step) continue;
      material.color.set(step.color);
      material.opacity = step.opacity;
    }
    this.lay();
    const out = this.rings.filter(({ bed }) => this.level <= bed + 0.02).length;
    this.foam.forEach((one, i) => {
      one.visible = i === Math.min(out, this.foam.length - 1);
      one.position.y = top + 0.01 - QUARRY.brim;
    });
  }

  /** The foam, a little in each frame: its corners are many. */
  private lay(): void {
    if (this.foam.length === this.rings.length) return;
    if (!this.filling) {
      const pool = ISLETS.flatMap(({ pools = [] }) => pools).find(
        ({ habitat }) => habitat === QUARRY.habitat,
      );
      const outline = QUARRY.ledges[this.foam.length]?.outline ?? QUARRY.sump;
      if (!pool) return;
      this.filling = buildPools([{ ...pool, y: QUARRY.brim, outline }], []);
    }
    const step = this.filling.next();
    if (!step.done) return;
    this.filling = undefined;
    this.foam.push(step.value);
    this.group.add(step.value);
  }

  /** What is said to whoever is there as a ledge comes out, and as the water comes back. */
  private tell(hour: number, player: THREE.Vector3): void {
    const now = {
      out: this.dry(hour).length,
      fills: isFilling(QUARRY, hour) && this.landed > 0,
      x: player.x,
      z: player.z,
    };
    const before = this.seen;
    this.seen = now;
    if (!before) return;
    const { say, rest } = this.options;
    if (now.out > before.out) {
      const words = QUARRY.words.out[now.out - 1];
      if (words) say(words, 6);
      rest('drains', player.x, player.z);
    }
    if (now.fills && !before.fills) {
      say(QUARRY.words.fills, 6);
      rest('fills', player.x, player.z);
    }
    // Nobody walks so far in one frame: the room has set them down higher up.
    const isMoved = Math.hypot(now.x - before.x, now.z - before.z) > CARRIED;
    if (now.fills && before.fills && isMoved) say(QUARRY.words.carried, 5);
  }
}
