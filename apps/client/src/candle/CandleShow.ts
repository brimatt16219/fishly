import { type Boat, type CandleLampId, type CandleRules, INSIDE_ROOMS } from '@fishly/content';
import {
  type CandleMessage,
  type CandleRequest,
  insideAt,
  nearestOf,
  type Pose,
  tooLarge,
  warmCell,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import { levelOf, ON_WATER, poolOfLight } from '../hunts/glow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';
import { spriteCanvas } from '../ui/GameWindow';
import { LampPanel } from './LampPanel';
import { boatWay } from './ways';
import { CANDLE_PROBLEMS, lampColors, lampPicture } from './words';

const PACK = 'inside-candle';
/** From this near a gate the halls' file is sent for, and from this near the next hall is built. */
const SENT_WITHIN = 90;
const BUILT_WITHIN = 24;
/** How far over the water the light of a boat's lamp goes, and how high its hook is over the deck. */
const LIGHTS = 5;
const HOOK = 1.55;
/** The seals in their wall, four to a row: how far apart, how high, and how far out of the wall. */
const SEAL_ROWS = { across: 0.62, high: 1.7, down: 0.6, behind: 1.02 } as const;

type Light = THREE.Vector3 & { color: number };
interface Spot {
  x: number;
  z: number;
}

export interface CandleShowOptions {
  rules: CandleRules;
  /** How high the ledges are over the water. */
  ledge: number;
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: CandleRequest) => void;
  stopFishing: () => void;
  /** Shuts whatever else is open. */
  shutPanels: () => void;
  /** The picture goes dark while a boat goes through. */
  darken: () => void;
  coins: () => number;
  /** Whether the player has got so far with a quest. */
  isAt: (quest: string, from: number) => boolean;
}

/** A boat on the water, and which lamp hangs from it. */
export interface LampBoat {
  ownerId: string;
  boat: Boat;
  at: Pose;
  root: THREE.Object3D;
  /** How high its deck is at the bow. */
  deck: number;
  lamp: string;
}

interface Hung {
  root: THREE.Object3D;
  group: THREE.Group;
  pool: THREE.Mesh;
  lamp: string;
  light: Light;
}

const hallAt = ({ x, z }: Spot): string | undefined => insideAt(INSIDE_ROOMS, x, z)?.room.id;

/**
 * What moves in the halls of Candlemouth: the lamps on the boats, the stubs that are lit, the
 * cell that is warm, the seals in the wall and the wax in the last way out. The room says all
 * of it but which cell is warm, which goes by the hour.
 */
export class CandleShow {
  readonly group = new THREE.Group();
  readonly panel: LampPanel;
  /** Changes the lamp, for whoever is aboard their own boat in one of the halls. */
  readonly button = document.createElement('button');
  private pictured = '';
  private own: { owned: readonly CandleLampId[]; hung: CandleLampId } = {
    owned: ['tallow'],
    hung: 'tallow',
  };
  private lit: readonly boolean[] = [];
  private seals = 0;
  private isBuilt = false;
  private readonly flames: { shown: THREE.Object3D; light: Light }[] = [];
  private readonly cells: { cool: THREE.Object3D; warm: THREE.Object3D }[] = [];
  private readonly pressed: THREE.Object3D[] = [];
  private plug: THREE.Object3D | undefined;
  private readonly hung = new Map<string, Hung>();
  private readonly level = levelOf(0.8);
  private warm = -1;
  private isWarned = false;
  /** The hall the player is in. */
  private room: string | undefined;

  constructor(private readonly options: CandleShowOptions) {
    this.group.name = 'candlemouth';
    this.panel = new LampPanel({
      rules: options.rules,
      ask: options.ask,
      lamps: () => this.own,
      coins: options.coins,
    });
    this.button.id = 'lamp';
    this.button.type = 'button';
    this.button.hidden = true;
    this.button.addEventListener('click', () => {
      // The next space is for casting, not for pressing it.
      this.button.blur();
      this.openPanel(false);
    });
  }

