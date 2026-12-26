import { type Boat, FISH, HUNTS, type Hunt, huntOfKind } from '@fishly/content';
import {
  type DepthRules,
  depthMark,
  depthMetres,
  depthOut,
  fromBody,
  fromShore,
  goneBy,
  guestStop,
  type HuntMessage,
  type HuntMood,
  type HuntRecord,
  type HuntRequest,
  holdsLines,
  liesAfloat,
  nudgedOff,
  type Pose,
  placeWords,
  type Sighting,
  untilRing,
  wayOf,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { HuntSound } from '../audio/huntRecipes';
import { BossLine, type LinePicture } from '../boss/BossLine';
import { Lowering } from '../boss/Lowering';
import type { SeaMark } from '../ui/SeaMarks';
import { AshFlight } from './AshFlight';
import { Bailiff } from './Bailiff';
import { Bergback } from './Bergback';
import type { Beast, BeastWorld, Sighted } from './beast';
import { EmptyRobes } from './EmptyRobes';
import { HouseThatLeft } from './HouseThatLeft';
import { HumBelow } from './HumBelow';
import { HuntHud } from './HuntHud';
import { type AtHand, hasRuleWork, pipsOf, ruleWords, workedWords } from './huntRules';
import { LongDrink } from './LongDrink';
import { LongLantern } from './LongLantern';
import { NobodysShip } from './NobodysShip';
import { OddGuest } from './OddGuest';
import { OldDouse } from './OldDouse';
import { OneOutside } from './OneOutside';
import { Quarrel } from './Quarrel';
import { SinkerTaker } from './SinkerTaker';
import { Slowburn } from './Slowburn';
import { SmallTug } from './SmallTug';
import { Stairgoer } from './Stairgoer';
import { StrayPoint } from './StrayPoint';
import type { HuntView } from './view';
import { WalkingLight } from './WalkingLight';
import { Yawnshell } from './Yawnshell';

/** Each hunt's own picture. A new one gets a line here. */
const BEASTS: Readonly<Record<string, new (world: BeastWorld) => Beast>> = {
  'long-lantern': LongLantern,
  yawnshell: Yawnshell,
  'hum-below': HumBelow,
  bailiff: Bailiff,
  'house-that-left': HouseThatLeft,
  slowburn: Slowburn,
  'long-drink': LongDrink,
  'walking-light': WalkingLight,
  'stray-point': StrayPoint,
  'old-douse': OldDouse,
  'odd-guest': OddGuest,
  'empty-robes': EmptyRobes,
  stairgoer: Stairgoer,
  'nobodys-ship': NobodysShip,
  'sinker-taker': SinkerTaker,
  'ash-flight': AshFlight,
  'the-quarrel': Quarrel,
  bergback: Bergback,
  'one-outside': OneOutside,
  'small-tug': SmallTug,
};
/** Whether a hunt can be drawn, for the tests: every one must be. */
export const hasBeast = (id: string): boolean => Object.hasOwn(BEASTS, id);

export interface HuntHooks extends Omit<BeastWorld, 'playAt'> {
  playAt: BeastWorld['playAt'];
  play: (sound: HuntSound | 'bossHooked' | 'bossSnap') => void;
  ask: (request: HuntRequest) => void;
  /** The player's rod: throws a line at a spot, brings it in. */
  throwLine: (x: number, z: number) => void;
  bringIn: () => void;
  say: (words: string, seconds?: number) => void;
  /** A line in chat for everybody who hears of it. */
  news: (words: string) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  /** What the rod in hand holds, in kilograms, and how far it throws. */
  strength: () => number;
  /** Whether lava takes it. */
  heatproof: () => boolean;
  casts: () => number;
  /** Whether the player has landed a fish of this species. */
  knows: (fishId: string) => boolean;
  level: () => number;
  /** Which sightings the player wants to hear of. */
  hears: () => 'all' | 'near' | 'none';
  /** Why no line may be thrown just now, such as a full bag. */
  held: () => string | undefined;
}

export interface HuntFrame {
  now: number;
  seconds: number;
  delta: number;
  player: THREE.Vector3;
  /** Which way the player looks, in radians. */
  facing: number;
  /** Out of doors, and connected. */
  isOut: boolean;
  aboard: boolean;
  holding: boolean;
  covered: boolean;
  /** CSS pixels: where the panels at the top end, and whether it is a phone. */
  top: number;
  touch: boolean;
  /** What stands over it already at the top, as in the Unquiet Night. */
  under: number;
  /** What is on the player's own hook now, by the water it is in, and where. */
  hooked: { water: string | undefined; at: THREE.Vector3; isFought: boolean } | undefined;
}

/** What can be done with a line out: a word, or an anchor thrown with the other hand. */
const isOneHanded = ({ thing }: Hunt): boolean =>
  thing.kind === 'quarrel' || thing.kind === 'sides' || thing.kind === 'leads';

/** Farther than this from the player's own spot nothing of one is drawn, in metres. */
const DRAWN_WITHIN = 90;
/** Its name and strength are over the picture within this of its side. */
const SHOWS_WITHIN = 26;
/** The camera goes over towards one this near its side, by so much at the most, in metres. */
const LEANS_WITHIN = 14;
const LEANS_MOST = 6.5;
/** On foot, an arrow points to one this near. */
const POINTS_WITHIN = 140;
/** How much sooner the page lets a player throw than the room would refuse it, in metres. */
const REACH = 0.6;
/** A throw is for one that is met only by facing it if it is this near to straight ahead, in radians. */
const AHEAD = 1.05;
/** How far off that counts for the button which can be done from a way off, in metres: farther than a person's reach. */
const FROM_AFAR = 4;

/** Seconds in which people still talk of one that has gone. */
const TALKED_OF = 600;

/** Seconds between two looks at what the notice board has. */
const ASKS_EVERY = 60;

interface Visit {
  view: HuntView;
  /** When this page heard where it was, by its own clock, and what it was about then. */
  heardAt: number;
  along: number;
  /** How often the player has done its work well. */
  worked: number;
  /** The player has landed one of it. */
  isDone: boolean;
  mood: HuntMood | '';
  moodAt: number;
  hunt: Hunt | undefined;
  beast: Beast | undefined;
  tired: number;
  isTold: boolean;
  isNear: boolean;
  isLeft: boolean;
}

/**
 * All a page shows of the great fish that come by: their news, where they are,
 * how they look, and the player's own line on one. The room decides all of it;
 * this draws it and passes on what the player does. Which one it is a page is
 * told only once it is near.
 */
export class HuntsShow {
  readonly group = new THREE.Group();
  /** What lies on the water of them, for the pipeline to leave out of its mirror. */
  readonly light = new THREE.Group();
  readonly hud = new HuntHud();
  readonly line: BossLine;
  /** The player's line as it runs down to a mark, where it is the depth that counts. */
  readonly lowering = new Lowering({
    names: HUNTS.hunts.flatMap(({ thing }) =>
      thing.kind === 'depths' ? thing.marks.map(({ name }) => name) : [],
    ),
    out: (seconds) => depthOut(this.depths, seconds),
    mark: (out) => depthMark(this.depths, out),
    metres: (out) => depthMetres(this.depths, out),
  });
  /** What the player has done in each of them. */
  records: readonly HuntRecord[] = [];
  /** What is still to come, as the notice board last heard, and when that was. */
  private sightings: readonly Sighting[] = [];
  private sightingsAt = 0;
  private askedAt = Number.NEGATIVE_INFINITY;
  /** Where the player's line on one is fast. */
  readonly hook = new THREE.Vector3();

  private readonly visits = new Map<string, Visit>();
  /** Which one each is, by its id in the state: said by the room to pages near it. */
  private readonly kinds = new Map<string, Hunt>();
  private now = 0;
  private facing = 0;
  private readonly at = new THREE.Vector3();
  private canWork = false;
  /** When each was last there, by its id, for what people say of it afterwards. */
  private readonly lastSeen = new Map<string, number>();
  private workedAt = Number.NEGATIVE_INFINITY;
  private saidWeak = '';

  constructor(private readonly hooks: HuntHooks) {
    this.group.name = 'hunts';
    this.light.name = 'the light of hunts';
    const { line } = HUNTS;
    this.line = new BossLine(
      line.recastSeconds,
      line.stepsPerSecond,
      (request) => hooks.ask(request),
      {
        took: () => hooks.play('bossHooked'),
        snapped: () => {
          hooks.play('bossSnap');
          hooks.bringIn();
        },
        refused: () => hooks.bringIn(),
      },
    );
  }

  // -------------------------------------------------------------- what the page asks

  /** Whether the reel input counts here. */
  get isReeling(): boolean {
    return this.line.isOut;
  }

  /** The player's feet stay where they are: a line is on it. */
  get isHeld(): boolean {
    return this.line.isOn || this.lowering.isOn;
  }

  /**
   * The nearest one that everybody pulls at, with how far its side is from the player; or
   * with `any` also one of which everybody lands their own, if there is more to say of it.
   */
  private nearest(any = false): { visit: Visit; hunt: Hunt; away: number } | undefined {
    let best: { visit: Visit; hunt: Hunt; away: number } | undefined;
    for (const visit of this.visits.values()) {
      const { hunt } = visit;
      if (!hunt || visit.mood === 'coming' || visit.mood === '') continue;
      if (this.isTooNew(hunt)) continue;
      if (hunt.form === 'each' && (!any || hunt.thing.kind === 'lanterns')) continue;
      const away = this.away(visit, this.at.x, this.at.z);
      if (away < (best?.away ?? Number.POSITIVE_INFINITY)) best = { visit, hunt, away };
    }
    return best;
  }

  /** Where people fish for the very first time, none of them is told to do something else. */
  private isTooNew(hunt: Hunt): boolean {
    return hunt.faced === true && this.hooks.level() < HUNTS.level;
  }

  /** A ship that nobody has rung for yet: a hook goes through it, and it takes fright. */
  private isPosing({ hunt, mood }: Visit): boolean {
    return hunt?.thing.kind === 'lure' && mood === 'poses';
  }

  private isFaced(visit: Visit, hunt: Hunt): boolean {
    const at = wayOf(hunt).at(this.along(visit));
    const off = Math.atan2(at.x - this.at.x, at.z - this.at.z) - this.facing;
    return Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < AHEAD;
  }

  private along(visit: Visit): number {
    return goneBy({ along: visit.along, speed: visit.view.speed, since: visit.heardAt }, this.now);
  }

  private away(visit: Visit, x: number, z: number): number {
    const { hunt, view } = visit;
    if (!hunt) return Math.hypot(view.x - x, view.z - z);
    const way = wayOf(hunt);
    const along = this.along(visit);
    if (hunt.body.length > 0) return fromBody(hunt.body, way.at(along), x, z);
    const { thing } = hunt;
    if (thing.kind === 'flight') return fromShore(thing, x, z);
    let least = Number.POSITIVE_INFINITY;
    const isRow = thing.kind === 'lanterns' || thing.kind === 'robes';
    const count = isRow ? Math.max(1, view.count) : 1;
    for (let i = 0; i < count; i += thing.kind === 'robes' ? 1 : 4) {
      if (thing.kind === 'robes' && [...view.taken].includes(i)) continue;
      const at = way.at(along - i * (isRow ? thing.gap : 0));
      least = Math.min(least, Math.hypot(at.x - x, at.z - z));
    }
    return least;
  }

  /**
   * The button went down. True if it was for a great fish: a line is thrown at one that
   * can be held, wherever the player faces. Whatever would be for nothing is said instead.
   */
  press(): boolean {
    const near = this.nearest();
    if (!near) return false;
    const { visit, hunt, away } = near;
    const most = Math.min(this.hooks.casts() + hunt.reach, hunt.within ?? Number.POSITIVE_INFINITY);
    if (away > most + REACH) return false;
    const isPosing = this.isPosing(visit);
    if (visit.mood === '' || !(holdsLines(visit.mood) || isPosing)) return false;
    // Beside it one may fish as ever.
    if ((hunt.faced || isPosing) && !this.isFaced(visit, hunt)) return false;
    if (this.isLight(hunt)) {
      // Said once, and then they may fish beside it as ever.
      const said = this.saidWeak === `${hunt.id} ${visit.moodAt}`;
      if (!said) this.hooks.say(`${hunt.words.weak} It takes ${this.kilos(hunt)}.`, 7);
      this.saidWeak = `${hunt.id} ${visit.moodAt}`;
      return !said;
    }
    // Nothing is kept of what one dreams.
    const held = hunt.dreamt ? undefined : this.hooks.held();
    if (held) {
      this.hooks.say(held);
      return true;
    }
    const rests = this.line.rests(this.now);
    if (rests > 0) this.hooks.say(`Tying a new line: ${Math.ceil(rests)}`, 1);
    else if (hunt.thing.kind === 'depths') {
      if (!this.lowering.isOn && !this.line.isOut) {
        this.lowering.begin(this.now, { not: [...visit.view.taken] });
      }
    } else if (this.line.throw(this.now)) this.hooks.throwLine(this.hook.x, this.hook.z);
    return true;
  }

  /** Lets the line run on for as long as the button is held, and leaves it where it stops. */
  private lower(holding: boolean): void {
    if (!this.lowering.isOn) return;
    const near = this.nearest();
    if (near?.hunt.thing.kind !== 'depths' || near.visit.mood !== 'lies') {
      this.lowering.stop();
      return;
    }
    const known = { not: [...near.visit.view.taken] };
    const out = this.lowering.update(this.now, holding, known);
    if (out === undefined || !this.line.throw(this.now, out)) return;
    this.hooks.throwLine(this.hook.x, this.hook.z);
  }

  private get depths(): DepthRules {
    for (const { thing } of HUNTS.hunts) if (thing.kind === 'depths') return thing;
    throw new Error('No hunt goes by depth');
  }

  private lightest(hunt: Hunt): number {
    return FISH.find(({ id }) => id === hunt.fish)?.weight.min ?? 0;
  }

  private kilos(hunt: Hunt): string {
    return `a rod of ${this.lightest(hunt)} kg or more${hunt.heat ? ' that lava takes' : ''}`;
  }

  /** The rod in hand is too weak for one. */
  private isLight(hunt: Hunt): boolean {
    if (hunt.dreamt) return false;
    const isBurnt = hunt.heat === true && !this.hooks.heatproof();
    return isBurnt || this.hooks.strength() < this.lightest(hunt);
  }

  /** Lets go of the line, so that the feet are free again. The room has to hear of it: there it would hold on. */
  private release(): void {
    this.line.letGo();
    this.hooks.bringIn();
    this.hooks.ask({ type: 'letGo' });
  }

  /** What there is to do with a line on it besides pulling, as the second button. */
  get letsGo(): { label: string; use: () => void } | undefined {
    return this.line.isOn ? { label: 'Let go', use: () => this.release() } : undefined;
  }

  /** Its other work, if there is any for the player just now, as a button. */
  use(): { label: string; away: number; use: () => void } | undefined {
    const near = this.nearest(true);
    if (!near || !this.canWork || this.isBusy(near.hunt)) return undefined;
    const { hunt } = near;
    const label = hunt.words.work;
    if (!label) return undefined;
    return {
      label,
      away: this.workAway(hunt),
      use: () => {
        this.workedAt = this.now;
        // Whoever hauls a rope has to let go of their line for it. One hand is enough for the rest.
        if (this.line.isOut && !isOneHanded(hunt)) this.release();
        this.hooks.ask({ type: 'work' });
        if (hunt.thing.kind === 'windows') this.hooks.play('huntKnock');
        if (hunt.thing.kind === 'meetings') this.hooks.play('huntAnswer');
        if (hunt.thing.kind === 'climbs') this.hooks.play('huntCheer');
        if (hunt.thing.kind === 'guest') this.hooks.play('huntPolite');
        if (hunt.thing.kind === 'robes') this.hooks.play('huntStep');
        if (hunt.thing.kind === 'quarrel') this.hooks.play('huntScold');
        if (hunt.thing.kind === 'sides') this.hooks.play('huntAnchor');
        if (hunt.thing.kind === 'leads') this.hooks.play('huntPolite');
        if (hunt.thing.kind === 'nibbles') this.hooks.play('huntHaul');
        // The ship's own answer is heard from where it is.
        if (hunt.thing.kind === 'lure') this.hooks.play('huntBell');
      },
    };
  }

  /**
   * How far off that is, for the button. Out at sea a great fish comes before everything. Among people
   * a lamp counts by its distance, and what is done from afar gives way to whoever stands within reach.
   */
  private workAway({ thing }: Hunt): number {
    if (thing.kind === 'climbs') return FROM_AFAR;
    if (thing.kind !== 'lamps') return -1;
    const { x, z } = this.at;
    return Math.min(...thing.lamps.map(([lampX, lampZ]) => Math.hypot(lampX - x, lampZ - z)));
  }

  /** A line on it keeps the hands full, but for what nobody else may be there to do. */
  private isBusy(hunt: Hunt): boolean {
    return this.line.isOut && hunt.thing.kind !== 'ropes' && !isOneHanded(hunt);
  }

  private atHand({ visit, hunt, away }: { visit: Visit; hunt: Hunt; away: number }): AtHand {
    const { view, mood, moodAt } = visit;
    return {
      hunt,
      mood,
      away,
      isFar: away > this.hooks.casts() + hunt.reach + REACH,
      sinceWork: this.now - this.workedAt,
      since: this.now - moodAt,
      x: this.at.x,
      z: this.at.z,
      start: wayOf(hunt).at(0),
      count: view.count,
      taken: [...view.taken],
      worked: visit.worked,
      isDone: visit.isDone,
      fought: this.fought(hunt),
      at: wayOf(hunt).at(this.along(visit)),
      stop:
        hunt.thing.kind === 'guest'
          ? guestStop(hunt.thing, wayOf(hunt).stopAt(this.along(visit)))?.as
          : undefined,
    };
  }

  /** Seconds that the player has been pulling at their own one of it, if it is on their hook. */
  private fought(hunt: Hunt): number | undefined {
    return this.own?.water === hunt.id ? this.now - this.own.from : undefined;
  }
  private own: { water: string; from: number } | undefined;

  /** Whether there is work for the player: near enough to one that sleeps, or that hums. */
  private hasWork(): boolean {
    const near = this.nearest(true);
    if (!near) return false;
    const { visit, hunt, away } = near;
    const { thing } = hunt;
    if (hasRuleWork(this.atHand(near))) return true;
    if (thing.kind === 'yawn') {
      // Once a sleep: after that it has heard them.
      return visit.mood === 'sleeps' && away <= thing.near && this.workedAt < visit.moodAt;
    }
    if (thing.kind !== 'meetings' || visit.mood !== 'up') return false;
    return away <= thing.hums.reach - 12 && this.now - this.workedAt > 1.6;
  }

  /** Arrows to them, for a boat's crew, and on foot to one that is near. */
  marks(x: number, z: number, aboard: boolean): SeaMark[] {
    if (this.hooks.hears() === 'none') return [];
    return [...this.visits.values()].flatMap((visit) => {
      const { view, hunt } = visit;
      if (visit.mood === 'leaves' || visit.mood === 'lands' || !this.isHeardOf(visit)) return [];
      const away = this.away(visit, x, z);
      if (!aboard && away > POINTS_WITHIN) return [];
      if (hunt && view.next > 0) {
        const spot = wayOf(hunt).at(view.next);
        const far = Math.hypot(spot.x - x, spot.z - z);
        return [{ name: 'It comes up here', x: spot.x, z: spot.z, away: far }];
      }
      const at = hunt ? wayOf(hunt).at(this.along(visit)) : view;
      return [{ name: this.called(visit), x: at.x, z: at.z, away }];
    });
  }

  /** Which of them the player is near enough to know, and those that were and have gone a while ago. */
  get heardOf(): { here: string[]; over: string[] } {
    const here = [...this.visits.values()].flatMap(({ hunt, mood }) =>
      hunt && !hunt.dreamt && mood !== 'coming' && mood !== 'lands' && mood !== 'leaves'
        ? hunt.id
        : [],
    );
    const over = [...this.lastSeen].filter(
      ([id, at]) => !here.includes(id) && this.now - at < TALKED_OF,
    );
    return { here, over: over.map(([id]) => id) };
  }

  /** Where they are, for the chart. */
  get spots(): { x: number; z: number }[] {
    return [...this.visits.values()]
      .filter((visit) => visit.mood !== 'leaves' && visit.mood !== 'lands' && this.isHeardOf(visit))
      .map(({ view }) => ({ x: view.x, z: view.z }));
  }

  /** Some are only talked of near where they are, and none to somebody quite new there. */
  private isHeardOf(visit: Visit): boolean {
    const { hunt, view } = visit;
    if (hunt && this.isTooNew(hunt)) return false;
    return view.tells === 0 || this.away(visit, this.at.x, this.at.z) < view.tells;
  }

  /** Where lamps shine from them now. */
  get lamps(): THREE.Vector3[] {
    return [...this.visits.values()].flatMap(({ beast }) => beast?.spots ?? []);
  }

  /** Where a boat is moved to that lies where one has come up. */
  keepOff(boat: Boat, at: Pose): Pose | undefined {
    let there: Pose | undefined;
    for (const visit of this.visits.values()) {
      const { hunt, mood } = visit;
      if (!hunt || hunt.body.length === 0 || !mood || !liesAfloat(mood)) continue;
      const { x, z, heading } = wayOf(hunt).at(this.along(visit));
      const body = { girths: hunt.body };
      there = nudgedOff(body, { x, z, facing: heading }, boat, there ?? at) ?? there;
    }
    return there;
  }

  /** What is still to come, as it stands now. */
  get toCome(): Sighting[] {
    const passed = this.now - this.sightingsAt;
    return this.sightings.map((one) =>
      'within' in one ? { ...one, within: one.within - passed } : one,
    );
  }

  /**
   * Moves what the camera follows towards one that everybody pulls at, so that a phone
   * held upright has it in the picture beside the player. `share`: how far over to it.
   */
  focus(focus: THREE.Vector3, share: number, delta: number): void {
    const near = this.nearest();
    let [x, z] = [0, 0];
    const isOver = near?.visit.mood === 'leaves' || near?.visit.mood === 'dark';
    if (near && !isOver && near.away < LEANS_WITHIN) {
      const at = wayOf(near.hunt).at(this.along(near.visit));
      [x, z] = [(at.x - focus.x) * share, (at.z - focus.z) * share];
      const most = Math.min(1, LEANS_MOST / Math.max(0.01, Math.hypot(x, z)));
      [x, z] = [x * most, z * most];
    }
    const drawn = Math.min(1, delta * 1.5);
    this.lean.x += (x - this.lean.x) * drawn;
    this.lean.y += (z - this.lean.y) * drawn;
    focus.x += this.lean.x;
    focus.z += this.lean.y;
  }
  private readonly lean = new THREE.Vector2();

  /** The name of whoever has landed one, and until then what anybody would call it. */
  private called({ hunt, view }: Visit): string {
    if (!hunt) return view.mood === 'coming' ? 'Something is coming' : 'Something great';
    return this.hooks.knows(hunt.fish) ? hunt.name : hunt.words.unknown;
  }

  // -------------------------------------------------------------- what the room says

  receive(message: HuntMessage): void {
    switch (message.type) {
      case 'path':
      case 'line':
      case 'fix': {
        const wasOn = this.line.isOn;
        // By the clock and not by the last frame: after a long one, as when its model has just come,
        // the page would think itself far ahead in the turn, and snap every line it is given.
        this.line.receive(message, performance.now() / 1000);
        if (wasOn && !this.line.isOn) this.shakenOff();
        break;
      }
      case 'snapped':
        this.tellStruck();
        this.line.receive({ type: 'struck', to: message.to, by: 'snap', flames: 1 }, this.now);
        break;
      case 'refused':
        this.line.letGo();
        this.hooks.bringIn();
        // Of a mark with nothing at it the next try is due at once.
        this.hooks.say(message.reason, message.reason.startsWith('Nothing at') ? 3 : 6);
        break;
      case 'worked':
        this.worked(message.good, message.count);
        break;
      case 'near': {
        const hunt = huntOfKind(message.kind);
        if (hunt) this.kinds.set(message.visit, hunt);
        break;
      }
      case 'over':
        if (message.part === 'lands' || message.part === 'cooled') {
          for (const visit of this.visits.values()) {
            if (visit.hunt?.id === message.hunt) visit.isDone = true;
          }
        }
        this.over(message);
        break;
      case 'records':
        this.records = message.records;
        break;
      case 'sightings':
        this.sightings = message.list;
        this.sightingsAt = this.now;
        break;
    }
  }

  /** A new turn began with their line still on it: that comes in, and they hear why. */
  private shakenOff(): void {
    this.hooks.bringIn();
    if (this.nearest()?.hunt.thing.kind !== 'leads') return;
    this.hooks.play('bossSnap');
    this.hooks.say('It has gone round a point, and every line is off. Go along with it!', 5);
  }

  /** A bolt has just come down: why the line is off. */
  private tellStruck(): void {
    const near = this.nearest();
    if (near?.hunt.thing.kind !== 'strikes') return;
    const { mood, moodAt } = near.visit;
    if (mood !== 'pulls' || this.now - moodAt > 2) return;
    this.hooks.say('Your line was taut as it struck. Let go when the lights meet!', 4);
  }

  /** The player's bar. As lightning comes, two lights run in along its frame, as with a beat. */
  private picture(near: ReturnType<HuntsShow['nearest']>): LinePicture | undefined {
    const picture = this.line.picture();
    if (!picture || near?.hunt.thing.kind !== 'strikes' || near.visit.mood !== 'hums') {
      return picture;
    }
    const rate = HUNTS.line.stepsPerSecond;
    const begun = picture.step - Math.round((this.now - near.visit.moodAt) * rate);
    // A little before it, for the way that a hand and the news of it take.
    const from = begun + Math.round((near.hunt.thing.warns - 0.45) * rate);
    const beat = { kind: 'beat' as const, shown: begun, from, until: from + rate, low: 0, high: 0 };
    return { ...picture, attacks: [...picture.attacks, beat] };
  }

  private worked(good: boolean, count: number): void {
    const near = this.nearest(true);
    const kind = near?.hunt.thing.kind;
    if (near) near.visit.worked = count;
    const words = near && workedWords(near.hunt, good, count);
    if (words) this.hooks.say(words, 2.5);
    if (kind === 'meetings') {
      if (good) {
        this.hooks.play('huntAnswered');
        this.hooks.say(
          count === 1 ? 'It heard you. It stays a little longer.' : 'It heard you.',
          2,
        );
      } else this.hooks.say('Press as the ring of its hum reaches you.', 3);
      return;
    }
    if (kind === 'yawn' && good) {
      this.hooks.say('You yawn. Something in the shell begins to stretch.', 3);
    }
  }

  private over({
    hunt: id,
    part,
    coins,
    xp,
    company,
  }: Extract<HuntMessage, { type: 'over' }>): void {
    const hunt = HUNTS.hunts.find((one) => one.id === id);
    if (!hunt) return;
    const others = company - 1;
    const together =
      others > 0 ? [`You and ${others} ${others === 1 ? 'other' : 'others'} had a part in it`] : [];
    if (part === 'lands') {
      if (together[0]) this.hooks.say(`${together[0]}.`, 5);
      return;
    }
    if (part === 'cooled') {
      this.hooks.say('It had turned to stone. It is yours all the same, but not landed.', 7);
      return;
    }
    const known = this.hooks.knows(hunt.fish) ? hunt.name : hunt.words.unknown;
    const pay = `${coins.toLocaleString('en-GB')} coins, ${xp.toLocaleString('en-GB')} XP`;
    this.hooks.announce(part === 'helped' ? 'You helped' : 'It got away', known, [
      pay,
      ...together,
    ]);
  }

  /** The connection is gone, and all of it with it. */
  clear(): void {
    this.line.forget();
    this.lowering.stop();
    for (const { beast } of this.visits.values()) beast?.dispose();
    this.visits.clear();
    this.kinds.clear();
    this.canWork = false;
  }

  // -------------------------------------------------------------- every frame

  update(views: Map<string, HuntView> | undefined, frame: HuntFrame): void {
    const { now, seconds, delta, player } = frame;
    this.now = now;
    this.facing = frame.facing;
    this.at.copy(player);
    if (views && now - this.askedAt > ASKS_EVERY) {
      this.askedAt = now;
      this.hooks.ask({ type: 'board' });
    }
    for (const [id, view] of views ?? []) this.follow(id, view);
    for (const [id, visit] of this.visits) {
      if (views?.has(id)) continue;
      visit.beast?.dispose();
      this.visits.delete(id);
      this.kinds.delete(id);
    }
    const { water, isFought = false } = frame.hooked ?? {};
    if (!isFought || water === undefined) this.own = undefined;
    else if (this.own?.water !== water) this.own = { water, from: now };
    let own: Visit | undefined;
    if (this.line.isOut) own = this.nearest()?.visit;
    for (const visit of this.visits.values()) {
      this.meet(visit, frame);
      if (visit.hunt && !visit.hunt.dreamt && !visit.isLeft) this.lastSeen.set(visit.hunt.id, now);
      const { hunt } = visit;
      if (!hunt || visit.mood === 'coming' || visit.mood === '') continue;
      const away = this.away(visit, player.x, player.z);
      const isDrawn = frame.isOut && away < DRAWN_WITHIN;
      visit.beast ??= isDrawn ? this.make(hunt) : undefined;
      if (!visit.beast) continue;
      visit.beast.group.visible = isDrawn;
      visit.beast.light.visible = isDrawn;
      if (!isDrawn) continue;
      const { hooked } = frame;
      const sees = {
        ...this.seen(visit, hunt, own === visit ? this.line.pull(now) : undefined),
        hooked: hooked?.water === hunt.id ? hooked.at : undefined,
        fought: this.fought(hunt) ?? 0,
        player,
        worked: visit.worked,
      };
      visit.beast.update(sees, seconds, delta);
      visit.tired += (visit.view.strength - visit.tired) * Math.min(1, delta * 1.8);
    }
    const near = this.nearest();
    if (near?.visit.beast) {
      near.visit.beast.hook(this.seen(near.visit, near.hunt, undefined), player, this.hook);
    }
    // What is thrown at a ship is on its way until the room has said what came of it.
    const holds =
      near && near.visit.mood !== '' && (holdsLines(near.visit.mood) || this.isPosing(near.visit));
    if (this.line.isOut && !holds) {
      // It has let go of every line.
      this.line.letGo();
      this.hooks.bringIn();
    }
    this.lower(frame.holding);
    this.line.update(now, frame.holding);
    this.canWork = frame.isOut && this.hasWork();
    this.lay(frame, this.nearest(true));
  }
  private seen(visit: Visit, hunt: Hunt, pull: number | undefined): Sighted {
    const { view } = visit;
    const along = this.along(visit);
    return {
      hunt,
      mood: visit.mood || 'swims',
      since: this.now - visit.moodAt,
      along,
      at: wayOf(hunt).at(along),
      strength: view.strength,
      lines: view.lines,
      count: view.count,
      taken: [...view.taken],
      next: view.next,
      pull,
    };
  }

  private make(hunt: Hunt): Beast | undefined {
    const Kind = BEASTS[hunt.id];
    if (!Kind) return undefined;
    const beast = new Kind(this.hooks);
    this.group.add(beast.group);
    this.light.add(beast.light);
    return beast;
  }

  private follow(id: string, view: HuntView): void {
    const { now } = this;
    let visit = this.visits.get(id);
    if (!visit) {
      visit = {
        view,
        heardAt: now,
        along: view.along,
        mood: '',
        moodAt: now,
        hunt: undefined,
        beast: undefined,
        tired: view.strength,
        worked: 0,
        isDone: false,
        isTold: false,
        isNear: false,
        isLeft: false,
      };
      this.visits.set(id, visit);
    }
    visit.view = view;
    visit.hunt ??= this.kinds.get(id);
    if (this.told.get(visit) !== view.along) {
      // Told anew every few seconds: what is drawn slides over to it, unless it is far off.
      const drawn = this.along(visit);
      visit.along =
        Math.abs(drawn - view.along) < 3 ? drawn + (view.along - drawn) * 0.25 : view.along;
      visit.heardAt = now;
      this.told.set(visit, view.along);
    }
    if (view.mood !== visit.mood) {
      // On joining in the middle of it, `since` says how long it has been so.
      visit.moodAt = now - (visit.mood === '' ? view.since : 0);
      visit.mood = view.mood;
      if (view.strength > visit.tired) visit.tired = view.strength;
    }
  }
  private readonly told = new WeakMap<Visit, number>();

  /** Its news, and a few words to whoever comes near it. */
  private meet(visit: Visit, { player, isOut }: HuntFrame): void {
    const { hooks } = this;
    const { view, mood, hunt } = visit;
    const hears = hooks.hears();
    const away = this.away(visit, player.x, player.z);
    const isNear = isOut && away < HUNTS.near;
    const isMeant = hears === 'all' || (hears === 'near' && isNear);
    if (!visit.isTold && isMeant && view.says !== '' && (view.tells === 0 || away < view.tells)) {
      visit.isTold = true;
      // A new player's first catch is not talked over.
      const isFor = isNear || view.level <= hooks.level() + HUNTS.ahead;
      if (isFor && hooks.level() >= HUNTS.level && mood !== 'lands' && mood !== 'leaves') {
        hooks.news(view.says);
        hooks.say(view.says, 7);
        hooks.play('huntNews');
      }
    }
    if (!hunt || mood === 'coming' || this.isTooNew(hunt)) return;
    if (
      !visit.isNear &&
      isOut &&
      away < 24 &&
      !visit.isLeft &&
      mood !== 'lands' &&
      mood !== 'leaves'
    ) {
      visit.isNear = true;
      hooks.say(placeWords(hunt, this.along(visit)).near, 8);
    }
    if (!visit.isLeft && (mood === 'lands' || mood === 'leaves')) {
      visit.isLeft = true;
      if (isNear) hooks.news(mood === 'lands' ? hunt.words.landed : hunt.words.gone);
    }
  }

  /** Its strength at the top, the player's bar, and what there is to do. */
  private lay(frame: HuntFrame, near: ReturnType<HuntsShow['nearest']>): void {
    const { hud } = this;
    const kind = near?.hunt.thing.kind ?? 'yawn';
    hud.showLine(frame.covered ? undefined : this.picture(near), kind, performance.now() / 1000);
    const isOver = near?.visit.mood === 'lands' || near?.visit.mood === 'leaves';
    const sees = near && near.away < SHOWS_WITHIN && frame.isOut && !frame.covered && !isOver;
    if (!sees) {
      hud.showTop(undefined, 0);
      return;
    }
    const { visit, hunt } = near;
    const { won, of } = pipsOf(hunt, {
      count: visit.view.count,
      taken: [...visit.view.taken],
      worked: visit.worked,
    });
    hud.showTop(
      {
        name: this.called(visit),
        kind,
        // Where everybody lands their own there is no strength to share.
        strength: hunt.form === 'together' ? visit.view.strength : undefined,
        tired: visit.tired,
        // Two that must be tired alike have a bar each.
        both: hunt.thing.kind === 'quarrel' ? [...visit.view.taken] : undefined,
        won,
        of,
        open: visit.mood !== '' && (holdsLines(visit.mood) || this.isOnBeat(near)),
        words: this.words(near),
      },
      (frame.touch ? frame.top + 6 : 12) + frame.under,
    );
  }

  /** The drum has just been struck: the sign at the front lights up with it. */
  private isOnBeat({ visit, hunt }: { visit: Visit; hunt: Hunt }): boolean {
    if (hunt.thing.kind !== 'robes') return false;
    return ((this.now - visit.moodAt) / hunt.thing.drum.every) % 1 < 0.35;
  }

  private words(near: { visit: Visit; hunt: Hunt; away: number }): string {
    const { visit, hunt } = near;
    const { mood, moodAt } = visit;
    const { thing } = hunt;
    if (this.isBusy(hunt)) return '';
    // With a line on it only a rope that is wanted is worth a word.
    const isHeld = !isOneHanded(hunt) && visit.view.count <= [...visit.view.taken].length;
    if (this.line.isOut && isHeld) return '';
    const isLight = this.isLight(hunt);
    if (thing.kind === 'yawn') {
      if (mood === 'sleeps') return this.canWork ? 'Yawn, and it yawns sooner.' : 'It sleeps.';
      if (mood === 'draws') return 'It draws breath...';
      return mood === 'yawns' && !isLight ? 'Throw your line in!' : '';
    }
    if (thing.kind !== 'meetings') return ruleWords(this.atHand(near), isLight, this.canWork);
    if (hunt.dreamt && (mood === 'rings' || mood === 'under')) return 'It comes up again...';
    if (mood === 'rings') return 'One bell is off. Sail on ahead!';
    if (mood === 'under') return 'It has gone under. Sail ahead to where the water shines.';
    if (!isLight && this.line.rests(this.now) === 0) return 'Throw your line at it!';
    const at = wayOf(hunt).at(this.along(visit));
    const far = Math.hypot(at.x - this.at.x, at.z - this.at.z);
    const left = untilRing(thing.hums, this.now - moodAt, far);
    return left < 1.2 ? 'Ring back... now!' : 'Listen for its hum.';
  }
}
