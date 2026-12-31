import type { ThunderhearthRules } from '@fishly/content';
import { FLINT_SPOTS } from '@fishly/content/lanternquay';
import {
  greatRodAt,
  isWholeTune,
  type RodPhase,
  ringingAt,
  type ThunderhearthMessage,
  type ThunderhearthProblem,
  type ThunderhearthRequest,
  tongsHold,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ThunderhearthEffect } from '../audio/thunderhearthRecipes';
import type { Sparks } from '../effects/Sparks';
import type { LineUse } from '../lines/LineShow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { boltShape } from '../stormcrown/bolt';
import { SEEN_FAR } from '../view/seen';

const THINGS = 'islet-thunderhearth';
/** From this near what moves is drawn, and what happens there is said. */
const NEAR = SEEN_FAR + 26;
const SAID = 60;
/** How far under the head of its mast the foot of the great rod lies while it rests, and standing. */
const RESTS = -5.4;
const STANDS = 7;
/** Seconds that the stroke in the great rod is seen. */
const BOLT = 0.5;
/** How long the pane takes to go down into the ground, and how deep. */
const OPENS = 1.6;
const DEEP = 3.7;
/** Seconds that the light in a tree that was rung takes to go out. */
const RINGS = 1.4;
/** Seconds between two notes of the Organ. */
const BEAT = 0.75;
/** Metres over the ground at which the crown of a ringing tree hangs, the lowest note first. */
const crownOf = (tree: number): number => 7.4 - tree * 0.55;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
/** The light in each of the seven, as `NOTES` in `tools/models/place_thunderhearth_things.py` has it. */
const LIGHTS = [
  ramp('glassPale', 'glassGreen', 'glassDeep'),
  ramp('glassPale', 'glassGreen', 'glassGreen'),
  ramp('sparkWhite', 'glassPale', 'glassGreen'),
  ramp('sparkWhite', 'glassWhite', 'glassPale'),
  ramp('sparkWhite', 'emberRose', 'paneRose'),
  ramp('sparkWhite', 'paneRose', 'paneRose'),
  ramp('sparkWhite', 'oddRose', 'paneRose'),
];
const STRUCK = ramp('sparkWhite', 'crownGoldLight', 'paneViolet');
const BREATH = ramp('sparkWhite', 'ashLight', 'flintStoneLight');

const PROBLEMS: Readonly<Record<ThunderhearthProblem, string>> = {
  away: 'Stand nearer to it.',
  fishing: 'Not with a line out.',
  rests: 'It has been struck. The copper has to cool.',
  coins: 'Garnet hangs a price on them, and it is more than you carry.',
  had: 'You have the tongs already.',
};