  // ------------------------------------------------------------ what the room says

  hear(message: CandleMessage): void {
    const { rules, say, rest } = this.options;
    const { words } = rules;
    switch (message.type) {
      case 'lamps':
        this.own = message;
        this.panel.changed();
        break;
      case 'wicks':
        this.hearWicks(message.lit, message.all);
        break;
      case 'dimmed':
        say(words.dim, 5);
        break;
      case 'seals':
        this.seals = message.names.length;
        this.show();
        if (message.mine) {
          rest('waxPress', rules.seals.x, rules.seals.z);
          const [, ...others] = message.names;
          const beside = others.length > 0 ? ` Beside it: ${others.slice(0, 3).join(', ')}.` : '';
          say(words.sealed + beside, 7);
        }
        break;
      case 'through':
        this.options.darken();
        break;
      case 'stopped': {
        const gate = rules.gates.find(({ id }) => id === message.gate);
        say(message.why === 'shut' ? (gate?.shut ?? 'It is shut.') : words[message.why], 6);
        break;
      }
      case 'bought': {
        const lamp = rules.lamps.find(({ id }) => id === message.lamp);
        rest('waxPress', rules.shelf.x, rules.shelf.z);
        this.tell(`The ${lamp?.name ?? 'new'} lamp is yours, and hangs from your boat.`);
        break;
      }
      case 'refused':
        this.tell(CANDLE_PROBLEMS[message.problem]);
        break;
    }
  }

  /** In the panel while it is open, or else over the world. */
  private tell(words: string): void {
    if (this.panel.isOpen) this.panel.say(words);
    else this.options.say(words, 5);
  }

  private hearWicks(lit: readonly boolean[], all = 0): void {
    const { rules, rest, say } = this.options;
    const before = this.lit;
    this.lit = lit;
    this.show();
    if (this.room !== rules.wicks.room || before.length === 0) return;
    rules.wicks.spots.forEach(({ x, z }, i) => {
      if (lit[i] && !before[i]) rest('wickLit', x, z, lit.filter(Boolean).length * 2);
    });
    if (all > 0 && !before.every(Boolean)) say(rules.words.lit, 6);
  }

  /** The connection is gone, and with it what the room knew. */
  clear(): void {
    this.lit = [];
    this.seals = 0;
    this.show();
  }

  // ------------------------------------------------------------ what there is to do

  /** On a ledge, or on the deck of any boat. */
  use(x: number, z: number, isAboard: boolean): TrapUse | undefined {
    const { rules, ask, stopFishing } = this.options;
    const act = (label: string, away: number, request: CandleRequest): TrapUse => ({
      label,
      away,
      use: () => {
        stopFishing();
        ask(request);
      },
    });
    if (this.room === rules.wicks.room) {
      const { spots, reach } = rules.wicks;
      const which = nearestOf(spots, reach, x, z, (i) => this.lit[i] === true);
      const spot = which === undefined ? undefined : spots[which];
      if (spot) return act('Light the stub', Math.hypot(spot.x - x, spot.z - z), { type: 'light' });
    }
    if (isAboard) return undefined;
    const { shelf, seals } = rules;
    const toShelf = Math.hypot(shelf.x - x, shelf.z - z);
    if (toShelf <= shelf.reach) {
      return { label: 'Look at the lamps', away: toShelf, use: () => this.openPanel(true) };
    }
    const toSeals = Math.hypot(seals.x - x, seals.z - z);
    return toSeals <= seals.reach ? act('Leave your seal', toSeals, { type: 'seal' }) : undefined;
  }

  /** Shows the button for the lamp, or not. `isFree`: aboard their own boat, with nothing else going on. */
  offer(isFree: boolean): void {
    this.button.hidden = !isFree || this.room === undefined;
    const lamp = this.options.rules.lamps.find(({ id }) => id === this.own.hung);
    if (this.button.hidden || !lamp || this.pictured === lamp.id) return;
    this.pictured = lamp.id;
    this.button.replaceChildren(spriteCanvas(lampPicture(lamp.mark), lampColors(lamp), 2));
    this.button.setAttribute('aria-label', `Change the lamp. ${lamp.name} hangs now`);
  }

