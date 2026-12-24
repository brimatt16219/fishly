import { type BillGuest, UNPAID_BILL } from '@fishly/content';
import type { BillMessage, BillProblem, BillRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';

const PACK = 'inside-lash';
const RADIANS = Math.PI / 180;
/** Seconds a glass stays raised by whoever has just been served, and the last word in the goal line. */
const DRINKS = 2.6;
const LAST_WORD = 6;
const QUIET_TOLD = 14;
/** Seconds before the first of them calls, once the tray is taken. */
const SETTLES = 1.2;
/** How far before the player the tray is held, and how high. */
const TRAY = { out: 0.42, up: 0.92 } as const;
/** Over a guest's head, for the sparks of a call. */
const OVER = 1.75;

const PROBLEMS: Record<BillProblem, string> = {
  away: 'Stand a little nearer.',
  busy: 'Not with your hands full.',
  trading: 'Finish your trade first.',
  none: 'You have no tray. It is on the end of the bar.',
  unknown: 'Nobody sits there.',
};

export interface BillShowOptions {
  models: ModelLibrary;
  sparks: Sparks;
  playAt: (effect: Effect, x: number, z: number, note?: number) => void;
  play: (effect: Effect) => void;
  say: (words: string) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  ask: (request: BillRequest) => void;
}

export interface BillFrame {
  seconds: number;
  player: { x: number; y: number; z: number };
  facing: number;
  /** The room of an inside the player is in, by its id. */
  room: string | undefined;
}

interface Run {
  serving: number;
  order: readonly string[];
  served: number;
  /** When the first of those still waiting calls, and until when they all wait, on the page's clock. */
  from: number;
  until: number;
}

interface Sitter {
  guest: BillGuest;
  root: THREE.Group;
  down: THREE.Object3D;
  up: THREE.Object3D;
  raisedUntil: number;
}

/**
 * The page's side of a round in the Unpaid Bill: those who sit there, who raise their mugs
 * as they call, one after another, and the tray of whoever serves them. Who calls, and
 * whose glass it is, the room says.
 */
export class BillShow {
  readonly group = new THREE.Group();
  /** Whole rounds served, ever. */
  rounds = 0;
  private readonly sitters: Sitter[] = [];
  private tray: THREE.Object3D | undefined;
  private run: Run | undefined;
  private called = 0;
  private last: { words: string; until: number } | undefined;
  private quietUntil = 0;
  private seconds = 0;
  private inside = false;
  private readonly pale = [0xffffff, PALETTE.spiritPale, PALETTE.ghostPath].map(
    (color) => new THREE.Color(color),
  );
  private readonly gold = [0xfff8e2, 0xffd27a, 0xf79a3e].map((color) => new THREE.Color(color));

  constructor(private readonly options: BillShowOptions) {
    this.group.name = 'the unpaid bill';
    this.group.visible = false;
  }

  /** Whether the player has the tray, in place of their rod. */
  get carries(): boolean {
    return this.run !== undefined;
  }

  /** Those who can be served: everybody, once all of them have called. */
  get open(): readonly BillGuest[] {
    return this.run && this.seconds > this.callsOver(this.run) ? UNPAID_BILL.guests : [];
  }

  private callsOver({ order, served, from }: Run): number {
    return from + (order.length - served) * UNPAID_BILL.callEvery - 0.3;
  }

  take(): void {
    this.options.ask(this.run ? { type: 'leave' } : { type: 'tray' });
  }

  serve(guest: string): void {
    this.options.ask({ type: 'serve', guest });
  }

  hear(message: BillMessage): void {
    const { options, seconds } = this;
    const { says } = UNPAID_BILL;
    switch (message.type) {
      case 'calls': {
        const { serving, order, served, left, slip } = message;
        if (!this.run) options.say(`Nathaniel Tabb: "${says.begins}"`);
        else if (slip) {
          options.play('billSlip');
          options.say(`Nathaniel Tabb: "${says.slips[serving % says.slips.length] ?? ''}"`);
        }
        this.last = undefined;
        this.called = served;
        this.run = { serving, order, served, from: seconds + SETTLES, until: seconds + left };
        break;
      }
      case 'served': {
        const sitter = this.sitters.find(({ guest }) => guest.id === message.guest);
        if (sitter) {
          sitter.raisedUntil = seconds + DRINKS;
          this.burst(sitter.guest, this.gold);
          options.playAt('billServe', sitter.guest.x, sitter.guest.z);
        }
        if (this.run) this.run = { ...this.run, served: message.served };
        break;
      }
      case 'over':
        this.run = undefined;
        options.play('billSlip');
        this.last = {
          words: message.why === 'put' ? 'You put the tray back.' : 'The tray is back on the bar.',
          until: seconds + LAST_WORD,
        };
        if (message.why !== 'put') {
          options.say(`Nathaniel Tabb: "${message.why === 'late' ? says.late : says.ends}"`);
        }
        break;
      case 'whole': {
        this.run = undefined;
        this.rounds = message.rounds;
        const { coins, xp, rest } = message;
        options.announce('A whole round', says.done[message.rounds % says.done.length] ?? '', [
          coins > 0 ? `${coins} coins and ${xp} XP` : `The next wage is in ${rest ?? 0} min`,
          'It is quiet. Fish bite sooner at the window',
        ]);
        break;
      }
      case 'rounds':
        this.rounds = message.rounds;
        break;
      case 'quiet':
        this.quietUntil = seconds + message.left;
        break;
      case 'refused':
        options.say(PROBLEMS[message.problem]);
        break;
    }
  }

  /** The room is left: nothing of it is known any more. */
  left(): void {
    this.run = undefined;
    this.last = undefined;
    this.quietUntil = 0;
  }

  /** What the goal line says while a round is on, and while the quiet after it lasts. */
  get goal(): string | undefined {
    const { run, last, seconds } = this;
    if (!run) {
      if (last && seconds < last.until) return last.words;
      const left = Math.ceil((this.quietUntil - seconds) / 60);
      // Said for a while, and then whatever else the player has set out to do comes back.
      const isNew = this.quietUntil - seconds > UNPAID_BILL.quiet.seconds - QUIET_TOLD;
      return this.inside && isNew ? `Quiet: fish bite sooner, ${left} min` : undefined;
    }
    const caller = this.calling(run);
    if (caller) return `${caller.name}: "${caller.call}"`;
    if (seconds < run.from) return 'Listen: they call once each';
    const left = Math.max(0, Math.ceil(run.until - seconds));
    return `Serve them as they called ${run.served}/${run.order.length}  ${left}`;
  }

  /** Whoever calls at this moment. */
  private calling(run: Run): BillGuest | undefined {
    const nth = Math.floor((this.seconds - run.from) / UNPAID_BILL.callEvery);
    const id = nth < 0 ? undefined : run.order[run.served + nth];
    return this.seconds < this.callsOver(run)
      ? UNPAID_BILL.guests.find((guest) => guest.id === id)
      : undefined;
  }

  private raise(): boolean {
    if (this.sitters.length > 0) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) {
      models.fetch(PACK);
      return false;
    }
    for (const guest of UNPAID_BILL.guests) {
      const root = new THREE.Group();
      const down = models.spawn('bill-guest', guest.version);
      const up = models.spawn('bill-guest-up', guest.version);
      root.add(down, up);
      root.position.set(guest.x, guest.y, guest.z);
      root.rotation.y = guest.turn * RADIANS;
      this.group.add(root);
      this.sitters.push({ guest, root, down, up, raisedUntil: 0 });
    }
    this.tray = models.spawn('bill-tray');
    this.group.add(this.tray);
    return true;
  }

  update({ seconds, player, facing, room }: BillFrame): void {
    this.seconds = seconds;
    this.inside = room === UNPAID_BILL.room;
    this.group.visible = this.inside && this.raise();
    if (!this.group.visible) return;
    const { run } = this;
    if (run && seconds > run.until + 1.5) this.run = undefined;
    const caller = run && this.calling(run);
    if (run && caller) {
      const nth = run.order.indexOf(caller.id);
      if (nth >= this.called) {
        this.called = nth + 1;
        const note = UNPAID_BILL.guests.indexOf(caller);
        this.options.playAt('billCall', caller.x, caller.z, note);
        this.burst(caller, this.pale);
      }
    }
    for (const { guest, root, down, up, raisedUntil } of this.sitters) {
      const isUp = guest === caller || seconds < raisedUntil;
      up.visible = isUp;
      down.visible = !isUp;
      // They hang a little over their stools, each in their own time, by whole steps.
      const sway = Math.sin(seconds * 1.1 + guest.x * 3);
      root.position.y = guest.y + Math.round(sway * 2) * 0.03;
    }
    if (!this.tray) return;
    this.tray.visible = this.carries;
    this.tray.position.set(
      player.x + Math.sin(facing) * TRAY.out,
      player.y + TRAY.up,
      player.z + Math.cos(facing) * TRAY.out,
    );
    this.tray.rotation.y = facing;
  }

  private burst({ x, y, z }: BillGuest, ramp: THREE.Color[]): void {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      this.options.sparks.add({
        x: x + Math.cos(a) * 0.24,
        y: y + OVER,
        z: z + Math.sin(a) * 0.24,
        vx: Math.cos(a) * 0.8,
        vy: 0.8 + (i % 3) * 0.3,
        vz: Math.sin(a) * 0.8,
        life: 9 * SPARK_STEP,
        ramp,
        shapes: ['plus', 'dot'],
      });
    }
  }
}
