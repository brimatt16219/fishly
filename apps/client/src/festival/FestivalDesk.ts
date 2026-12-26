import { type DailyRules, type Festival, type Placement, SEA } from '@fishly/content';
import {
  type DailyMessage,
  type DailyRequest,
  type FestivalMessage,
  type FestivalNow,
  type FestivalRequest,
  festivalAt,
  festivalNext,
  stageBuilt,
  type TogetherView,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ComfortUse } from '../comforts/ComfortDesk';
import { findBurst } from '../effects/bursts';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary, Placed } from '../models/ModelLibrary';
import {
  DAILY_PROBLEMS,
  FESTIVAL_PROBLEMS,
  giftWords,
  givenWords,
  STEP_WAITS,
  stepName,
} from './words';

type FestivalSound = 'special' | 'pickUp' | 'haul' | 'page' | 'coin';
export type TodayTab = 'gifts' | 'friend' | 'festival';

export interface FestivalDeskOptions {
  festivals: readonly Festival[];
  daily: DailyRules;
  models: ModelLibrary;
  sparks: Sparks;
  askFestival: (request: FestivalRequest) => void;
  askDaily: (request: DailyRequest) => void;
  say: (words: string, lasts?: number) => void;
  /** Says what came up with a fish, on its card. */
  brought: (words: string) => void;
  play: (effect: FestivalSound) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  ground: (x: number, z: number) => number | undefined;
  /** Whether another player stands so near a spot. */
  isBeside: (at: { x: number; z: number }, reach: number) => boolean;
  /** Whether something may be said to them now that can wait: nothing on the line, no window open. */
  isFree: () => boolean;
  level: () => number;
  /** Opens the window of the day. */
  open: (tab: TodayTab) => void;
  /** Something the open window shows has changed. */
  changed: () => void;
  /** What a refusal is told in, if the window is open. */
  answer: (words: string) => boolean;
}

/** The file its models are in, fetched only when a festival is on. */
const PACK = 'festival';
/** Seconds that a longer line stays. */
const LONG = 6;
/** Somebody this new is not told of the gift of the day: they have enough to look at. */
const TOLD_FROM = 3;
const DAY = 86_400_000;

/**
 * The festivals and the small things of a day at this page (tasks 5.53 and 5.81): the
 * dress laid over the town while one is on, what everybody builds, and what the room says
 * of gifts. Which festival is on follows from the calendar by the rule the room keeps
 * (`festivalAt`), read by the room's clock. The room decides all else
 * (`apps/server/src/room/Festivals.ts` and `Daily.ts`).
 */
export class FestivalDesk {
  readonly group = new THREE.Group();
  /** The lamps of the dress, for the lights there are. */
  lamps: readonly THREE.Vector3[] = [];
  /** The festival that is on. */
  now: FestivalNow | undefined;
  /** How what is built stands, as last heard, and since when. */
  together: TogetherView | undefined;
  private heardAt = 0;
  /** What of the day was had, as last heard. */
  gifts: Extract<DailyMessage, { type: 'gifts' }> | undefined;
  /** How far the room's clock is ahead of this page's, in milliseconds. Nothing until it has told. */
  private ahead: number | undefined;
  private nextLook = 0;
  private quietUntil = 0;
  private dress: Placed | undefined;
  private castle: { stage: number; model: THREE.Object3D } | undefined;
  /** What has been told already, so that it is told once. */
  private readonly told = new Set<string>();

  constructor(private readonly options: FestivalDeskOptions) {
    this.group.name = 'festival';
  }

  /** Milliseconds since 1970, by the room. */
  get clock(): number {
    return Date.now() + (this.ahead ?? 0);
  }

  get id(): string | undefined {
    return this.now?.festival.id;
  }

  /** The next one, and in how many days. */
  get next(): { festival: Festival; days: number } | undefined {
    return festivalNext(this.options.festivals, this.clock);
  }

  /** Seconds until the next gift of a day. */
  get untilTomorrow(): number {
    return Math.ceil((DAY - (this.clock % DAY)) / 1000);
  }

  /** Seconds that a finished one still stands. */
  get stands(): number {
    const { stands } = this.together ?? {};
    return stands === undefined
      ? 0
      : Math.max(0, stands - Math.floor((performance.now() - this.heardAt) / 1000));
  }

  isAtStall(x: number, z: number): boolean {
    const stall = this.now?.festival.stall;
    return stall !== undefined && Math.hypot(stall.x - x, stall.z - z) <= stall.reach;
  }