  private openPanel(isShop: boolean): void {
    this.options.stopFishing();
    this.options.shutPanels();
    this.panel.open(isShop);
  }

  // ------------------------------------------------------------ the ways for boats

  /** Where to sail first for a spot in another hall, or out of doors. */
  wayTo(from: Spot, to: Spot): Spot | undefined {
    const { gates } = this.options.rules;
    const open = gates.filter(({ opens }) => !opens || this.options.isAt(opens.quest, opens.from));
    return boatWay(open, hallAt(from), hallAt(to));
  }

  /** The file and the halls to have ready behind the gates near a player. */
  wanted(x: number, z: number): { packs: string[]; near: string[] } {
    const here = hallAt({ x, z });
    const near = this.options.rules.gates
      .flatMap(({ a, b }) => [
        { side: a, to: b.room },
        { side: b, to: a.room },
      ])
      .filter(({ side }) => side.room === here)
      .map(({ side, to }) => ({ to, away: Math.hypot(side.x - x, side.z - z) }));
    return {
      packs: near.some(({ away }) => away < SENT_WITHIN) ? [PACK] : [],
      near: near.filter(({ away }) => away < BUILT_WITHIN).flatMap(({ to }) => to ?? []),
    };
  }

  // ------------------------------------------------------------ drawing

  get lamps(): readonly THREE.Vector3[] {
    if (!this.group.visible) return [];
    const flames = this.flames.filter(({ shown }) => shown.visible).map(({ light }) => light);
    return [...[...this.hung.values()].map(({ light }) => light), ...flames];
  }

  private build(): boolean {
    if (this.isBuilt) return true;
    const { models, rules, ledge } = this.options;
    if (!models.holds(PACK)) return false;
    this.isBuilt = true;
    for (const { x, y, z } of rules.wicks.spots) {
      const shown = models.spawn('wick-flame');
      shown.position.set(x, y, z);
      const color = PALETTE.lantern as number;
      this.flames.push({
        shown,
        light: Object.assign(new THREE.Vector3(x, y + 0.9, z), { color }),
      });
      this.group.add(shown);
    }
    for (const { x, z } of rules.cells.spots) {
      const [cool, warm] = [models.spawn('comb-cell', 0), models.spawn('comb-cell', 1)];
      cool.position.set(x, 0, z);
      warm.position.set(x, 0, z);
      this.cells.push({ cool, warm });
      this.group.add(cool, warm);
    }
    // The wall stands to the west of where one presses, and looks east.
    const { across, high, down, behind } = SEAL_ROWS;
    for (let i = 0; i < rules.seals.most; i++) {
      const seal = models.spawn('wax-seal');
      seal.rotation.y = Math.PI / 2;
      seal.position.set(
        rules.seals.x - behind,
        ledge + high - Math.floor(i / 4) * down,
        rules.seals.z + (1.5 - (i % 4)) * across,
      );
      this.pressed.push(seal);
      this.group.add(seal);
    }
    const last = rules.gates.find(({ opens }) => opens);
    if (last) {
      this.plug = models.spawn('wax-plug');
      this.plug.position.set(last.a.x, 0, last.a.z);
      this.plug.rotation.y = ((last.a.way + 180) / 180) * Math.PI;
      this.group.add(this.plug);
    }
    this.show();
    return true;
  }

  private show(): void {
    this.flames.forEach(({ shown }, i) => {
      shown.visible = this.lit[i] === true;
    });
    this.pressed.forEach((seal, i) => {
      seal.visible = i < this.seals;
    });
  }

