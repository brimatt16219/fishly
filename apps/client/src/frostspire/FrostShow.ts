import { FROST, PERRIN_AT, THAW } from '@fishly/content';
import {
  broughtBy,
  type FrostMessage,
  type FrostProblem,
  type FrostRequest,
  holeFor,
  type IceHole,
  type SlideState,
  sawnAt,
  sawProblem,
  slideAt,
  whiteAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ReachEffect } from '../audio/reachRecipes';
import type { Sparks } from '../effects/Sparks';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { faceted } from '../render/toon';
import { FlatShadows } from '../skyglass/FlatShadows';
import type { TrapUse } from '../traps/TrapDesk';
import { PALETTE as INK } from '../ui/palette';
import { paint } from '../ui/pixelArt';
import { drawOil } from './drawOil';
import { reachShare } from './look';
import { type AirFrame, ReachAir } from './ReachAir';
import { HoleShape, RimeIce } from './RimeIce';
import { SkyPool } from './SkyPool';

export interface FrostEvents {
  ask: (request: FrostRequest) => void;
  say: (words: string, lasts?: number) => void;
  playAt: (effect: ReachEffect, x: number, z: number, size?: number) => void;
  play: (effect: ReachEffect) => void;
  tremble: () => void;
  /** Whether the player owns a thing: the bobber out of the hatch. */
  owns: (bobber: string) => boolean;
}

export interface FrostFrame {
  delta: number;
  seconds: number;
  hour: number;
  dark: number;
  player: THREE.Vector3;
  facing: number;
  /** On their own feet, out of doors, with no line out and no panel open. */
  free: boolean;
  /** Whether anything of the world out of doors is seen at all. */
  isOut: boolean;
  /** How full the lantern is, and seconds it still burns, as the room has it. */
  oil: number;
  burns: number;
  /** The ice round Perrin Thole, as this player's own tale has it. */
  perrin: 'whole' | 'thaws' | 'gone';
  air: AirFrame;
  /** Under the player's panel, in pixels of the page, and whether something lies over all this. */
  top: number;
  covered: boolean;
  touch: boolean;
  /** Orrowen is up: no fish swims under the lake, and what lay there still has gone. */
  taken: boolean;
}

const PROBLEMS: Readonly<Record<FrostProblem, string>> = {
  near: 'Too near another hole. One would run into the other.',
  edge: 'Too near the shore. The ice goes down to the ground here.',
  kept: 'Not here.',
  away: 'You are too far away.',
  trading: 'Finish your trade first.',
  oil: 'There is not oil enough in it yet. Every fish landed on the Reach is a drop.',
  taken: 'You have been through this already.',
  none: 'Nothing has come down for a while.',
  shut: 'The hatch is shut. It opens when nobody would be out.',
  coins: 'Not enough coins.',
  owned: 'You have one already.',
};
/** How far up the ring of the great lantern is in its model, in metres. */
const LANTERN_RING = 8.2;
/** Seconds the light of the lantern takes to come up over everything, and to go. */
const LIGHTS_UP = 5;
const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const SNOW = ramp('paintWhite', 'snow', 'snowShade', 'iceBlue');
const DUST = ramp('sparkWhite', 'iceSheet', 'iceBlue');
const GOLD = ramp('sparkWhite', 'lantern', 'sunGold', 'coralOrange');
const LIGHTS = ramp('sparkWhite', 'poolMint', 'marrowGlow', 'finViolet');
/** Within this of the lake anything on it can be seen. */
const NEAR = 60;
/** How far off the ice counts as something to use, in metres: farther than anything one can reach. */
const ICE_AWAY = 20;
/** Seconds between two strokes of a sleeve that are heard. */
const RUB_EVERY = 0.46;
const RUB_NOTE = 'You rub the snow off the ice as you walk.';

/**
 * Everything at Frostspire Reach that moves, changes or can be done: the ice
 * and what swims under it, the holes, the lantern and its lights, the slide,
 * the blizzard, and the pool of sky.
 */