  // ------------------------------------------------------------ what the room says

  hearFestival(message: FestivalMessage): void {
    const { say, brought, play, announce, changed, sparks } = this.options;
    const { festival } = this.now ?? {};
    switch (message.type) {
      case 'time':
        this.ahead = message.now - Date.now();
        this.look();
        break;
      case 'together':
        this.together = message.view;
        this.heardAt = performance.now();
        break;
      case 'sand': {
        if (this.together) this.together = { ...this.together, mine: message.mine };
        const most = festival?.together.carries ?? 0;
        brought(
          message.mine >= most
            ? `Sand to build with: all you can carry`
            : `Sand to build with: ${message.mine} of ${most}`,
        );
        break;
      }
      case 'stood': {
        if (!festival) break;
        const { name, x, z } = festival.together;
        play('special');
        const y = this.options.ground(x, z) ?? 0;
        for (const side of [-1, 0, 1]) findBurst(sparks, x + side, y + 1.4, z);
        const { paid } = message;
        if (!paid) say(`${name} stands. Nobody knows what it is for.`, LONG);
        else {
          announce('It stands', name, [
            `${giftWords(0, paid.bait).join('')} for your help`,
            ...(paid.step
              ? [
                  `${stepName(paid.step as Parameters<typeof stepName>[0])}, for ${paid.day} days`,
                  STEP_WAITS[paid.step.kind as keyof typeof STEP_WAITS],
                ]
              : []),
          ]);
        }
        break;
      }
      case 'bought': {
        const ware = festival?.stall.wares.find(({ id }) => id === message.ware);
        play('coin');
        if (ware && ware.kind !== 'bait' && ware.kind !== 'relic' && ware.kind !== 'rod') {
          this.tell(
            `Yours: ${stepName({ kind: ware.kind, id: ware.id })}. ${STEP_WAITS[ware.kind]}.`,
          );
        }
        break;
      }
      case 'refused':
        this.tell(FESTIVAL_PROBLEMS[message.problem]);
    }
    changed();
  }

  hearDaily(message: DailyMessage): void {
    const { say, play, changed, daily } = this.options;
    switch (message.type) {
      case 'gifts':
        this.gifts = message;
        break;
      case 'took':
        play('haul');
        this.tell(`${listed(giftWords(message.coins, message.bait, message.parts))}, in your bag.`);
        break;
      case 'treated': {
        const spot = daily.treats.spots.find(({ id }) => id === message.spot);
        play('pickUp');
        say(`${spot?.says ?? ''} ${giftWords(0, message.bait).join('')} for you.`, LONG);
        break;
      }
      case 'gave':
        play('page');
        this.tell(
          `${message.name} has your ${givenWords(message.kind, message.what, message.count)}.`,
        );
        break;
      case 'given': {
        play('special');
        const what = givenWords(message.kind, message.what, message.count);
        say(`${message.name} has a present for you: ${what}. It is in your bag.`, LONG);
        break;
      }
      case 'refused':
        this.tell(DAILY_PROBLEMS[message.problem]);
    }
    changed();
  }

  /** In the window if it is open, and else over the game. */
  private tell(words: string): void {
    if (!this.options.answer(words)) this.options.say(words, LONG);
  }

  /** The connection is gone, and with it what the room had said. */
  left(): void {
    this.together = undefined;
    this.gifts = undefined;
  }

  // ------------------------------------------------------------ what there is to do

  /** What there is to do where the player stands. */
  use(x: number, z: number): ComfortUse | undefined {
    const { askDaily, askFestival, open, isBeside, daily } = this.options;
    const { stall, together } = this.now?.festival ?? {};
    const use = (label: string, away: number, press: () => void): ComfortUse => ({
      ...{ label, away, places: [] },
      use: press,
    });
    if (stall && this.isAtStall(x, z)) {
      return use(stall.name, Math.hypot(stall.x - x, stall.z - z), () => open('festival'));
    }
    if (together && this.together) {
      const away = Math.hypot(together.x - x, together.z - z);
      if (away <= together.reach) {
        const builds = this.together.mine > 0 && this.stands === 0;
        return builds
          ? use('Build with your sand', away, () => askFestival({ type: 'build' }))
          : use(together.name, away, () => open('festival'));
      }
    }
    if (!this.gifts || this.gifts.treated) return undefined;
    for (const spot of daily.treats.spots) {
      const at = this.spotAt(spot);
      const away = Math.hypot(at.x - x, at.z - z);
      if (away > daily.treats.reach || !isBeside(at, daily.treats.reach)) continue;
      return use('Something for two', away, () => askDaily({ type: 'treat', spot: spot.id }));
    }
    return undefined;
  }

