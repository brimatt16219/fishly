import { SEA_EVENTS } from '@fishly/content';
import { jokeOf, type MidwayMessage, type MidwayRequest, type SeaEventsView } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { WorksEffect } from '../audio/worksRecipes';
import { findBurst } from '../effects/bursts';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';
import {
  eventRows,
  type News,
  newsSince,
  nightGoal,
  paidWords,
  readTable,
  tinyGoal,
} from './seaEvents';

const { night, cake, tiny, joke } = SEA_EVENTS;
const PACK = 'festival';
const DRAWN_WITHIN = SEEN_FAR + 10;
/** From so near, in metres, the line over the game tells of the cake or the festival. */
const TOLD_WITHIN = { cake: 14, tiny: 32 } as const;
/** Seconds that a piece of news stays, and that the next one waits after it. */
const NEWS = { stays: 7, rests: 1 } as const;
/** Small lights come up out of the water this near the player, one every so many seconds at the first step. */
const LIGHTS = { near: 11, every: 0.7, life: 2.6, top: 26 } as const;
/** The top of the cake's table, and how high over a head a part is carried, in metres. */
const TABLE_TOP = 0.76;
const OVER_HEAD = 2.05;
const CAKES = 5;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
const GLIMMER = ramp('lantern', 'sparkWhite', 'lampYellow', 'reedGlow');

type Point = { x: number; y: number; z: number };

export interface SeaEventsOptions {
  models: ModelLibrary;
  rest: (name: RestEffect | WorksEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
  /** The height of the ground there, or nothing over water. */
  groundAt: (x: number, z: number) => number | undefined;
  sparks: Sparks;
  /** The fish that would go into the cake, with these kinds in it. */
  spare: (inIt: readonly string[]) => { id: string; name: string } | undefined;
  /** Whether something may be said to them now that can wait: nothing on the line, no window open. */
  isFree: () => boolean;
  me: () => string | undefined;
  /** Where somebody's feet are, while this page sees them. */
  feetOf: (id: string) => Point | undefined;
}

/**
 * What a whole sea shares now and then (task 5.108), as the page shows it: the small lights over
 * the water, the cake on its table, the pole of a tiny festival and the parts of the one that fell
 * over. How far each is only the room says. News waits until there is no fish on the line.
 */
export class SeaEventsShow {
  readonly group = new THREE.Group();
  private view: SeaEventsView | undefined;
  /** How far the room's clock is ahead of the page's, in milliseconds. */
  private ahead = 0;
  private news: News[] = [];
  private quietUntil = 0;
  private seconds = 0;
  private lightDue = 0;
  private readonly at = { x: 0, z: 0 };
  private readonly shown = new Map<string, { key: string; model: THREE.Object3D }>();

  constructor(private readonly options: SeaEventsOptions) {
    this.group.name = 'sea-events';
  }

  // ------------------------------------------------------------ what the room says

  /** False if it is about something else. */
  hear(message: MidwayMessage): boolean {
    if (message.type === 'event-paid') {
      // Before anything else that waits: it is the player's own.
      this.news.unshift({
        words: paidWords(message.of, message.coins, message.xp),
        on: () => true,
      });
      return true;
    }
    if (message.type === 'beside') {
      this.news.push({
        words: `You fish beside ${message.name}. While you both land some: 5% more XP.`,
        on: () => true,
      });
      return true;
    }
    if (message.type !== 'sea-events') return false;
    const before = this.view;
    this.view = message;
    this.ahead = message.now - Date.now();
    this.news.push(...newsSince(before, message));
    this.sounds(before, message);
    return true;
  }

  private sounds(before: SeaEventsView | undefined, after: SeaEventsView): void {
    const { rest, sparks } = this.options;
    const [was, is] = [before?.night, after.night];
    if (was && is && is.slot === was.slot && is.step > was.step) {
      rest('crystalRing', this.at.x, this.at.z, is.step + 2);
      // All of them at once, as the last step is done.
      if (is.step >= night.steps) for (let i = 0; i < LIGHTS.top; i++) this.throwLight();
    }
    const { table } = cake;
    const [had, has] = [before?.cake, after.cake];
    if (had && has && had.slot === has.slot && has.kinds.length > had.kinds.length) {
      rest(has.done ? 'crystalRing' : 'dough', table.x, table.z);
      if (has.done) findBurst(sparks, table.x, this.heightAt(table) + 1.6, table.z);
    }
    const [first, now] = [before?.tiny, after.tiny];
    const pole = tiny.festivals.find(({ id }) => id === now?.id)?.pole;
    if (!first || !now || !pole || first.slot !== now.slot || now.lit <= first.lit) return;
    if (now.lit <= tiny.lamps) rest('wickLit', pole.x, pole.z);
    if (now.lit === tiny.lamps) findBurst(sparks, pole.x, this.heightAt(pole) + 2.6, pole.z);
  }

