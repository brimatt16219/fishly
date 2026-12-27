import type { ChoirRules, Place, SongPool, Voice } from '@fishly/content';
import { ISLETS } from '@fishly/content/lanternquay';
import {
  type ChoirMessage,
  type HeldWater,
  isFullIn,
  levelIn,
  loudest,
  type SongNow,
  songAt,
  songPoolAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ChoirEffect } from '../audio/choirRecipes';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import type { LampSpot } from '../sky/lamps';
import { moveLava } from '../water/level';
import { buildPools } from '../water/Pools';

const PACKS = ['inside-choir', 'islet-sunken-choir'] as const;
const PIXEL = 1 / 16;
/** Water that is no higher over its floor than this is not drawn. */
const FILM = 0.05;
/** How far a boat stands over the floor in its cradle. */
const CRADLE = 0.55;
/** Bubbles of gold a second out of the pool whose voice is the loudest. */
const NOTES = 7;
/** Motes a second over a lamp that was just lit again, and wisps over one that has just gone out. */
const MOTES = 5;
const WISPS = 2;
/** Seconds between two bubbles by the chain. */
const CHAIN_EVERY = 0.5;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const GOLD = ramp('sparkWhite', 'choirGoldPale', 'choirGold');
const SMOKE = ramp('choirFoam', 'choirShallow');
const FOAM = ramp('sparkWhite', 'choirFoam', 'choirShallow');

const VOICE_WORDS: Readonly<Record<Voice, string>> = {
  treble: 'The trebles sing loudest now. One stroke: that is their pool.',
  alto: 'The altos sing loudest now. Two strokes: that is their pool.',
  tenor: 'The tenors sing loudest now. Three strokes: that is their pool.',
  bass: 'The basses sing loudest now. Four strokes: that is their pool.',
};

export interface CityEvents {
  say: (words: string, lasts?: number) => void;
  playAt: (effect: ChoirEffect, x: number, z: number, size?: number) => void;
  play: (effect: ChoirEffect | 'special') => void;
  /** Asks the room to light the lamp that is out. */
  light: () => void;
  /** Whatever has the water of a room in its hand now. */
  held: () => HeldWater | undefined;
  /** The share of the singers that have fallen silent. */
  hush: () => number;
  /** Whether the player has done a quest as far as this many steps. */
  hasDone: (quest: string, steps: number) => boolean;
}

export interface CityFrame {
  delta: number;
  hour: number;
  player: THREE.Vector3;
  /** The room of the city that the player is in, if they are in one. */
  room: string | undefined;
}

/** Below everything, until it is to shine. */
const lampAt = (x: number, z: number) =>
  Object.assign(new THREE.Vector3(x, -50, z), { color: 0xffd880 });

interface Quarter {
  id: string;
  where: string;
  x: number;
  y: number;
  z: number;
  light: ReturnType<typeof lampAt>;
  out?: THREE.Object3D;
  lit?: THREE.Object3D;
}

interface Moving {
  pool: SongPool;
  /** Its surface, once it is built. */
  mesh?: THREE.Object3D;
  level: number;
  mid: { x: number; z: number };
}

const middle = (outline: SongPool['outline']): { x: number; z: number } => ({
  x: outline.reduce((sum, [x]) => sum + x, 0) / outline.length,
  z: outline.reduce((sum, [, z]) => sum + z, 0) / outline.length,
});

/**
 * The drowned city below the Sunken Choir, as far as it moves: the water that goes from one
 * side to the other with the song, the voice that is the loudest, the boats that stand
 * dripping in the Dry Dock, and the chain in the Rose Room. The song follows from the hour
 * alone (`packages/shared/src/choir.ts`), so nothing of it is heard from the room.
 */
export class CityShow {
  readonly group = new THREE.Group();
  /** The light that lies over the loudest pool. */
  readonly lamps: readonly LampSpot[];
  private readonly glow = lampAt(0, 0);
  /** The lamps that somebody put out: out, and lit, for whoever has lit them. */
  private readonly quarters: Quarter[];
  private readonly moving: readonly Moving[];
  private readonly boats: THREE.Object3D[] = [];
  private chain: THREE.Object3D | undefined;
  private kinds: readonly string[] = [];
  /** The lamp that the draught has put out, and the one that was lit again, as the room says. */
  private draught: { out?: string; warm?: string } = {};
  /** Which one the player has been told of. */
  private toldOf: string | undefined;
  private lampDue = 0;
  private isBuilt = false;
  private room: string | undefined;
  private song: SongNow['song'] | undefined;
  private voice: Voice | undefined;
  private due = 0;
  private chainDue = 0;