export class FrostShow {
  readonly group = new THREE.Group();
  readonly ice = new RimeIce();
  readonly shadows: FlatShadows;
  /** Its small lantern and a figure, under the player's panel. */
  readonly meter = document.createElement('div');
  private readonly picture = document.createElement('canvas');
  private readonly words = document.createElement('span');
  private meterShown = '';
  private readonly air = new ReachAir();
  private readonly pool: SkyPool;
  private readonly snow = new Steam(130, PALETTE.snow);
  private readonly holes = new Map<number, { hole: IceHole; shape: HoleShape; share: number }>();
  private readonly mark: THREE.Mesh;
  private block: THREE.Group | undefined;
  private iced = 1;
  /** Where the player stood last, and for how many seconds. */
  private stood = { x: 0, z: 0, for: 0 };
  private lamps: { unlit: THREE.Group; lit: THREE.Group } | undefined;
  private rubs = false;
  private sawing: { until: number; x: number; z: number } | undefined;
  private readonly saws = new Map<string, { until: number; x: number; z: number }>();
  private lit = 0;
  private white = 0;
  private slid: SlideState['state'] | undefined;
  private wasWhite = false;
  private due = { rub: 0, saw: 0, slide: 0, gust: 0, glow: 0, dust: 0, thaw: 0 };
  private now = 0;
  private hour = 12;
  private pixel = 3;
  private ratio = 1;
  private taught = false;

  constructor(
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
    private readonly events: FrostEvents,
    pool: { outline: readonly (readonly [number, number])[]; y: number },
  ) {
    this.group.name = 'frostspire reach';
    this.shadows = new FlatShadows(FROST.shadows, FROST.lake.y, {
      seen: this.ice.seenAt(),
      day: 0x122b47,
      night: 0x0a1626,
    });
    this.pool = new SkyPool(pool.outline, pool.y);
    this.mark = new THREE.Mesh(
      faceted(new THREE.RingGeometry(FROST.hole.radius - 0.09, FROST.hole.radius, 12)),
      new THREE.MeshBasicNodeMaterial({ color: PALETTE.tentOrange }),
    );
    this.mark.geometry.rotateX(-Math.PI / 2);
    this.mark.visible = false;
    this.mark.raycast = () => {};
    this.group.add(
      this.ice.mesh,
      this.shadows.group,
      this.pool.mesh,
      this.snow.mesh,
      this.mark,
      this.air.group,
    );
    this.meter.id = 'frost-meter';
    this.meter.className = 'panel';
    this.meter.hidden = true;
    this.meter.append(this.picture, this.words);
  }

  /** What its look goes by, each from 0 to 1. */
  get whiteness(): number {
    return this.white;
  }
  get light(): number {
    return this.lit;
  }
  get isRubbing(): boolean {
    return this.rubs;
  }

  setScreen(pixel: number, ratio: number): void {
    this.pixel = pixel;
    this.ratio = ratio;
    this.meterShown = '';
  }

  hear(message: FrostMessage): void {
    switch (message.type) {
      case 'shadows':
        this.shadows.hear(message.shadows);
        break;
      case 'ice':
        this.ice.hear(message);
        break;
      case 'holes':
        this.showHoles(message.holes);
        break;
      case 'saws': {
        const { x, z } = message;
        this.saws.set(message.by, { until: this.now + FROST.hole.seconds, x, z });
        break;
      }
      case 'found': {
        const { words, coins, bait } = message;
        const more = [
          ...(coins > 0 ? [`${coins.toLocaleString('en')} coins`] : []),
          ...(bait ? [`${bait.count} bait`] : []),
        ];
        this.events.say(more.length > 0 ? `${words} (${more.join(', ')})` : words, 6);
        this.puffs(FROST.slide.foot.x, FROST.slide.foot.z, 6);
        break;
      }
      case 'lit': {
        const { x, y, z } = FROST.lantern.hangs;
        this.events.play('lanternLit');
        this.events.say(
          `${message.by} has lit the lantern. For five minutes the ice lies open.`,
          7,
        );
        this.burst(x, y - 3, z, GOLD, 40, 4);
        break;
      }
      case 'refused':
        this.rubs = message.problem === 'away' ? false : this.rubs;
        this.sawing = undefined;
        this.events.say(PROBLEMS[message.problem]);
        break;
    }
  }

  /** The connection is gone, and with it all that the room knew. */
  left(): void {
    this.shadows.forget();
    this.showHoles([]);
    this.rubs = false;
    this.sawing = undefined;
    this.ice.hear({ all: true, clear: [], snow: [] });
  }