  clear(): void {
    this.view = undefined;
    this.news = [];
  }

  // ------------------------------------------------------------ what the page asks

  /** What is on now. One whose end has come is over, also before the room has said so. */
  private get now(): SeaEventsView | undefined {
    const { view } = this;
    if (!view) return undefined;
    const now = Date.now() + this.ahead;
    const { cake: baking, tiny: fair, joke: called, night: lights } = view;
    return {
      now,
      ...(lights && { night: lights }),
      ...(baking && now < baking.ends && { cake: baking }),
      ...(fair && now < fair.ends && { tiny: fair }),
      ...(called && now < called.ends && { joke: called }),
    };
  }

  get rows(): { name: string; words: string }[] {
    return eventRows(this.now, Date.now() + this.ahead);
  }

  private away({ x, z }: { x: number; z: number }): number {
    return Math.hypot(x - this.at.x, z - this.at.z);
  }

  private get carried(): string | undefined {
    const fair = this.now?.tiny;
    const at = fair?.parts?.findIndex(({ by }) => by !== undefined && by === this.options.me());
    if (!fair || at === undefined || at < 0) return undefined;
    return tiny.festivals.find(({ id }) => id === fair.id)?.broken?.parts[at]?.name;
  }

  /** What the line over the game says where the player is. */
  get goal(): string | undefined {
    const { now, carried } = this;
    if (carried) return `Take ${carried} to the pole on the south beach`;
    if (now?.cake && !now.cake.done && this.away(cake.table) <= TOLD_WITHIN.cake) {
      return `The cake: ${now.cake.kinds.length} of ${cake.needs} different fish`;
    }
    const pole = tiny.festivals.find(({ id }) => id === now?.tiny?.id)?.pole;
    return now?.tiny && pole && this.away(pole) <= TOLD_WITHIN.tiny
      ? tinyGoal(now.tiny)
      : undefined;
  }

  /** What it says where nothing else has anything to say. */
  get quietGoal(): string | undefined {
    const lights = this.now?.night;
    return lights && nightGoal(lights);
  }

  /** How large everybody is drawn. */
  get size(): number {
    return jokeOf(joke, this.now?.joke?.id)?.size ?? 1;
  }

  /** What a fish that was just landed has to say. */
  opinion(): string | undefined {
    const { says } = jokeOf(joke, this.now?.joke?.id) ?? {};
    return says?.[Math.floor(Math.random() * says.length)];
  }

  /** What there is to do where the player stands. */
  use(x: number, z: number): TrapUse | undefined {
    const from = (at: { x: number; z: number }) => Math.hypot(at.x - x, at.z - z);
    return this.useCake(from(cake.table)) ?? this.useTiny(from);
  }

  private useCake(away: number): TrapUse | undefined {
    const { say, ask, stopFishing, spare } = this.options;
    if (!this.view || away > cake.table.reach) return undefined;
    const { now } = this;
    const baking = now?.cake;
    if (baking?.done && !baking.had) {
      return { label: 'Have a slice', away, use: () => ask({ type: 'slice' }) };
    }
    const fish = baking && !baking.done ? spare(baking.kinds) : undefined;
    if (!fish) return { label: 'Look at the table', away, use: () => say(readTable(now), 9) };
    return {
      label: `Put in the ${fish.name}`,
      away,
      use: () => {
        stopFishing();
        ask({ type: 'bake', item: fish.id });
      },
    };
  }

  private useTiny(from: (at: { x: number; z: number }) => number): TrapUse | undefined {
    const { say, ask } = this.options;
    const fair = this.now?.tiny;
    const festival = tiny.festivals.find(({ id }) => id === fair?.id);
    if (!fair || !festival) return undefined;
    const { carried } = this;
    const away = from(festival.pole);
    const mend = () => ask({ type: 'mend' });
    if (carried && away <= tiny.reach) return { label: `Put ${carried} back`, away, use: mend };
    if (!carried) {
      for (const [i, part] of (fair.parts ?? []).entries()) {
        if (part.x === undefined || part.z === undefined) continue;
        const near = from({ x: part.x, z: part.z });
        const name = festival.broken?.parts[i]?.name;
        if (near <= tiny.reach) return { label: `Pick up ${name}`, away: near, use: mend };
      }
    }
    if (away > tiny.reach) return undefined;
    const words = fair.parts ? festival.broken?.finds : `${festival.name}. ${festival.comes}`;
    return { label: 'Read the pole', away, use: () => say(words ?? '', 7) };
  }

