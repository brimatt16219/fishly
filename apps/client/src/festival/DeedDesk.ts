import type { DoorsDeed, Festival, KnocksDeed, PassDeed } from '@fishly/content';
import {
  type DeedDay,
  type FestivalMessage,
  type FestivalNow,
  type FestivalRequest,
  nextSeat,
  whyNotDo,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ComfortUse } from '../comforts/ComfortDesk';
import type { ModelLibrary } from '../models/ModelLibrary';
import { giftWords, knockWords } from './words';

export interface DeedDeskOptions {
  models: ModelLibrary;
  ask: (request: FestivalRequest) => void;
  say: (words: string, lasts?: number) => void;
  /** The same for what is done in the page of the doors, if it is open. */
  tell: (words: string) => void;
  play: (effect: 'doorKnock' | 'latch' | 'pickUp' | 'haul') => void;
  ground: (x: number, z: number) => number | undefined;
  /** Opens the page with the doors of a cupboard. */
  openDoors: () => void;
}

/** Seconds from one knock behind a door to the next, and before the first. */
const BETWEEN = 0.55;
/** Seconds without another knock of the player's after which they have answered. */
const PAUSE = 1.5;
/** The most of a frame that counts towards it: a page that stood still has not been waited for. */
const LONGEST = 0.1;
/** Seconds that words from behind a door stay. */
const LONG = 6;
/** How high over the ground of the next guest the salt hangs, and how far it goes up and down. */
const OVER_HEAD = 2.1;
const SWAY = 0.12;

/** A door knocked at: it knocks back first, and then waits for an answer. */
interface Knocking {
  door: string;
  /** Knocks still to be heard from behind it. */
  toCome: number;
  heard: number;
  /** Seconds until the next is heard. */
  wait: number;
  /** The player's own, once it has fallen silent. */
  answered: number;
  /** Seconds since the last of those. */
  quiet: number;
  sent: boolean;
}

/**
 * What there is to do at one festival and at no other, at this page (task 5.124.2): the
 * cupboard of twenty-four doors, the doors that knock back, and the salt. The room decides
 * all of it (`apps/server/src/room/FestivalDeeds.ts`). Every knock is written as well as
 * heard, so that nobody needs sound for it.
 */
export class DeedDesk {
  readonly group = new THREE.Group();
  /** What is done of it, as last heard. Nothing until the room has told. */
  done: readonly string[] | undefined;
  private knocking: Knocking | undefined;
  /** What stands or hangs there because of what was done, and what it was drawn for. */
  private shown: { key: string; models: THREE.Object3D[] } | undefined;
  private salt: { model: THREE.Object3D; y: number } | undefined;

  constructor(private readonly options: DeedDeskOptions) {
    this.group.name = 'festival deed';
  }

  /** Another festival, or none: nothing of the last one is left. */
  clear(): void {
    this.done = undefined;
    this.knocking = undefined;
    this.unshow();
  }

  // ------------------------------------------------------------ what the room says

  hear(message: FestivalMessage, festival: Festival | undefined): void {
    const { deed } = festival ?? {};
    const { say, play, tell } = this.options;
    if (message.type === 'deed') this.done = message.done;
    else if (message.type === 'knocked') {
      this.knocking = {
        ...{ door: message.door, toCome: message.times, heard: 0, wait: BETWEEN * 1.6 },
        ...{ answered: 0, quiet: 0, sent: false },
      };
    } else if (message.type === 'refused') {
      if (this.knocking?.sent) this.knocking = undefined;
    } else if (message.type === 'did' && deed) {
      this.knocking = undefined;
      const spots = deed.kind === 'pass' ? deed.seats : deed.doors;
      const says = spots.find(({ id }) => id === message.id)?.says ?? '';
      const brought = message.bait ? ` ${giftWords(0, message.bait).join('')} for you.` : '';
      play(deed.kind === 'pass' ? (message.bait ? 'haul' : 'pickUp') : 'latch');
      // The page of the doors shows what was behind it.
      if (deed.kind === 'doors') tell(brought.trim());
      else say(`${deed.kind === 'pass' ? `"${says}"` : says}${brought}`, LONG);
    }
  }

  // ------------------------------------------------------------ what there is to do

  use(x: number, z: number, festival: Festival | undefined): ComfortUse | undefined {
    const { deed } = festival ?? {};
    if (!deed || !this.done) return undefined;
    if (deed.kind === 'doors') return this.useDoors(deed, x, z);
    return deed.kind === 'knocks' ? this.useKnocks(deed, x, z) : this.usePass(deed, x, z);
  }

  private useDoors(deed: DoorsDeed, x: number, z: number): ComfortUse | undefined {
    const away = Math.hypot(deed.x - x, deed.z - z);
    if (away > deed.reach) return undefined;
    return { label: deed.name, away, places: [], use: this.options.openDoors };
  }

