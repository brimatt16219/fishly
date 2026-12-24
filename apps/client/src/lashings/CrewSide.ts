import {
  CREW_RULES,
  type CrewId,
  HAGGLE,
  LASHINGS_SHOW,
  PARROT,
  type ParrotSubject,
} from '@fishly/content';
import {
  type BagView,
  type CrewMessage,
  type CrewRanks,
  type CrewRequest,
  type CrewView,
  crewRank,
  hasWork,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { CREW_PROBLEMS, CrewPanel, type CrewPanelOptions } from './CrewPanel';
import { crewName, doneLines, giftWords } from './crewWords';
import { HagglePanel } from './HagglePanel';

/** Where somebody's shoulder is, and which way they face. */
export interface Shoulder {
  x: number;
  y: number;
  z: number;
  facing: number;
}

export interface Riding {
  id: string;
  rider: string;
  shoulder: Shoulder;
  visible: boolean;
}

export interface CrewFrame {
  seconds: number;
  /** Whether anything of the world out of doors is seen at all. */
  isOut: boolean;
  player: THREE.Vector3;
  /** The player's own shoulder, and those of everybody else who has somebody on theirs. */
  own: Shoulder;
  others: readonly Riding[];
  weather: string | undefined;
  isNight: boolean;
}

export interface CrewSideOptions extends Omit<CrewPanelOptions, 'request'> {
  models: ModelLibrary;
  request: (request: CrewRequest) => void;
  say: (words: string, seconds?: number) => void;
  announce: (heading: string, title: string, lines: readonly string[], isRank: boolean) => void;
  play: (effect: 'coin' | 'pickUp') => void;
  /** Ranks, the flag or the parrot are other than they were. */
  changed: () => void;
  snap: (spot: THREE.Vector3) => void;
}

const PACK = 'islet-lashings';
const { gangway: GANGWAY, hung: MIDDLE } = LASHINGS_SHOW;
const DRAWN_WITHIN = 110;
const RADIANS = Math.PI / 180;
/** Seconds a remark is read for, the least between two, and between two for no reason. */
const REMARK = 5;
const APART = 14;
const IDLE = { least: 70, more: 80 };
/** Home, for him, is within this of the middle of the town, in metres; and he has left it at twice that. */
const HOME = 70;
/** Now and then he opens his wings, for so long. */
const WINGS = { every: 9, lasts: 0.7 };

/** He is heavier than he looks, and sits a little farther out than the diving bird does. */
const SIZE = 1.4;
const OUT = 0.14;

interface Bird {
  root: THREE.Group;
  sits: THREE.Object3D;
  up: THREE.Object3D;
  phase: number;
}

/**
 * The page's side of what the crews of Lashings brought: their work and their ranks,
 * Jethro's barrow, the Purser on a shoulder with something to say, and the third gangway,
 * which is in for most and let down for whoever both the other crews swear by.
 */
export class CrewSide {
  readonly group = new THREE.Group();
  readonly work: CrewPanel;
  readonly barrow: HagglePanel;
  private views: readonly CrewView[] = [];
  private held = 0;
  private along = false;
  /** By the page's clock, when he goes home by himself. */
  private leavesAt: number | undefined;
  private now = 0;
  private readonly birds = new Map<string, Bird>();
  private gangway: { drawn: THREE.Object3D; down: THREE.Object3D } | undefined;
  private sign: THREE.Object3D | undefined;
  private readonly spot = new THREE.Vector3();
  private quietUntil = 0;
  private idleAt = 0;
  private last = '';
  private seen = { storm: false, night: false, home: false };

  constructor(private readonly options: CrewSideOptions) {
    this.group.name = 'crews';
    this.work = new CrewPanel(options);
    this.barrow = new HagglePanel(options.request);
  }

  get panels(): readonly [CrewPanel, HagglePanel] {
    return [this.work, this.barrow];
  }

  // ---------------------------------------------------------------- what the room said

  get ranks(): CrewRanks {
    return Object.fromEntries(
      CREW_RULES.crews.map((crew) => {
        const trust = this.views.find((view) => view.crew === crew.id)?.trust ?? 0;
        return [crew.id, crewRank(crew, trust)];
      }),
    );
  }

  get bargains(): number {
    return this.held;
  }

  /** Whether the Purser is on the player's shoulder now. */
  get isAlong(): boolean {
    return this.along;
  }

  setBag(bag: BagView): void {
    this.barrow.setBag(bag);
  }

  hear(message: CrewMessage): void {
    const { options, work, barrow } = this;
    switch (message.type) {
      case 'crews':
        this.views = message.crews;
        this.held = message.bargains;
        work.update(message.crews);
        options.changed();
        break;
      case 'done':
        this.done(message);
        break;
      case 'barrow':
        if (message.sold) options.play('coin');
        barrow.hear(message);
        break;
      case 'parrot': {
        const { along, left } = message;
        if (along !== this.along) {
          this.quietUntil = this.now + 3;
          this.idleAt = this.now + IDLE.least;
          // Whatever it is at that moment is no news to him.
          this.seen = { storm: true, night: true, home: true };
          if (!along) options.say('The Purser is back at his stall.');
        }
        this.along = along;
        this.leavesAt = left === undefined ? undefined : this.now + left;
        options.changed();
        break;
      }
      case 'refused':
        if (barrow.isOpen) barrow.refused(message.problem);
        else if (work.isOpen) work.say(CREW_PROBLEMS[message.problem]);
        else options.say(CREW_PROBLEMS[message.problem]);
        break;
    }
  }

  private done(message: Extract<CrewMessage, { type: 'done' }>): void {
    const { crew: id, job, rank } = message;
    const crew = CREW_RULES.crews.find((one) => one.id === id);
    const name = CREW_RULES.jobs.find(({ quest }) => quest.id === job)?.quest.name ?? '';
    this.options.announce('Job done', name, doneLines(message), false);
    const step = rank === undefined ? undefined : crew?.ranks[rank - 1];
    if (!step) return;
    this.options.announce(
      crewName(id),
      step.title,
      [`A title to wear, in the quest book`, ...(step.gift ? [giftWords(step.gift)] : [])],
      true,
    );
  }

  /** The parting word when the connection drops: nothing is known until the room says so again. */
  forget(): void {
    this.along = false;
    this.leavesAt = undefined;
    this.options.changed();
  }

  // ---------------------------------------------------------------- what there is to do

  /** Where the crews' work hangs, besides at their captains. */
  get boards(): { label: string; x: number; z: number; reach: number; crew: CrewId }[] {
    return CREW_RULES.crews.flatMap(({ id, board }) => (board ? [{ ...board, crew: id }] : []));
  }

  /** A second thing to do beside one of the townsfolk, over talking to them. */
  beside(person: string): { label: string; use: () => void } | undefined {
    const crew = CREW_RULES.crews.find(({ captain }) => captain === person);
    if (crew) {
      const isOpen = hasWork(crew, this.ranks, CREW_RULES.crews);
      return { label: isOpen ? 'Ask for work' : 'Their ranks', use: () => this.openWork(crew.id) };
    }
    if (person === HAGGLE.seller) {
      return { label: HAGGLE.place.label, use: () => this.barrow.open() };
    }
    return undefined;
  }

  openWork(crew: CrewId): void {
    this.work.open(crew);
  }

  /** The button beside the Purser, once his tale is done. */
  askAlong(comes: boolean): void {
    this.options.request({ type: 'parrot', comes });
  }

  // ---------------------------------------------------------------- what he says

  /** The Purser remarks on something, if he is there and has not just spoken. */
  remark(subject: ParrotSubject): void {
    if (!this.along || this.now < this.quietUntil) return;
    const lines = PARROT.says[subject].filter((line) => line !== this.last);
    const line = lines[Math.floor(Math.random() * lines.length)];
    if (!line) return;
    this.last = line;
    this.quietUntil = this.now + APART;
    this.idleAt = this.now + IDLE.least + Math.random() * IDLE.more;
    this.options.say(`The Purser: "${line}"`, REMARK);
  }

  private look({ player, weather, isNight, isOut }: CrewFrame): void {
    if (!this.along || !isOut) return;
    const away = Math.hypot(player.x - MIDDLE.x, player.z - MIDDLE.z);
    const home = this.seen.home ? away < HOME * 2 : away < HOME;
    const now = { storm: weather === 'storm', night: isNight, home };
    const { seen } = this;
    this.seen = now;
    if (now.home && !seen.home) this.remark('home');
    else if (now.storm && !seen.storm) this.remark('storm');
    else if (now.night && !seen.night) this.remark('night');
    else if (this.now > this.idleAt) this.remark('idle');
  }

  /** Whole minutes until he goes home, or nothing when that is up to his tale. */
  get minutesLeft(): number | undefined {
    return this.leavesAt === undefined
      ? undefined
      : Math.max(1, Math.ceil((this.leavesAt - this.now) / 60));
  }

  // ---------------------------------------------------------------- what there is to see

  update(frame: CrewFrame): void {
    this.now = frame.seconds;
    this.look(frame);
    this.build(frame);
    const all: Riding[] = [
      ...(this.along ? [{ id: '', rider: PARROT.person, shoulder: frame.own, visible: true }] : []),
      ...frame.others,
    ];
    const there = new Set(all.map(({ id }) => id));
    for (const [id, { root }] of this.birds) {
      if (there.has(id)) continue;
      root.removeFromParent();
      this.birds.delete(id);
    }
    for (const { id, shoulder, visible } of all) this.perch(id, shoulder, visible, frame.seconds);
  }

  private perch(id: string, { x, y, z, facing }: Shoulder, visible: boolean, seconds: number) {
    let bird = this.birds.get(id);
    if (!bird) {
      const { models } = this.options;
      const root = new THREE.Group();
      const [sits, up] = [models.spawn('parrot-sits'), models.spawn('parrot-up')];
      root.scale.setScalar(SIZE);
      root.add(sits, up);
      bird = { root, sits, up, phase: Math.random() * WINGS.every };
      this.birds.set(id, bird);
      this.group.add(root);
    }
    const { root, sits, up, phase } = bird;
    root.visible = visible;
    // Right of them, clear of any hat.
    this.spot.set(x - Math.cos(facing) * OUT, y, z + Math.sin(facing) * OUT);
    this.options.snap(this.spot);
    root.position.copy(this.spot);
    root.rotation.y = facing;
    const isUp = (seconds + phase) % WINGS.every < WINGS.lasts;
    sits.visible = !isUp;
    up.visible = isUp;
  }

  /** The gangway and the slate at the stall, while the player is about the town. */
  private build({ player, isOut }: CrewFrame): void {
    const { models } = this.options;
    const away = Math.hypot(player.x - MIDDLE.x, player.z - MIDDLE.z);
    const isNear = isOut && away < DRAWN_WITHIN;
    if (isNear && !this.gangway) {
      if (!models.holds(PACK)) {
        models.fetch(PACK);
        return;
      }
      this.gangway = {
        drawn: models.spawn('lash-drawn-gangway'),
        down: models.spawn('lash-let-down-gangway'),
      };
      for (const one of [this.gangway.drawn, this.gangway.down]) {
        one.position.set(GANGWAY.x, GANGWAY.y, GANGWAY.z);
        one.rotation.y = GANGWAY.turn * RADIANS;
        this.group.add(one);
      }
      const { x, y, z, turn, model } = PARROT.sign;
      this.sign = models.spawn(model);
      this.sign.position.set(x, y, z);
      this.sign.rotation.y = turn * RADIANS;
      this.group.add(this.sign);
    }
    if (!this.gangway) return;
    const third = CREW_RULES.crews.find(({ after }) => after);
    const isDown = third !== undefined && hasWork(third, this.ranks, CREW_RULES.crews);
    this.gangway.drawn.visible = isNear && !isDown;
    this.gangway.down.visible = isNear && isDown;
    if (this.sign) this.sign.visible = isNear && this.along;
  }
}