  /** Where a line goes that is let down here: into the hole before the player. Off the ice this says nothing. */
  lands(x: number, z: number, facing: number): { x: number; z: number } | undefined {
    if (!this.ice.grid.covers(x, z)) return undefined;
    const holes = [...this.holes.values()].map(({ hole }) => hole);
    return holeFor(FROST, holes, x, z, facing);
  }

  /** On the ice with no hole to fish in: words that say so. */
  needsHole(x: number, z: number, facing: number): string | undefined {
    return this.ice.grid.covers(x, z) && !this.lands(x, z, facing) ? FROST.hole.none : undefined;
  }

  /** A ring on the pool of sky. */
  ring(x: number, z: number): void {
    this.pool.ring(x, z);
  }

  // ------------------------------------------------------------ what can be done

  use(x: number, z: number, facing: number): TrapUse | undefined {
    const { ask, owns } = this.events;
    if (this.ice.grid.covers(x, z) && !this.ice.grid.isKept(x, z)) return this.onIce(x, z, facing);
    const near = (spot: { x: number; z: number; reach: number }): number | undefined => {
      const away = Math.hypot(spot.x - x, spot.z - z);
      return away <= spot.reach ? away : undefined;
    };
    const lamp = near(FROST.lantern);
    if (lamp !== undefined && this.lit === 0) {
      return { label: 'Light the lantern', away: lamp, use: () => ask({ type: 'light' }) };
    }
    const foot = near(FROST.slide.foot);
    if (foot !== undefined && broughtBy(FROST, this.hour) !== undefined) {
      return { label: 'Look through the snow', away: foot, use: () => ask({ type: 'look' }) };
    }
    const hatch = near(FROST.hatch);
    if (hatch !== undefined && this.white > 0 && !owns(FROST.hatch.bobber)) {
      const { price } = FROST.hatch;
      return {
        label: `Buy the thing in the hatch, ${price.toLocaleString('en')}`,
        away: hatch,
        use: () => ask({ type: 'hatch' }),
      };
    }
    return undefined;
  }

  private onIce(x: number, z: number, facing: number): TrapUse {
    const { ask, say } = this.events;
    const saw = () => {
      const at = sawnAt(FROST, x, z, facing);
      const holes = [...this.holes.values()].map(({ hole }) => hole);
      const problem = sawProblem(FROST, this.ice.grid, holes, at.x, at.z);
      if (problem) {
        say(PROBLEMS[problem]);
        return;
      }
      if (this.rubs) this.stopRubbing();
      this.sawing = { until: this.now + FROST.hole.seconds, ...at };
      ask({ type: 'saw', facing });
    };
    const rub = () => {
      if (this.rubs) this.stopRubbing();
      else {
        this.rubs = true;
        ask({ type: 'rub', on: true });
        if (!this.taught) say(RUB_NOTE, 5);
        this.taught = true;
      }
    };
    // Where one can see, sawing comes first; on snow, rubbing.
    const [first, second] = [
      { label: 'Saw a hole', use: saw },
      { label: this.rubs ? 'Stop rubbing' : 'Rub the snow', use: rub },
    ];
    // The ice is there wherever one stands on it, so whoever or whatever else is near comes first,
    // but for the end of a rub that has begun.
    if (this.rubs) return { ...second, away: 0.9, also: first };
    return this.ice.isClear(x, z)
      ? { ...first, away: ICE_AWAY, also: second }
      : { ...second, away: ICE_AWAY, also: first };
  }

  private stopRubbing(): void {
    this.rubs = false;
    this.events.ask({ type: 'rub', on: false });
  }

  /** Where one stands still to saw, and is being held to it. */
  get isSawing(): boolean {
    return this.sawing !== undefined;
  }

  // ------------------------------------------------------------ frames