  private useKnocks(deed: KnocksDeed, x: number, z: number): ComfortUse | undefined {
    const near = deed.doors.find((door) => Math.hypot(door.x - x, door.z - z) <= deed.reach);
    if (!near) {
      // Whoever walks off has not answered.
      this.knocking = undefined;
      return undefined;
    }
    const away = Math.hypot(near.x - x, near.z - z);
    const { knocking } = this;
    if (knocking?.door === near.id && !knocking.sent) {
      if (knocking.toCome > 0) return { label: 'Listen', away, places: [], use: () => undefined };
      return { label: 'Knock back', away, places: [], use: () => this.answer(knocking) };
    }
    if (knocking?.sent || this.done?.includes(near.id)) return undefined;
    return {
      ...{ label: 'Knock', away, places: [] },
      use: () => {
        this.options.play('doorKnock');
        this.options.ask({ type: 'do', id: near.id });
      },
    };
  }

  private answer(knocking: Knocking): void {
    knocking.answered++;
    knocking.quiet = 0;
    this.options.play('doorKnock');
    this.options.say(`You: ${knockWords(knocking.answered)}`, PAUSE + 1);
  }

  private usePass(deed: PassDeed, x: number, z: number): ComfortUse | undefined {
    const next = nextSeat(deed, this.done ?? []);
    if (!next) return undefined;
    const away = Math.hypot(next.x - x, next.z - z);
    if (away > deed.reach) return undefined;
    return {
      ...{ label: this.done?.length === 0 ? deed.take : deed.give, away, places: [] },
      use: () => this.options.ask({ type: 'do', id: next.id }),
    };
  }

  /** Why a door of the cupboard stays shut, for the page with all of them. */
  static whyShut(
    deed: DoorsDeed,
    done: readonly string[],
    id: string,
    when: Pick<DeedDay, 'day'>,
  ): ReturnType<typeof whyNotDo> {
    return whyNotDo(deed, done, id, when);
  }

  // ------------------------------------------------------------ what there is to see

  /** Call every frame. `isDressed`: the models of the festival are here. */
  update(seconds: number, dt: number, now: FestivalNow | undefined, isDressed: boolean): void {
    this.listen(Math.min(dt, LONGEST));
    const deed = now?.festival.deed;
    if (!deed || !isDressed || !this.done) return;
    if (deed.kind === 'doors') this.showDoors(deed, this.done);
    else if (deed.kind === 'pass') this.showSalt(deed, this.done, seconds);
  }

  private listen(dt: number): void {
    const { knocking } = this;
    if (!knocking || knocking.sent) return;
    const { play, say, ask } = this.options;
    if (knocking.toCome > 0) {
      knocking.wait -= dt;
      if (knocking.wait > 0) return;
      knocking.wait = BETWEEN;
      knocking.toCome--;
      knocking.heard++;
      play('doorKnock');
      say(`From behind it: ${knockWords(knocking.heard)}`, LONG);
      return;
    }
    if (knocking.answered === 0) return;
    knocking.quiet += dt;
    if (knocking.quiet < PAUSE) return;
    knocking.sent = true;
    ask({ type: 'do', id: knocking.door, times: knocking.answered });
  }

  private showDoors(deed: DoorsDeed, done: readonly string[]): void {
    const key = done.join(' ');
    if (this.shown?.key === key) return;
    this.unshow();
    const models = deed.doors
      .filter(({ id }) => done.includes(id))
      .map(({ at }) => {
        const model = this.options.models.spawn(deed.model);
        model.position.set(deed.x + at.x, deed.y + at.y, deed.z + at.z);
        return model;
      });
    if (models.length > 0) this.group.add(...models);
    this.shown = { key, models };
  }

  /** The salt hangs over whoever is to have it next, so that nobody has to know a stoker by sight. */
  private showSalt(deed: PassDeed, done: readonly string[], seconds: number): void {
    const next = nextSeat(deed, done);
    const key = next?.id ?? '';
    if (this.shown?.key !== key) {
      const y = next && this.options.ground(next.x, next.z);
      if (next && y === undefined) return;
      this.unshow();
      this.shown = { key, models: [] };
      if (next && y !== undefined) {
        const model = this.options.models.spawn(deed.model);
        model.position.set(next.x, y + OVER_HEAD, next.z);
        this.salt = { model, y: y + OVER_HEAD };
        this.shown.models.push(model);
        this.group.add(model);
      }
    }
    if (this.salt) this.salt.model.position.y = this.salt.y + Math.sin(seconds * 2.4) * SWAY;
  }

  private unshow(): void {
    if (this.shown) this.group.remove(...this.shown.models);
    this.shown = undefined;
    this.salt = undefined;
  }
}
