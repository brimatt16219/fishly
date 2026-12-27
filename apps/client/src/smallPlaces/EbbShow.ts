import { EBB } from '@fishly/content';
import {
  EBB_AT,
  EBB_BELL,
  EBB_DIAL,
  EBB_HEIGHTS,
  EBB_PIT,
  ISLETS,
} from '@fishly/content/lanternquay';
import {
  ebbBells,
  ebbLevel,
  ebbPhase,
  ebbTimes,
  ebbWater,
  ebbWays,
  isAtRim,
  isEbbDry,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { WorksEffect } from '../audio/worksRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';
import { moveLava } from '../water/level';
import { buildPools } from '../water/Pools';

const PACK = 'islet-ebb-street';
const DRAWN_WITHIN = SEEN_FAR + 34;
const HEARD_WITHIN = 32;
const PIXEL = 1 / 16;
/** Nobody walks so far in one frame: the room has set them down. */
const CARRIED = 1.6;
/** How fast the water that is seen follows the water there is, in metres a second: the tide itself takes a minute. */
const SINKS = 0.12;
/** How near one reads the dial. */
const DIAL_REACH = 1.9;
/** By how much of it stands over the stones, in a few flat steps, so that the street shows through as it comes up. */
const DEPTHS = [
  { under: 0.1, color: PALETTE.poolMint, opacity: 0.3 },
  { under: 0.5, color: PALETTE.poolTurquoise, opacity: 0.45 },
  { under: 1.2, color: PALETTE.poolTurquoise, opacity: 0.58 },
  { under: 2, color: PALETTE.poolDeep, opacity: 0.68 },
  { under: Number.POSITIVE_INFINITY, color: PALETTE.deepWater, opacity: 0.74 },
] as const;

export interface EbbOptions {
  models: ModelLibrary;
  rest: (name: RestEffect | WorksEffect, x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
}

const shapeOf = (outline: readonly (readonly [number, number])[]): THREE.BufferGeometry => {
  const geometry = new THREE.ShapeGeometry(
    new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z))),
  );
  geometry.rotateX(-Math.PI / 2);
  return geometry;
};

/** So many hours, in words that suit a dial. */
const hoursOf = (hours: number): string => {
  const whole = Math.round(hours);
  if (whole < 1) return 'less than an hour';
  return whole === 1 ? 'about an hour' : `about ${whole} hours`;
};

/**
 * The sea of Ebb Street. How high it stands follows from the hour, for the room and for
 * every page, so nothing is sent for it; the room says only which tubs have given this
 * player their fish.
 */
export class EbbShow {
  readonly group = new THREE.Group();
  private hour = 12;
  private level: number = EBB.brim;
  private taken: readonly number[] = [];
  private readonly sea: { mesh: THREE.Mesh; material: ToonMaterial };
  private readonly foam = new THREE.Group();
  private filling: ReturnType<typeof buildPools> | undefined;
  private isLaid = false;
  /** What was so when it was last looked at from near by. */
  private seen: { phase: string; dry: boolean; bells: number; x: number; z: number } | undefined;
  private bubbled = 0;

  constructor(private readonly options: EbbOptions) {
    this.group.name = 'ebb-street';
    this.group.visible = false;
    const material = new ToonMaterial({ transparent: true });
    material.depthWrite = false;
    const mesh = new THREE.Mesh(
      shapeOf(EBB_PIT.map(([x, z]) => [EBB_AT.x + x, EBB_AT.z + z] as const)),
      material,
    );
    mesh.receiveShadow = true;
    mesh.renderOrder = 1;
    this.sea = { mesh, material };
    this.group.add(mesh, this.foam);
    const still = new Map(
      ISLETS.find(({ id }) => id === EBB.place)?.pools?.map(({ habitat, y }) => [habitat, y]),
    );
    moveLava((habitat, x, z) => {
      if (this.near(x, z) > 30 || ![EBB.high, EBB.gate, EBB.tub].includes(habitat)) {
        return undefined;
      }
      // A tub and the pool by the gate keep their own water when the sea has gone.
      return habitat === EBB.high ? this.level : Math.max(this.level, still.get(habitat) ?? 0);
    });
  }

  private near(x: number, z: number): number {
    return Math.hypot(x - EBB_AT.x, z - EBB_AT.z);
  }

  /** The tubs that have given this player their fish. */
  hear(taken: readonly number[]): void {
    const before = this.taken;
    this.taken = taken;
    if (!this.seen) return;
    if (taken.length > before.length) this.options.say(EBB.words.kept, 5);
    else if (taken.length < before.length) this.options.say(EBB.words.filled, 5);
  }

  clear(): void {
    this.taken = [];
    this.seen = undefined;
  }

  /** The stairs that one may go down, as the room has it. */
  ways(hour: number): string[] {
    return ebbWays(EBB, hour);
  }

  water<W extends Parameters<typeof ebbWater>[1]>(
    water: W,
    spot: { x: number; z: number },
  ): W | undefined {
    return ebbWater(EBB, water, spot, this.hour, this.taken);
  }

  /** How it stands, for tests and for looking at it. */
  get state(): { level: number; phase: string; dry: boolean; taken: readonly number[] } {
    return {
      level: this.level,
      phase: ebbPhase(EBB, this.hour),
      dry: isEbbDry(EBB, this.hour),
      taken: this.taken,
    };
  }