  update(frame: FrostFrame): void {
    const { delta, seconds, player, hour } = frame;
    this.now = seconds;
    this.hour = hour;
    const share = frame.isOut ? reachShare(player.x, player.z) : 0;
    this.group.visible = share > 0;
    this.white = share > 0 ? whiteAt(FROST, hour) : 0;
    const step = delta / LIGHTS_UP;
    this.lit += Math.max(-step, Math.min(step, (frame.burns > 0 ? 1 : 0) - this.lit));
    this.layMeter(frame, share);
    if (share <= 0) {
      if (this.rubs) this.stopRubbing();
      this.slid = undefined;
      return;
    }
    this.hangLamp(frame);
    this.thaw(frame);
    this.air.update(delta, seconds, share, this.white, frame.air);
    this.pool.update(seconds, this.lit);
    const onLake = Math.hypot(player.x - FROST.lake.x, player.z - FROST.lake.z) < NEAR;
    this.ice.update(delta, seconds, frame.dark, this.lit);
    this.shadows.update(delta, seconds, frame.dark);
    this.shadows.group.visible = !frame.taken;
    this.ice.takes(frame.taken, delta);
    this.work(frame, onLake);
    this.slide(frame);
    this.blow(frame);
    this.snow.update(delta);
    for (const one of this.holes.values()) {
      const aim = one.hole.left / FROST.hole.fish;
      one.share += (aim - one.share) * Math.min(1, delta * 3);
      one.shape.show(one.share);
    }
  }

  /** Rubbing and sawing, as they look. */
  private work(frame: FrostFrame, onLake: boolean): void {
    const { player, facing, seconds, free } = frame;
    const { grid } = this.ice;
    if (this.rubs && (!grid.covers(player.x, player.z) || !frame.isOut)) this.rubs = false;
    if (this.rubs) {
      this.ice.rub(player.x, player.z);
      if (seconds >= this.due.rub) {
        this.due.rub = seconds + RUB_EVERY;
        this.events.playAt('iceRub', player.x, player.z);
        for (let i = this.sparks.howMany(5); i > 0; i--) {
          const way = facing + (Math.random() - 0.5) * 2.4;
          this.sparks.add({
            x: player.x + Math.sin(way) * 0.6,
            y: FROST.lake.y + 0.1,
            z: player.z + Math.cos(way) * 0.6,
            vx: Math.sin(way) * 1.2,
            vz: Math.cos(way) * 1.2,
            vy: 0.9,
            gravity: 4,
            life: 0.5,
            ramp: SNOW,
            shapes: ['dot', 'plus', 'dot'],
          });
        }
      }
    }
    const saw = this.sawing;
    if (saw && seconds > saw.until + 0.5) this.sawing = undefined;
    this.mark.visible =
      onLake &&
      free &&
      !frame.taken &&
      grid.covers(player.x, player.z) &&
      !this.rubs &&
      this.lands(player.x, player.z, facing) === undefined;
    if (this.mark.visible || saw) {
      const at = saw ?? sawnAt(FROST, player.x, player.z, facing);
      this.mark.visible = true;
      this.mark.position.set(at.x, FROST.lake.y + 0.05, at.z);
    }
    if (seconds < this.due.saw) return;
    this.due.saw = seconds + 0.24;
    for (const [by, one] of [...this.saws]) {
      if (seconds > one.until) {
        this.saws.delete(by);
        continue;
      }
      if (Math.random() < 0.4) this.events.playAt('iceSaw', one.x, one.z);
      const around = (1 - (one.until - seconds) / FROST.hole.seconds) * Math.PI * 2;
      const { radius } = FROST.hole;
      this.burst(
        one.x + Math.sin(around) * radius,
        FROST.lake.y + 0.1,
        one.z + Math.cos(around) * radius,
        DUST,
        6,
        1.4,
      );
    }
  }

  private showHoles(holes: readonly IceHole[]): void {
    const kept = new Set(holes.map(({ id }) => id));
    for (const [id, { hole, shape }] of [...this.holes]) {
      if (kept.has(id)) continue;
      this.holes.delete(id);
      this.group.remove(shape.group);
      this.events.playAt('iceSkins', hole.x, hole.z);
    }
    for (const hole of holes) {
      const known = this.holes.get(hole.id);
      if (known) known.hole = hole;
      else {
        const shape = new HoleShape(hole.x, hole.z);
        this.group.add(shape.group);
        this.holes.set(hole.id, { hole, shape, share: hole.left / FROST.hole.fish });
        this.burst(hole.x, FROST.lake.y + 0.2, hole.z, DUST, 14, 2);
        if (this.sawing && Math.hypot(this.sawing.x - hole.x, this.sawing.z - hole.z) < 0.3) {
          this.sawing = undefined;
        }
      }
    }
  }

