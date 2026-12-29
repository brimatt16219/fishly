import type { Crate, Earn } from '@fishly/content';
import {
  drawFrom,
  ROOM,
  readWardrobeRequest,
  type WardrobeAnswer,
  type WardrobeProblem,
  wardrobeDistance,
} from '@fishly/shared';
import { cratesOpened } from '../db/crates.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from a wardrobe, in metres. */
const REACH_SLACK = 0.6;

/** A thing the wardrobe sells by itself, and what it costs. What is in a crate is sold so too. */
export type WardrobeWare = Extract<Earn, { by: 'wardrobe' | 'crate' }>;

export interface WardrobeRoom {
  /** Sells it in turn with the player's other deeds: the database has the last word. */
  sell(
    seat: Seat,
    ware: WardrobeWare,
    check: () => WardrobeProblem | undefined,
    done: () => void,
    refused: (why: WardrobeProblem) => void,
  ): void;
  /** Tells the page which looks are theirs. */
  tellWorn(seat: Seat): void;
  /** Opens a crate the same way. `done` hears what was in it. */
  open(
    seat: Seat,
    crate: Crate,
    opened: number,
    check: () => WardrobeProblem | undefined,
    done: (thing: string) => void,
    refused: (why: WardrobeProblem) => void,
  ): void;
}

/** Masks, costumes, lamps and the like, bought at the wardrobe once and for good, at the price in the game data; and crates of looks. */
export class Wardrobe {
  private readonly room: Around;
  private readonly own: WardrobeRoom;
  private readonly wares: ReadonlyMap<string, WardrobeWare>;

  constructor(room: Around, own: WardrobeRoom) {
    this.room = room;
    this.own = own;
    this.wares = new Map(
      Object.values(room.content.looks.styles)
        .flat()
        .flatMap(({ earn }) =>
          earn?.by === 'wardrobe' || earn?.by === 'crate' ? [[earn.thing, earn] as const] : [],
        ),
    );
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readWardrobeRequest(raw);
    if (!request) return;
    if (request.type === 'crates') this.room.run('crates', () => this.showCrates(seat));
    else if (request.type === 'open') this.open(seat, request.crate, request.opened);
    else this.buy(seat, request.thing);
  }

  private tell(seat: Seat, answer: WardrobeAnswer): void {
    this.room.send(seat, ROOM.wardrobe, answer);
  }

  /** Why nothing can be bought here now: with `at`, nothing that only that person's wardrobe sells. */
  private barred(seat: Seat, at?: string): WardrobeProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    const { looks } = this.room.content;
    const away = wardrobeDistance(looks, 'lanternquay', seat.placed.x, seat.placed.z, at);
    return seat.inside || seat.aboard || away > looks.wardrobeReach + REACH_SLACK
      ? 'away'
      : undefined;
  }

  private buy(seat: Seat, thing: string): void {
    const ware = this.wares.get(thing);
    if (!ware) {
      this.tell(seat, { type: 'refused', problem: 'unknown' });
      return;
    }
    this.own.sell(
      seat,
      ware,
      () => {
        const problem = this.barred(seat, ware.by === 'wardrobe' ? ware.at : undefined);
        if (problem) return problem;
        if (seat.guildThings.has(ware.thing)) return 'owned';
        return seat.bag.coins < ware.price ? 'coins' : undefined;
      },
      () => {
        seat.guildThings.add(ware.thing);
        // Before the answer, so that the page knows it is theirs when it draws that.
        this.own.tellWorn(seat);
        this.tell(seat, { type: 'bought', thing: ware.thing });
      },
      (problem) => this.tell(seat, { type: 'refused', problem }),
    );
  }

  /** Whether crates are to be had at all: not where the law has them shut, nor with the owner's switch off. */
  private sells(seat: Seat): boolean {
    return !seat.noCrates && !this.room.isOff('crates');
  }

  private async showCrates(seat: Seat): Promise<void> {
    const { store } = this.room;
    const sold = this.sells(seat) && store !== undefined && seat.playerId !== undefined;
    const opened = sold ? await cratesOpened(store.db, seat.playerId ?? '') : {};
    this.tell(seat, { type: 'crates', sold, opened });
  }

  private open(seat: Seat, crateId: string, opened: number): void {
    const crate = this.room.content.crates.find(({ id }) => id === crateId);
    if (!crate) {
      this.tell(seat, { type: 'refused', problem: 'unknown' });
      return;
    }
    this.own.open(
      seat,
      crate,
      opened,
      () => {
        if (!this.sells(seat) || !this.room.store || !seat.playerId) return 'shut';
        const problem = this.barred(seat);
        if (problem) return problem;
        // Every look in it is theirs: nothing is ever sold a second time.
        if (!drawFrom(crate, (thing) => seat.guildThings.has(thing), opened, 0)) return 'empty';
        return seat.bag.coins < crate.price ? 'coins' : undefined;
      },
      (thing) => {
        seat.guildThings.add(thing);
        this.own.tellWorn(seat);
        this.tell(seat, { type: 'opened', crate: crate.id, thing, opened: opened + 1 });
      },
      (problem) => {
        this.tell(seat, { type: 'refused', problem });
        // Another page of theirs opened one meanwhile: this one is shown the true odds.
        if (problem === 'changed') this.room.run('crates', () => this.showCrates(seat));
      },
    );
  }
}
