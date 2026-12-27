import { type AreaId, UNMOVED, type UnmovedRules } from '@fishly/content';
import {
  type ClockChange,
  type GardenEvent,
  type GardenState,
  gardenAside,
  gardenWater,
  gardenWays,
  isGardenNight,
  type Looker,
  type MidwayMessage,
  newGarden,
  nightFalls,
  ROOM,
  stepGarden,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How often the room steps the garden; of what moves it tells at every second step. */
export const GARDEN_STEP_MS = 250;
const TELL_EVERY = 2;
/** Hours before the end of the night at which it says so. */
const LATE = 0.3;

const cm = (metres: number): number => Math.round(metres * 100) / 100;

export interface UnmovedClocks {
  hour(): number;
  /** From 0 up to 1, for which of its nights it is. */
  roll(): number;
  /** Sets somebody down elsewhere, and says why. */
  setDown(seat: Seat, to: { x: number; z: number }, words: string): void;
}

/**
 * The garden of the Unmoved in one room: how far each statue has come, stepped by the rule
 * that every page has too (`packages/shared/src/unmoved.ts`) with those players who are in
 * it. With nobody there nothing moves, and nothing is reckoned.
 */
export class Unmoved {
  private readonly room: Around;
  private readonly clocks: UnmovedClocks;
  private readonly rules: UnmovedRules;
  private state: GardenState;
  /** Who has been told how it stands since they came. */
  private readonly told = new Set<string>();
  private steps = 0;
  private isLate = false;

  constructor(room: Around, clocks: UnmovedClocks, rules: UnmovedRules = UNMOVED) {
    this.room = room;
    this.clocks = clocks;
    this.rules = rules;
    this.state = newGarden(rules);
  }

  /** How it stands. */
  get now(): GardenState {
    return this.state;
  }

  private isNear({ x, z }: { x: number; z: number }): boolean {
    return Math.hypot(x - this.rules.x, z - this.rules.z) <= this.rules.radius;
  }

  /** Another night than the last one was. */
  private nextPlan(): number {
    const { length } = this.rules.plans;
    const on = 1 + Math.floor(this.clocks.roll() * (length - 1));
    return (this.state.plan + on) % length;
  }

  step(seconds: number): void {
    const near = [...this.room.seats()].filter(
      ({ aboard, inside, placed }) => !aboard && !inside && this.isNear(placed),
    );
    const events: (GardenEvent | 'late')[] = [];
    const hour = this.clocks.hour();
    const isNight = isGardenNight(this.rules, hour);
    if (isNight && !this.state.isNight) {
      this.state = nightFalls(this.rules, this.nextPlan());
      this.isLate = false;
      events.push('night');
    } else if (!isNight && this.state.isNight) {
      this.state = { ...this.state, isNight: false, isOpen: false, dark: 0 };
      events.push('dawn');
    }
    if (near.length === 0) {
      this.told.clear();
      // With nobody there to see it they are all home at once.
      if (!isNight) this.state = newGarden(this.rules, this.state.plan);
      return;
    }
    const isEnding = hour < this.rules.until && hour >= this.rules.until - LATE;
    if (isEnding && !this.isLate) {
      this.isLate = true;
      if (this.state.isOpen) events.push('late');
    }
    const lookers = near.map(({ placed }): Looker => placed);
    const next = stepGarden(this.rules, this.state, lookers, seconds);
    this.state = next.state;
    events.push(...next.events);
    this.steps++;
    for (const seat of near) {
      const isNew = !this.told.has(seat.id);
      this.told.add(seat.id);
      if (isNew || events.length > 0 || this.steps % TELL_EVERY === 0) {
        this.tell(seat, events);
      }
      // Whoever has a fish on lands it first.
      if (seat.host.busy) continue;
      const to = gardenAside(this.rules, this.state, seat.placed);
      if (!to) continue;
      const { carried, aside } = this.rules.words;
      this.clocks.setDown(seat, { x: to.x, z: to.z }, to.from === 'court' ? carried : aside);
    }
    for (const id of this.told) if (!near.some((seat) => seat.id === id)) this.told.delete(id);
  }

  private tell(seat: Seat, events: readonly (GardenEvent | 'late')[]): void {
    const { plan, isNight, lantern, snuffer, rest, dark, isOpen, others } = this.state;
    const message: MidwayMessage = {
      type: 'unmoved',
      garden: {
        plan,
        isNight,
        lantern: cm(lantern),
        snuffer: cm(snuffer),
        rest: cm(rest),
        dark: cm(dark),
        isOpen,
        others: others.map(cm),
      },
      ...(events.length > 0 && { events: [...events] }),
    };
    this.room.send(seat, ROOM.midway, message);
  }

  /** The page came back, and has to hear it all again. */
  greet(seat: Seat): void {
    this.told.delete(seat.id);
  }

  /** The hedges that stand open. */
  ways(): string[] {
    return gardenWays(this.rules, this.state);
  }

  water<W extends { area: AreaId; habitat: string }>(water: W): W | undefined {
    return gardenWater(this.rules, water, this.state.isNight && this.state.isOpen);
  }

  /** For looking at it: the night of this plan from its start, or with the lantern so far on her way. */
  choose({ plan, lantern = 0 }: Partial<NonNullable<ClockChange['garden']>>): void {
    if (typeof plan !== 'number' || typeof lantern !== 'number') return;
    const { plans, rest, behind } = this.rules;
    const state = nightFalls(this.rules, Math.max(0, Math.floor(plan)) % plans.length);
    const at = Math.max(state.lantern, lantern);
    this.state = {
      ...state,
      lantern: at,
      rest: state.rest + Math.floor((at - state.rest) / rest) * rest,
      snuffer: Math.max(0, at - behind),
    };
    this.told.clear();
  }
}
