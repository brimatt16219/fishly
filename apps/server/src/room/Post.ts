import {
  type LetterView,
  lastSent,
  letterWaits,
  type PostMessage,
  type PostProblem,
  ROOM,
  readPostRequest,
} from '@fishly/shared';
import {
  keepWelcome,
  lettersOf,
  newestLetter,
  openLetter,
  type TakenOut,
  takePresents,
} from '../db/letters.ts';
import { Refused } from '../db/moving.ts';
import type { PlayerStore } from '../db/PlayerStore.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

const REACH_SLACK = 0.5;
const isRefusal = (error: unknown): boolean => error instanceof Refused;

/**
 * The mailboxes of the large towns. A letter is opened at one of them, and what
 * came with it is taken out there; anywhere else a player is told only how many wait.
 * The database has the last word on both, so nothing is given before it has spoken.
 */
export class Post {
  private readonly room: Around;
  private readonly letters = new Map<string, LetterView[]>();
  /** Seats whose last request is still being seen to. */
  private readonly busy = new Set<string>();
  /** What `newestLetter` said last. */
  private newest: string | undefined;

  constructor(room: Around) {
    this.room = room;
  }

  /** Reads a player's letters as they come, and again when there are new ones. */
  arrived(seat: Seat): void {
    this.letters.set(seat.id, []);
    this.room.run('reading letters', () => this.read(seat));
  }

  gone(seat: Seat): void {
    this.letters.delete(seat.id);
    this.busy.delete(seat.id);
  }

  greet(seat: Seat): void {
    const letters = this.letters.get(seat.id) ?? [];
    const sent = lastSent(letters);
    this.tell(seat, {
      type: 'waits',
      count: letters.filter(letterWaits).length,
      ...(sent && { sent }),
    });
  }

  private async read(seat: Seat): Promise<void> {
    const { store } = this.room;
    if (!store || !seat.playerId) return;
    const letters = await lettersOf(store.db, seat.playerId);
    // They may have left in the meantime.
    if (this.room.seat(seat.id) !== seat) return;
    this.letters.set(seat.id, letters);
    this.greet(seat);
  }

  /** Now and then: whether the owner has written, or taken something back. */
  async look(): Promise<void> {
    const { store } = this.room;
    if (!store) return;
    if (this.newest === undefined) await keepWelcome(store.db);
    const newest = await newestLetter(store.db);
    if (newest === this.newest) return;
    this.newest = newest;
    for (const seat of [...this.room.seats()]) await this.read(seat);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readPostRequest(raw);
    if (!request) return;
    const problem = this.mayUse(seat);
    if (problem) {
      this.tell(seat, { type: 'refused', problem });
      return;
    }
    if (this.busy.has(seat.id)) return;
    if (request.type === 'look') {
      this.seeTo(seat, async () => {});
      return;
    }
    const { id } = request;
    const letter = this.letters.get(seat.id)?.find((one) => one.id === id);
    if (!letter) {
      this.tell(seat, { type: 'refused', problem: 'gone' });
      return;
    }
    if (request.type === 'open') {
      this.seeTo(seat, () => this.asked(seat, (store, who) => openLetter(store.db, who, id)));
    } else if (letter.opened && !letter.taken) {
      this.seeTo(seat, () => this.take(seat, id));
    }
  }

  private mayUse(seat: Seat): PostProblem | undefined {
    const isThere = this.room.content.towns.some(({ mailbox }) =>
      this.room.stands(seat, mailbox, mailbox.reach + REACH_SLACK),
    );
    if (!isThere) return 'away';
    return this.room.isTrading(seat) ? 'trading' : undefined;
  }

  /** One thing after another for each player; afterwards the page sees the mailbox as it is now. */
  private seeTo(seat: Seat, task: () => Promise<void>): void {
    this.busy.add(seat.id);
    this.room.run('seeing to a letter', async () => {
      try {
        await task();
        await this.read(seat);
      } catch (error) {
        if (!(error instanceof Refused)) throw error;
        this.tell(seat, { type: 'refused', problem: error.why as PostProblem });
        await this.read(seat);
      } finally {
        this.busy.delete(seat.id);
      }
      const letters = this.letters.get(seat.id);
      if (letters) this.tell(seat, { type: 'letters', letters });
    });
  }

  private asked<T>(
    seat: Seat,
    run: (store: PlayerStore, who: Parameters<Parameters<Around['writing']>[1]>[1]) => Promise<T>,
  ): Promise<T> {
    return this.room.writing(seat, run, isRefusal);
  }

  private async take(seat: Seat, id: number): Promise<void> {
    const { got, had } = await this.asked(seat, (store, who) =>
      takePresents(store.db, who, id, seat.bag.room),
    );
    for (const one of got) this.putAway(seat, one);
    this.tell(seat, { type: 'taken', id, got: got.map(({ present }) => present), had });
    this.room.bagChanged(seat);
  }

  /** The room holds what is saved: each thing goes where it belongs. */
  private putAway(seat: Seat, { present, itemId }: TakenOut['got'][number]): void {
    const { bag, hall } = seat;
    switch (present.give) {
      case 'coins':
        bag.paid({ coins: present.coins });
        break;
      case 'bait':
        bag.keep({ coins: 0, bait: { id: present.id, count: present.count } });
        break;
      case 'part':
        bag.pouch.add({ [present.id]: present.count });
        break;
      case 'bobber':
        bag.gotGear('bobber', present.id);
        break;
      case 'look':
        this.room.gotGuildThing(seat, { id: present.id, kind: 'look' });
        break;
      case 'decor':
        hall.addDecor(present.id);
        break;
      case 'fish': {
        const { give: _, id: fishId, ...fish } = present;
        if (itemId) bag.moveIn({ id: itemId, fishId, clean: false, favourite: false, ...fish });
        break;
      }
    }
  }

  private tell(seat: Seat, message: PostMessage): void {
    this.room.send(seat, ROOM.post, message);
  }
}