  /** The ice round the climber: whole, or going down as somebody stands by him. */
  private thaw({ perrin, delta, seconds, player }: FrostFrame): void {
    if (!this.block) {
      if (!this.models.holds('islet-frostspire-reach-arm')) return;
      this.block = this.models.spawn('perrin-block');
      this.block.position.set(PERRIN_AT.x, PERRIN_AT.y, PERRIN_AT.z);
      this.block.rotation.y = (PERRIN_AT.turn * Math.PI) / 180;
      this.group.add(this.block);
      this.iced = perrin === 'gone' ? 0 : 1;
    }
    const { stood } = this;
    if (Math.hypot(player.x - stood.x, player.z - stood.z) > 0.02) {
      this.stood = { x: player.x, z: player.z, for: 0 };
    } else stood.for += delta;
    const beside = Math.hypot(player.x - PERRIN_AT.x, player.z - PERRIN_AT.z) < 4;
    const stays = beside ? Math.min(1, this.stood.for / THAW.seconds) : 0;
    // The last of it goes when the room says so.
    const aim = perrin === 'whole' ? 1 : perrin === 'gone' ? 0 : 1 - 0.85 * stays;
    const before = this.iced;
    this.iced += Math.max(-delta * 0.4, Math.min(delta, aim - this.iced));
    this.block.visible = this.iced > 0.04;
    // Down to his belt, and thinner, in steps that can be seen.
    const steps = Math.ceil(this.iced * 8) / 8;
    this.block.scale.set(
      0.55 + 0.45 * steps,
      Math.max(0.05, 0.3 + 0.7 * steps),
      0.55 + 0.45 * steps,
    );
    if (perrin !== 'whole' && this.iced < before && seconds >= this.due.thaw) {
      this.due.thaw = seconds + 1.1;
      const near = Math.hypot(player.x - PERRIN_AT.x, player.z - PERRIN_AT.z) < 14;
      if (near) this.events.playAt('thaws', PERRIN_AT.x, PERRIN_AT.z);
      for (let i = this.sparks.howMany(4); i > 0; i--) {
        const way = Math.random() * Math.PI * 2;
        this.sparks.add({
          x: PERRIN_AT.x + Math.sin(way) * 0.5,
          y: PERRIN_AT.y + 0.8 + Math.random(),
          z: PERRIN_AT.z + Math.cos(way) * 0.5,
          vx: Math.sin(way) * 0.4,
          vz: Math.cos(way) * 0.4,
          vy: 0,
          gravity: 5,
          life: 0.7,
          ramp: DUST,
          shapes: ['dot', 'dot'],
        });
      }
    }
  }

  private hangLamp({ seconds, burns }: FrostFrame): void {
    if (!this.lamps) {
      if (!this.models.holds('islet-frostspire-reach-hand')) return;
      const { x, y, z } = FROST.lantern.hangs;
      const hang = (variant: number): THREE.Group => {
        // It hangs by its ring, which is that far up in its model.
        const model = this.models.spawn('great-lantern', variant);
        model.position.y = -LANTERN_RING;
        const lamp = new THREE.Group().add(model);
        lamp.position.set(x, y, z);
        this.group.add(lamp);
        return lamp;
      };
      this.lamps = { unlit: hang(0), lit: hang(1) };
    }
    const { unlit, lit } = this.lamps;
    unlit.visible = burns <= 0;
    lit.visible = burns > 0;
    // It swings, by whole steps, as something that heavy does.
    const swing = Math.round(Math.sin(seconds * 0.6) * 4) * 0.008;
    unlit.rotation.z = swing;
    lit.rotation.z = swing;
    if (this.lit <= 0 || seconds < this.due.glow) return;
    this.due.glow = seconds + 0.06;
    const { x, y, z } = FROST.lantern.hangs;
    const [way, out] = [Math.random() * Math.PI * 2, Math.random() * 13];
    this.sparks.add({
      x: x + Math.sin(way) * out,
      y: y - 9 + Math.random() * 7,
      z: z + Math.cos(way) * out,
      vy: 0.7,
      life: 1.8,
      ramp: LIGHTS,
      shapes: ['dot', 'plus', 'dot'],
    });
  }