  constructor(
    private readonly rules: ChoirRules,
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
    private readonly events: CityEvents,
  ) {
    this.group.name = 'choir-city';
    this.group.visible = false;
    this.quarters = rules.quarters.lamps.map(({ id, x, y, z, where }) => ({
      id,
      x,
      y,
      z,
      where,
      light: lampAt(x, z),
    }));
    this.lamps = [this.glow, ...this.quarters.map(({ light }) => light)];
    this.moving = rules.song.pools.map((pool) => ({
      pool,
      level: pool.y,
      mid: middle(pool.outline),
    }));
    // Whatever lies in one of them goes up and down with it.
    moveLava((_, x, z) => {
      const pool = this.group.visible ? songPoolAt(rules, x, z) : undefined;
      return pool && this.moving.find((one) => one.pool === pool)?.level;
    });
  }

  /** The boats that came down last, by their kind. */
  cradles(kinds: readonly string[]): void {
    this.kinds = kinds;
    this.fillCradles();
  }

  hear(message: Extract<ChoirMessage, { type: 'draught' | 'relit' }>): void {
    const { words } = this.rules.quarters.draught;
    if (message.type === 'draught') {
      this.draught = message;
      if (message.out !== this.toldOf) this.toldOf = undefined;
      return;
    }
    this.events.play('special');
    const coins = message.coins.toLocaleString('en');
    this.events.say(`${words.lit} ${coins} coins, ${message.xp} XP.`, 7);
  }

  /** The lamp that is out and that the player once lit: for anybody else it has been dark all along. */
  private get gone(): Quarter | undefined {
    const { quest } = this.rules.quarters;
    const at = this.quarters.findIndex(({ id }) => id === this.draught.out);
    return at >= 0 && this.events.hasDone(quest, 2 * at + 2) ? this.quarters[at] : undefined;
  }

  /** What the player may do at a lamp that is out. */
  get use(): { label: string; places: readonly Place[]; use: () => void } {
    const { reach } = this.rules.quarters.draught;
    const places = (): readonly Place[] => {
      const { gone } = this;
      return gone && this.room === this.rules.quarters.room
        ? [{ area: this.rules.area, x: gone.x, z: gone.z, reach: reach - 0.6 }]
        : [];
    };
    return {
      label: 'Light the lamp',
      get places() {
        return places();
      },
      use: () => this.events.light(),
    };
  }

  /** Why a line will not lie at a spot just now, or nothing. */
  refuses(x: number, z: number, hour: number): string | undefined {
    const pool = songPoolAt(this.rules, x, z);
    if (!pool || isFullIn(songAt(this.rules, hour), pool, this.events.held())) return undefined;
    return this.rules.song.words.dry;
  }

  update(frame: CityFrame): void {
    const { hour, room } = frame;
    this.group.visible = room !== undefined;
    if (room === undefined) {
      this.room = undefined;
      this.song = undefined;
      this.glow.y = -50;
      for (const { light } of this.quarters) light.y = -50;
      return;
    }
    this.build();
    this.burn(frame);
    const now = songAt(this.rules, hour);
    this.flow(now);
    this.sing(frame, now);
    this.shine(frame, now);
    this.climb(frame);
    this.room = room;
  }

  /** The five lamps of the Streets: the step that lights one follows on the one that says why. */
  private burn({ delta, room }: CityFrame): void {
    const { quest, draught, room: streets } = this.rules.quarters;
    const { gone, events } = this;
    if (gone && room === streets && this.toldOf !== gone.id) {
      this.toldOf = gone.id;
      events.playAt('choirBreath', gone.x, gone.z);
      events.say(draught.words.out.replace('{where}', gone.where), 7);
    }
    const warm = this.quarters.find(({ id }) => id === this.draught.warm);
    for (const [one, colors, a] of [
      [warm, GOLD, MOTES],
      [gone, SMOKE, WISPS],
    ] as const) {
      if (!one || room !== streets) continue;
      this.lampDue += this.sparks.howMany(a) * delta;
      for (; this.lampDue >= 1; this.lampDue--) {
        this.sparks.add({
          x: one.x + (Math.random() - 0.5) * 0.7,
          y: one.y + 2.6,
          z: one.z + (Math.random() - 0.5) * 0.7,
          vy: 0.8,
          life: 1.8,
          ramp: colors,
          shapes: ['dot', 'ring'],
        });
      }
    }
    this.quarters.forEach(({ y, light, out, lit }, i) => {
      const burns = events.hasDone(quest, 2 * i + 2) && gone !== this.quarters[i];
      if (out) out.visible = !burns;
      if (lit) lit.visible = burns;
      light.y = burns ? y + 2.8 : -50;
    });
  }

  /** The water, a pixel at a time and slower at either end. */
  private flow(now: SongNow): void {
    const held = this.events.held();
    for (const one of this.moving) {
      const { pool, mesh } = one;
      const share = levelIn(now, pool, held);
      const eased = share * share * (3 - 2 * share);
      const low = pool.floor - PIXEL;
      one.level = Math.round((low + (pool.y - low) * eased) / PIXEL) * PIXEL;
      if (!mesh) continue;
      mesh.position.y = one.level - pool.y;
      mesh.visible = one.level > pool.floor + FILM;
    }
  }

