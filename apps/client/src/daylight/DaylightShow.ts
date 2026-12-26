import type { DaylightRules } from '@fishly/content';
import { ISLETS, type Pool } from '@fishly/content/lanternquay';
import {
  type DaylightMessage,
  type DaylightProblem,
  type DaylightRequest,
  fernsFor,
  inHollow,
  isGreenNight,
  isNear,
  lightReach,
  outOfLight,
  ownHour,
  ringBreath,
  wouldBow,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { DaylightEffect } from '../audio/daylightRecipes';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';
import { buildPools } from '../water/Pools';
import { BeastShow } from './BeastShow';
import { LIGHT_LINE as line } from './line';
import { daylightShare } from './look';
import { breathLine, seconds as clock, strength, surface } from './waters';

export interface DaylightEvents {
  say(words: string, lasts?: number): void;
  playAt(effect: DaylightEffect, x: number, z: number, size?: number): void;
  play(effect: DaylightEffect): void;
  ask(request: DaylightRequest): void;
  tremble(): void;
  /** Takes the camera once round. Said once to each player, on their first evening. */
  circle(line: string, stops: readonly (readonly [number, number, number])[]): void;
  /** Whether that has been, and that it has now. */
  read(): boolean;
  keep(): void;
}

export interface DaylightFrame {
  delta: number;
  seconds: number;
  hour: number;
  dark: number;
  player: THREE.Vector3;
  aboard: string | undefined;
  isOut: boolean;
}

const PROBLEMS: Readonly<Record<DaylightProblem, string>> = {
  unknown: 'There is nobody there.',
  away: 'It is out of reach.',
  busy: 'Not with your hands full.',
  trading: 'Finish your trade first.',
  full: 'Four is all it carries.',
  moving: 'Not while it walks. It will stop soon.',
};
/** Within so many metres a foot is heard, and shakes the ground a little. */
const HEARD = 34;
/** Seconds between two words about how to get on one. */
const HINTS = 45;
const FERN_KEEPS = 2.7;
/** The fire in the camp, which gives colour of its own. */
const FIRE = { x: 6.8, z: 59.4, keeps: 9.5 };

/** The pools of Old Daylight that this page draws by itself. */
const poolsOf = (rules: DaylightRules, ...habitats: string[]): Pool[] =>
  ISLETS.filter(({ part }) => part?.of === rules.place)
    .flatMap(({ pools = [] }) => pools)
    .filter(({ habitat = '' }) => habitats.includes(habitat));

/**
 * Old Daylight as the page shows it: the lake and how high its light stands, the
 * line on the ground as far as it reaches, the twelve and whoever is on them, the
 * evening in the ring, and the hollows that fill after it. All but which beast has
 * been made to stop, and whether the ring was full, follows from the hour.
 */
export class DaylightShow {
  readonly group = new THREE.Group();
  readonly beasts: readonly BeastShow[];
  readonly lamps: THREE.Vector3[];
  /** Evenings that the player has stood in the ring. */
  evenings = 0;
  private full = false;
  private readonly light: THREE.Group;
  private readonly tar: THREE.Group;
  private readonly steam = new Steam(60, 0xf2e6c4);
  private hollows: THREE.Group | undefined;
  private filling: Generator<void, THREE.Group> | undefined;
  private hintAt = 0;
  private bowing = new Set<number>();
  private breath: number | undefined;
  private draws = false;
  private hour: number | undefined;
  private stood = 0;

  constructor(
    private readonly rules: DaylightRules,
    models: ModelLibrary,
    private readonly events: DaylightEvents,
  ) {
    this.group.name = 'old-daylight';
    let shaken = 0;
    this.beasts = rules.beasts.map(
      (beast) =>
        new BeastShow(rules, beast, models, (x, z, size) => {
          const away = Math.hypot(x - this.at.x, z - this.at.z);
          if (away > HEARD) return;
          events.playAt('beastStep', x, z, size * 0.7);
          const now = performance.now();
          if (away < 13 && size > 0.9 && now - shaken > 1500) {
            shaken = now;
            events.tremble();
          }
        }),
    );
    // Where two waters lie over one another, the deep is a part of the lake.
    this.light = surface(poolsOf(rules, 'daylight-lake'), 'light');
    this.tar = surface(poolsOf(rules, rules.tar), 'tar');
    this.group.add(this.light, this.tar, this.steam.mesh);
    for (const { group } of this.beasts) this.group.add(group);
    const { x, z } = rules.light;
    this.lamps = [
      [0, 17],
      [18, 5],
      [-18, 5],
      [18, -12],
      [-18, -12],
      [0, -2],
    ].map(([dx = 0, dz = 0]) => new THREE.Vector3(x + dx, 1.4, z + dz));
    line.middle.value.set(x, z, rules.light.across);
  }

  private readonly at = new THREE.Vector3(0, 0, -4000);

  private get now(): number {
    return performance.now() / 1000;
  }

  private get moment() {
    return this.frame;
  }
  private frame = {
    delta: 0,
    seconds: 0,
    hour: 12,
    now: 0,
    breath: undefined as number | undefined,
    player: this.at as { x: number; z: number },
  };

  // ------------------------------------------------------------ what the room says

  hear(message: DaylightMessage): void {
    if (message.type === 'refused') {
      this.events.say(PROBLEMS[message.problem]);
      return;
    }
    if (message.type === 'evenings') {
      this.evenings = message.count;
      if (message.stood) this.welcome(message.count);
      return;
    }
    this.full = message.full;
    const told = new Map(message.beasts.map((one) => [one.beast, one]));
    this.beasts.forEach((beast, i) => {
      const one = told.get(i);
      beast.run = one && { ...one, since: this.now - one.ago };
      const bows = one?.mood === 'bows';
      if (bows && !this.bowing.has(i) && beast.away(this.at.x, this.at.z) < 26)
        this.events.playAt('beastBows', beast.at.x, beast.at.z, 1);
      if (bows) this.bowing.add(i);
      else this.bowing.delete(i);
    });
  }

  private welcome(count: number): void {
    const { evenings } = this.rules;
    const ferns = fernsFor(this.rules, count);
    this.events.say(
      count === 1
        ? 'The ring was full tonight. They know you now.'
        : ferns > fernsFor(this.rules, count - 1)
          ? 'The ring was full. One more fern past the line stays green for you.'
          : count === evenings.title
            ? 'Thirteen evenings. The hollow is a little your size.'
            : `The ring was full. Evening ${count} for you.`,
      7,
    );
  }

  // ------------------------------------------------------------ each frame

  /** Works out where the beasts are, before anything that they carry. */
  walk(delta: number, seconds: number, hour: number, riders: (id: string) => boolean): void {
    this.breath = ringBreath(this.rules, hour);
    this.frame = {
      delta,
      seconds,
      hour,
      now: this.now,
      breath: this.breath,
      player: this.at,
    };
    for (const beast of this.beasts) beast.walk(this.moment, riders(beast.id));
  }

  /** The beast that a player is on, by whose boat they are aboard. */
  under(ownerId: string | undefined): BeastShow | undefined {
    return this.beasts.find(({ id }) => id === ownerId);
  }

  /** How far past the line a spot lies now, in metres, or below 0 within it. */
  past(x: number, z: number): number {
    return outOfLight(this.rules, x, z) - lightReach(this.rules, this.frame.hour, this.full);
  }

  update({ delta, seconds, hour, dark, player, aboard, isOut }: DaylightFrame): void {
    const { rules } = this;
    this.at.copy(player);
    const share = isOut ? daylightShare(player.x, player.z) : 0;
    this.group.visible = share > 0;
    line.share.value = share;
    if (share <= 0) {
      this.hour = undefined;
      return;
    }
    clock.value = seconds;
    const reach = lightReach(rules, hour, this.full);
    line.reach.value = reach;
    const { dusk, usual } = rules.light;
    strength.value = Math.min(1, Math.max(0, (reach - dusk) / (usual - dusk)));
    this.keepFerns(player);
    for (const beast of this.beasts) beast.update(this.moment);
    this.evening(hour, player, aboard === undefined);
    this.fill(isGreenNight(rules, hour, this.full));
    this.puff(delta);
    this.lamps.forEach((lamp, i) => {
      lamp.y = dark > 0.2 && (strength.value > 0.25 || i < 5) ? 1.4 : -100;
    });
    if (aboard === undefined) this.hint(hour, player, seconds);
  }

  /** The nearest of what has kept its colours past the line. */
  private keepFerns(player: THREE.Vector3): void {
    const { rules } = this;
    const own = rules.ferns.slice(0, fernsFor(rules, this.evenings));
    const away = ({ x, z }: { x: number; z: number }): number =>
      Math.hypot(x - player.x, z - player.z);
    const spots = [
      { x: rules.light.x + FIRE.x, z: rules.light.z + 4 + FIRE.z, keeps: FIRE.keeps },
      ...own.map(([x, z]) => ({ x, z, keeps: FERN_KEEPS })),
    ].sort((a, b) => away(a) - away(b));
    line.kept.forEach(({ value }, i) => {
      const spot = spots[i];
      if (spot) value.set(spot.x, spot.z, spot.keeps);
      else value.set(0, 0, 0);
    });
  }

  private evening(hour: number, player: THREE.Vector3, onFoot: boolean): void {
    const { rules, events } = this;
    const { hours, light } = rules;
    const last = this.hour;
    this.hour = hour;
    const passes = (at: number): boolean =>
      last !== undefined && last < at && hour >= at && hour - last < 1;
    if (passes(hours.sinks)) {
      events.play('lightSinks');
      events.say('The light goes down. They are coming to the lake.', 6);
    }
    if (passes(hours.rises)) events.play('lightRises');
    // On a first evening the camera goes round the ring, once they stand in it.
    if (passes(hours.breathes - 0.12) && onFoot && !events.read()) {
      events.keep();
      const stops = Array.from({ length: 7 }, (_, i) => {
        const a = Math.PI / 2 - (i / 7) * Math.PI * 2;
        return [light.x + Math.cos(a) * 21, 2.5, light.z + Math.sin(a) * 18] as const;
      });
      events.circle('Twelve of them, and thirteen places', stops);
    }
    const { breath } = this;
    if (breath === undefined) {
      breathLine.value = -1;
      this.stood = 0;
      return;
    }
    const before = ringBreath(rules, hour - 0.002) ?? 0;
    const draws = breath >= before;
    const stands = onFoot && inHollow(rules, player.x, player.z);
    if (draws !== this.draws) {
      this.draws = draws;
      events.playAt(draws ? 'ringDraws' : 'ringBreathes', light.x, light.z + 8, 1);
      if (stands) {
        this.stood++;
        events.say(draws ? 'Breathe in.' : 'Breathe out.', 3);
      }
      if (!draws) this.exhale();
    }
    // What they breathe out goes in over the water from all sides.
    breathLine.value = draws ? -1 : (1 - breath) * 17;
  }

  /** A puff from the mouth of each that is in sight. */
  private exhale(): void {
    for (const beast of this.beasts) {
      if (!beast.group.visible || !beast.pose) continue;
      const { x, z, facing } = beast.at;
      const y = Math.max(1.4, beast.root.position.y - 1);
      for (let i = 0; i < 3; i++) {
        const way = facing + (Math.random() - 0.5) * 0.7;
        this.steam.add({
          x: x + Math.sin(facing) * 1.6,
          y,
          z: z + Math.cos(facing) * 1.6,
          vx: Math.sin(way) * (1.6 + i * 0.5),
          vy: -0.1,
          vz: Math.cos(way) * (1.6 + i * 0.5),
          life: 1.8 + Math.random() * 0.8,
          from: 0.25,
          to: 0.9,
        });
      }
    }
  }

  private puff(delta: number): void {
    this.steam.update(delta);
  }

  /** The three dry hollows after a full ring: built a little in each frame, once. */
  private fill(isGreen: boolean): void {
    if (isGreen && !this.hollows) {
      this.filling ??= buildPools(poolsOf(this.rules, this.rules.hollows), []);
      const step = this.filling.next();
      if (step.done) {
        this.hollows = step.value;
        this.group.add(this.hollows);
      }
    }
    if (this.hollows) this.hollows.visible = isGreen;
  }

  private hint(hour: number, player: THREE.Vector3, seconds: number): void {
    if (seconds < this.hintAt) return;
    const near = this.beasts.find(({ beast, run }) => {
      const { rules } = this;
      return (
        wouldBow(rules, beast, run, hour) && isNear(rules, beast, ownHour(run, hour), player, 2)
      );
    });
    if (!near) return;
    this.hintAt = seconds + HINTS;
    this.events.say(`${near.beast.name}. Stand quite still, and wait.`, 5);
  }

  // ------------------------------------------------------------ what there is to do

  /** On foot: getting on one that waits, or down the roots of the shelf. */
  use(x: number, z: number): TrapUse | undefined {
    const { rules, events } = this;
    if (!this.group.visible) return undefined;
    const at = this.beasts.findIndex(
      ({ beast, run }) => run?.mood === 'waits' && isNear(rules, beast, run.hour, { x, z }),
    );
    if (at >= 0) {
      const name = this.beasts[at]?.beast.name ?? '';
      return {
        label: `Climb up to ${name}`,
        away: 0.2,
        use: () => events.ask({ type: 'up', beast: at }),
      };
    }
    const { roots } = rules;
    const away = Math.hypot(x - roots.x, z - roots.z);
    if (away > roots.reach - 0.2) return undefined;
    return { label: 'Climb down the roots', away, use: () => events.ask({ type: 'roots' }) };
  }

  /** On one: asking to be let down where it stands. */
  ride(ownerId: string): TrapUse | undefined {
    const beast = this.under(ownerId);
    if (!beast) return undefined;
    const waits = beast.run?.mood === 'waits';
    if (beast.goes && !waits) return undefined;
    return {
      label: waits ? 'Step off' : 'Ask to be let down',
      away: 0,
      use: () => this.events.ask({ type: 'down' }),
    };
  }

  /** Where the player goes who has walked into one of them, or nothing. */
  keepOut(x: number, z: number): { x: number; z: number } | undefined {
    if (!this.group.visible) return undefined;
    for (const beast of this.beasts) {
      const to = beast.keepOut(x, z);
      if (to) return to;
    }
    return undefined;
  }
}
