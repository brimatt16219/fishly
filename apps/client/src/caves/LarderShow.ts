import { CAVES, RODS, SEA } from '@fishly/content';
import {
  type CaveDeeds,
  type CaveMessage,
  type CaveRequest,
  iceLeft,
  nextWarm,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { ToonMaterial } from '../render/toon';
import type { LampSpot } from '../sky/lamps';
import type { CaveUse } from './CaveShow';

const { larder: LARDER } = CAVES;
const PACK = `inside-${LARDER.room}`;
/** The floor of the larder, and how high the hand of the rod is over it. */
const FLOOR = 1;
const HAND = 0.62;
/** How high the light of the ember hangs. It grows with every hand's breadth of ice that goes. */
const EMBER = 0xffa458;
/** One sees the rod through the ice, which is blended over it, the same everywhere. */
const CLEAR = 0.52;
/** Where one reads the slate, from the block. */
const SLATE = { x: -2, z: 1.7, reach: 1.4 } as const;
/** The bow of the boat as it looks out of the ice over the crevasse, round the middle of the Reach (`places/frostspireReach/shin.ts`). */
const BOW = { model: 'bow-in-ice', pack: 'islet-frostspire-reach-shin', x: 3.4, y: 0.9, z: 43.4 };
const REACH = SEA.places.find(({ id }) => id === 'frostspire-reach') ?? { x: 0, z: 0 };
const BOW_WITHIN = 90;
/** How long the last word stays in the goal line. */
const LAST_WORD = 6;

export interface LarderOptions {
  models: ModelLibrary;
  sparks: Sparks;
  play: (effect: Effect) => void;
  playAt: (effect: Effect, x: number, z: number) => void;
  say: (words: string) => void;
  read: (title: string, lines: readonly string[]) => void;
  ask: (request: CaveRequest) => void;
  /** What the giant of Emberjaw dreams for this player, by the word for it. */
  dream: () => string | undefined;
}

export interface LarderFrame {
  seconds: number;
  /** The room the player is in, by its id. */
  room: string | undefined;
  player: { x: number; y: number; z: number };
  deeds: CaveDeeds;
}

/** The rod in the ice, as it stands for the player at this page, and the warm things that they bring to it. */
export class LarderShow {
  readonly group = new THREE.Group();
  private readonly inside = new THREE.Group();
  private readonly blocks: THREE.Object3D[] = [];
  private readonly things: THREE.Object3D[] = [];
  private rod: THREE.Object3D | undefined;
  private bow: THREE.Object3D | undefined;
  private readonly ice = new ToonMaterial({
    vertexColors: true,
    transparent: true,
    opacity: CLEAR,
    depthWrite: false,
  });
  private readonly lamp: LampSpot = Object.assign(
    new THREE.Vector3(LARDER.block.x + 0.7, FLOOR + 1.4, LARDER.block.z + 0.9),
    { color: EMBER },
  );
  private readonly drops = [0xffffff, 0xb8dcea, 0x6a7fe0].map((one) => new THREE.Color(one));
  private readonly embers = [0xffffff, 0xffd8a0, EMBER, 0x9c3c28].map(
    (one) => new THREE.Color(one),
  );
  private deeds: CaveDeeds | undefined;
  private room: string | undefined;
  private seconds = 0;
  private held: { thing: string; done: number; of: number; hands: number } | undefined;
  private last: { words: string; until: number } | undefined;
  private nextSpark = 0;

  constructor(private readonly options: LarderOptions) {
    this.group.name = 'ice larder';
    this.inside.position.set(LARDER.block.x, FLOOR, LARDER.block.z);
    this.group.add(this.inside);
  }

  hear(message: CaveMessage): void {
    const { options } = this;
    if (message.type === 'took') {
      const thing = LARDER.things.find(({ id }) => id === message.thing);
      if (!thing) return;
      options.play('pickUp');
      options.say(thing.takes);
    } else if (message.type === 'thaw') {
      const was = this.held;
      const { thing, done, of, hands } = message;
      this.held = hands > 0 ? { thing, done, of, hands } : undefined;
      if (this.held && this.held.done > (was?.done ?? 0)) {
        options.playAt('iceTicks', LARDER.block.x, LARDER.block.z);
      }
    } else if (message.type === 'rod') {
      const name = RODS.find(({ id }) => id === message.rod)?.name ?? 'rod';
      this.burst(this.embers, 22);
      options.play('pickUp');
      options.read(name, [...LARDER.lines, `You take ${message.xp.toLocaleString('en')} XP.`]);
    }
  }

  left(): void {
    this.held = undefined;
    this.last = undefined;
  }

  /** What has been done here changed. */
  private changed(before: CaveDeeds, now: CaveDeeds): void {
    if (this.room !== LARDER.room || now.thawed.length <= before.thawed.length) return;
    const left = iceLeft(CAVES, now);
    this.options.playAt('iceGives', LARDER.block.x, LARDER.block.z);
    this.burst(this.drops, 20);
    this.last = {
      words:
        left > 0
          ? `A hand's breadth goes. ${now.thawed.length}/${LARDER.things.length}`
          : 'The ice is gone. Take the rod.',
      until: this.seconds + LAST_WORD * (left > 0 ? 1 : 2),
    };
  }

  /** What the slate says: all seven, and which are done. */
  private get slate(): string[] {
    const { warm = [], thawed = [] } = this.deeds ?? {};
    return [
      'Something warm, if you please. Seven kinds, a hand each. You may keep them.',
      ...LARDER.things.map(({ id, hint }) => {
        const mark = thawed.includes(id) ? 'Done' : warm.includes(id) ? 'With you' : 'To find';
        return `${mark} - ${hint}`;
      }),
    ];
  }

  get uses(): CaveUse[] {
    const { deeds, options } = this;
    if (!deeds) return [];
    const { ask } = options;
    if (this.room !== LARDER.room) return this.toTake(deeds);
    const { block } = LARDER;
    const read = (): void => options.read('The slate', this.slate);
    const slate: CaveUse = {
      label: 'Read the slate',
      x: block.x + SLATE.x,
      z: block.z + SLATE.z,
      reach: SLATE.reach,
      use: read,
    };
    if (deeds.rod) return [slate];
    const at = (label: string, use: () => void): CaveUse => ({ label, ...block, use });
    if (iceLeft(CAVES, deeds) <= 0) {
      return [slate, at('Take the rod', () => ask({ type: 'rod' }))];
    }
    if (this.held) return [slate, at('Step back', () => ask({ type: 'thaw', on: false }))];
    const next = nextWarm(CAVES, deeds);
    return [
      slate,
      next
        ? at(`Hold out your ${next.name}`, () => ask({ type: 'thaw', on: true }))
        : at('Look into the ice', read),
    ];
  }

  /** The warm things that lie about the world, for whoever has seen what they are for. */
  private toTake({ opened, warm }: CaveDeeds): CaveUse[] {
    if (!opened.includes(LARDER.door)) return [];
    const dream = this.options.dream();
    return LARDER.things
      .filter((thing) => !warm.includes(thing.id) && (!thing.dream || thing.dream === dream))
      .map(({ id, label, x, z, reach }) => ({
        label,
        x,
        z,
        reach,
        use: () => this.options.ask({ type: 'warm', thing: id }),
      }));
  }

  get goal(): string | undefined {
    const { held, last } = this;
    if (held) {
      const name = LARDER.things.find(({ id }) => id === held.thing)?.name ?? 'hand';
      const share = `Your ${name}: ${Math.min(held.done, held.of)}/${held.of}.`;
      return held.hands > 1
        ? `${share} Twice as quick with company.`
        : `${share} Two would be twice as quick.`;
    }
    return last && this.seconds < last.until ? last.words : undefined;
  }

  get lamps(): readonly LampSpot[] {
    return this.room === LARDER.room && this.deeds?.rod !== true ? [this.lamp] : [];
  }

  update({ seconds, room, player, deeds }: LarderFrame): void {
    this.seconds = seconds;
    this.room = room;
    if (this.deeds && this.deeds !== deeds) this.changed(this.deeds, deeds);
    this.deeds = deeds;
    this.showBow(player, deeds);
    const isHere = room === LARDER.room;
    this.inside.visible = isHere && this.build();
    if (!this.inside.visible) return;
    const gone = Math.min(this.blocks.length - 1, deeds.thawed.length);
    this.blocks.forEach((block, i) => {
      block.visible = i === gone;
    });
    if (this.rod) this.rod.visible = !deeds.rod;
    this.showThing(player);
    if (seconds < this.nextSpark) return;
    this.nextSpark = seconds + (this.held ? 0.22 : 0.9);
    if (this.held) this.drip();
    else if (!deeds.rod) this.glint();
  }

  private build(): boolean {
    if (this.blocks.length > 0) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    this.inside.add(models.spawn('larder-foot'));
    for (let i = 0; i <= LARDER.things.length; i++) {
      const block = models.spawn('larder-block', i);
      block.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return;
        part.material = this.ice;
        part.castShadow = false;
        part.renderOrder = 3;
      });
      this.blocks.push(block);
      this.inside.add(block);
    }
    this.rod = models.spawn(LARDER.rod);
    // A rod runs along +z from the hand: here it stands on its butt.
    this.rod.rotation.x = -Math.PI / 2;
    this.rod.position.y = HAND;
    this.inside.add(this.rod);
    LARDER.things.forEach((_, i) => {
      const thing = models.spawn('warm-thing', i);
      this.things.push(thing);
      this.group.add(thing);
    });
    return true;
  }

  /** What the player holds out, between them and the ice. */
  private showThing(player: LarderFrame['player']): void {
    const at = LARDER.things.findIndex(({ id }) => id === this.held?.thing);
    this.things.forEach((thing, i) => {
      thing.visible = i === at;
      if (i !== at) return;
      const [dx, dz] = [LARDER.block.x - player.x, LARDER.block.z - player.z];
      const away = Math.hypot(dx, dz) || 1;
      const bob = Math.round(Math.sin(this.seconds * 2.4) * 1.4) / 16;
      thing.position.set(
        player.x + (dx / away) * 0.55,
        FLOOR + 1.05 + bob,
        player.z + (dz / away) * 0.55,
      );
    });
  }

  private showBow(player: LarderFrame['player'], { freed }: CaveDeeds): void {
    const [x, z] = [REACH.x + BOW.x, REACH.z + BOW.z];
    const isNear = Math.hypot(player.x - x, player.z - z) < BOW_WITHIN;
    if (isNear && !this.bow && this.options.models.holds(BOW.pack)) {
      this.bow = this.options.models.spawn(BOW.model);
      this.bow.position.set(x, BOW.y, z);
      this.group.add(this.bow);
    }
    if (this.bow) this.bow.visible = isNear && !freed.includes(LARDER.piece);
  }

  private drip(): void {
    const a = Math.random() * Math.PI * 2;
    this.options.sparks.add({
      x: LARDER.block.x + Math.cos(a) * 0.9,
      y: FLOOR + 0.6 + Math.random() * 1.2,
      z: LARDER.block.z + Math.sin(a) * 0.9,
      vx: 0,
      vy: -1.1,
      vz: 0,
      life: 8 * SPARK_STEP,
      ramp: this.drops,
      shapes: ['dot'],
    });
  }

  private glint(): void {
    this.options.sparks.add({
      x: LARDER.block.x + (Math.random() - 0.5) * 0.4,
      y: FLOOR + 0.7,
      z: LARDER.block.z + 0.3,
      vx: 0,
      vy: 0.5,
      vz: 0,
      life: 12 * SPARK_STEP,
      ramp: this.embers,
      shapes: ['dot'],
    });
  }

  private burst(ramp: THREE.Color[], count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      this.options.sparks.add({
        x: LARDER.block.x + Math.cos(a) * 0.8,
        y: FLOOR + 0.6 + (i % 5) * 0.35,
        z: LARDER.block.z + Math.sin(a) * 0.8,
        vx: Math.cos(a) * 1.1,
        vy: 0.7 + (i % 3) * 0.4,
        vz: Math.sin(a) * 1.1,
        life: 11 * SPARK_STEP,
        ramp,
        shapes: ['plus', 'dot'],
      });
    }
  }
}
