import { type NoteMessage, placeAt, ROOM, readNoteRequest } from '@fishly/shared';
import { keepNote } from '../db/notes.ts';
import { Often } from '../social/Often.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

const HOUR_MS = 60 * 60_000;

/** Notes a player may send in an hour, whichever room they are in. */
export const NOTES_AN_HOUR = 6;
const sent = new Often(NOTES_AN_HOUR, HOUR_MS).shared('notes');

/** Where a player is, as a word: a place in the sea by its id, `sea`, `hall` or `grotto`. */
export function whereIs(room: Pick<Around, 'content'>, { inside, placed }: Seat): string {
  if (inside) return inside === 'grotto' ? 'grotto' : 'hall';
  return placeAt(room.content.sea, placed.x, placed.z)?.id ?? 'sea';
}

/**
 * Notes to the owner (task 4.15). The page sends the words and the kind of
 * device; where the player stands and their level are the room's to say. Who
 * wrote it is not kept, only counted here in memory so that nobody floods it.
 */
export class Notes {
  private readonly room: Around;

  constructor(room: Around) {
    this.room = room;
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readNoteRequest(raw);
    const { store } = this.room;
    if (!request || !store) return;
    const { text, device } = request;
    const who = seat.accountId ?? seat.id;
    // Counted before it is kept, or many at once would all find room.
    if (!sent.did(who)) {
      this.tell(seat, { type: 'refused', problem: 'many' });
      return;
    }
    this.room.run('keeping a note', async () => {
      try {
        const { x, z } = seat.placed;
        await keepNote(store.db, {
          text,
          device,
          place: whereIs(this.room, seat),
          x: Math.round(x),
          z: Math.round(z),
          level: seat.host.level,
        });
        this.tell(seat, { type: 'kept' });
      } catch (error) {
        this.tell(seat, { type: 'refused', problem: 'failed' });
        throw error;
      }
    });
  }

  private tell(seat: Seat, message: NoteMessage): void {
    this.room.send(seat, ROOM.note, message);
  }
}
