import type { ThunderhearthRules } from '@fishly/content';
import {
  chargedLuck,
  chargedWater,
  greatRodAt,
  isWholeTune,
  ROOM,
  type Rung,
  readThunderhearthRequest,
  ringingAt,
  ringNext,
  type ThunderhearthMessage,
  type ThunderhearthProblem,
  type ThunderhearthRequest,
  tongsHold,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they take hold of, in metres. */
const SLACK = 0.9;
/** Seconds between two rings of one player: no faster than a hand goes. */
const APART = 0.25;

type Water = { area: string; habitat: string };

export interface ThunderhearthHost {
  clock(): number;
  /** They have paid for the tongs: the page and the database hear of it. */
  paid(seat: Seat, price: number): void;
  /** Something somebody did there, for quests. */
  did(seat: Seat, act: 'raise' | 'tune'): void;
}

/**
 * Thunderhearth, as the room has it (`packages/shared/src/thunderhearth.ts`): when the great rod was
 * last raised, how much of the tune has been rung, and who has the tongs. The rod and the tune are
 * for everybody in the room together, and nothing of it is saved.
 */
export class Thunderhearth {
  private readonly room: Around;
  private readonly rules: ThunderhearthRules;
  private readonly host: ThunderhearthHost;
  private raised: number | undefined;
  private rung: Rung | undefined;
  private openUntil = Number.NEGATIVE_INFINITY;
  /** Until when each has the tongs, by the player and not the visit: whoever comes back has them still. */
  private readonly tongs = new Map<string, number>();
  private readonly rang = new Map<string, number>();

  constructor(room: Around, rules: ThunderhearthRules, host: ThunderhearthHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
  }

  // ------------------------------------------------------------ what others ask of it

  get isCharged(): boolean {
    return greatRodAt(this.rules.rod, this.raised, this.host.clock()).phase === 'charged';
  }

  /** Whether the splash stands open. */
  get isOpen(): boolean {
    return this.openUntil > this.host.clock();
  }

  /** The water at a spot, struck or not. */
  water<T extends Water>(water: T): T {
    return this.isCharged ? chargedWater(this.rules, water) : water;
  }

  /** What the charge and the tongs do to a cast into this water. */
  over(seat: Seat | undefined, water: Water): { luck: number; held?: true } {
    const isHeld = seat && this.hasTongs(seat) && tongsHold(this.rules, water);
    return { luck: chargedLuck(this.rules, water), ...(isHeld && { held: true as const }) };
  }

  private keyOf({ playerId, id }: Seat): string {
    return playerId ?? id;
  }

  private hasTongs(seat: Seat): boolean {
    return (this.tongs.get(this.keyOf(seat)) ?? 0) > this.host.clock();
  }

  greet(seat: Seat): void {
    this.tell(seat, this.now(seat));
  }

  left(seat: Seat): void {
    this.rang.delete(seat.id);
    const clock = this.host.clock();
    for (const [key, until] of this.tongs) if (until <= clock) this.tongs.delete(key);
  }

  // ------------------------------------------------------------ what a page asks

  receive(seat: Seat, raw: unknown): void {
    const request = readThunderhearthRequest(raw);
    const problem = request && this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, request: ThunderhearthRequest): ThunderhearthProblem | undefined {
    if (seat.aboard || seat.inside || this.room.isTrading(seat)) return 'away';
    if (seat.host.busy) return 'fishing';
    if (request.type === 'raise') return this.raise(seat);
    if (request.type === 'borrow') return this.borrow(seat);
    return this.ring(seat);
  }

  private raise(seat: Seat): ThunderhearthProblem | undefined {
    const { rod } = this.rules;
    if (!this.room.stands(seat, rod.mast, rod.mast.reach + SLACK)) return 'away';
    const clock = this.host.clock();
    if (greatRodAt(rod, this.raised, clock).phase !== 'still') return 'rests';
    this.raised = clock;
    this.tellAll(seat.id);
    this.host.did(seat, 'raise');
    return undefined;
  }

  private borrow(seat: Seat): ThunderhearthProblem | undefined {
    const { tongs } = this.rules;
    if (!this.room.stands(seat, tongs.counter, tongs.counter.reach + SLACK)) return 'away';
    if (this.hasTongs(seat)) return 'had';
    if (!seat.bag.spend(tongs.price)) return 'coins';
    this.tongs.set(this.keyOf(seat), this.host.clock() + tongs.lasts);
    this.host.paid(seat, tongs.price);
    this.tell(seat, this.now(seat));
    return undefined;
  }

  private ring(seat: Seat): ThunderhearthProblem | undefined {
    const { tune } = this.rules;
    const tree = ringingAt(tune, seat.placed, SLACK);
    if (tree === undefined) return 'away';
    const clock = this.host.clock();
    if (clock - (this.rang.get(seat.id) ?? Number.NEGATIVE_INFINITY) < APART) return undefined;
    this.rang.set(seat.id, clock);
    this.rung = ringNext(tune, this.rung, tree, clock);
    const { count } = this.rung;
    for (const one of this.room.seats()) this.tell(one, { type: 'rung', tree, count });
    if (!isWholeTune(tune, this.rung)) return undefined;
    this.rung = undefined;
    this.openUntil = clock + tune.opens;
    this.tellAll();
    this.host.did(seat, 'tune');
    return undefined;
  }

  /** For looking at it: the cove charged since just now, or the rod down again. */
  force(isCharged: boolean): void {
    this.raised = isCharged ? this.host.clock() - this.rules.rod.strikes : undefined;
    this.tellAll();
  }

  // ------------------------------------------------------------ messages

  private now(seat: Seat): Extract<ThunderhearthMessage, { type: 'now' }> {
    const clock = this.host.clock();
    const { raised, openUntil } = this;
    const isStill = greatRodAt(this.rules.rod, raised, clock).phase === 'still';
    const tongs = this.tongs.get(this.keyOf(seat)) ?? 0;
    return {
      type: 'now',
      clock,
      ...(raised !== undefined && !isStill && { raised }),
      ...(openUntil > clock && { open: openUntil }),
      ...(tongs > clock && { tongs }),
    };
  }

  private tell(seat: Seat, message: ThunderhearthMessage): void {
    this.room.send(seat, ROOM.thunderhearth, message);
  }

  private tellAll(by?: string): void {
    for (const seat of this.room.seats())
      this.tell(seat, { ...this.now(seat), ...(by !== undefined && { by }) });
  }
}