  private spotAt(spot: DailyRules['treats']['spots'][number]): { x: number; z: number } {
    const place = SEA.places.find(({ id }) => id === spot.place);
    return { x: (place?.x ?? Number.NaN) + spot.x, z: (place?.z ?? Number.NaN) + spot.z };
  }

  // ------------------------------------------------------------ what there is to see

  /** Call every frame. */
  update(seconds: number): void {
    if (this.ahead === undefined) return;
    if (seconds >= this.nextLook) {
      this.nextLook = seconds + 1;
      this.look();
      this.news();
    }
    this.showDress();
    this.showCastle();
  }

  /** Whether one has begun or ended. */
  private look(): void {
    const before = this.id;
    this.now = festivalAt(this.options.festivals, this.clock);
    if (this.id === before) return;
    this.together = undefined;
    this.clear();
    if (before && !this.now) {
      this.told.clear();
      this.options.say('The beach is shut again. Somebody is counting the sand.', LONG);
      // Let it be read before anything else is told.
      this.quietUntil = performance.now() + LONG * 1000;
    }
    this.options.changed();
  }

  /** Tells the player what is new, once and when they are free to read it. */
  private news(): void {
    const { announce, say, play, isFree } = this.options;
    if (!isFree() || performance.now() < this.quietUntil) return;
    const once = (what: string): boolean => {
      if (this.told.has(what)) return false;
      this.told.add(what);
      return true;
    };
    const { now, next } = this;
    if (now && once(`on ${now.festival.id} ${now.year}`)) {
      play('special');
      announce(
        now.day === now.days ? 'Its last day' : 'A festival on Lanternquay',
        now.festival.name,
        [now.festival.line, 'Go down to the south beach'],
      );
      return;
    }
    if (!now && next && next.days <= next.festival.soon.days && once(`soon ${next.festival.id}`)) {
      const { soon, name } = next.festival;
      const when = next.days === 1 ? 'tomorrow' : `in ${next.days} days`;
      say(`${soon.line} ${name} begins ${when}.`, LONG);
      return;
    }
    this.tellGift(once);
  }

  private tellGift(once: (what: string) => boolean): void {
    const { gifts } = this;
    if (!gifts || gifts.today || (gifts.count === 0 && this.options.level() < TOLD_FROM)) return;
    if (!once(`gift ${Math.floor(this.clock / DAY)}`)) return;
    this.options.say('Something waits for you today. Press What now? in your quests.', LONG);
  }

  private showDress(): void {
    const { models } = this.options;
    const { festival } = this.now ?? {};
    if (!festival || this.dress) return;
    if (!models.holds(PACK)) {
      models.fetch(PACK);
      return;
    }
    this.dress = models.place(festival.dress as readonly Placement[]);
    this.dress.group.name = `dress ${festival.id}`;
    this.lamps = this.dress.lights;
    this.group.add(this.dress.group);
  }

  private showCastle(): void {
    const { models, ground, sparks } = this.options;
    const { together } = this.now?.festival ?? {};
    const view = this.together;
    if (!together || !view || !this.dress) return;
    const stage =
      view.stands === undefined
        ? stageBuilt(together, view.loads, view.needs)
        : together.stages - 1;
    if (this.castle?.stage === stage) return;
    const y = ground(together.x, together.z);
    if (y === undefined) return;
    if (this.castle) {
      this.group.remove(this.castle.model);
      if (stage > 0) findBurst(sparks, together.x, y + 0.6, together.z);
    }
    const model = models.spawn(together.model, stage);
    model.position.set(together.x, y, together.z);
    this.castle = { stage, model };
    this.group.add(model);
  }

  private clear(): void {
    if (this.dress) {
      this.group.remove(this.dress.group);
      // The shapes were joined for this alone. The materials are everybody's.
      this.dress.group.traverse((one) => {
        if (one instanceof THREE.Mesh) one.geometry.dispose();
      });
    }
    if (this.castle) this.group.remove(this.castle.model);
    this.dress = undefined;
    this.castle = undefined;
    this.lamps = [];
  }
}

const listed = (names: readonly string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
