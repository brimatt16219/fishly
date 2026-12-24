import { HOMES, type LostHome, type Stray } from '@fishly/content';
import { MOSS_LAMPS } from '@fishly/content/lanternquay';
import type { HomeMessage, HomeProblem, HomeRequest } from '@fishly/shared';
import { float, length, positionWorld, sin, uniform, vec2, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { bayerThreshold } from '../effects/dither';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { glows } from '../render/glow';
import { countWords } from './BellCount';
import { FEN_AT } from './look';
import { type Memory, Remembered } from './Remembered';
import type { Speaker } from './Voices';

const PACK = 'islet-mistmere-fen';
const PAST = 'islet-mistmere-fen-past';
const KINDS = ['man', 'woman', 'child', 'old'] as const satisfies readonly Stray['as'][];
/** How many of each kind may be about at once: the player's own, and those that walk with others. */
const OF_EACH = 4;
/** Metres they walk behind whoever holds their hand. */
const BEHIND = 0.95;
const PACE = 5.2;
const BOB = 0.035;
/** Seconds of the last word on somebody in the goal line. */
const LAST_WORD = 5;
/** The light lies this much over the still water, clear of its waves. */
const OVER = 0.32;
/** Beyond this from the Fen's middle nothing of it is drawn. */
const SHOWN_WITHIN = 110;
/** How clearly they are seen, of 1. */
const STRENGTH = 0.95;

const LOST_LINES: Readonly<Record<Stray['as'], readonly string[]>> = {
  man: [
    'Is this the way? It was the way this morning.',
    'All the roofs look the same in this light.',
  ],
  woman: [
    'I only went out for a lamp. Now I have a lamp, and no house.',
    'Would you walk with me?',
  ],
  child: ['I am not lost. The house is lost.', 'Will you hold my hand? Not because I am small.'],
  old: [
    'I have lived there seventy years. It will come to me.',
    'You have an honest face. Which way?',
  ],
};

const PROBLEMS: Record<HomeProblem, string> = {
  away: 'Go a little nearer.',
  gone: 'Nobody is there any more.',
  trading: 'Finish your trade first.',
};

export interface HomeShowOptions {
  models: ModelLibrary;
  sparks: Sparks;
  /** Where another player is now. */
  whereIs: (id: string) => { x: number; y: number; z: number } | undefined;
  play: (effect: Effect, options?: { note?: number }) => void;
  say: (words: string) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  ask: (request: HomeRequest) => void;
}

interface Walker {
  as: Stray['as'];
  /** Where whoever they follow has been, the newest first. */
  trail: THREE.Vector3[];
}

/**
 * The lost folk of Mistmere Fen, as the page shows them: the player's own, who
 * waits and then walks at their hand, those that walk with others, the light
 * of a house that somebody has come home to, and the lamps on the High Moss.
 */
export class HomeShow {
  readonly group = new THREE.Group();
  /** The houses somebody was seen home to, and the most in one ring. */
  houses: readonly string[] = [];
  best = 0;
  private readonly options: HomeShowOptions;
  private own: { stray: Stray; with: boolean; says?: string; tried: readonly string[] } | undefined;
  private readonly walkers = new Map<string, Walker>();
  private ownWalk: Walker | undefined;
  private figures: Remembered | undefined;
  private readonly lamps = new Map<string, THREE.Object3D>();
  private lit: { home: LostHome; until: number } | undefined;
  private readonly glow: THREE.Mesh;
  private readonly glowAt = uniform(new THREE.Vector2());
  private readonly glowing = uniform(0);
  private readonly time = uniform(0);
  private last: { words: string; until: number } | undefined;
  private seconds = 0;
  /** Whether the player is in the Fen, or in a room of it. */
  private near = false;
  private nextSpark = 0;
  private readonly ramp = [0xfff6d8, 0xffc860, 0xe08a3c].map((hex) => new THREE.Color(hex));

  constructor(options: HomeShowOptions) {
    this.options = options;
    this.group.name = 'homes';
    this.glow = this.buildGlow();
    this.group.add(this.glow);
  }

  hear(message: HomeMessage): void {
    const { options } = this;
    switch (message.type) {
      case 'lost':
      case 'with': {
        const stray = HOMES.strays.find(({ id }) => id === message.stray);
        if (!stray) return;
        if (message.type === 'lost') {
          this.own = { stray, with: false, tried: [] };
          this.ownWalk = undefined;
          return;
        }
        const wrong = message.tried.length > (this.own?.tried.length ?? 0);
        if (wrong) {
          options.play('rattle');
          options.say(`"No. This is not ours. ${message.says}"`);
        } else if (!this.own?.with) {
          options.play('pickUp');
        }
        this.own = { stray, with: true, says: message.says, tried: message.tried };
        this.ownWalk ??= { as: stray.as, trail: [] };
        return;
      }
      case 'home': {
        const home = HOMES.houses.find(({ house }) => house === message.house);
        this.own = undefined;
        this.ownWalk = undefined;
        if (!home) return;
        this.lit = { home, until: this.seconds + message.seconds };
        options.play('doorBell', { note: 4 });
        options.play('questStep');
        if (this.houses.includes(home.house)) options.say(`"${home.thanks}"`);
        else {
          options.announce('Home', home.name, [
            `"${home.thanks}"`,
            'A lamp burns for them on the High Moss',
          ]);
        }
        return;
      }
      case 'gone':
        if (message.wasWith) options.say('The bell is still, and there is nobody at your hand.');
        this.own = undefined;
        this.ownWalk = undefined;
        return;
      case 'homes':
        this.houses = message.houses;
        this.best = message.best;
        this.lightLamps();
        return;
      case 'walks':
        if (message.as) this.walkers.set(message.by, { as: message.as, trail: [] });
        else this.walkers.delete(message.by);
        return;
      case 'refused':
        options.say(PROBLEMS[message.problem]);
    }
  }

  /** The room is left: nothing of it is known any more. */
  left(): void {
    this.own = undefined;
    this.ownWalk = undefined;
    this.lit = undefined;
    this.walkers.clear();
    this.last = undefined;
  }

  /** Whose hand may be taken now, and at which doors one may knock with them. */
  get hand(): { x: number; z: number; reach: number } | undefined {
    const { own } = this;
    if (!own || own.with) return undefined;
    return { x: own.stray.x, z: own.stray.z, reach: HOMES.reach.hand };
  }
  get doors(): readonly LostHome[] {
    const { own } = this;
    return own?.with ? HOMES.houses.filter(({ house }) => !own.tried.includes(house)) : [];
  }

  take(): void {
    this.options.ask({ type: 'hand' });
  }
  knock(house: string): void {
    this.options.play('latch');
    this.options.ask({ type: 'knock', house });
  }

  /** What the goal line says, while there is something to say. */
  get goal(): string | undefined {
    const { own, lit, seconds } = this;
    if (!this.near) return undefined;
    if (own?.with) return 'Which house is theirs? Knock and see';
    if (own) return `Somebody is lost ${own.stray.where}`;
    if (lit) return `A window is lit. Cast into its light ${countWords(lit.until - seconds)}`;
    return this.last && seconds < this.last.until ? this.last.words : undefined;
  }

  /** Whether a house is being looked for: no arrow says which, and none points elsewhere meanwhile. */
  get seeks(): boolean {
    return this.near && this.own?.with === true;
  }

  /** Where that leads, for an arrow. Nobody points at a house. */
  get at(): THREE.Vector3 | undefined {
    const { own, lit } = this;
    if (!this.near) return undefined;
    if (own && !own.with) return this.arrow.set(own.stray.x, own.stray.y + 2.2, own.stray.z);
    if (!own && lit) return this.arrow.set(lit.home.light.x, 1.4, lit.home.light.z);
    return undefined;
  }
  private readonly arrow = new THREE.Vector3();

  /** What whoever is at the player's hand says of their house, on and off, and what the lost say before. */
  get speakers(): Speaker[] {
    const { own, ownWalk } = this;
    if (!own) return [];
    if (!own.with) return [{ ...own.stray, id: 200, lines: LOST_LINES[own.stray.as] }];
    const at = ownWalk?.trail.at(-1);
    if (!at || !own.says) return [];
    const lines = Array.from({ length: 30 }, (_, i) => (i % 4 < 2 ? (own.says ?? '') : ''));
    return [{ id: 201 + own.tried.length, x: at.x, y: at.y, z: at.z, lines }];
  }

  update(
    camera: THREE.Camera,
    seconds: number,
    player: { x: number; y: number; z: number },
    /** In a room of the Fen, where all of it is known and none of it seen. */
    inRoom: boolean,
  ): void {
    this.seconds = seconds;
    this.time.value = Math.floor(seconds / SPARK_STEP) * SPARK_STEP;
    if (this.lit && seconds >= this.lit.until) {
      this.lit = undefined;
      this.last = { words: 'The window has gone dark.', until: seconds + LAST_WORD };
    }
    const near = Math.hypot(player.x - FEN_AT.x, player.z - FEN_AT.z) < SHOWN_WITHIN;
    this.near = near || inRoom;
    this.group.visible = near && this.ready();
    if (!this.group.visible) return;
    this.shine(seconds);
    const { figures } = this;
    if (!figures) return;
    const used: Record<Stray['as'], number> = { man: 0, woman: 0, child: 0, old: 0 };
    const put = (as: Stray['as'], x: number, y: number, z: number, turn: number, i: number) => {
      const slot = used[as];
      if (slot >= OF_EACH) return;
      used[as] += 1;
      const index = KINDS.indexOf(as) * OF_EACH + slot;
      figures.move(index, x, y, z, turn);
      figures.set(index, 1, i < 0 ? 1.3 : 1);
    };
    const { own, ownWalk } = this;
    if (own && !own.with) {
      const { as, x, y, z, turn } = own.stray;
      // They look about for it, this way and that.
      const looks = Math.sin(seconds * 0.7) * 0.6;
      put(as, x, y, z, (turn * Math.PI) / 180 + looks, -1);
    }
    if (ownWalk) this.follow(ownWalk, player, seconds, put, -1);
    let i = 0;
    for (const [id, walker] of this.walkers) {
      const at = this.options.whereIs(id);
      if (at) this.follow(walker, at, seconds, put, i++);
    }
    for (const as of KINDS)
      for (let slot = used[as]; slot < OF_EACH; slot++)
        figures.set(KINDS.indexOf(as) * OF_EACH + slot, 0);
    figures.strength.value = STRENGTH;
    figures.update(camera, seconds);
  }

  /** Walks somebody along where the one before them has gone, a little way behind. */
  private follow(
    { as, trail }: Walker,
    to: { x: number; y: number; z: number },
    seconds: number,
    put: (as: Stray['as'], x: number, y: number, z: number, turn: number, i: number) => void,
    i: number,
  ): void {
    const [newest] = trail;
    const gone = newest ? Math.hypot(newest.x - to.x, newest.z - to.z) : Number.POSITIVE_INFINITY;
    // Put somewhere else, they are there with them.
    if (gone > 6) trail.length = 0;
    if (gone > 0.12) trail.unshift(new THREE.Vector3(to.x, to.y, to.z));
    let long = Math.hypot(to.x - (trail[0]?.x ?? to.x), to.z - (trail[0]?.z ?? to.z));
    let cut = trail.length;
    for (let k = 1; k < trail.length; k++) {
      const [a, b] = [trail[k - 1], trail[k]];
      if (!a || !b) break;
      long += Math.hypot(a.x - b.x, a.z - b.z);
      if (long >= BEHIND) {
        cut = k + 1;
        break;
      }
    }
    trail.length = cut;
    const at = trail.at(-1);
    if (!at) return;
    // Beside them at first, until there is a way to follow.
    const aside = long < 0.4 ? 0.7 : 0;
    const walks = gone > 0.02 && gone < 6;
    const step = walks ? Math.abs(Math.sin(seconds * PACE)) * BOB : 0;
    put(as, at.x + aside, at.y + step, at.z, Math.atan2(to.x - at.x - aside, to.z - at.z), i);
  }

  /** The light on the water before a house, and what drifts up from it. */
  private shine(seconds: number): void {
    const { lit } = this;
    this.glow.visible = lit !== undefined;
    if (!lit) return;
    const left = lit.until - seconds;
    const { x, z } = lit.home.light;
    this.glowAt.value.set(x, z);
    this.glow.position.set(x, OVER, z);
    // It goes out as a lamp does that is turned down.
    this.glowing.value = Math.min(1, Math.ceil(Math.max(0, left) / 4) / 4);
    if (seconds < this.nextSpark) return;
    this.nextSpark = seconds + 0.3;
    const turn = seconds * 1.3;
    const reach = HOMES.lit.within * 0.9;
    this.options.sparks.add({
      x: x + Math.cos(turn) * reach,
      y: OVER + 0.05,
      z: z + Math.sin(turn) * reach,
      vy: 0.25,
      life: 12 * SPARK_STEP,
      ramp: this.ramp,
      shapes: ['plus', 'dot'],
    });
  }

  private buildGlow(): THREE.Mesh {
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    const from = length(positionWorld.xz.sub(vec2(this.glowAt)));
    const breath = sin(this.time.mul(1.6)).mul(0.03);
    const share = float(1).sub(from.div(HOMES.lit.within));
    const light = vec3(1, 0.7, 0.3);
    material.colorNode = light;
    // Three steps of light, the last of them a thin ring as wide as it reaches.
    const cover = share
      .mul(3)
      .ceil()
      .div(3)
      .mul(0.52)
      .add(breath)
      .mul(this.glowing)
      .mul(share.greaterThan(0).select(float(1), float(0)));
    material.maskNode = cover.greaterThan(bayerThreshold());
    glows(material, light.mul(0.22));
    const plane = new THREE.PlaneGeometry(HOMES.lit.within * 2, HOMES.lit.within * 2);
    plane.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(plane, material);
    mesh.renderOrder = 3;
    mesh.visible = false;
    return mesh;
  }

  private ready(): boolean {
    if (this.figures) return true;
    const { models } = this.options;
    if (!models.holds(PACK) || !models.holds(PAST)) return false;
    this.figures = new Remembered(
      models,
      KINDS.flatMap((_, kind) =>
        Array.from(
          { length: OF_EACH },
          (): Memory => ({ model: 'ghost-villager', variant: kind, x: FEN_AT.x, z: FEN_AT.z }),
        ),
      ),
    );
    this.figures.stand.value = 1;
    this.group.add(this.figures.group);
    this.lightLamps();
    return true;
  }

  /** The lamps on the High Moss, one for each house that has somebody home. */
  private lightLamps(): void {
    if (!this.figures) return;
    for (const { house, x, y, z } of MOSS_LAMPS) {
      if (!this.houses.includes(house) || this.lamps.has(house)) continue;
      const lamp = this.options.models.spawn('moss-lamp', 1);
      lamp.position.set(FEN_AT.x + x, y + 0.004, FEN_AT.z + z);
      lamp.rotation.y = Math.PI / 4;
      lamp.scale.setScalar(1.015);
      this.lamps.set(house, lamp);
      this.group.add(lamp);
    }
  }
}