  /** What is told of the song: that it changes, and whose voice is the loudest. */
  private sing({ player, room }: CityFrame, now: SongNow): void {
    const { events } = this;
    const voice = loudest(this.rules, now);
    if (events.held()?.room === room) {
      // Here the water does not go with the song, and nobody hears one over that bell.
      if (this.song !== undefined && this.song !== now.song) {
        events.say('Out in the city the song changes. In here Clamorne has the water.', 6);
      }
    } else if (this.song !== undefined && this.song !== now.song) {
      events.play('choirBreath');
      for (const { pool, mid } of this.moving) {
        if (pool.room === room) events.playAt('waterMoves', mid.x, mid.z);
      }
      events.say(
        now.song === 'low'
          ? 'The high song ends, and the whole city breathes in. The water moves to the low voices.'
          : 'The low song ends, and the whole city breathes in. The water moves to the high voices.',
        6,
      );
    } else if (room === 'choir-nave' && voice && (this.room !== room || this.voice !== voice)) {
      events.playAt('choirSings', player.x, player.z, 0.7 * (1 - 0.8 * events.hush()));
      events.say(VOICE_WORDS[voice], 5);
    }
    this.song = now.song;
    this.voice = voice;
  }

  /** Gold comes up out of the pool of the loudest voice. */
  private shine({ delta, room }: CityFrame, now: SongNow): void {
    const loud = this.moving.find(({ pool }) => pool.voice && pool.voice === this.voice);
    if (!loud || room !== loud.pool.room || !isFullIn(now, loud.pool, this.events.held())) {
      this.glow.y = -50;
      return;
    }
    const { mid, level, pool } = loud;
    this.glow.set(mid.x, level + 1.4, mid.z);
    const xs = pool.outline.map(([x]) => x);
    const zs = pool.outline.map(([, z]) => z);
    const [left, right] = [Math.min(...xs) + 1, Math.max(...xs) - 1];
    const [back, front] = [Math.min(...zs) + 1, Math.max(...zs) - 1];
    for (this.due += this.sparks.howMany(NOTES) * delta; this.due >= 1; this.due--) {
      this.sparks.add({
        x: left + Math.random() * (right - left),
        y: level,
        z: back + Math.random() * (front - back),
        vy: 0.7 + Math.random() * 0.5,
        life: 1.6 + Math.random(),
        ramp: GOLD,
        shapes: ['dot', 'plus', 'dot'],
      });
    }
  }

  /** The chain that hangs from somewhere above, for whoever has given the Choir its note back. */
  private climb({ delta }: CityFrame): void {
    const { chain } = this;
    if (!chain) return;
    const { x, z, quest, steps } = this.rules.chain;
    chain.visible = this.events.hasDone(quest, steps);
    if (!chain.visible) return;
    for (this.chainDue += delta; this.chainDue >= CHAIN_EVERY; this.chainDue -= CHAIN_EVERY) {
      this.sparks.add({
        x: x + (Math.random() - 0.5) * 0.8,
        y: 0.8,
        z: z + (Math.random() - 0.5) * 0.8,
        vy: 1.1,
        life: 2.2,
        ramp: FOAM,
        shapes: ['dot', 'ring'],
      });
    }
  }

  /** Puts up what moves, once its models are here. */
  private build(): void {
    if (this.isBuilt || !PACKS.every((pack) => this.models.holds(pack))) return;
    this.isBuilt = true;
    for (const one of this.moving) {
      const [first] = one.pool.outline;
      const own = ISLETS.find(({ id }) => id === one.pool.room)?.pools ?? [];
      const steps = buildPools(
        own.filter(
          ({ outline }) => outline[0]?.[0] === first?.[0] && outline[0]?.[1] === first?.[1],
        ),
        [],
      );
      let step = steps.next();
      while (!step.done) step = steps.next();
      one.mesh = step.value;
      this.group.add(step.value);
    }
    const { x, z } = this.rules.chain;
    this.chain = this.models.spawn('choir-chain');
    this.chain.position.set(x, 0, z);
    this.group.add(this.chain);
    for (const one of this.quarters) {
      one.out = this.models.spawn('choir-lamp-out');
      one.lit = this.models.spawn('choir-lamp-lit');
      for (const thing of [one.out, one.lit]) thing.position.set(one.x, one.y, one.z);
      this.group.add(one.out, one.lit);
    }
    this.fillCradles();
  }

  /** The boats that came down lately, and old hulls for as long as there are too few. */
  private fillCradles(): void {
    if (!this.isBuilt) return;
    for (const old of this.boats.splice(0)) old.removeFromParent();
    const all = [...this.kinds, ...this.rules.wrecks];
    this.rules.cradles.forEach(({ x, z, turn }, i) => {
      const kind = all[i];
      if (!kind) return;
      const boat = this.models.spawn(`boat-${kind}`);
      boat.position.set(x, 1 + CRADLE, z);
      boat.rotation.y = (turn * Math.PI) / 180;
      // What stands in a hall this low is no taller than it.
      boat.scale.setScalar(0.72);
      this.boats.push(boat);
      this.group.add(boat);
    });
  }
}
