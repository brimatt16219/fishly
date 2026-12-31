import type { LongwhileRules, WorksPlatform } from '@fishly/content';
import {
  holeAt,
  isHoleOpen,
  type LongwhileMessage,
  type LongwhileProblem,
  type LongwhileRequest,
  type Pull,
  platformAt,
  platformId,
  platformIn,
  type SeasonsNow,
  seasonsAt,
  type TurnPhase,
  thirteenthAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { LongwhileEffect } from '../audio/longwhileRecipes';
import { MovingBack } from '../burnishaw/HarbourShow';
import type { Sparks } from '../effects/Sparks';
import type { LineUse } from '../lines/LineShow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { SEEN_FAR } from '../view/seen';
import { seasonPaint } from './SeasonPaint';

const THINGS = 'islet-longwhile';
const TOWER = 'islet-longwhile-tower';
const WITHIN = 'inside-longwhile';
/** From this near something small is moved and drawn; the hands of the tower are seen from far out. */
const NEAR = SEEN_FAR + 26;
const HANDS_SEEN = 118 + SEEN_FAR + 60;
/** So near the middle of a room one is in it. */
const IN_ROOM = 30;
/** On the island: what happens to all of it is told to whoever is this near its middle. */
const ON_IT = 135;
const TURN = Math.PI * 2;
/** How far out of the middle of the tower its hands turn, the short one behind the long one. */
const PINS = [10.32, 10.62] as const;
/** Metres over the lawn from which the pendulum hangs, how far it swings, and how long it takes, there and back. */
const HANGS = 20.6;
const SWINGS = 0.17;
const SWING_SECONDS = 7.4;
/** How far the arm of the lever leans, to either side, and seconds that it takes to go over. */
const LEANS = 0.62;
const LEVER_SECONDS = 0.9;
/** The lid of ice lies this much under the ice round it, so that one sees where it was sawn. */
const LID = 0.02;
/** One pull of the saw, in seconds. */
const PULL = 1;
const STROKES = 13;
/** The cuckoo calls every so many hours, and is late. */
const CUCKOO = { every: 3, late: 0.4, heard: 46 } as const;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
const WARM = ramp('sparkWhite', 'oddGold', 'sunGold');
const YEAR = [
  ramp('sparkWhite', 'oddGold', 'sunGold'),
  ramp('sparkWhite', 'blossomLight', 'blossom'),
  ramp('sparkWhite', 'snow', 'iceBlue'),
  ramp('oddGold', 'mapleOrange', 'maple'),
] as const;
const FROST = ramp('sparkWhite', 'snow', 'iceBlue');

const PROBLEMS: Readonly<Record<LongwhileProblem, string>> = {
  away: 'Stand nearer to it.',
  fishing: 'Not with a line out.',
  rests: 'The lever is heavy still. It has to rest.',
  open: 'It is open already. Cast in.',
  gone: 'Just gone. It comes back by itself.',
  full: 'Full to the rail. The next one, then.',
};

interface Spot {
  x: number;
  z: number;
}
type Row = readonly [x: number, y: number, z: number];

export interface LongwhileShowOptions {
  rules: LongwhileRules;
  /** How high its lawn and its ice lie. */
  lawn: number;
  ice: number;
  /** The numbers of the tower: how high the middle of its faces is over the sea. */
  face: number;
  /** The middles of its clocks in the sea, and which way the lever stands, in degrees. */
  flowers: Spot;
  noonDoor: Spot;
  cuckoo: Spot;
  leverTurn: number;
  /** The rooms within it, on the map of the sea. */
  works: Spot;
  dial: Row;
  models: ModelLibrary;
  sparks: Sparks;
  ask: (request: LongwhileRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: LongwhileEffect | 'greatLever', x: number, z: number, note?: number) => void;
  stopFishing: () => void;
}

const minutes = (seconds: number): string => {
  const left = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(left / 60)}:${`${left % 60}`.padStart(2, '0')}`;
};

/**
 * What moves on Longwhile, the island of hours, as the page has it. The room tells when the lever
 * was pulled and which holes are open. All else follows from the hour and from the room's clock
 * (`packages/shared/src/longwhile.ts`), so everybody sees the same.
 */
export class LongwhileShow {
  readonly group = new THREE.Group();
  readonly backs: readonly MovingBack[];
  private readonly platforms: { one: WorksPlatform; back: MovingBack }[];
  private readonly hands: { root: THREE.Group; isLong: boolean }[] = [];
  private readonly near = new THREE.Group();
  private readonly within = new THREE.Group();
  private readonly pendulum = new THREE.Group();
  private readonly arm = new THREE.Group();
  private readonly leaf = new THREE.Group();
  private readonly flowerHands = [new THREE.Group(), new THREE.Group()] as const;
  private readonly dialHands = [new THREE.Group(), new THREE.Group()] as const;
  private readonly lids: THREE.Group[] = [];
  private readonly cogs: THREE.Group[] = [];
  private readonly built = new Set<string>();
  private offset: number | undefined;
  private pull: Pull | undefined;
  private open = 0;
  private phase: TurnPhase | undefined;
  private leans = -LEANS;
  private saw: { hole: number; since: number; pulls: number } | undefined;
  private player: Spot = { x: Number.POSITIVE_INFINITY, z: 0 };
  private struck = 0;
  private wasOpen: boolean | undefined;
  private cuckooed: number | undefined;
  private sparkled = 0;
  private stood = new Set<string>();

  constructor(private readonly options: LongwhileShowOptions) {
    const { rules } = options;
    this.group.name = 'longwhile';
    this.platforms = rules.works.platforms.map((one) => ({
      one,
      back: new MovingBack(platformId(one.id), rules.works.body),
    }));
    this.backs = this.platforms.map(({ back }) => back);
    this.near.add(this.pendulum, this.arm, this.leaf, ...this.flowerHands);
    this.within.add(...this.dialHands);
    this.group.add(this.near, this.within, ...this.backs.map(({ root }) => root));
  }

  private get clock(): number {
    return performance.now() / 1000 + (this.offset ?? 0);
  }

  private get seasons(): SeasonsNow {
    return seasonsAt(this.options.rules.turn, this.pull, this.clock);
  }

  /** By how many quarters the seasons have gone on. */
  get shift(): number {
    return this.seasons.shift;
  }

  private isNear({ x, z }: Spot, reach: number): boolean {
    return Math.hypot(this.player.x - x, this.player.z - z) < reach;
  }

  // ------------------------------------------------------------ what the room says

  hear(message: LongwhileMessage): void {
    const { rules, say, play } = this.options;
    switch (message.type) {
      case 'now': {
        const offset = message.clock - performance.now() / 1000;
        // The word that came quickest tells the time.
        this.offset =
          this.offset === undefined || Math.abs(offset - this.offset) > 5
            ? offset
            : Math.max(offset, this.offset);
        const opened = message.holes & ~this.open;
        rules.ice.holes.forEach((hole, i) => {
          if (isHoleOpen(opened, i) && this.isNear(hole, 40)) play('iceOpens', hole.x, hole.z);
        });
        this.open = message.holes;
        this.pull = message.pull;
        if (message.by && this.isNear(rules.turn.lever, 60)) {
          play('greatLever', rules.turn.lever.x, rules.turn.lever.z);
        }
        break;
      }
      case 'aboard':
        play('worksPlate', this.player.x, this.player.z);
        say('Stand easy. It goes by itself, and the rail is only for show.', 4);
        break;
      case 'off':
        play('worksPlate', this.player.x, this.player.z);
        break;
      case 'refused':
        say(PROBLEMS[message.problem], 4);
        break;
    }
  }

  /** The connection is gone, and with it what the room knew. */
  clear(): void {
    this.offset = undefined;
    this.pull = undefined;
    this.phase = undefined;
    this.open = 0;
    this.saw = undefined;
  }

  // ------------------------------------------------------------ what there is to do

  carries(ownerId: string | undefined): boolean {
    return ownerId !== undefined && this.backs.some(({ id }) => id === ownerId);
  }

  /** On a platform: stepping off again while it has not left. */
  use(ownerId: string): LineUse | undefined {
    const { rules, ask } = this.options;
    const ridden = this.platforms.find(({ back }) => back.id === ownerId);
    const at = ridden && platformAt(rules.works, ridden.one, this.clock).at;
    return at && { label: 'Step off', use: () => ask({ type: 'off' }) };
  }

  /** By the lever, a hole in the ice or a platform. */
  boardUse(x: number, z: number): (LineUse & { away: number }) | undefined {
    if (this.offset === undefined) return undefined;
    const { rules, ask, say, stopFishing, works } = this.options;
    const { lever } = rules.turn;
    const toLever = Math.hypot(lever.x - x, lever.z - z);
    if (toLever <= lever.reach) {
      const { phase, left } = this.seasons;
      const isStill = phase === 'still';
      const words = isStill ? 'Pull the great lever' : `The lever rests ${minutes(left)}`;
      return {
        label: phase === 'still' || phase === 'rests' ? words : 'The seasons are turned',
        away: toLever,
        use: () => {
          if (!isStill) return say(PROBLEMS.rests, 4);
          stopFishing();
          ask({ type: 'pull' });
        },
      };
    }
    const hole = holeAt(rules.ice, { x, z });
    const spot = hole === undefined ? undefined : rules.ice.holes[hole];
    if (hole !== undefined && spot && !isHoleOpen(this.open, hole)) {
      return {
        label: this.saw ? 'Sawing' : 'Saw a hole',
        away: Math.hypot(spot.x - x, spot.z - z),
        use: () => {
          if (this.saw) return;
          stopFishing();
          this.saw = { hole, since: this.clock, pulls: 0 };
        },
      };
    }
    const middle = works;
    let best: (LineUse & { away: number }) | undefined;
    for (const { one } of this.platforms) {
      for (const end of ['low', 'high'] as const) {
        const at = end === 'low' ? one.from : one.to;
        const away = Math.hypot(middle.x + at.x - x, middle.z + at.z - z);
        if (away > rules.works.reach || (best && best.away <= away)) continue;
        const wait = Math.ceil(platformIn(rules.works, one, this.clock, end));
        best = {
          label: wait > 0 ? `Platform in ${wait} s` : end === 'low' ? 'Ride up' : 'Ride down',
          away,
          use: () => {
            if (wait > 0) return say('It comes by itself. The stairs are there, too.', 3);
            stopFishing();
            ask({ type: 'step', platform: one.id });
          },
        };
      }
    }
    return best;
  }

  // ------------------------------------------------------------ drawing

  /** The files that one part of it needs, once they are here. */
  private once(pack: string, build: () => void): boolean {
    if (this.built.has(pack)) return true;
    if (!this.options.models.holds(pack)) return false;
    this.built.add(pack);
    build();
    return true;
  }

  private readonly buildHands = (): void => {
    const { models, rules, face } = this.options;
    for (let side = 0; side < 4; side++) {
      const turn = (side * Math.PI) / 2;
      PINS.forEach((out, i) => {
        const root = models.spawn('while-hand', i);
        root.position.set(
          rules.middle.x + Math.sin(turn) * out,
          face,
          rules.middle.z + Math.cos(turn) * out,
        );
        root.rotation.order = 'YXZ';
        root.rotation.y = turn;
        this.hands.push({ root, isLong: i === 1 });
        this.group.add(root);
      });
    }
    this.pendulum.add(models.spawn('while-pendulum'));
    this.pendulum.position.set(rules.middle.x, this.options.lawn + HANGS, rules.middle.z);
  };

  private readonly buildThings = (): void => {
    const { models, rules, lawn, ice, flowers, noonDoor, leverTurn } = this.options;
    this.arm.add(models.spawn('while-lever-arm'));
    this.arm.rotation.order = 'YXZ';
    this.arm.rotation.y = (leverTurn * Math.PI) / 180;
    this.arm.position.set(rules.turn.lever.x, lawn + 1.3, rules.turn.lever.z);
    this.leaf.add(models.spawn('while-noon-leaf'));
    this.leaf.position.set(noonDoor.x, lawn, noonDoor.z);
    this.leaf.rotation.y = Math.PI / 2;
    this.flowerHands.forEach((hand, i) => {
      hand.add(models.spawn('while-flower-hand', i));
      hand.position.set(flowers.x, lawn + 0.92 + i * 0.1, flowers.z);
    });
    // The lids are painted like the ice round them, which the lever may have turned to something else.
    rules.ice.holes.forEach(({ x, z }, i) => {
      const { group } = models.place([
        { model: 'while-ice-lid', variant: i, x, y: ice - LID, z, turn: 0 },
      ]);
      for (const _ of seasonPaint.dress(group)) void _;
      this.lids.push(group);
      this.near.add(group);
    });
  };

  private readonly buildWithin = (): void => {
    const { models, rules, works, dial } = this.options;
    for (const { back } of this.platforms) back.root.add(models.spawn('punctual-platform'));
    for (const [x, y, z, turn, variant] of rules.works.cogs) {
      const root = models.spawn('punctual-cog', variant);
      root.position.set(works.x + x, y, works.z + z);
      root.rotation.order = 'YXZ';
      root.rotation.y = (turn * Math.PI) / 180;
      this.cogs.push(root);
      this.within.add(root);
    }
    this.dialHands.forEach((hand, i) => {
      hand.add(models.spawn('dial-hand', i));
      hand.position.set(dial[0], dial[1], dial[2] + i * 0.22);
    });
  };

  /** Before anybody moves, for what is on them goes along. */
  walk(aboard: string | undefined): void {
    const { rules, works } = this.options;
    if (!this.carries(aboard) && !this.isNear(works, IN_ROOM)) return;
    for (const { one, back } of this.platforms) {
      const { x, y, z, facing } = platformAt(rules.works, one, this.clock);
      back.put({ x: works.x + x, z: works.z + z, facing }, y);
    }
  }

  update(delta: number, hour: number, player: Spot): void {
    const { rules, works, dial, flowers } = this.options;
    this.player = { x: player.x, z: player.z };
    this.tellSeasons(delta);
    this.tellNoon(hour);
    const away = Math.hypot(player.x - rules.middle.x, player.z - rules.middle.z);
    const short = ((hour % 12) / 12) * TURN;
    const long = (hour % 1) * TURN;

    const seesHands = away < HANDS_SEEN && this.once(TOWER, this.buildHands);
    for (const { root, isLong } of this.hands) {
      root.visible = seesHands;
      root.rotation.z = -(isLong ? long : short);
    }
    this.near.visible = away < 125 + NEAR && this.once(THINGS, this.buildThings);
    if (this.near.visible) {
      this.pendulum.visible = seesHands && away < NEAR + 12;
      this.pendulum.rotation.z = Math.sin(((this.clock % 3700) / SWING_SECONDS) * TURN) * SWINGS;
      const isOver = this.seasons.phase !== 'still' && this.seasons.phase !== 'rests';
      const step = (delta * LEANS * 2) / LEVER_SECONDS;
      this.leans += Math.max(-step, Math.min(step, (isOver ? LEANS : -LEANS) - this.leans));
      this.arm.rotation.z = this.leans;
      this.leaf.visible = thirteenthAt(rules.thirteenth, hour) === 'open';
      // The flower clock is slow: it stops to look at the flowers.
      const slow = (hour + 11.3) % 12;
      this.flowerHands[0].rotation.y = -(slow / 12) * TURN;
      this.flowerHands[1].rotation.y = -(slow % 1) * TURN;
      const isBy = this.isNear(flowers, NEAR);
      for (const hand of this.flowerHands) hand.visible = isBy;
      this.lids.forEach((lid, i) => {
        lid.visible = !isHoleOpen(this.open, i);
      });
      this.pullSaw();
    }

    const isInWorks = this.isNear(works, IN_ROOM);
    const isBeforeDial = this.isNear({ x: dial[0], z: dial[2] }, IN_ROOM);
    this.within.visible = (isInWorks || isBeforeDial) && this.once(WITHIN, this.buildWithin);
    for (const { root } of this.backs) root.visible = this.within.visible && isInWorks;
    if (!this.within.visible) return;
    this.dialHands[0].rotation.z = -short;
    this.dialHands[1].rotation.z = -long;
    if (!isInWorks) return;
    this.cogs.forEach((root, i) => {
      const speed = rules.works.cogs[i]?.[5] ?? 0;
      root.rotation.z = ((((this.clock % 3600) * speed) / 60) % 1) * TURN;
    });
    this.tellPlatforms();
  }

  /** A platform that comes to stand near by is heard. */
  private tellPlatforms(): void {
    const { rules, play } = this.options;
    for (const { one, back } of this.platforms) {
      const { at } = platformAt(rules.works, one, this.clock);
      if (!at) this.stood.delete(one.id);
      else if (!this.stood.has(one.id)) {
        this.stood.add(one.id);
        if (this.isNear(back.at, 7)) play('worksTick', back.at.x, back.at.z, at === 'low' ? 0 : 1);
      }
    }
  }

  /** The bells before the seasons move, and the moment in which they do. */
  private tellSeasons(delta: number): void {
    const { rules, say, play } = this.options;
    const { phase, left } = this.seasons;
    const isHere = this.isNear(rules.middle, ON_IT);
    const before = this.phase;
    this.phase = phase;
    const { x, z } = rules.middle;
    if (isHere && before !== undefined && before !== phase) {
      if (phase === 'warns') {
        play('quarterBells', x, z);
        say(
          `The bells of the four quarters. In ${rules.turn.warns} seconds the seasons change places.`,
          6,
        );
      } else if (phase === 'returns') {
        play('quarterBells', x, z);
        say('The bells again. The seasons are going home.', 5);
      } else if (phase === 'turned') {
        play('seasonsTurn', x, z);
        say(`Everything is somewhere else now, for ${minutes(left)}. So are the fish.`, 6);
      } else if (phase === 'rests') {
        play('seasonsTurn', x, z);
      }
    }
    // Before they move, whatever is in the air of all four of them goes up round everybody.
    if (!isHere || (phase !== 'warns' && phase !== 'returns')) return;
    this.sparkled += delta;
    if (this.sparkled < 0.09) return;
    this.sparkled = 0;
    if (Math.random() > this.options.sparks.share) return;
    const angle = Math.random() * TURN;
    const out = 2 + Math.random() * 12;
    this.options.sparks.add({
      x: this.player.x + Math.sin(angle) * out,
      y: this.options.lawn + 0.2 + Math.random(),
      z: this.player.z + Math.cos(angle) * out,
      vx: Math.cos(angle) * 1.4,
      vy: 1.2 + Math.random(),
      vz: -Math.sin(angle) * 1.4,
      life: 1.4 + Math.random(),
      ramp: YEAR[Math.floor(Math.random() * YEAR.length)] ?? WARM,
      shapes: ['star', 'plus', 'dot'],
    });
  }

  /** Noon: twelve strokes, and then one more. And the cuckoo, who is late. */
  private tellNoon(hour: number): void {
    const { rules, say, play, noonDoor, cuckoo } = this.options;
    const { thirteenth, middle } = rules;
    const isHeard = this.isNear(middle, thirteenth.heard);
    const now = thirteenthAt(thirteenth, hour);
    const share = (hour - thirteenth.strikes) / (thirteenth.opens - thirteenth.strikes);
    const due = now === 'open' ? STROKES : now ? 1 + Math.floor(share * (STROKES - 1)) : 0;
    if (due !== this.struck) {
      const isNext = due === this.struck + 1;
      this.struck = due;
      if (isHeard && isNext && this.wasOpen !== undefined) {
        play(due === STROKES ? 'towerThirteenth' : 'towerStroke', middle.x, middle.z);
        if (due === 1) say('Old Punctual begins to strike noon. Count along.', 5);
        if (due === STROKES) {
          say('Thirteen. There is a door in the leg of spring, for a minute.', 6);
          this.sparkle(noonDoor);
        }
      }
    }
    const isOpen = now === 'open';
    if (this.wasOpen && !isOpen && this.isNear(noonDoor, 30)) {
      say('One minute past. The door was never there.', 4);
    }
    this.wasOpen = isOpen;
    const call = Math.floor((hour - CUCKOO.late) / CUCKOO.every);
    if (call !== this.cuckooed) {
      const isNews = this.cuckooed !== undefined;
      this.cuckooed = call;
      if (isNews && this.isNear(cuckoo, CUCKOO.heard)) play('cuckoo', cuckoo.x, cuckoo.z);
    }
  }

  private sparkle({ x, z }: Spot): void {
    const { sparks, lawn } = this.options;
    for (let i = 0; i < sparks.howMany(26); i++) {
      sparks.add({
        x: x + 0.5,
        y: lawn + Math.random() * 2.4,
        z: z + (Math.random() - 0.5) * 1.6,
        vx: 0.6 + Math.random() * 1.4,
        vy: Math.random() * 0.9,
        vz: (Math.random() - 0.5) * 1.2,
        life: 1 + Math.random(),
        ramp: WARM,
        shapes: ['star', 'plus', 'dot'],
      });
    }
  }

  /** Three pulls, with crumbs of ice, and whoever walks away has not sawn. */
  private pullSaw(): void {
    const { rules, play, ask, sparks, ice } = this.options;
    const { saw } = this;
    if (!saw) return;
    const spot = rules.ice.holes[saw.hole];
    if (!spot || isHoleOpen(this.open, saw.hole) || !this.isNear(spot, rules.ice.reach + 0.4)) {
      this.saw = undefined;
      return;
    }
    const gone = this.clock - saw.since;
    if (gone >= rules.ice.saws) {
      this.saw = undefined;
      ask({ type: 'saw' });
      return;
    }
    if (gone < saw.pulls * PULL) return;
    saw.pulls++;
    play('iceSaw', spot.x, spot.z);
    for (let i = 0; i < sparks.howMany(9); i++) {
      const angle = Math.random() * TURN;
      sparks.add({
        x: spot.x + Math.sin(angle) * 1.1,
        y: ice + 0.1,
        z: spot.z + Math.cos(angle) * 1.1,
        vx: Math.sin(angle) * 0.8,
        vy: 1 + Math.random(),
        vz: Math.cos(angle) * 0.8,
        gravity: 3,
        life: 0.5 + Math.random() * 0.4,
        ramp: FROST,
        shapes: ['dot', 'plus'],
      });
    }
  }
}
