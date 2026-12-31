import { type AreaId, QUESTS } from '@fishly/content';
import {
  type Looker,
  type MidwayMessage,
  type MidwayRequest,
  type QuestRecord,
  stepOf,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { SmallEffect } from '../audio/smallRecipes';
import type { WorksEffect } from '../audio/worksRecipes';
import { TurnaboutShow } from '../gracefall/TurnaboutShow';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';
import { BerthShow } from './BerthShow';
import { BrushShow } from './BrushShow';
import { ChargeShow } from './ChargeShow';
import { CloakShow } from './CloakShow';
import { CopperShow } from './CopperShow';
import { DigShow } from './DigShow';
import { EbbShow } from './EbbShow';
import { type EnoughOptions, EnoughShow } from './EnoughShow';
import { EveningShow } from './EveningShow';
import { FindShow } from './FindShow';
import { type FleetingOptions, FleetingShow } from './FleetingShow';
import { FortShow } from './FortShow';
import { GemShow } from './GemShow';
import { GeodeShow } from './GeodeShow';
import { GlassShow } from './GlassShow';
import { type HalfMadeOptions, HalfMadeShow } from './HalfMadeShow';
import { HearthShow } from './HearthShow';
import { LendingShow } from './LendingShow';
import { LodeShow } from './LodeShow';
import { MarkShow } from './MarkShow';
import { QuarryShow } from './QuarryShow';
import { type SeaEventsOptions, SeaEventsShow } from './SeaEventsShow';
import { SevenShow } from './SevenShow';
import { ToadShow } from './ToadShow';
import { UndertowShow } from './UndertowShow';
import { UnmovedShow } from './UnmovedShow';
import { WildShow } from './WildShow';

/** A letter is thrown towards its net from this near, if the player faces it at all: this far to either side, in radians. */
const LETTER = { within: 10.5, aside: 1.2 } as const;

export interface SmallPlacesOptions {
  models: ModelLibrary;
  sound: (name: SmallEffect | 'turnPage' | 'stamp', x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
  learning: () => boolean;
  rest: (name: RestEffect | WorksEffect, x: number, z: number, note?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
  groundAt: (x: number, z: number) => number | undefined;
  /** Everybody who walks about near the player, and they themselves, with which way each looks. */
  lookers: () => Looker[];
  /** Which way the camera looks. */
  yaw: () => number;
  /** Nothing is to flash, and thunder from so near, from 0 to 1. */
  calm: () => boolean;
  thunder: (near: number) => void;
  /** Where bobbers float now, the player's own and others'. */
  afloat: () => { x: number; z: number }[];
  /** The player's own, while it floats. */
  bobber: () => { x: number; z: number } | undefined;
  /** So many of a part are in the player's pouch. */
  partsHeld: (id: string) => number;
  /** Talking to somebody who stands behind what is used, for the second button. */
  talkTo: (person: string) => TrapUse['also'];
  /** What the places that come and go ask of the page. */
  fleeting: Pick<FleetingOptions, 'spare' | 'weather' | 'night' | 'hat' | 'noise'>;
  halfMade: Pick<HalfMadeOptions, 'pot' | 'sit' | 'isSitting'>;
  /** What the things a whole sea shares ask of the page. */
  seaEvents: Pick<SeaEventsOptions, 'sparks' | 'spare' | 'isFree' | 'me' | 'feetOf'>;
  enough: Pick<EnoughOptions, 'level' | 'pan' | 'asked' | 'mapped' | 'unlaid'>;
}

/**
 * What the small places of task 5.73 have that nowhere
 * else has, in one thing for the page to hold.
 */
export class SmallPlaces {
  readonly group = new THREE.Group();
  readonly seven: SevenShow;
  readonly toads: ToadShow;
  readonly marks: MarkShow;
  readonly quarry: QuarryShow;
  readonly hearth: HearthShow;
  readonly geode: GeodeShow;
  readonly gems: GemShow;
  readonly cloaks: CloakShow;
  readonly berth: BerthShow;
  readonly finds: FindShow;
  readonly digs: DigShow;
  readonly glass: GlassShow;
  readonly charge: ChargeShow;
  readonly wild: WildShow;
  readonly ebb: EbbShow;
  readonly unmoved: UnmovedShow;
  readonly turnabout: TurnaboutShow;
  readonly fleeting: FleetingShow;
  readonly undertow: UndertowShow;
  readonly copper: CopperShow;
  readonly lode: LodeShow;
  readonly halfMade: HalfMadeShow;
  readonly events: SeaEventsShow;
  readonly enough: EnoughShow;
  readonly lending: LendingShow;
  readonly forts: FortShow;
  readonly evening: EveningShow;
  readonly brushwork: BrushShow;
  private readonly afloat: SmallPlacesOptions['afloat'];

  constructor(options: SmallPlacesOptions) {
    this.group.name = 'small-places';
    this.seven = new SevenShow(options);
    this.toads = new ToadShow(options);
    this.marks = new MarkShow(options);
    this.quarry = new QuarryShow(options);
    this.hearth = new HearthShow(options);
    this.geode = new GeodeShow(options);
    this.gems = new GemShow(options);
    this.cloaks = new CloakShow(options);
    this.group.add(this.seven.group, this.toads.group, this.marks.group);
    this.group.add(this.quarry.group, this.hearth.group, this.geode.group, this.gems.group);
    this.berth = new BerthShow(options.models);
    this.group.add(this.cloaks.group, this.berth.group);
    this.finds = new FindShow(options);
    this.digs = new DigShow(options);
    this.group.add(this.finds.group, this.digs.group);
    this.glass = new GlassShow(options);
    this.charge = new ChargeShow(options);
    this.wild = new WildShow(options);
    this.group.add(this.glass.group, this.charge.group, this.wild.group);
    this.ebb = new EbbShow(options);
    this.unmoved = new UnmovedShow(options);
    this.turnabout = new TurnaboutShow(options);
    this.group.add(this.turnabout.group);
    this.fleeting = new FleetingShow({ ...options, ...options.fleeting });
    this.group.add(this.ebb.group, this.unmoved.group, this.fleeting.group);
    this.undertow = new UndertowShow(options);
    this.group.add(this.undertow.group);
    this.copper = new CopperShow(options);
    this.lode = new LodeShow(options);
    this.afloat = options.afloat;
    this.halfMade = new HalfMadeShow({ ...options, ...options.halfMade });
    this.group.add(this.halfMade.group);
    this.events = new SeaEventsShow({ ...options, ...options.seaEvents });
    this.group.add(this.events.group);
    this.enough = new EnoughShow({ ...options, ...options.enough });
    this.group.add(this.enough.group);
    this.lending = new LendingShow(options);
    this.group.add(this.lending.group);
    this.forts = new FortShow(options);
    this.evening = new EveningShow(options);
    this.brushwork = new BrushShow(options);
    this.group.add(this.brushwork.group);
    this.group.add(this.copper.group, this.lode.group, this.forts.group, this.evening.group);
  }

  /** What the room says of these places. False if it is about something else. */
  hear(message: MidwayMessage): boolean {
    if (message.type === 'caps') this.toads.hear(message.caps);
    else if (message.type === 'quarry') this.quarry.hear(message.landed);
    else if (message.type === 'hearth') this.hearth.hear(message, message.by);
    else if (message.type === 'wood') this.hearth.loaded(message.carries);
    else if (message.type === 'geode') this.geode.hear(message);
    else if (message.type === 'seams' || message.type === 'gem') this.gems.hear(message);
    else if (message.type === 'cloaks' || message.type === 'whisper') this.cloaks.hear(message);
    else if (message.type === 'button') this.finds.hear(message);
    else if (message.type === 'holes' || message.type === 'dug' || message.type === 'beast')
      this.digs.hear(message);
    else if (message.type === 'slab') this.glass.hear(message);
    else if (message.type === 'charge') this.charge.hear(message);
    else if (message.type === 'tubs') this.ebb.hear(message.taken);
    else if (message.type === 'unmoved') this.unmoved.hear(message);
    else if (message.type === 'copper' || message.type === 'copper-heard')
      this.copper.hear(message);
    else if (message.type === 'cove' || message.type === 'cove-bone') this.brushwork.hear(message);
    else if (message.type === 'evening') this.evening.hear(message);
    else if (message.type === 'forts' || message.type === 'shot' || message.type === 'shot-missed')
      this.forts.hear(message);
    else
      return (
        this.turnabout.hear(message) ||
        this.fleeting.hear(message) ||
        this.undertow.hear(message) ||
        this.halfMade.hear(message) ||
        this.events.hear(message) ||
        this.enough.hear(message) ||
        this.lending.hear(message)
      );
    return true;
  }

  /** The connection is gone, and with it what the room knew. */
  clear(): void {
    this.toads.clear();
    this.quarry.clear();
    this.hearth.clear();
    this.geode.clear();
    this.cloaks.clear();
    this.finds.clear();
    this.digs.clear();
    this.glass.clear();
    this.charge.clear();
    this.ebb.clear();
    this.unmoved.clear();
    this.turnabout.clear();
    this.fleeting.clear();
    this.undertow.clear();
    this.copper.clear();
    this.halfMade.clear();
    this.events.clear();
    this.enough.clear();
    this.lending.clear();
    this.forts.clear();
    this.evening.clear();
    this.brushwork.clear();
  }

  /** Whether a water of the map is there at a spot now, by the rules the room keeps. */
  isThere(water: { area: AreaId; habitat: string } | undefined, x: number, z: number): boolean {
    if (!water) return true;
    const ebbed = this.ebb.water(water, { x, z });
    const found = ebbed && this.unmoved.water(ebbed);
    const there = found && this.fleeting.water(found, { x, z });
    const left = there && this.quarry.water(there, { x, z });
    return left !== undefined && this.hearth.water(left, { z }) !== undefined;
  }

  /** The ledges, stairs and hedges that are open by the hour or by what the room has said, by their ids. */
  open(hour: number): string[] {
    return [...this.quarry.dry(hour), ...this.ebb.ways(hour), ...this.unmoved.ways];
  }

  /** Where a letter in hand is meant for, when the player winds up to throw one its way. */
  private nets: { x: number; z: number; reach: number }[] = [];

  /** What there is to stand on that comes and goes. */
  get deck(): readonly THREE.Object3D[] {
    return [...this.seven.deck, ...this.toads.deck];
  }

  /** Whether a line that comes down here brings a letter to its net. */
  takesLetter(x: number, z: number): boolean {
    return this.nets.some((net) => Math.hypot(net.x - x, net.z - z) <= net.reach);
  }

  /** Which way to face to throw the letter in hand into its net, or nothing if it is far off or behind them. */
  letterWay(x: number, z: number, facing: number): number | undefined {
    for (const net of this.nets) {
      if (Math.hypot(net.x - x, net.z - z) > LETTER.within) continue;
      const way = Math.atan2(net.x - x, net.z - z);
      const aside = Math.atan2(Math.sin(way - facing), Math.cos(way - facing));
      if (Math.abs(aside) <= LETTER.aside) return way;
    }
    return undefined;
  }

  /** What there is to do where the player stands. */
  use(x: number, z: number): TrapUse | undefined {
    return (
      this.hearth.use(x, z) ??
      this.geode.use(x, z) ??
      this.gems.use(x, z) ??
      this.cloaks.use(x, z) ??
      this.finds.use(x, z) ??
      this.digs.use(x, z) ??
      this.glass.use(x, z) ??
      this.ebb.use(x, z) ??
      this.copper.use(x, z) ??
      this.forts.use(x, z) ??
      this.brushwork.use(x, z) ??
      this.fleeting.use(x, z) ??
      this.undertow.use(x, z) ??
      this.halfMade.use(x, z) ??
      this.events.use(x, z) ??
      this.enough.use(x, z) ??
      this.lending.use(x, z)
    );
  }

  /** Where lamps burn that are not there for everybody. */
  get lamps(): readonly THREE.Vector3[] {
    return [
      ...this.seven.lamps,
      ...this.hearth.lamps,
      ...this.geode.lamps,
      ...this.cloaks.lamps,
      ...this.unmoved.lamps,
      ...this.fleeting.lamps,
      ...this.copper.lamps,
      ...this.halfMade.lamps,
      ...this.events.lamps,
    ];
  }

  /** How things stand with the player's quests, which ways are open to them for good, and what they found. */
  quests(
    records: readonly QuestRecord[],
    open: readonly string[],
    places: readonly string[],
  ): void {
    this.finds.set(records, places);
    this.seven.set(open, records);
    this.nets = records.flatMap((record) => {
      const quest = QUESTS.find(({ id }) => id === record.quest);
      const task = quest && stepOf(quest, record)?.task;
      return task?.by === 'post' ? [{ x: task.x, z: task.z, reach: task.reach }] : [];
    });
  }

  /** `foggy`: it is night, and there is fog. `today`: milliseconds since 1970, by the room. */
  update(
    seconds: number,
    delta: number,
    hour: number,
    player: THREE.Vector3,
    foggy: boolean,
    today: number,
  ): void {
    this.seven.update(seconds, player.x, player.z);
    this.toads.update(seconds, player);
    this.marks.update(seconds, player, foggy);
    this.quarry.update(seconds, delta, hour, player);
    this.hearth.update(seconds, delta, player);
    this.geode.update(seconds, player);
    this.gems.update(player);
    this.cloaks.update(seconds, player);
    this.berth.update(seconds, player, today);
    this.finds.update(seconds, player);
    this.digs.update(seconds, player);
    this.glass.update(seconds, delta, hour, player);
    this.charge.update(seconds, player);
    this.wild.update(seconds, hour, player);
    this.ebb.update(seconds, delta, hour, player);
    this.unmoved.update(seconds, delta, player);
    this.turnabout.update(delta, player);
    this.fleeting.update(seconds, hour, player);
    this.undertow.update(seconds, delta, player);
    this.copper.update(seconds, hour, player);
    this.halfMade.update(seconds, hour, player);
    this.events.update(seconds, player);
    this.enough.update(seconds, player);
    this.lending.update(seconds, delta, hour, player);
    this.lode.update(seconds, player, this.afloat());
    this.forts.update(seconds, player);
    this.evening.update(seconds, hour, player);
    this.brushwork.update(seconds, player);
  }
}