  /** The dial on the wall, for whoever stands before it. */
  use(x: number, z: number): TrapUse | undefined {
    const away = Math.hypot(EBB_AT.x + EBB_DIAL.x - x, EBB_AT.z + EBB_DIAL.z - z);
    if (away > DIAL_REACH) return undefined;
    return { label: 'Read the dial', away, use: () => this.options.say(this.reading, 6) };
  }

  /** What to say of a cast that came down on the stones, by somebody who stands against a tub. */
  tooNear(by: { x: number; z: number }, lands: { x: number; z: number }): string | undefined {
    return isEbbDry(EBB, this.hour) && isAtRim(EBB, by, lands) ? EBB.words.rim : undefined;
  }

  private get reading(): string {
    const { opens, shuts } = ebbTimes(EBB, this.hour);
    return opens === 0
      ? `The hand stands on gold. The street is there for ${hoursOf(shuts)} yet.`
      : `The hand stands on blue. The stairs are clear in ${hoursOf(opens)}.`;
  }

  update(seconds: number, delta: number, hour: number, player: THREE.Vector3): void {
    this.hour = hour;
    const goal = ebbLevel(EBB, hour);
    const away = this.near(player.x, player.z);
    this.group.visible = away < DRAWN_WITHIN && this.options.models.holds(PACK);
    if (!this.group.visible) {
      this.level = goal;
      this.seen = undefined;
      return;
    }
    const gap = goal - this.level;
    this.level += Math.sign(gap) * Math.min(Math.abs(gap), SINKS * delta);
    // The clock was set: no need to watch it all the way.
    if (Math.abs(gap) > 0.6) this.level = goal;
    this.draw(seconds);
    if (away < HEARD_WITHIN) {
      this.tell(player);
      this.stir(seconds);
    } else this.seen = undefined;
  }

  private draw(seconds: number): void {
    const swell = Math.sin(seconds * 0.7) > 0.55 ? PIXEL / 4 : 0;
    const { mesh, material } = this.sea;
    const deep = this.level - EBB_HEIGHTS.floor;
    mesh.visible = deep > 0.02;
    mesh.position.y = this.level + swell;
    this.foam.visible = mesh.visible;
    this.foam.position.y = this.level + swell + 0.01 - EBB.brim;
    const step = DEPTHS.find(({ under }) => deep < under);
    if (step) {
      material.color.set(step.color);
      material.opacity = step.opacity;
    }
    this.lay();
  }

  /** The foam along the wall, a little in each frame: its corners are many. */
  private lay(): void {
    if (this.isLaid) return;
    if (!this.filling) {
      const pools = ISLETS.find(({ id }) => id === EBB.place)?.pools ?? [];
      const pool = pools.find(({ habitat }) => habitat === EBB.high);
      if (!pool) return;
      this.filling = buildPools([pool], []);
    }
    const step = this.filling.next();
    if (!step.done) return;
    this.isLaid = true;
    this.foam.add(step.value);
  }

  /** What is said and heard as the sea goes, before it comes back, and as it does. */
  private tell(player: THREE.Vector3): void {
    const { hour } = this;
    const now = {
      phase: ebbPhase(EBB, hour),
      dry: isEbbDry(EBB, hour),
      bells: ebbBells(EBB, hour),
      x: player.x,
      z: player.z,
    };
    const before = this.seen;
    this.seen = now;
    if (!before) return;
    const { say, rest } = this.options;
    const { words } = EBB;
    const gate = [EBB_AT.x + 12.6, EBB_AT.z - 5.5] as const;
    if (now.phase !== before.phase && now.phase === 'goes') {
      say(words.goes, 6);
      rest('drains', ...gate);
      rest('ropeCreak', ...gate);
    }
    if (now.dry && !before.dry) say(words.dry, 6);
    if (now.bells > before.bells) {
      say(words.bells[now.bells - 1] ?? '', 6);
      this.ring(now.bells);
    }
    if (now.phase !== before.phase && now.phase === 'comes') {
      say(words.comes, 6);
      rest('fills', ...gate);
    }
    const isMoved = Math.hypot(now.x - before.x, now.z - before.z) > CARRIED;
    if (now.phase === 'comes' && !now.dry && isMoved) {
      say(words.carried, 6);
      rest('fills', player.x, player.z);
    }
  }

  /** One stroke for the first bell, and three quick ones for the second. */
  private ring(bells: number): void {
    const { rest } = this.options;
    const strokes = bells > 1 ? [0, 0.45, 0.9] : [0, 1.4];
    for (const after of strokes) {
      setTimeout(
        () => rest('crystalRing', EBB_AT.x + EBB_BELL.x, EBB_AT.z + EBB_BELL.z, 0),
        after * 1000,
      );
    }
  }

  /** The race at the gate while the sea turns, and a ring in a tub that has something in it. */
  private stir(seconds: number): void {
    const phase = ebbPhase(EBB, this.hour);
    if (phase === 'in' || seconds - this.bubbled < (phase === 'out' ? 0.8 : 0.35)) return;
    this.bubbled = seconds;
    const { ripple, splash } = this.options;
    if (phase === 'out') {
      const full = EBB.tubs.filter((_, i) => !this.taken.includes(i));
      const tub = full[Math.floor(Math.random() * full.length)];
      if (tub) ripple(tub.x, tub.z);
      return;
    }
    const x = EBB_AT.x + 11.4 + Math.random() * 2.4;
    const z = EBB_AT.z - 6.8 + Math.random() * 2;
    ripple(x, z);
    if (Math.random() < 0.5) splash(x, z, 5, 0.5);
  }
}