const minutes = (seconds: number): string => {
  const left = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(left / 60)}:${`${left % 60}`.padStart(2, '0')}`;
};

interface Spot {
  x: number;
  z: number;
}

export interface ThunderhearthShowOptions {
  rules: ThunderhearthRules;
  models: ModelLibrary;
  sparks: Sparks;
  /** Whether the player wants nothing to flash. */
  isCalm: () => boolean;
  ask: (request: ThunderhearthRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: ThunderhearthEffect, x: number, z: number, note?: number) => void;
  thunder: (near: number) => void;
  stopFishing: () => void;
}

/**
 * What players do on Thunderhearth, the island of fire and lightning, as the page has it: the great
 * rod, the trees that ring, the splash that opens and the tongs. The room says when each of it was
 * done, and its clock tells the rest (`packages/shared/src/thunderhearth.ts`).
 */
export class ThunderhearthShow {
  readonly group = new THREE.Group();
  private readonly rod = new THREE.Group();
  private readonly leaf = new THREE.Group();
  private readonly bolt: THREE.Mesh;
  private isBuilt = false;
  private offset: number | undefined;
  private raised: number | undefined;
  private open = 0;
  private tongs = 0;
  private phase: RodPhase | undefined;
  private stood = 0;
  private sunk = 0;
  private player: Spot = { x: Number.POSITIVE_INFINITY, z: 0 };
  private rung: { tree: number; at: number } | undefined;
  private organ: { count: number; at: number } | undefined;
  private due = 0;
  private hadTongs = false;

  constructor(private readonly options: ThunderhearthShowOptions) {
    this.group.name = 'thunderhearth';
    this.group.visible = false;
    const { mast, splash } = FLINT_SPOTS;
    const { x, z } = options.rules.middle;
    this.rod.position.set(x + mast.x, mast.y + RESTS, z + mast.z);
    this.leaf.position.set(x + splash.x, splash.y, z + splash.z + 4.86 * splash.size);
    this.leaf.scale.setScalar(splash.size);
    this.bolt = new THREE.Mesh(
      boltShape(),
      new THREE.MeshBasicNodeMaterial({
        ...{ color: PALETTE.sparkWhite, side: THREE.DoubleSide, fog: false },
      }),
    );
    this.bolt.position.set(x + mast.x, mast.y + STANDS + 17.6, z + mast.z);
    this.bolt.scale.set(2.6, 2.2, 2.6);
    this.bolt.visible = false;
    this.group.add(this.rod, this.leaf, this.bolt);
  }

  private get clock(): number {
    return performance.now() / 1000 + (this.offset ?? 0);
  }

  private isNear({ x, z }: Spot, reach: number): boolean {
    return Math.hypot(this.player.x - x, this.player.z - z) < reach;
  }

  /** Whether the water under the great rod is struck, for the name of a water and the book. */
  get isCharged(): boolean {
    return greatRodAt(this.options.rules.rod, this.raised, this.clock).phase === 'charged';
  }

  /** Whether the splash stands open. */
  get isOpen(): boolean {
    return this.offset !== undefined && this.open > this.clock;
  }

  /** Whether the tongs that the player has borrowed hold a line over this lava. */
  holds(water: { area: string; habitat: string }): boolean {
    return this.tongs > this.clock && tongsHold(this.options.rules, water);
  }

  // ------------------------------------------------------------ what the room says

  hear(message: ThunderhearthMessage): void {
    const { rules, say, play } = this.options;
    switch (message.type) {
      case 'now': {
        const offset = message.clock - performance.now() / 1000;
        // The word that came quickest tells the time.
        this.offset =
          this.offset === undefined || Math.abs(offset - this.offset) > 5
            ? offset
            : Math.max(offset, this.offset);
        const { mast } = rules.rod;
        if (message.raised !== undefined && message.raised !== this.raised) {
          if (message.by && this.isNear(mast, SAID)) {
            play('rodRises', mast.x, mast.z);
            say('Up it goes. Stand back a little, and look at the sky.', 5);
          }
        }
        this.raised = message.raised;
        const opened = (message.open ?? 0) > this.open + 1;
        this.open = message.open ?? 0;
        const door = this.leaf.position;
        if (opened && this.isNear(door, SAID)) {
          play('glassOpens', door.x, door.z);
          say('The great splash has heard it. There is a way in, for a minute.', 6);
        }
        if (message.tongs !== undefined && message.tongs > this.tongs + 1) {
          play('tongsTaken', this.player.x, this.player.z);
          say(`The tongs hold your line over the lava here, for ${minutes(rules.tongs.lasts)}.`, 6);
        }
        this.tongs = message.tongs ?? 0;
        this.hadTongs = this.tongs > this.clock;
        break;
      }
      case 'rung':
        this.ring(message.tree, message.count);
        break;
      case 'refused':
        say(PROBLEMS[message.problem], 4);
        break;
    }
  }

  /** The connection is gone, and with it what the room knew. */
  clear(): void {
    this.offset = undefined;
    this.raised = undefined;
    this.phase = undefined;
    this.open = 0;
    this.tongs = 0;
    this.hadTongs = false;
  }

  private ring(tree: number, count: number): void {
    const { rules, play, say } = this.options;
    const spot = rules.tune.trees[tree];
    if (!spot || !this.isNear(spot, SAID)) return;
    play(count > 0 ? 'glassTree' : 'glassWrong', spot.x, spot.z, tree);
    this.rung = { tree, at: this.clock };
    this.shine(tree, count > 0 ? 18 : 6);
    if (
      this.isNear(spot, rules.tune.reach + 1) &&
      count > 1 &&
      !isWholeTune(rules.tune, { count, at: 0 })
    ) {
      say(`That is how it goes on. ${count} of ${rules.tune.tune.length}.`, 3);
    }
  }

  // ------------------------------------------------------------ what there is to do

  /** By the wheel of the great rod, the hearth with the tongs or one of the seven trees. */
  boardUse(x: number, z: number): (LineUse & { away: number }) | undefined {
    if (this.offset === undefined) return undefined;
    const { rules, ask, say, stopFishing } = this.options;
    const { mast } = rules.rod;
    const toMast = Math.hypot(mast.x - x, mast.z - z);
    if (toMast <= mast.reach) {
      const { phase, left } = greatRodAt(rules.rod, this.raised, this.clock);
      const words: Readonly<Record<RodPhase, string>> = {
        still: 'Raise the great rod',
        rises: 'It is on its way',
        charged: `The water is struck ${minutes(left)}`,
        rests: `The copper cools ${minutes(left)}`,
      };
      return {
        label: words[phase],
        away: toMast,
        use: () => {
          if (phase !== 'still') return say(PROBLEMS.rests, 4);
          stopFishing();
          ask({ type: 'raise' });
        },
      };
    }
    const { counter, price } = rules.tongs;
    const toTongs = Math.hypot(counter.x - x, counter.z - z);
    if (toTongs <= counter.reach) {
      const left = this.tongs - this.clock;
      return {
        label:
          left > 0
            ? `Lava tongs ${minutes(left)}`
            : `Borrow lava tongs for ${price.toLocaleString('en-GB')}`,
        away: toTongs,
        use: () => {
          if (left > 0) return say(PROBLEMS.had, 4);
          ask({ type: 'borrow' });
        },
      };
    }
    const tree = ringingAt(rules.tune, { x, z });
    const spot = tree === undefined ? undefined : rules.tune.trees[tree];
    if (!spot) return undefined;
    return {
      label: 'Ring the tree',
      away: Math.hypot(spot.x - x, spot.z - z),
      use: () => {
        stopFishing();
        ask({ type: 'ring' });
      },
    };
  }

  // ------------------------------------------------------------ drawing

  update(delta: number, player: Spot): void {
    this.player = player;
    const { rules, models, say } = this.options;
    this.group.visible = this.isNear(rules.middle, NEAR + 90);
    if (this.hadTongs && this.tongs <= this.clock) {
      this.hadTongs = false;
      say('The tongs have gone back to Garnet. The lava is as hot as it was.', 5);
    }
    if (!this.group.visible) return;
    if (!this.isBuilt) {
      if (!models.holds(THINGS)) return;
      this.isBuilt = true;
      this.rod.add(models.spawn('flint-great-rod'));
      this.leaf.add(models.spawn('flint-splash-leaf'));
    }
    this.moveRod(delta);
    this.moveLeaf(delta);
    this.playOrgan();
    if (this.rung && this.clock - this.rung.at > RINGS) this.rung = undefined;
    if (this.isCharged) this.sparkleRod(delta);
  }

  private moveRod(delta: number): void {
    const { rules, play, thunder, isCalm, say } = this.options;
    const { rod } = rules;
    const { phase, left } = greatRodAt(rod, this.raised, this.clock);
    const isUp = phase === 'rises' || phase === 'charged';
    const pace = delta / rod.stands;
    this.stood = Math.max(0, Math.min(1, this.stood + (isUp ? pace : -pace * 0.5)));
    // It goes up tooth by tooth.
    const teeth = Math.round(this.stood * 24) / 24;
    this.rod.position.y = FLINT_SPOTS.mast.y + RESTS + (STANDS - RESTS) * teeth;
    if (phase === 'charged' && this.phase === 'rises' && this.isNear(rod.mast, NEAR)) {
      play('rodStruck', rod.mast.x, rod.mast.z);
      play('waterWakes', rod.mast.x, rod.mast.z);
      thunder(0.4);
      this.burst();
      if (this.isNear(rod.mast, SAID))
        say(`Struck. The water under it is awake for ${minutes(left)}.`, 6);
    }
    this.phase = phase;
    const since = rod.lasts - left;
    this.bolt.visible = phase === 'charged' && since < BOLT && !isCalm();
  }

  private moveLeaf(delta: number): void {
    const pace = delta / OPENS;
    this.sunk = Math.max(0, Math.min(1, this.sunk + (this.isOpen ? pace : -pace)));
    const { y, size } = FLINT_SPOTS.splash;
    this.leaf.position.y = y - Math.round(this.sunk * 16) * (DEEP / 16) * size;
    this.leaf.visible = this.sunk < 1;
  }

  /** Now and then the Organ breathes the tune that opens the splash, for whoever listens. */
  private playOrgan(): void {
    const { organ, tune } = this.options.rules.tune;
    if (!this.isNear(organ, organ.heard)) {
      this.organ = undefined;
      return;
    }
    const now = this.clock;
    const { count, at } = this.organ ?? { count: 0, at: now + 2 };
    this.organ = { count, at };
    if (now < at) return;
    const note = tune[count];
    if (note === undefined) return;
    this.options.play('organPipe', organ.x, organ.z, note);
    this.breathe(note);
    const isLast = count + 1 >= tune.length;
    this.organ = isLast
      ? { count: 0, at: now + organ.every }
      : { count: count + 1, at: now + BEAT };
  }

  /** A puff over the pipe that sounds: the lower the note, the farther to the left. */
  private breathe(note: number): void {
    const { sparks, rules } = this.options;
    const { x, y, z } = FLINT_SPOTS.organ;
    const along = (note - 3) * 2.6;
    for (let i = 0; i < sparks.howMany(12); i++) {
      sparks.add({
        ...{ x: rules.middle.x + x + along + (Math.random() - 0.5), z: rules.middle.z + z + 1.4 },
        ...{ y: y + 14 - Math.abs(along) * 0.9 + Math.random(), vy: 1.8 + Math.random() * 1.4 },
        ...{ vx: (Math.random() - 0.5) * 0.5, vz: 0.2, life: 1.2 + Math.random() * 0.8 },
        ...{ ramp: BREATH, shapes: ['pair', 'dot', 'dot'] },
      });
    }
  }

  /** The drops of a tree that was rung throw their own light. */
  private shine(tree: number, count: number): void {
    const { sparks, rules } = this.options;
    const spot = rules.tune.trees[tree];
    if (!spot) return;
    for (let i = 0; i < sparks.howMany(count); i++) {
      const turn = (i / count) * Math.PI * 2;
      sparks.add({
        ...{ x: spot.x + Math.sin(turn) * 1.6, z: spot.z + Math.cos(turn) * 1.6 },
        ...{ y: FLINT_SPOTS.ash + crownOf(tree) + Math.random(), vy: 0.3 + Math.random() * 0.5 },
        ...{ vx: Math.sin(turn) * 0.9, vz: Math.cos(turn) * 0.9, life: 0.9 + Math.random() * 0.6 },
        ...{ ramp: LIGHTS[tree] ?? STRUCK, shapes: ['star', 'plus', 'dot'] },
      });
    }
  }

  private burst(): void {
    const { sparks } = this.options;
    const { x, y, z } = this.bolt.position;
    for (let i = 0; i < sparks.howMany(34); i++) {
      const turn = Math.random() * Math.PI * 2;
      sparks.add({
        ...{ x, y: y - Math.random() * 14, z, gravity: 4, vy: 1 + Math.random() * 3 },
        ...{ vx: Math.sin(turn) * 3, vz: Math.cos(turn) * 3, life: 0.9 + Math.random() * 0.7 },
        ...{ ramp: STRUCK, shapes: ['star', 'plus', 'dot'] },
      });
    }
  }

  /** While the water is awake, sparks run down the great rod. */
  private sparkleRod(delta: number): void {
    const { sparks, rules } = this.options;
    const { mast } = rules.rod;
    if (!this.isNear(mast, SAID)) return;
    for (this.due += 9 * delta * sparks.share; this.due >= 1; this.due--) {
      const turn = Math.random() * Math.PI * 2;
      sparks.add({
        ...{ x: mast.x + Math.sin(turn) * 0.7, z: mast.z + Math.cos(turn) * 0.7 },
        ...{ y: this.rod.position.y + Math.random() * 15, vx: 0, vy: -1.6, vz: 0 },
        ...{ life: 0.7 + Math.random() * 0.5, ramp: STRUCK, shapes: ['plus', 'dot', 'dot'] },
      });
    }
  }
}
