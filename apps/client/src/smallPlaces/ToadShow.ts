import { CAPS } from '@fishly/content';
import { TOAD_CAPS, TOADSTOOLS_AT, WIDOW_AT } from '@fishly/content/lanternquay';
import { type CapMove, capAt, stepsDown } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { SmallEffect } from '../audio/smallRecipes';
import { levelOf, ON_WATER } from '../hunts/glow';
import { underwaterLight } from '../lashings/light';
import { clock } from '../midway/clock';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { SEEN_FAR } from '../view/seen';

const PACK = 'islet-toadstools';
const DRAWN_WITHIN = SEEN_FAR + 30;
const HEARD_WITHIN = 40;
/** A step down is let go of and caught again, in this many seconds, and a cap is squashed by so much as it lands. */
const SETTLES = 0.34;
const SQUASH = 0.045;
/** How wide the model of a cap is made, half of it. */
const MADE = 4;
/** The light on the bottom, in the middle of the ring: how far it reaches, and how strong it is with the player at the top and at the bottom. */
const LIGHT = { x: -0.4, z: -0.6, reach: 8.5, top: 0.36, bottom: 0.86 } as const;
/** Smaller ones about the caps. */
const LIGHTS = [
  { x: -12.2, z: 5.4, size: 0.34 },
  { x: -12.4, z: -7.2, size: 0.42 },
  { x: -1.8, z: -13.4, size: 0.34 },
  { x: 8.4, z: -11, size: 0.4 },
  { x: 13, z: -1, size: 0.34 },
  { x: 11.2, z: 8, size: 0.3 },
] as const;
/** Seconds between two words from the landlords, and from one to the other. */
const TALK = { least: 7, more: 11, answers: 0.9 } as const;
const TOADS = [
  { x: -3.5, z: 16.6, size: 1 },
  { x: WIDOW_AT.x, z: WIDOW_AT.z, size: 2.6 },
] as const;

export interface ToadOptions {
  models: ModelLibrary;
  sound: (name: SmallEffect, x: number, z: number, note?: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
}

interface Standing {
  id: string;
  object: THREE.Group;
  x: number;
  z: number;
  /** Steps down as it was last drawn, and when the last step began. */
  steps: number;
  from: number;
  steppedAt: number;
}

/**
 * The caps of Toadstools and the light under them. The room says which turned
 * and when (`packages/shared/src/caps.ts`); this draws each where it lies, a
 * hand's breadth at a time, and brightens the light for whoever comes down to it.
 */
export class ToadShow {
  readonly group = new THREE.Group();
  readonly deck: THREE.Object3D[] = [];
  private readonly caps: Standing[] = [];
  private readonly moves = new Map<string, { steps: number; sinks: boolean; at: number }>();
  private readonly strength = levelOf(LIGHT.top);
  private readonly small = levelOf(0.4);
  private readonly time = levelOf(0);
  private water: string | undefined;
  private talksAt = 3;
  private answersAt: number | undefined;
  private talks = 0;

  constructor(private readonly options: ToadOptions) {
    this.group.name = 'toadstools';
    this.group.position.set(TOADSTOOLS_AT.x, 0, TOADSTOOLS_AT.z);
    const glow = underwaterLight(PALETTE.glimLight, LIGHT.reach, this.strength, this.time);
    const great = new THREE.InstancedMesh(glow.geometry, glow.material, 1);
    great.setMatrixAt(0, new THREE.Matrix4().makeTranslation(LIGHT.x, ON_WATER, LIGHT.z));
    const dim = underwaterLight(PALETTE.glimCap, LIGHT.reach, this.small, this.time);
    const about = new THREE.InstancedMesh(dim.geometry, dim.material, LIGHTS.length);
    LIGHTS.forEach(({ x, z, size }, i) => {
      const matrix = new THREE.Matrix4().makeScale(size, 1, size);
      about.setMatrixAt(i, matrix.setPosition(x, ON_WATER, z));
    });
    for (const mesh of [great, about]) {
      mesh.frustumCulled = false;
      mesh.renderOrder = 2;
      this.group.add(mesh);
    }
  }

  /** These caps have turned round. */
  hear(moves: readonly CapMove[]): void {
    for (const { cap, steps, sinks, ago } of moves) {
      this.moves.set(cap, { steps, sinks, at: clock() - ago });
    }
  }

  clear(): void {
    this.moves.clear();
  }

