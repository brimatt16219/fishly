import type { MarketRules, MarketStall, MarketWare } from '@fishly/content';
import {
  type MarketMessage,
  type MarketProblem,
  type MarketWord,
  nightAfter,
  ROOM,
  readMarketRequest,
  timeOfDay,
  wallOf,
  waresOn,
  whyNotSold,
  wordOfNight,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from a stall, a wall or the boat, in metres. */
const REACH_SLACK = 0.6;

/** What the market asks of the room beside what all its parts may (`Around`). */
export interface MarketRoom {
  hour(): number;
  /** Milliseconds, for how long nobody answers. */
  now(): number;
  /** A number nobody knows, from which the words of the nights are drawn. */
  salt: number;
  /**
   * Sells one thing, or so many pieces of a bait, for the coins `check` names, in
   * turn with the player's other deeds: the database has the last word.
   */
  sell(
    seat: Seat,
    ware: MarketWare,
    count: number,
    check: () => MarketProblem | undefined,
    done: () => void,
    refused: (why: MarketProblem) => void,
  ): void;
}

/**
 * Undersold as the room keeps it: which night it is, the word of it and who has
 * said it, and what may be bought at a stall. Clothes bought here are among the
 * things of a player that `guildThings` holds, as they are saved together.
 */
export class Undersold {
  /** Counted on at noon. Rooms begin with the same by the clock on the wall. */
  night: number;
  private readonly room: Around;
  private readonly own: MarketRoom;
  private last: number;
  /** The night on which each player last knew the word, by whoever they are and not by their page. */
  private readonly knows = new Map<string, number>();
  private readonly wrongs = new Map<string, { count: number; until: number }>();

  constructor(room: Around, own: MarketRoom, dayLengthSeconds: number, wall = Date.now()) {
    this.room = room;
    this.own = own;
    this.last = own.hour();
    this.night = Math.floor(wall / 1000 / dayLengthSeconds);
  }

  private get rules(): MarketRules {
    return this.room.content.market;
  }

  /** Several times a minute at least. Says whether it is another night now. */
  tick(): boolean {
    const hour = this.own.hour();
    const night = nightAfter(this.night, this.last, hour);
    this.last = hour;
    if (night === this.night) return false;
    this.night = night;
    this.knows.clear();
    this.wrongs.clear();
    return true;
  }

  /** Development tools: on to the next night, or tells somebody the word of this one. */
  goOn(): void {
    this.night++;
  }

  tellOf(seat: Seat): void {
    this.knows.set(this.who(seat), this.night);
    this.tellWord(seat, true);
  }

  get isOpen(): boolean {
    return this.rules.opens.includes(timeOfDay(this.own.hour()));
  }

  /** The word of tonight. It leaves the room only by `read`, and by `say` for whoever has it right. */
  get word(): MarketWord {
    return wordOfNight(this.rules, this.night, this.own.salt);
  }

  /** Whether the boat knows somebody tonight. */
  hasSaid(seat: Seat): boolean {
    return this.knows.get(this.who(seat)) === this.night;
  }

  /** What a page has to be told as it comes, or comes back. */
  greet(seat: Seat): void {
    this.tellWorn(seat);
    if (this.hasSaid(seat)) this.tellWord(seat, true);
  }

  tellWorn(seat: Seat): void {
    this.tell(seat, { type: 'worn', looks: [...seat.guildThings] });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readMarketRequest(raw);
    if (!request) return;
    switch (request.type) {
      case 'read': {
        const wall = wallOf(this.rules, this.night);
        if (!this.isOpen) this.refuse(seat, 'day');
        else if (!this.by(seat, wall)) this.refuse(seat, 'away');
        else {
          // Whoever has read it says it by themselves at the boat.
          this.knows.set(this.who(seat), this.night);
          this.tellWord(seat, true);
        }
        break;
      }
      case 'say':
        this.hear(seat, request.word);
        break;
      case 'buy': {
        const stall = this.rules.stalls.find(({ id }) => id === request.stall);
        const ware = stall?.wares.find(({ id }) => id === request.ware);
        if (stall && ware) this.buy(seat, stall, ware, request.count, request.night);
        else this.refuse(seat, 'unknown');
      }
    }
  }

  private hear(seat: Seat, [first, second]: MarketWord): void {
    const { doors } = this.room.content.insides.find((one) =>
      one.doors.some(({ id }) => id === this.rules.door),
    ) ?? { doors: [] };
    const door = doors.find(({ id }) => id === this.rules.door)?.a;
    if (!door || !this.by(seat, door) || !this.isOpen) {
      this.refuse(seat, this.isOpen ? 'away' : 'day');
      return;
    }
    const who = this.who(seat);
    const before = this.wrongs.get(who) ?? { count: 0, until: 0 };
    const now = this.own.now();
    if (now < before.until) {
      this.refuse(seat, 'wait', Math.ceil((before.until - now) / 1000));
      return;
    }
    const [right, too] = this.word;
    if (first === right && second === too) {
      this.wrongs.delete(who);
      this.knows.set(who, this.night);
      this.tellWord(seat, true);
      return;
    }
    const { tries, seconds } = this.rules.wrong;
    const count = before.count + 1;
    const isOver = count >= tries;
    this.wrongs.set(who, {
      count: isOver ? 0 : count,
      until: isOver ? now + seconds * 1000 : 0,
    });
    this.refuse(seat, isOver ? 'wait' : 'wrong', isOver ? seconds : undefined);
  }

  private buy(
    seat: Seat,
    stall: MarketStall,
    ware: MarketWare,
    count: number,
    night: number,
  ): void {
    const { bag, guildThings } = seat;
    this.own.sell(
      seat,
      ware,
      count,
      () => {
        if (this.room.isTrading(seat)) return 'trading';
        if (!this.by(seat, stall)) return 'away';
        // What the player was shown may have been out last night.
        if (night !== this.night || !waresOn(stall, this.night).includes(ware)) return 'changed';
        return whyNotSold(ware, count, {
          level: seat.host.level,
          coins: bag.coins,
          owns: ({ kind, id }) =>
            kind === 'look'
              ? guildThings.has(id)
              : (kind === 'rod' || kind === 'bobber') && bag.ownsMade(kind, id),
          roomFor: ({ kind, id }) =>
            kind === 'bait' || kind === 'relic' ? bag.asMaker.roomFor(kind, id) : 1,
        });
      },
      () => {
        if (ware.kind === 'look') guildThings.add(ware.id);
        this.tell(seat, { type: 'bought', stall: stall.id, ware: ware.id, count });
        if (ware.kind === 'look') this.tellWorn(seat);
      },
      (why) => this.refuse(seat, why),
    );
  }

  private who({ playerId, id }: Seat): string {
    return playerId ?? id;
  }

  private by(seat: Seat, spot: { x: number; z: number; reach: number }): boolean {
    return this.room.stands(seat, spot, spot.reach + REACH_SLACK);
  }

  private tellWord(seat: Seat, opens: boolean): void {
    this.tell(seat, { type: 'word', night: this.night, word: this.word, opens });
  }

  private refuse(seat: Seat, problem: MarketProblem, seconds?: number): void {
    this.tell(seat, {
      type: 'refused',
      problem,
      ...(seconds !== undefined && { seconds }),
    });
  }

  private tell(seat: Seat, message: MarketMessage): void {
    this.room.send(seat, ROOM.market, message);
  }
}
