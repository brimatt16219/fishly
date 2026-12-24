import {
  deliverParcel,
  parcelLacks,
  parcelPay,
  parcelsOf,
  type QuestRecord,
  ROOM,
  ROUND_RECORD,
  type RoundMessage,
  type RoundProblem,
  type RoundRequest,
  type RoundState,
  readRound,
  readRoundRequest,
  takeParcel,
  weekAt,
  writeRound,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

const REACH_SLACK = 0.5;

/**
 * The parcel round (`packages/shared/src/round.ts`). What a player has of it is kept as a
 * record among their quests; a parcel is paid with that record, whose count of parcels
 * delivered grows, so never twice.
 */
export class Round {
  private readonly room: Around;
  private readonly states = new Map<string, RoundState>();

  constructor(room: Around) {
    this.room = room;
  }

  private get week(): number {
    return weekAt(Date.now()).week;
  }

  arrived(seat: Seat, saved: readonly QuestRecord[] = []): void {
    this.states.set(seat.id, readRound(saved.find(({ quest }) => quest === ROUND_RECORD)));
    this.greet(seat);
  }

  left(seat: Seat): void {
    this.states.delete(seat.id);
  }

  /** Tells a page how things stand, after a dropped connection as well. */
  greet(seat: Seat): void {
    const state = this.states.get(seat.id);
    if (state) this.tell(seat, { type: 'round', week: this.week, ...state });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readRoundRequest(raw);
    const state = this.states.get(seat.id);
    if (!request || !state) return;
    const problem = request.type === 'look' ? undefined : this.handle(seat, state, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
    this.greet(seat);
  }

  private handle(
    seat: Seat,
    state: RoundState,
    { type, week, slot }: Exclude<RoundRequest, { type: 'look' }>,
  ): RoundProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    return type === 'take'
      ? this.take(seat, state, week, slot)
      : this.deliver(seat, state, week, slot);
  }

  private take(seat: Seat, state: RoundState, week: number, slot: number) {
    const { content } = this.room;
    const parcel = parcelsOf(content, this.week).find((one) => one.slot === slot);
    if (!parcel || week !== this.week) return 'gone';
    if (!this.isAt(seat, parcel.from)) return 'away';
    const who = { level: seat.host.level, visited: seat.visited };
    const lacks = parcelLacks(content.round, state, parcel, who);
    if (!lacks) this.keep(seat, takeParcel(state, parcel));
    return lacks;
  }

  private deliver(seat: Seat, state: RoundState, week: number, slot: number) {
    const parcel = state.hands.find((one) => one.week === week && one.slot === slot);
    if (!parcel) return 'gone';
    if (!this.isAt(seat, parcel.to)) return 'away';
    const { coins, xp } = parcelPay(this.room.content, parcel);
    const paid = seat.bag.paid({ coins });
    this.keep(seat, deliverParcel(state, parcel), { ...paid, xp });
    this.tell(seat, { type: 'done', parcel, coins, xp });
    seat.host.gainXp(xp);
    this.room.bagChanged(seat);
    return undefined;
  }

  private isAt(seat: Seat, town: string): boolean {
    const mailbox = this.room.content.towns.find(({ id }) => id === town)?.mailbox;
    return mailbox !== undefined && this.room.stands(seat, mailbox, mailbox.reach + REACH_SLACK);
  }

  private keep(seat: Seat, state: RoundState, pay?: { coins: number; xp: number }): void {
    this.states.set(seat.id, state);
    const record = writeRound(state);
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, pay ? { pay, counted: true } : {}),
    );
  }

  private tell(seat: Seat, message: RoundMessage): void {
    this.room.send(seat, ROOM.round, message);
  }
}