  /** How many steps down a cap lies now. */
  steps(id: string): number {
    const move = this.moves.get(id);
    return move ? stepsDown(CAPS, { ...move, ago: clock() - move.at }) : 0;
  }

  private build(): boolean {
    if (this.caps.length > 0) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    TOAD_CAPS.forEach(({ id, x, z, r }, index) => {
      const object = models.spawn('toad-cap', index % 3);
      object.position.set(x, CAPS.rest, z);
      object.scale.set(r / MADE, 1, r / MADE);
      object.rotation.y = index * 1.9;
      const steps = this.steps(id);
      this.caps.push({ id, object, x, z, steps, from: steps, steppedAt: 0 });
      this.group.add(object);
      this.deck.push(object);
    });
    const widow = models.spawn('toad-cap', 1);
    widow.position.set(WIDOW_AT.x, WIDOW_AT.y, WIDOW_AT.z);
    widow.scale.set(0.38, 1, 0.38);
    this.group.add(widow);
    return true;
  }

  update(seconds: number, player: THREE.Vector3): void {
    const x = player.x - TOADSTOOLS_AT.x;
    const z = player.z - TOADSTOOLS_AT.z;
    const away = Math.hypot(x, z);
    this.group.visible = away < DRAWN_WITHIN && this.build();
    if (!this.group.visible) return;
    this.time.value = seconds;
    const under = capAt(CAPS, player.x, player.z);
    for (const cap of this.caps) this.move(cap, seconds, under?.id === cap.id);
    const down = under ? this.steps(under.id) / CAPS.most : 0;
    const goal = LIGHT.top + (LIGHT.bottom - LIGHT.top) * down;
    // In steps, as all light here goes.
    this.strength.value = Math.round(goal * 12) / 12;
    if (away < HEARD_WITHIN) this.talk(seconds);
    this.tell(under?.id, away);
  }

  private move(cap: Standing, seconds: number, isUnder: boolean): void {
    const steps = this.steps(cap.id);
    if (steps !== cap.steps) {
      const sinks = steps > cap.steps;
      cap.from = cap.steps;
      cap.steps = steps;
      cap.steppedAt = seconds;
      const [x, z] = [TOADSTOOLS_AT.x + cap.x, TOADSTOOLS_AT.z + cap.z];
      if (sinks) this.options.sound('capSinks', x, z);
      // On the way up it goes by quicker: every other one is heard.
      else if (steps % 2 === 0) this.options.sound('capRises', x, z);
      if (isUnder || sinks) this.options.ripple(x + 1.2, z + 1.4);
    }
    const share = Math.min(1, (seconds - cap.steppedAt) / SETTLES);
    const eased = share * share * (3 - 2 * share);
    const down = cap.from + (cap.steps - cap.from) * eased;
    cap.object.position.y = CAPS.rest - down * CAPS.step;
    const squash = share < 1 ? Math.sin(share * Math.PI) * SQUASH : 0;
    cap.object.scale.y = 1 - squash;
  }

  /** Says so as the player's cap comes to another water, and not again while it stays in it. */
  private tell(under: string | undefined, away: number): void {
    if (away > HEARD_WITHIN) {
      this.water = undefined;
      return;
    }
    const steps = under ? this.steps(under) : 0;
    const water = CAPS.waters.filter(({ from }) => steps >= from).at(-1);
    if (!water || water.habitat === this.water) return;
    const isNews = this.water !== undefined;
    this.water = water.habitat;
    // Off a cap, or up again, there is nothing to say.
    if (isNews && water.from > 0) this.options.say(water.words, 4);
  }

  private talk(seconds: number): void {
    const { sound } = this.options;
    const speaks = (index: number): void => {
      const toad = TOADS[index % TOADS.length] ?? TOADS[0];
      sound('toadLow', TOADSTOOLS_AT.x + toad.x, TOADSTOOLS_AT.z + toad.z);
    };
    if (this.answersAt !== undefined && seconds >= this.answersAt) {
      this.answersAt = undefined;
      if (this.talks % 3 === 0) sound('toadHigh', TOADSTOOLS_AT.x + 4.4, TOADSTOOLS_AT.z + 15);
      else speaks(this.talks + 1);
    }
    if (seconds < this.talksAt) return;
    this.talks += 1;
    speaks(this.talks);
    this.answersAt = seconds + TALK.answers;
    this.talksAt = seconds + TALK.least + ((this.talks * 5) % TALK.more);
  }
}
