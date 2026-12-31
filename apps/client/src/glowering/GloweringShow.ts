import {
  type ChainId,
  type GloweringRules,
  INSIDE_ROOMS,
  inRoom,
  type LightChain,
} from '@fishly/content';
import {
  type ChainLit,
  chainNow,
  type GloweringMessage,
  type GloweringProblem,
  type GloweringRequest,
  insideAt,
  stoneBy,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { GloweringEffect } from '../audio/gloweringRecipes';
import type { Sparks } from '../effects/Sparks';
import type { LineUse } from '../lines/LineShow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { CaveLife } from './CaveLife';
import { LitWater } from './LitWater';

const CAVES = 'inside-glowering';
const OUTSIDE = 'islet-glowering';
/** From this near what happens at a stone is heard and said. */
const NEAR = 60;
/** Seconds that a petal, or the slab of the last door, takes to open. */
const OPENS = 1.8;
const PETALS = 6;
/** How far the slab sinks. */
const DEEP = 5.6;
/** Beams of light that a chain has at the most: one for each of its stones, and one to the door. */
const MOST = 13;
const HELD = 0.55;

const colours = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
/** The light of the three kinds of stone. */
const LIGHT = [
  colours('glowRosePale', 'glowRose', 'glowRoseDeep'),
  colours('glowIcePale', 'glowIce', 'glowIceDeep'),
  colours('glowAmberPale', 'glowAmber', 'glowAmberDeep'),
];
/** The order of the spikes that a crystal of one's own is put together from, as `SPIKES` in `place_glowering_things.py`. */
const SPIKES = ['rose', 'amber', 'lime', 'ice', 'violet'];
const CLEAR = 5;

const PROBLEMS: Readonly<Record<GloweringProblem, string>> = {
  away: 'Stand nearer to it.',
  fishing: 'Not with a line out.',
  empty: 'There is nothing of yours in the bed yet.',
  fed: 'It has had its light for today.',
  young: 'It is still growing. One cannot hurry it.',
  had: 'You have one in the bed already.',
  plenty: 'Your hall is full. It will wait here for you.',
};
const hours = (ms: number): string => {
  const left = Math.max(1, Math.ceil(ms / 60_000));
  return left >= 60 ? `${Math.floor(left / 60)} h ${left % 60} min` : `${left} min`;
};

export interface GloweringShowOptions {
  rules: GloweringRules;
  models: ModelLibrary;
  sparks: Sparks;
  isCalm: () => boolean;
  /** How high the floor is at a spot of a cave. */
  floorAt: (x: number, z: number) => number;
  /** Whether water that one can fish in lies at a spot. */
  isWater: (x: number, z: number) => boolean;
  /** Whether somebody could stand there. */
  isFree?: (x: number, z: number) => boolean;
  /** Starts a ring on the water. */
  ring: (x: number, z: number) => void;
  ask: (request: GloweringRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: GloweringEffect, x: number, z: number, note?: number) => void;
  /** What the player has done once and for good. */
  hasFound: (id: string) => boolean;
  stopFishing: () => void;
}

interface ChainShown {
  chain: LightChain;
  lit: ChainLit;
  open: number;
  /** How far its door has gone open, 0 to 1. */
  share: number;
  group: THREE.Group;
  stones: THREE.Group[];
  door: THREE.Group;
  beams: THREE.InstancedMesh;
  /** How far the light has come along each beam, by what it goes from and to. */
  grown: Map<string, number>;
}

/**
 * What players do and see in the caverns under Glowering, as the page has it: chains of light, the
 * crystal that is one's own, the ladder and the cage, water that lights up, and what lives there.
 */
export class GloweringShow {
  readonly group = new THREE.Group();
  private readonly chains: ChainShown[];
  private readonly own = new THREE.Group();
  private readonly ladder = new THREE.Group();
  private readonly hatch = new THREE.Group();
  private readonly life: CaveLife;
  private readonly water: LitWater;
  private isBuilt = false;
  private hasHatch = false;
  private offset: number | undefined;
  private crystal: Extract<GloweringMessage, { type: 'own' }>['crystal'] = null;
  private toldAt = 0;
  /** The caverns this player has been in, for the chart of them. */
  seen: readonly string[] = [];
  private choice = 0;
  private shownOwn = '';
  private player = { x: Number.POSITIVE_INFINITY, z: 0 };
  private readonly at = new THREE.Vector3();
  private readonly to = new THREE.Vector3();
  private readonly turn = new THREE.Quaternion();
  private readonly size = new THREE.Vector3();
  private readonly place = new THREE.Matrix4();
  private readonly tint = new THREE.Color();

  constructor(private readonly options: GloweringShowOptions) {
    this.group.name = 'glowering';
    this.life = new CaveLife(options);
    this.water = new LitWater(options);
    this.chains = options.rules.chains.map((chain) => {
      const beams = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5),
        new THREE.MeshBasicNodeMaterial({ fog: false }),
        MOST,
      );
      beams.frustumCulled = false;
      beams.count = 0;
      const group = new THREE.Group();
      const door = new THREE.Group();
      group.add(beams, door);
      this.group.add(group);
      return {
        chain,
        lit: {},
        open: 0,
        share: 0,
        group,
        stones: [],
        door,
        beams,
        grown: new Map(),
      };
    });
    this.group.add(this.own, this.ladder, this.hatch, this.life.group, this.water.group);
  }

  private get clock(): number {
    return performance.now() / 1000 + (this.offset ?? 0);
  }

  /** The chains whose door stands open, for the doors of the insides. */
  get open(): ChainId[] {
    if (this.offset === undefined) return [];
    return this.chains.flatMap(({ chain, open }) => (open > this.clock ? [chain.id] : []));
  }

  private isNear({ x, z }: { x: number; z: number }, reach = NEAR): boolean {
    return Math.hypot(this.player.x - x, this.player.z - z) < reach;
  }

  // ------------------------------------------------------------ what the room says

  hear(message: GloweringMessage): void {
    const { say, play } = this.options;
    if (message.type === 'refused') {
      say(PROBLEMS[message.problem], 4);
      return;
    }
    if (message.type === 'took') {
      const { x, z } = this.options.rules.crystal.bed;
      play('crystalGrown', x, z);
      say('It comes out of the earth as if it had only waited to be asked. It is in your hall.', 7);
      return;
    }
    if (message.type === 'own') {
      const was = this.crystal;
      this.crystal = message.crystal;
      this.toldAt = performance.now();
      this.seen = message.seen;
      const { bed } = this.options.rules.crystal;
      const [before, now] = [was, message.crystal].map(
        (one) => one?.fed.filter((day) => day !== null).length ?? 0,
      );
      if (was && (now ?? 0) > (before ?? 0) && this.isNear(bed)) {
        play('crystalFed', bed.x, bed.z, this.choice);
        this.burst(bed.x, bed.z, this.choice);
      } else if (!was && message.crystal && this.isNear(bed, 8)) {
        play('crystalFed', bed.x, bed.z, 0);
        say('A splinter, no longer than a finger. It stands by itself already.', 5);
      }
      return;
    }
    const shown = this.chains.find(({ chain }) => chain.id === message.chain);
    if (!shown) return;
    const offset = message.clock - performance.now() / 1000;
    this.offset =
      this.offset === undefined || Math.abs(offset - this.offset) > 5
        ? offset
        : Math.max(offset, this.offset);
    const wasOpen = shown.open > this.clock;
    shown.lit = message.lit;
    shown.open = message.open ?? 0;
    const { chain } = shown;
    const stone = message.touched === undefined ? undefined : chain.stones[message.touched];
    if (stone && this.isNear(stone)) {
      const { links } = chainNow(chain, shown.lit, this.clock);
      const isLinked = links.some((link) => link.stone === message.touched);
      play(isLinked ? 'crystalLit' : 'crystalTouch', stone.x, stone.z, links.length);
      this.burst(stone.x, stone.z, stone.form, isLinked ? 14 : 6);
      if (!isLinked && this.isNear(stone, 4)) {
        say('It shines. No light has come to it yet, all the same.', 3);
      }
    }
    if (!wasOpen && shown.open > this.clock && this.isNear(chain.door)) {
      play(chain.id === 'last-door' ? 'rockOpens' : 'petalsOpen', chain.door.x, chain.door.z);
      say(
        chain.id === 'last-door'
          ? 'The light runs into the sun on the rock, and the rock lets go. It stays open for a while.'
          : 'The petals have felt it. There is a way down, for a while.',
        6,
      );
    }
  }

  clear(): void {
    this.offset = undefined;
    this.crystal = null;
    for (const shown of this.chains) {
      shown.lit = {};
      shown.open = 0;
    }
  }

  /** A ring on water that lights up: more of it for a cast. */
  splash(x: number, z: number): void {
    if (this.water.group.visible) this.water.splash(x, z);
  }

  private burst(x: number, z: number, form: number, count = 12): void {
    const { sparks, floorAt } = this.options;
    const ramp = LIGHT[form % LIGHT.length] ?? [];
    const y = floorAt(x, z) + 1.2;
    for (let i = sparks.howMany(count); i > 0; i--) {
      const a = Math.random() * Math.PI * 2;
      const out = 0.3 + Math.random() * 0.9;
      sparks.add({
        ...{ x, y, z, vx: Math.sin(a) * out, vy: 0.7 + Math.random(), vz: Math.cos(a) * out },
        ...{ life: 0.9 + Math.random() * 0.6, ramp, shapes: ['plus', 'dot'], gravity: -0.4 },
      });
    }
  }

  // ------------------------------------------------------------ what there is to do

  boardUse(x: number, z: number): (LineUse & { away: number }) | undefined {
    const { rules, ask, stopFishing } = this.options;
    for (const { chain, lit } of this.chains) {
      const stone = stoneBy(chain, { x, z });
      const spot = stone === undefined ? undefined : chain.stones[stone];
      if (stone === undefined || !spot || this.offset === undefined) continue;
      const left = (lit[stone] ?? 0) - this.clock;
      return {
        label: left > 0 ? `Touch it again ${Math.ceil(left)} s` : 'Touch the crystal',
        away: Math.hypot(spot.x - x, spot.z - z),
        use: () => {
          stopFishing();
          ask({ type: 'touch' });
        },
      };
    }
    const { bed, colours: kinds, days } = rules.crystal;
    const away = Math.hypot(bed.x - x, bed.z - z);
    if (away > bed.reach) return undefined;
    const own = this.crystal;
    if (!own) {
      return { label: 'Plant a splinter', away, use: () => ask({ type: 'plant' }) };
    }
    const next = own.next - (performance.now() - this.toldAt);
    if (own.day >= days)
      return { label: 'Take up your crystal', away, use: () => ask({ type: 'take' }) };
    if (own.fed[own.day]) {
      const label = next > 0 ? `Day ${own.day + 1} of ${days}, ${hours(next)}` : 'It has grown';
      return { label, away, use: () => ask({ type: next > 0 ? 'take' : 'plant' }) };
    }
    const kind = kinds[this.choice % kinds.length];
    return {
      label: `Day ${own.day + 1}: give it ${kind?.name.toLowerCase()}`,
      away,
      use: () => kind && ask({ type: 'feed', colour: kind.id }),
      also: {
        label: 'Another colour',
        use: () => {
          this.choice = (this.choice + 1) % kinds.length;
        },
      },
    };
  }

  // ------------------------------------------------------------ drawing

  update(
    delta: number,
    seconds: number,
    player: { x: number; y: number; z: number },
    yaw: number,
  ): void {
    this.player = player;
    const { models } = this.options;
    const room = insideAt(INSIDE_ROOMS, player.x, player.z)?.room.id;
    if (!this.hasHatch && models.holds(OUTSIDE)) this.buildOutside();
    const isIn = room?.startsWith('glow-') === true;
    for (const { group, chain } of this.chains) group.visible = chain.room === room;
    this.own.visible = room === 'glow-garden';
    this.ladder.visible = room === 'glow-shallows';
    this.life.group.visible = isIn;
    this.water.group.visible = isIn;
    if (this.hasHatch) this.showHatch();
    if (!room || !isIn) return;
    if (!this.isBuilt) {
      if (!models.holds(CAVES)) return;
      this.build();
    }
    for (const shown of this.chains) {
      if (shown.group.visible) this.drawChain(shown, delta, seconds);
    }
    if (this.own.visible) this.drawOwn();
    const isDown = this.options.hasFound('let-down-ladder');
    this.ladder.children.forEach((one, i) => {
      one.visible = (i === 1) === isDown;
    });
    this.life.update(room, delta, seconds, player, yaw);
    this.water.update(room, delta, seconds, player);
  }

  private build(): void {
    this.isBuilt = true;
    const { models, floorAt, rules } = this.options;
    for (const shown of this.chains) {
      const { chain, door } = shown;
      for (const { x, z, form } of chain.stones) {
        const lit = models.spawn('glow-stone-lit', form);
        lit.position.set(x, floorAt(x, z), z);
        lit.visible = false;
        shown.stones.push(lit);
        shown.group.add(lit);
      }
      const { x, z } = chain.door;
      door.position.set(x, floorAt(x, z), z);
      if (chain.id === 'last-door') door.add(models.spawn('last-leaf'));
      else {
        for (let i = 0; i < PETALS; i++) {
          const hinge = new THREE.Group();
          hinge.rotation.y = (i / PETALS) * Math.PI * 2;
          const petal = models.spawn('glow-petal', i % 2);
          petal.position.z = 1.55;
          hinge.add(petal);
          door.add(hinge);
        }
      }
    }
    const { bed } = rules.crystal;
    this.own.position.set(bed.x, floorAt(bed.x, bed.z) + 0.34, bed.z);
    const foot = inRoom('glow-shallows', -38, 17);
    this.ladder.position.set(foot.x, floorAt(foot.x + 3.6, foot.z), foot.z);
    this.ladder.rotation.y = Math.PI / 2;
    this.ladder.add(models.spawn('shallows-ladder-up'), models.spawn('shallows-ladder'));
    this.life.build();
  }

  private buildOutside(): void {
    this.hasHatch = true;
    const { models, rules } = this.options;
    this.hatch.position.set(rules.hatch.x, rules.hatch.y, rules.hatch.z);
    this.hatch.add(models.spawn('gl-hatch', 0), models.spawn('gl-hatch', 1));
  }

  private showHatch(): void {
    const isDown = this.options.hasFound('let-down-ladder');
    this.hatch.visible = this.isNear(this.hatch.position, 90);
    this.hatch.children.forEach((one, i) => {
      one.visible = (i === 1) === isDown;
    });
  }

  private drawChain(shown: ChainShown, delta: number, seconds: number): void {
    const { chain, beams, grown, door } = shown;
    const now = this.clock;
    shown.stones.forEach((stone, i) => {
      const left = (shown.lit[i] ?? 0) - now;
      stone.visible = left > 0;
      // It sinks into its foot as it goes out: one sees which will be the next.
      const share = Math.min(1, left / 5);
      const swell = 1 + 0.03 * Math.sin(seconds * 2 + i);
      stone.scale.set(swell, Math.max(0.12, Math.round(share * 10) / 10) * swell, swell);
    });
    const isOpen = shown.open > now;
    const { links, door: last } = chainNow(chain, shown.lit, now);
    const lines: { key: string; a?: Spot; b?: Spot; form: number }[] = links.map(
      ({ stone, from }) => ({
        key: `${from}>${stone}`,
        a: from < 0 ? chain.source : chain.stones[from],
        b: chain.stones[stone],
        form: chain.stones[stone]?.form ?? 0,
      }),
    );
    if (last !== undefined) {
      const form = chain.stones[last]?.form ?? 0;
      lines.push({ key: `${last}>door`, a: chain.stones[last], b: chain.door, form });
    }
    for (const key of grown.keys()) {
      if (!lines.some((one) => one.key === key)) grown.delete(key);
    }
    let count = 0;
    for (const { key, a, b, form } of lines) {
      if (!a || !b || count >= MOST) continue;
      const from = key.split('>')[0] ?? '';
      // Light goes on from a stone when it has got there.
      const isReached =
        from === '-1' ||
        lines.every((one) => !one.key.endsWith(`>${from}`) || (grown.get(one.key) ?? 0) >= 1);
      const share = Math.min(1, (grown.get(key) ?? 0) + (isReached ? delta / HELD : 0));
      grown.set(key, share);
      const { floorAt } = this.options;
      this.at.set(a.x, floorAt(a.x, a.z) + 1.35, a.z);
      this.to.set(b.x, floorAt(b.x, b.z) + 1.35, b.z).sub(this.at);
      const long = this.to.length();
      this.turn.setFromUnitVectors(FORWARD, this.to.normalize());
      const thick = 0.1 + 0.025 * Math.sin(seconds * 3 + count);
      this.size.set(thick, thick, Math.max(0.01, long * share));
      beams.setMatrixAt(count, this.place.compose(this.at, this.turn, this.size));
      beams.setColorAt(count, this.tint.copy(LIGHT[form]?.[0] ?? WHITE));
      count++;
    }
    beams.count = count;
    beams.instanceMatrix.needsUpdate = true;
    if (beams.instanceColor) beams.instanceColor.needsUpdate = true;

    shown.share = Math.max(0, Math.min(1, shown.share + ((isOpen ? 1 : -1) * delta) / OPENS));
    const steps = Math.round(shown.share * 18) / 18;
    if (chain.id === 'last-door') {
      const { x, z } = chain.door;
      door.position.y = this.options.floorAt(x, z) - steps * DEEP;
    } else {
      for (const hinge of door.children) {
        const petal = hinge.children[0];
        if (petal) petal.rotation.x = -steps * 2.1;
      }
    }
  }

  /** The crystal of this player: a spike for every day, the last of them as tall as the day is old. */
  private drawOwn(): void {
    const { models, rules } = this.options;
    const own = this.crystal;
    const key = own ? `${own.day}:${own.fed.join()}` : '';
    if (key === this.shownOwn) return;
    this.shownOwn = key;
    this.own.clear();
    if (!own) return;
    for (let day = 0; day <= Math.min(own.day, rules.crystal.days - 1); day++) {
      const colour = own.fed[day];
      const spike = models.spawn('own-spike', colour ? SPIKES.indexOf(colour) : CLEAR);
      const age = own.day - day + (colour ? 0.6 : 0.2);
      const a = day * 2.4;
      const out = day === 0 ? 0 : 0.2;
      spike.position.set(Math.sin(a) * out, 0, Math.cos(a) * out);
      spike.rotation.set(Math.cos(a) * out * 1.6, 0, -Math.sin(a) * out * 1.6);
      const high = (0.35 + 0.3 * age) * (day === 0 ? 1.25 : 0.9);
      spike.scale.set(0.6 + age * 0.12, high, 0.6 + age * 0.12);
      this.own.add(spike);
    }
  }
}
interface Spot {
  x: number;
  z: number;
}
const FORWARD = new THREE.Vector3(0, 0, 1);
const WHITE = new THREE.Color(0xffffff);
