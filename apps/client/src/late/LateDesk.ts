import { type LateRules, placeNamed, SEA } from '@fishly/content';
import {
  type BagView,
  biteHookAt,
  heardAt,
  type LateMessage,
  type LateRequest,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { HumShow } from './HumShow';
import { HushShow } from './HushShow';
import { MoonShow } from './MoonShow';
import { LATE_PROBLEMS, MoonPanel, TollPanel } from './panels';
import { countdown, doorNow, isLateWater, moonlessNow, newLate } from './state';
import { TollShow } from './TollShow';

type LateSound = 'stoneTurn' | 'special' | 'capSinks' | 'cloudPuff';

export interface LateDeskOptions {
  rules: LateRules;
  models: ModelLibrary;
  seconds: () => number;
  ask: (request: LateRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: LateSound) => void;
  playAt: (effect: LateSound, x: number, z: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  /** The ground moves: by so many of the game's pixels, for so many seconds. */
  shake: (pixels: number, lasts: number) => void;
  /** The share of all sound that is left. */
  hush: (share: number) => void;
  picture: (fishId: string) => HTMLElement | undefined;
  /** Before one of its windows opens: whatever else is open shuts. Says whether it may. */
  beforePanel: () => boolean;
}

export interface LateFrame {
  delta: number;
  seconds: number;
  hour: number;
  player: THREE.Vector3;
  /** Whose water the player is by. */
  area: string;
  bobber: THREE.Vector3 | undefined;
  bites: boolean;
}

const COUNTED: Readonly<Record<number, string>> = { 2: 'two', 3: 'three', 4: 'four', 5: 'five' };
/** From how near the doors' own line stands where the goal does. */
const DOORS_NEAR = 26;
/** From how near the Toe shakes the ground, at home. */
const TOE_NEAR = 50;

/**
 * Hush, the Moon Basin, the Toll Rock and the Toe, at this page: what moves there, their two
 * windows, and what there is to press. The room decides all of it (`apps/server/src/room/Late.ts`).
 */
export class LateDesk {
  readonly group = new THREE.Group();
  readonly moons: MoonPanel;
  readonly toll: TollPanel;
  /** What to know just now, where the goal's line stands. */
  goal: string | undefined;
  private readonly state = newLate();
  private readonly hushShow: HushShow;
  private readonly moonShow: MoonShow;
  private readonly tollShow: TollShow;
  private readonly humShow: HumShow;
  private readonly player = new THREE.Vector3();
  private readonly rock: { x: number; z: number };
  private area = '';
  private wasQuiet = false;
  private drawnAt = 0;

  constructor(private readonly options: LateDeskOptions) {
    const { rules, models, seconds, ask, picture, say, ripple, splash, playAt } = options;
    const { state } = this;
    this.rock = placeNamed(SEA, rules.toll.place) ?? { x: 0, z: 0 };
    this.moons = new MoonPanel(rules, state);
    this.toll = new TollPanel({
      rules,
      state,
      seconds,
      picture,
      pay: (door, fish) => ask({ type: 'toll', door, fish }),
    });
    this.hushShow = new HushShow(rules);
    this.moonShow = new MoonShow(rules, models, state, { say, ripple });
    this.tollShow = new TollShow(rules, models, state, (x, z) => playAt('stoneTurn', x, z));
    this.humShow = new HumShow(rules, state, { splash, ripple });
    this.group.name = 'late-isles';
    this.group.add(
      this.hushShow.group,
      this.moonShow.group,
      this.tollShow.group,
      this.humShow.group,
    );
  }

  /** The day by its number, as the room counts it. */
  get day(): number {
    return this.state.day;
  }

  /** Whether it is the night without a moon, for the round door. */
  get isMoonless(): boolean {
    return moonlessNow(this.options.rules, this.state);
  }

  isThere(at: { habitat: string } | undefined): boolean {
    return isLateWater(this.options.rules, this.state, at);
  }

  /** How much longer a bite waits where the bobber lies. The room says the same. */
  hookAt(at: { x: number; z: number }): number {
    return biteHookAt(this.options.rules, at);
  }

  setBag(bag: BagView): void {
    this.toll.setBag(bag);
  }

  hear(message: LateMessage): void {
    const { say, seconds, play } = this.options;
    const { state } = this;
    const now = seconds();
    switch (message.type) {
      case 'day':
        state.day = message.day;
        state.lent = undefined;
        this.moons.turned();
        this.toll.turned();
        break;
      case 'door':
        state.door = { id: message.door, until: now + message.left / 1000 };
        if (message.paid) {
          this.toll.close();
          play('special');
          say(`IT WILL DO. ${this.doorName(message.door)} goes down, for ten minutes.`, 6);
        }
        break;
      case 'hung':
        state.lent = message.phase;
        play('special');
        say('You hang it in the basin, and it lights. It is yours until the morning.', 6);
        break;
      case 'stirred':
        this.stirred(message, now);
        break;
      case 'through':
        this.through(message);
        break;
      case 'refused':
        if (this.toll.isOpen) this.toll.say(LATE_PROBLEMS[message.problem]);
        else say(LATE_PROBLEMS[message.problem], 4);
    }
  }

  private through({ to, count }: Extract<LateMessage, { type: 'through' }>): void {
    const { rules, say, play } = this.options;
    const { all } = rules.doors;
    const door = all.find(({ id }) => id === to);
    play(door ? 'cloudPuff' : 'special');
    if (!door) {
      say('The last door is not the first again. It is a cupboard, and lovely and warm.', 6);
      return;
    }
    const counted = count > 1 ? ` That is ${COUNTED[count] ?? count} in a row.` : '';
    say(`You come out ${door.name}.${counted}`, 5);
  }

  private stirred(message: Extract<LateMessage, { type: 'stirred' }>, now: number): void {
    const { rules, say, shake, play } = this.options;
    const { toe } = rules;
    this.state.stirredUntil = now + message.left / 1000;
    this.state.restsUntil = now + message.rests / 1000;
    if (!message.fresh) return;
    this.humShow.knock(now);
    const isBy = Math.hypot(this.player.x - toe.x, this.player.z - toe.z) < TOE_NEAR;
    if (isBy || message.mine) {
      shake(3, 1.4);
      play('capSinks');
      say(
        message.mine
          ? 'It hums. You are back on the shore, set down very gently, and the water has gone odd.'
          : 'Somebody has knocked. The rock hums, and the water has gone odd, for two minutes.',
        6,
      );
    } else if (this.area === toe.far.area) {
      shake(2, 1.2);
      say(
        'Far off something hums. Something very large turns over in its sleep, and the fish come up to see.',
        6,
      );
    }
  }

  /** What there is to do where the player stands. */
  use(x: number, z: number): { label: string; away: number; use: () => void } | undefined {
    const { rules, ask, beforePanel } = this.options;
    const { moon, toll, toe } = rules;
    const within = (spot: { x: number; z: number; reach: number }): number | undefined => {
      const away = Math.hypot(spot.x - x, spot.z - z);
      return away <= spot.reach ? away : undefined;
    };
    const board = within(moon.board);
    if (board !== undefined) {
      const use = (): void => {
        if (beforePanel()) this.moons.open();
      };
      return { label: 'The eight nights', away: board, use };
    }
    const mouth = within(toll.mouth);
    if (mouth !== undefined) {
      const use = (): void => {
        if (beforePanel()) this.toll.open();
      };
      return { label: 'Ask the rock', away: mouth, use };
    }
    const sole = within(toe.sole);
    if (sole !== undefined)
      return { label: 'Knock on the rock', away: sole, use: () => ask({ type: 'tickle' }) };
    for (const door of rules.doors.all) {
      const away = within(door);
      if (away === undefined) continue;
      return {
        label: 'Through the door',
        away,
        use: () => ask({ type: 'through', door: door.id }),
      };
    }
    let nearest: { away: number; phase: number } | undefined;
    for (const hook of moon.hooks) {
      const away = within(hook);
      if (away === undefined || (nearest && nearest.away <= away)) continue;
      nearest = { away, phase: hook.phase };
    }
    if (!nearest) return undefined;
    const { away, phase } = nearest;
    const isOut = this.state.lent === phase;
    return {
      label: isOut ? 'This one is out tonight' : `Hang ${this.moonName(phase)}`,
      away,
      use: () => {
        if (!isOut) ask({ type: 'hang', phase });
      },
    };
  }

  update({ delta, seconds, hour, player, area, bobber, bites }: LateFrame): void {
    const { rules, hush, say } = this.options;
    const { state } = this;
    const wasMoonless = this.isMoonless;
    state.hour = hour;
    // The moon that was hung is back on its hook in the morning.
    if (this.moons.isOpen && wasMoonless !== this.isMoonless) this.moons.turned();
    this.player.copy(player);
    this.area = area;
    hush(heardAt(rules, player));
    const quiet = this.hushShow.isNear(player);
    if (quiet && !this.wasQuiet) say('Not a sound. Watch for the white mark, and keep still.', 6);
    this.wasQuiet = quiet;
    this.hushShow.update({ seconds, player, bobber, bites });
    this.moonShow.update({ delta, seconds, player });
    this.tollShow.update(delta, seconds);
    this.humShow.update(seconds, player);

    const down = doorNow(state, seconds);
    if (this.toll.isOpen && seconds - this.drawnAt >= 1) {
      this.drawnAt = seconds;
      if (down) this.toll.turned();
    }
    const byDoors = Math.hypot(player.x - this.rock.x, player.z - this.rock.z) < DOORS_NEAR;
    this.goal =
      quiet && bobber && !bites
        ? this.hushShow.still >= rules.hush.still
          ? 'Dead quiet: others come'
          : 'Keep still'
        : down && byDoors
          ? `${this.doorName(down.id)}: ${countdown(down.left)}`
          : undefined;
  }

  /** The connection is gone. The room tells it all again. */
  left(): void {
    this.moons.close();
    this.toll.close();
    this.goal = undefined;
    this.state.lent = undefined;
    this.state.door = undefined;
    this.state.stirredUntil = Number.NEGATIVE_INFINITY;
    this.state.restsUntil = Number.NEGATIVE_INFINITY;
  }

  private doorName(id: string): string {
    return this.options.rules.toll.doors.find((door) => door.id === id)?.name ?? 'A door';
  }

  private moonName(phase: number): string {
    return (this.options.rules.moon.phases[phase]?.name ?? 'a moon').replace(/^The /, 'the ');
  }
}