  /** Where the lamps of a festival shine from. */
  get lamps(): readonly THREE.Vector3[] {
    const fair = this.now?.tiny;
    const pole = tiny.festivals.find(({ id }) => id === fair?.id)?.pole;
    if (!pole || !fair || fair.parts || fair.lit <= 0 || !this.shown.get('pole')) return [];
    return [new THREE.Vector3(pole.x, this.heightAt(pole) + 2.4, pole.z)];
  }

  /** How it all stands, for tests and for looking at it. */
  get state() {
    return { ...this.now, waiting: this.news.map(({ words }) => words) };
  }

  // ------------------------------------------------------------ a frame

  update(seconds: number, player: THREE.Vector3): void {
    this.seconds = seconds;
    this.at.x = player.x;
    this.at.z = player.z;
    this.tellNews();
    const { now } = this;
    const { models } = this.options;
    if ((now?.cake || now?.tiny) && !models.holds(PACK)) {
      models.fetch(PACK);
      return;
    }
    this.drawCake(now?.cake);
    this.drawTiny(now?.tiny);
    this.drawLights(now?.night?.step ?? 0);
  }

  private tellNews(): void {
    if (this.news.length === 0 || this.seconds < this.quietUntil || !this.options.isFree()) return;
    const { view } = this;
    const next = this.news.shift();
    if (!next || !view || !next.on(view)) return;
    this.options.say(next.words, NEWS.stays);
    this.quietUntil = this.seconds + NEWS.stays + NEWS.rests;
  }

  private heightAt({ x, z }: { x: number; z: number }): number {
    return this.options.groundAt(x, z) ?? 0;
  }

  /** One copy of a model under a name of its own, or none. */
  private put(name: string, model: string, variant: number, at: Point | undefined): void {
    const { models } = this.options;
    const key = `${model}/${variant}`;
    const old = this.shown.get(name);
    if (old && (!at || old.key !== key)) {
      this.group.remove(old.model);
      this.shown.delete(name);
    }
    if (!at || !models.ready(model)) return;
    let one = this.shown.get(name);
    if (!one) {
      one = { key, model: models.spawn(model, variant) };
      this.shown.set(name, one);
      this.group.add(one.model);
    }
    one.model.position.set(at.x, at.y, at.z);
  }

  private seen(at: { x: number; z: number }, over = 0): Point | undefined {
    if (this.away(at) > DRAWN_WITHIN) return undefined;
    return { x: at.x, y: this.heightAt(at) + over, z: at.z };
  }

  private drawCake(baking: SeaEventsView['cake']): void {
    const share = (baking?.kinds.length ?? 0) / cake.needs;
    const step = baking?.done ? CAKES - 1 : Math.min(CAKES - 2, Math.ceil(share * (CAKES - 2)));
    this.put('cake', 'shared-cake', step, baking && this.seen(cake.table, TABLE_TOP));
  }

  private drawTiny(fair: SeaEventsView['tiny']): void {
    const festival = tiny.festivals.find(({ id }) => id === fair?.id);
    const isUp = fair !== undefined && fair.parts === undefined;
    const lamps = isUp ? 1 + Math.min(tiny.lamps, fair.lit) : 0;
    this.put('pole', 'tiny-pole', lamps, festival && this.seen(festival.pole));
    const count = festival?.broken?.parts.length ?? 0;
    for (let i = 0; i < Math.max(count, this.shown.size); i++) {
      const part = fair?.parts?.[i];
      let at: Point | undefined;
      if (part?.x !== undefined && part.z !== undefined) at = this.seen({ x: part.x, z: part.z });
      else if (part?.by !== undefined) {
        const feet = this.options.feetOf(part.by);
        at = feet && { x: feet.x, y: feet.y + OVER_HEAD * this.size, z: feet.z };
      }
      this.put(`part ${i}`, 'tiny-part', i, at);
    }
  }

  private drawLights(step: number): void {
    if (step <= 0) return;
    if (this.seconds < this.lightDue) return;
    this.lightDue = this.seconds + LIGHTS.every / step;
    this.throwLight();
  }

  /** One small light, up out of the water somewhere about the player. */
  private throwLight(): void {
    const { groundAt, sparks } = this.options;
    if (sparks.howMany(1) < 1) return;
    for (let tries = 0; tries < 4; tries++) {
      const turn = Math.random() * Math.PI * 2;
      const far = Math.sqrt(Math.random()) * LIGHTS.near;
      const [x, z] = [this.at.x + Math.sin(turn) * far, this.at.z + Math.cos(turn) * far];
      if (groundAt(x, z) !== undefined) continue;
      sparks.add({
        ...{ x, y: 0.1, z },
        vx: (Math.random() - 0.5) * 0.3,
        vy: 0.5 + Math.random() * 0.5,
        life: LIGHTS.life * (0.8 + Math.random() * 0.4),
        ramp: GLIMMER,
        shapes: ['dot', 'plus', 'plus', 'dot'],
      });
      return;
    }
  }
}
