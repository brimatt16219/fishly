import type { Earn } from '@fishly/content';
import {
  ROOM,
  readWardrobeRequest,
  type WardrobeAnswer,
  type WardrobeProblem,
  wardrobeDistance,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from a wardrobe, in metres. */
const REACH_SLACK = 0.6;

/** A thing the wardrobe sells, and what it costs. */
export type WardrobeWare = Extract<Earn, { by: 'wardrobe' }>;

export interface WardrobeRoom {
  /** Sells it in turn with the player's other deeds: the database has the last word. */
  sell(
    seat: Seat,
    ware: WardrobeWare,
    check: () => WardrobeProblem | undefined,
    done: () => void,
    refused: (why: WardrobeProblem) => void,
  ): void;
}

/** Masks, costumes, lamps and the like, bought at the wardrobe once and for good, at the price in the game data. */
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
        .flatMap(({ earn }) => (earn?.by === 'wardrobe' ? [[earn.thing, earn] as const] : [])),
    );
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readWardrobeRequest(raw);
    if (!request) return;
    const ware = this.wares.get(request.thing);
    const tell = (answer: WardrobeAnswer): void => this.room.send(seat, ROOM.wardrobe, answer);
    if (!ware) {
      tell({ type: 'refused', problem: 'unknown' });
      return;
    }
    const { looks } = this.room.content;
    this.own.sell(
      seat,
      ware,
      () => {
        if (this.room.isTrading(seat)) return 'trading';
        const away = wardrobeDistance(looks, 'lanternquay', seat.placed.x, seat.placed.z);
        if (seat.inside || seat.aboard || away > looks.wardrobeReach + REACH_SLACK) return 'away';
        if (seat.guildThings.has(ware.thing)) return 'owned';
        return seat.bag.coins < ware.price ? 'coins' : undefined;
      },
      () => {
        seat.guildThings.add(ware.thing);
        tell({ type: 'bought', thing: ware.thing });
      },
      (problem) => tell({ type: 'refused', problem }),
    );
  }
}
