import { FAR_LIGHT_AT, HALF_MADE, type HalfWork, LONG_BENCH } from '@fishly/content';
import { FLATS, HALF_AT, HALF_SPOTS } from '@fishly/content/lanternquay';
import {
  awayFrom,
  type HalfState,
  halfGrown,
  helpsNow,
  type MidwayMessage,
  type MidwayRequest,
  pictureOf,
  stationNear,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { WorksEffect } from '../audio/worksRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';
import { finishedSince, readPlan, ribbonAt } from './halfMade';

const { works, stations, nail, words, bowl, thanks, aDay } = HALF_MADE;
const DRAWN_WITHIN = SEEN_FAR + 34;
const PICTURES = 4;
const PIXEL = 1 / 16;
/** On the beams of the slip. */
const SLIP = { x: HALF_AT.x + HALF_SPOTS.slip.x, y: 1.55, z: HALF_AT.z + HALF_SPOTS.slip.z };
/** The beam of the light goes round once in so many seconds, by so many steps, and reaches so far. */
const BEAM = { up: 5.4, round: 16, steps: 64, long: 17, wide: 0.2 } as const;
/** After a stroke the work jumps by a pixel, twice, within so long. */
const KNOCK_SECONDS = 0.45;
const MODELS: Readonly<Record<string, string>> = {
  'far-light': 'works-light',
  'long-bench': 'works-bench',
};
const LIGHT = works.find(({ id }) => id === 'far-light');
const BENCH = works.find(({ id }) => id === 'long-bench');

export interface HalfMadeOptions {
  models: ModelLibrary;
  rest: (name: RestEffect | WorksEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
  partsHeld: (id: string) => number;
  /** The fish the cook would get. */
  pot: () => { id: string; name: string } | undefined;
  sit: () => void;
  isSitting: () => boolean;
}

/**
 * The Half-Made Island as the page draws it: whatever is on the slip, as far as it is, and what
 * is finished where it stands for good. How far it all is only the room says.
 */
export class HalfMadeShow {
  readonly group = new THREE.Group();
  private known: HalfState | undefined;
  private mine = { all: 0, today: 0 };
  private ribbons: readonly string[] = [];
  /** How far the room's clock is ahead of the page's, in milliseconds. */
  private ahead = 0;

  private onSlip: { key: string; model: THREE.Object3D } | undefined;
  private light: THREE.Object3D | undefined;
  /** Four floats that keep its room until then. */
  private site: THREE.Object3D | undefined;
  private readonly beam: THREE.Group;
  private bench: { key: string; group: THREE.Group } | undefined;
  private readonly bows = new Map<string, THREE.Object3D>();
  private knocked = Number.NEGATIVE_INFINITY;
  private seconds = 0;
  private hour = 12;
  private readonly at = { x: 0, z: 0 };

  constructor(private readonly options: HalfMadeOptions) {
    this.group.name = 'half-made';
    this.beam = this.buildBeam();
    this.group.add(this.beam);
  }

  /** Two flat fans of light, one behind and one before, each in two even steps. */
  private buildBeam(): THREE.Group {
    const group = new THREE.Group();
    for (const long of [BEAM.long, BEAM.long * 0.6]) {
      const side = long * BEAM.wide;
      const geometry = new THREE.ShapeGeometry(
        new THREE.Shape([
          new THREE.Vector2(0.4, -0.3),
          new THREE.Vector2(long, -side),
          new THREE.Vector2(long, side),
          new THREE.Vector2(0.4, 0.3),
        ]),
      );
      geometry.rotateX(-Math.PI / 2);
      const material = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0.15 });
      material.color.set(PALETTE.lampYellow);
      material.side = THREE.DoubleSide;
      material.depthWrite = false;
      for (const turn of [0, Math.PI]) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.rotation.y = turn;
        mesh.renderOrder = 2;
        group.add(mesh);
      }
    }
    group.position.set(FAR_LIGHT_AT.x, BEAM.up, FAR_LIGHT_AT.z);
    group.visible = false;
    return group;
  }

  // ------------------------------------------------------------ what the room says

  /** False if it is about something else. */
  hear(message: MidwayMessage): boolean {
    const { say, rest } = this.options;
    switch (message.type) {
      case 'half': {
        const { finished, stage } = message;
        const news = finishedSince(this.known, { finished, stage });
        const isMore = this.known !== undefined && stage.given > this.known.stage.given;
        this.known = { finished, stage };
        this.ahead = message.now - Date.now();
        if (message.mine !== undefined) {
          this.mine = { all: message.mine, today: message.today ?? 0 };
        }
        if (message.ribbons) this.ribbons = message.ribbons;
        if (news) {
          say(news, 9);
          rest('crystalRing', this.at.x, this.at.z, 4);
        } else if (isMore && this.away(SLIP) < DRAWN_WITHIN) {
          this.knocked = this.seconds;
          rest('chip', SLIP.x, SLIP.z);
        }
        return true;
      }
      case 'built': {
        this.mine = { all: message.mine, today: message.today };
        const thanked = message.thanks === undefined ? undefined : thanks[message.thanks]?.says;
        const laid = stations.find(({ id }) => id === message.station)?.laid ?? '';
        if (thanked && message.bowl) say(`${thanked} ${bowl.says}`, 11);
        else if (thanked) say(thanked, 8);
        else if (message.bowl) say(bowl.says, 8);
        else say(`${laid} Today: ${Math.min(message.today, aDay)} of ${aDay}.`, 5);
        return true;
      }
      case 'ribbon': {
        this.ribbons = [...this.ribbons, message.work];
        const work = works.find(({ id }) => id === message.work);
        if (work) say(work.opens, 9);
        rest('crystalRing', this.at.x, this.at.z, 7);
        return true;
      }
      default:
        return false;
    }
  }

  clear(): void {
    this.known = undefined;
    this.mine = { all: 0, today: 0 };
    this.ribbons = [];
  }

  // ------------------------------------------------------------ what the page asks

  private away({ x, z }: { x: number; z: number }): number {
    return Math.hypot(x - this.at.x, z - this.at.z);
  }

  isFinished(work: HalfWork | undefined): boolean {
    return work !== undefined && works.indexOf(work) < (this.known?.finished ?? 0);
  }

  /** What there is to do where the player stands. */
  use(x: number, z: number): TrapUse | undefined {
    const { say, ask, stopFishing, partsHeld, pot, sit } = this.options;
    const from = (at: { x: number; z: number }) => Math.hypot(at.x - x, at.z - z);
    const { known } = this;
    if (!known) return undefined;
    if (from(nail) <= nail.reach) {
      const read = () => say(readPlan(known, Date.now() + this.ahead, this.mine), 11);
      return { label: 'Read the plan', away: from(nail), use: read };
    }
    const station = stationNear(HALF_MADE, { x, z });
    if (!station) {
      const away = BENCH && this.isFinished(BENCH) ? awayFrom(BENCH, { x, z }) : undefined;
      const isFree = away !== undefined && away <= 1.2 && !this.options.isSitting();
      return isFree ? { label: 'Sit down', away, use: sit } : undefined;
    }
    const away = from(station);
    const fish = station.part ? undefined : pot();
    if (this.mine.today >= aDay) {
      return { label: 'Your share is done', away, use: () => say(words.enough, 5) };
    }
    if (station.part ? partsHeld(station.part) < 1 : !fish) {
      return { label: 'Look', away, use: () => say(station.none, 6) };
    }
    return {
      label: station.label.replace('{fish}', fish?.name ?? ''),
      away,
      use: () => {
        stopFishing();
        ask({ type: 'build', station: station.id, ...(fish && { item: fish.id }) });
      },
    };
  }

  /** The Far Light by night. */
  get lamps(): readonly THREE.Vector3[] {
    return this.beam.visible
      ? [new THREE.Vector3(FAR_LIGHT_AT.x, BEAM.up, FAR_LIGHT_AT.z + 0.8)]
      : [];
  }

  /** How it all stands, for tests and for looking at it. */
  get state() {
    return { ...this.known, mine: this.mine, ribbons: this.ribbons };
  }

  // ------------------------------------------------------------ a frame

  update(seconds: number, hour: number, player: THREE.Vector3): void {
    this.seconds = seconds;
    this.hour = hour;
    this.at.x = player.x;
    this.at.z = player.z;
    this.drawSlip();
    this.drawLight();
    this.drawBench();
    for (const work of works) this.drawRibbon(work);
  }

  private drawSlip(): void {
    const { known } = this;
    const { models } = this.options;
    const isNear = this.away(SLIP) < DRAWN_WITHIN;
    if (this.onSlip) this.onSlip.model.visible = isNear;
    if (!known || !isNear) return;
    const name = MODELS[works[known.finished]?.id ?? ''] ?? 'works-half';
    const share = halfGrown(HALF_MADE, known, Date.now() + this.ahead);
    const picture = pictureOf(share, PICTURES);
    const key = `${name}/${picture}`;
    if (this.onSlip?.key !== key && models.ready(name)) {
      if (this.onSlip) this.group.remove(this.onSlip.model);
      const model = models.spawn(name, picture);
      model.position.set(SLIP.x, SLIP.y, SLIP.z);
      this.group.add(model);
      this.onSlip = { key, model };
    }
    if (!this.onSlip) return;
    const since = this.seconds - this.knocked;
    const isUp = since < KNOCK_SECONDS && Math.floor((since / KNOCK_SECONDS) * 4) % 2 === 0;
    this.onSlip.model.position.y = SLIP.y + (isUp ? PIXEL : 0);
  }

  private drawLight(): void {
    const { models } = this.options;
    const isNear = this.known !== undefined && this.away(FAR_LIGHT_AT) < DRAWN_WITHIN;
    const isThere = isNear && this.isFinished(LIGHT);
    if (isNear && !isThere && !this.site && models.ready('works-site')) {
      this.site = models.spawn('works-site');
      this.site.position.set(FAR_LIGHT_AT.x, 0, FAR_LIGHT_AT.z);
      this.group.add(this.site);
    }
    if (this.site) this.site.visible = isNear && !isThere;
    if (isThere && !this.light && models.ready('works-light')) {
      this.light = models.spawn('works-light', PICTURES - 1);
      this.light.position.set(FAR_LIGHT_AT.x, 0, FAR_LIGHT_AT.z);
      this.group.add(this.light);
    }
    if (this.light) this.light.visible = isThere;
    const isLit = LIGHT !== undefined && helpsNow(LIGHT, this.hour);
    this.beam.visible = isThere && this.light !== undefined && isLit;
    const step = Math.floor((this.seconds / BEAM.round) * BEAM.steps) % BEAM.steps;
    this.beam.rotation.y = (step / BEAM.steps) * Math.PI * 2;
  }

  /** Pegs and a string until it is there, and then thirty-two pieces of bench. */
  private drawBench(): void {
    const { models } = this.options;
    const isNear = BENCH !== undefined && awayFrom(BENCH, this.at) < DRAWN_WITHIN;
    if (this.bench) this.bench.group.visible = isNear;
    if (!this.known || !isNear) return;
    const name = this.isFinished(BENCH) ? 'works-bench-piece' : 'works-pegs';
    if (this.bench?.key === name || !models.ready(name)) return;
    if (this.bench) this.group.remove(this.bench.group);
    const group = new THREE.Group();
    LONG_BENCH.forEach(({ x, z, turn }, i) => {
      const piece = models.spawn(name, name === 'works-pegs' ? 0 : i % 2);
      piece.position.set(x, FLATS.rim, z);
      piece.rotation.y = (turn / 180) * Math.PI;
      group.add(piece);
    });
    this.group.add(group);
    this.bench = { key: name, group };
  }

  private drawRibbon(work: HalfWork): void {
    const { models } = this.options;
    const at = ribbonAt(work);
    const isUncut = this.isFinished(work) && !this.ribbons.includes(work.id);
    const isThere = isUncut && this.away(at) < DRAWN_WITHIN;
    let bow = this.bows.get(work.id);
    if (!bow && isThere && models.ready('works-ribbon')) {
      bow = models.spawn('works-ribbon');
      bow.position.set(at.x, work.goes.along ? FLATS.rim : 0.3, at.z);
      bow.rotation.y = at.turn;
      this.bows.set(work.id, bow);
      this.group.add(bow);
    }
    if (bow) bow.visible = isThere;
  }
}