  /** `mine`: the player's own boat, while they are aboard. */
  update(
    hour: number,
    player: Spot,
    boats: Iterable<LampBoat>,
    mine: { boat: Boat; at: Pose } | undefined,
  ): void {
    const { rules, isAt } = this.options;
    const here = hallAt(player);
    const isHall = rules.gates.some(({ a, b }) => here && (a.room === here || b.room === here));
    this.room = isHall ? here : undefined;
    if (!this.room && this.panel.isOpen) this.panel.close();
    this.warn(mine);
    this.group.visible = this.room !== undefined && this.build();
    const seen = new Set<string>();
    if (this.group.visible) {
      const warm = warmCell(rules.cells, hour);
      if (warm !== this.warm) {
        this.warm = warm;
        this.cells.forEach((cell, i) => {
          cell.warm.visible = i === warm;
          cell.cool.visible = i !== warm;
        });
      }
      const opens = rules.gates.find((gate) => gate.opens)?.opens;
      if (this.plug && opens) this.plug.visible = !isAt(opens.quest, opens.from);
      for (const one of boats) {
        if (hallAt(one.at) !== this.room) continue;
        seen.add(one.ownerId);
        this.hang(one);
      }
    }
    for (const [ownerId, one] of this.hung) {
      if (seen.has(ownerId)) continue;
      this.takeIn(one);
      this.hung.delete(ownerId);
    }
  }

  /** Whoever sails one that is too large is told so before they are right up against the rock. */
  private warn(mine: { boat: Boat; at: Pose } | undefined): void {
    const { rules, say } = this.options;
    const slit = rules.gates.find(({ a }) => !a.room)?.a;
    if (!mine || !slit) return;
    const away = Math.hypot(mine.at.x - slit.x, mine.at.z - slit.z) - mine.boat.length / 2;
    if (away > rules.gate.warns * 1.5) this.isWarned = false;
    if (this.isWarned || away > rules.gate.warns) return;
    this.isWarned = true;
    const why = tooLarge(rules, mine.boat);
    if (why) say(rules.words[why], 7);
  }

  private hang(on: LampBoat): void {
    const { boat, at, deck } = on;
    let one = this.hung.get(on.ownerId);
    if (one && (one.lamp !== on.lamp || one.root !== on.root)) {
      this.takeIn(one);
      one = undefined;
    }
    if (!one) {
      one = this.hangUp(on);
      this.hung.set(on.ownerId, one);
    }
    const bow = boat.length / 2;
    const x = at.x + Math.sin(at.facing) * bow;
    const z = at.z + Math.cos(at.facing) * bow;
    one.pool.position.set(x, ON_WATER, z);
    one.light.set(x, deck + HOOK - 0.4, z);
  }

  /** On a hook of its own at the bow, with a round of its light on the water. */
  private hangUp({ boat, root, deck, lamp }: LampBoat): Hung {
    const { rules, models } = this.options;
    const which = Math.max(
      0,
      rules.lamps.findIndex(({ id }) => id === lamp),
    );
    const color = rules.lamps[which]?.color ?? (PALETTE.lantern as number);
    const iron = new THREE.MeshLambertNodeMaterial({ color: PALETTE.iron });
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, HOOK, 0.09), iron);
    post.position.y = HOOK / 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.46), iron);
    arm.position.set(0, HOOK, 0.2);
    const glass = models.spawn('candle-glass', which);
    glass.position.set(0, HOOK, 0.4);
    const group = new THREE.Group();
    group.add(post, arm, glass);
    group.position.set(0, deck, boat.length / 2 - 0.55);
    root.add(group);
    const { geometry, material } = poolOfLight(color, LIGHTS + boat.length / 4, this.level);
    const pool = new THREE.Mesh(geometry, material);
    pool.renderOrder = 2;
    this.group.add(pool);
    return { root, group, pool, lamp, light: Object.assign(new THREE.Vector3(), { color }) };
  }

  private takeIn({ group, pool }: Hung): void {
    group.removeFromParent();
    pool.removeFromParent();
    pool.geometry.dispose();
    (pool.material as THREE.Material).dispose();
  }
}