  /** Snow coming down the Arm: it is heard first, and then it goes by. */
  private slide({ hour, seconds, player, touch }: FrostFrame): void {
    const now = slideAt(FROST, hour);
    const { chute, foot } = FROST.slide;
    const away = Math.hypot(player.x - foot.x, player.z - (foot.z - 34));
    const first = this.slid === undefined;
    if (now.state !== this.slid) {
      this.slid = now.state;
      if (!first && away < 80) {
        if (now.state === 'wakes') {
          this.events.playAt('snowWakes', foot.x, foot.z - 40);
          this.events.say('The snow on the Arm is waking. Keep off its bed.', 5);
          this.events.tremble();
        }
        if (now.state === 'still') {
          this.events.say(
            touch
              ? 'It lies still. Something came down with it.'
              : 'It lies still again. Something has come down with it.',
            5,
          );
        }
      }
    }
    if (now.state !== 'goes' || away > 90 || seconds < this.due.slide) return;
    this.due.slide = seconds + 0.05;
    const xs = chute.map(([x]) => x);
    const zs = chute.map(([, z]) => z);
    const [minX, maxX, minZ, maxZ] = [
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...zs),
      Math.max(...zs),
    ];
    for (let i = 0; i < 2; i++) {
      const down = Math.random();
      const z = minZ + (maxZ - minZ) * down;
      this.snow.add({
        x: minX + 0.8 + Math.random() * (maxX - minX - 1.6),
        y: 11.4 - 5.4 * down + 0.3,
        z,
        vx: (Math.random() - 0.5) * 2,
        vy: 0.7 + Math.random(),
        vz: 9 + Math.random() * 5,
        life: 0.9 + Math.random() * 0.6,
        from: 0.5,
        to: 1.1 + Math.random() * 0.7,
      });
    }
    if (Math.random() < 0.05) {
      this.events.playAt('snowGoes', foot.x, player.z, 2);
      this.events.tremble();
    }
  }

  /** The blizzard, as far as it is told and heard. */
  private blow({ seconds, player }: FrostFrame): void {
    const isWhite = this.white > 0.2;
    if (isWhite !== this.wasWhite) {
      this.wasWhite = isWhite;
      this.events.say(
        isWhite ? 'A whiteout. Go from flag to flag.' : 'It clears. The flags were right.',
        5,
      );
    }
    if (this.white > 0.5 && seconds >= this.due.gust) {
      this.due.gust = seconds + 5 + Math.random() * 9;
      this.events.playAt('gust', player.x + (Math.random() - 0.5) * 16, player.z);
    }
  }

  private layMeter({ oil, burns, top, covered }: FrostFrame, share: number): void {
    const shown = share > 0.9 && !covered && (oil > 0 || burns > 0);
    if (this.meter.hidden === shown) this.meter.hidden = !shown;
    if (!shown) return;
    const place = `${Math.round(top)}px`;
    if (this.meter.style.top !== place) this.meter.style.top = place;
    const words =
      burns > 0
        ? `Lit: ${Math.floor(burns / 60)}:${String(burns % 60).padStart(2, '0')}`
        : oil >= 1
          ? 'Full of oil. Light it!'
          : `Oil ${Math.floor(oil * 100)}%`;
    const key = `${words} ${this.pixel}`;
    if (key === this.meterShown) return;
    this.meterShown = key;
    this.words.textContent = words;
    paint(this.picture, drawOil(oil, burns > 0), INK, this.pixel, this.ratio);
  }

  private burst(
    x: number,
    y: number,
    z: number,
    colors: THREE.Color[],
    count: number,
    speed: number,
  ): void {
    for (let i = this.sparks.howMany(count); i > 0; i--) {
      const way = Math.random() * Math.PI * 2;
      const out = Math.random() * speed;
      this.sparks.add({
        x,
        y,
        z,
        vx: Math.sin(way) * out,
        vz: Math.cos(way) * out,
        vy: 0.6 + Math.random() * speed * 0.7,
        gravity: 3.5,
        life: 0.5 + Math.random() * 0.6,
        ramp: colors,
        shapes: ['plus', 'dot', 'dot'],
      });
    }
  }

  private puffs(x: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.snow.add({
        x: x + (Math.random() - 0.5) * 2,
        y: 5.9,
        z: z + (Math.random() - 0.5) * 2,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 0.8,
        vz: (Math.random() - 0.5) * 1.2,
        life: 0.9,
        from: 0.25,
        to: 0.7,
      });
    }
  }
}
