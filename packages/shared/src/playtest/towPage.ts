import type { BeastMood, Boat, TowRules, TowWay } from '@fishly/content';
import type { Pose, Sailing, Steer, Waters } from '../sail.ts';
import { Course } from './course.ts';
import { Foreseen, type PlaytestMessage, RoomClock } from './messages.ts';
import { easedApart, hauled, hookAt, lineAfter, mayHold, tension, towed } from './tow.ts';
import type { TowEnd, TowHandView, TowLine, TowMark, TowStretch } from './towFight.ts';

/**
 * The tow as one page has it. It hears where the thing goes ahead of time, so
 * it draws it, moves its own boat on the line and works out what its own hand
 * does at once, by the rules the room judges with. The boats that steer
 * themselves, and the stand-in players of the tests, use the same.
 */
export class TowPage {
  readonly course = new Course<BeastMood>();
  readonly clock = new RoomClock();
  marks: TowMark[] = [];
  lines: readonly TowLine[] = [];
  hands: readonly TowHandView[] = [];
  strength = 1;
  end: { how: TowEnd; seconds: number } | undefined;
  /** This hand's own line, and the length of the boat's, ahead of the room's word. */
  readonly strain = new Foreseen();
  readonly length = new Foreseen();
  /** How taut the boat's line is now (`haul`). */
  taut = 0;
  private wasOn = false;

  readonly rules: TowRules;
  readonly way: TowWay;
  /** Whose boat it is on, and the player's own id. */
  readonly boatId: string;
  readonly handId: string;

  constructor(rules: TowRules, way: TowWay, boatId: string, handId: string) {
    this.rules = rules;
    this.way = way;
    this.boatId = boatId;
    this.handId = handId;
  }

  hear(message: PlaytestMessage, page: number): void {
    this.clock.hear(message.now, page);
    switch (message.type) {
      case 'tow':
      case 'way':
        this.course.add(...message.stretches);
        if (message.type === 'tow') this.marks = [...message.marks];
        break;
      case 'marks':
        this.marks.push(...message.marks);
        break;
      case 'lines': {
        const { lines, hands, strength, at } = message;
        Object.assign(this, { lines, hands, strength });
        const line = this.line;
        if (line?.on && !this.wasOn) {
          this.length.reset(line.length);
          this.strain.reset(0);
        } else if (line?.on) {
          this.length.put(at, line.length);
          this.strain.put(at, this.way === 'haul' ? line.strain : (this.hand?.strain ?? 0));
        }
        this.wasOn = line?.on ?? false;
        break;
      }
      case 'ended':
        this.end = { how: message.how, seconds: message.seconds };
        break;
    }
  }

  get line(): TowLine | undefined {
    return this.lines.find(({ id }) => id === this.boatId);
  }

  get hand(): TowHandView | undefined {
    return this.hands.find(({ id }) => id === this.handId);
  }

  /** The way it is on at a moment of the page's clock, and how long that lasts. */
  now(page: number): { way: TowStretch; left: number } | undefined {
    const t = this.clock.at(page);
    const way = this.course.on(t) as TowStretch | undefined;
    return way && { way, left: (way.until ?? way.from + way.seconds) - t };
  }

  beast(page: number): Pose | undefined {
    return this.course.at(this.clock.at(page));
  }

  /** Whether a line could be thrown at it from here. */
  inReach(at: Pose, page: number): boolean {
    const there = this.beast(page);
    if (!there || this.now(page)?.way.kind === 'dives') return false;
    return Math.hypot(there.x - at.x, there.z - at.z) <= this.rules.reach - 1;
  }

  /** The end of a boat's line. */
  hook(slot: number, page: number) {
    return hookAt(this.rules, slot, (t) => this.course.at(t), this.clock.at(page));
  }

  /** The hand on the line for a moment: what it strains and takes in, before the room says so. */
  work(at: Pose | undefined, held: boolean, page: number, seconds: number): void {
    const t = this.clock.at(page);
    this.marks = this.marks.filter(({ lands }) => lands > t - 1);
    const { line } = this;
    const way = this.now(page)?.way;
    if (!line?.on || !way) return;
    const { hand, haul, grace } = this.rules;
    if (this.way === 'swing') {
      const isSettled = t - way.from >= grace;
      const wrong = isSettled ? hand.strains : 0;
      const change = !held || line.wet ? -hand.rests : mayHold(way.kind) ? -hand.eases : wrong;
      this.strain.value = Math.min(1, Math.max(0, this.strain.value + change * seconds));
    } else if (at) {
      const hook = this.hook(line.slot, page);
      if (!hook) return;
      const far = Math.hypot(hook.x - at.x, hook.z - at.z);
      this.taut = tension(this.rules, far, this.length.value);
      this.length.value = lineAfter(this.rules, this.length.value, this.taut, held, seconds);
      const change =
        this.taut > 1 ? Math.min(1.2, 0.3 + (this.taut - 1)) * haul.parts : -haul.mends;
      this.strain.value = Math.min(1, Math.max(0, this.strain.value + change * seconds));
      this.length.keep(t);
    }
    this.strain.keep(t);
  }

  /** Moves the page's own boat, if a line holds it. */
  sails(
    boat: Boat,
    at: Sailing,
    steer: Steer,
    page: number,
    seconds: number,
    sea: Waters,
  ): Sailing | undefined {
    const { line } = this;
    const hook = line?.on ? this.hook(line.slot, page) : undefined;
    if (!hook) return undefined;
    return this.way === 'swing'
      ? towed(this.rules, boat, at, steer, hook, seconds, sea)
      : hauled(this.rules, boat, at, steer, hook, this.length.value, seconds, sea);
  }

  apart(
    boat: Boat,
    at: Sailing,
    others: readonly { boat: Boat; at: Pose }[],
    seconds: number,
    sea: Waters,
  ): Sailing {
    return easedApart(boat, at, others, seconds, sea);
  }
}
