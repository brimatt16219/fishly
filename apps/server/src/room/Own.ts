import { newQuest, OWN_RECORD, type QuestRecord, readOwn, writeOwn } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/**
 * The number each new puzzle has for each player (`packages/shared/src/own.ts`). It is drawn the
 * first time it is asked for, saved, and never sent to any page. A new puzzle needs a word of its
 * own and nothing else: whatever its answer is follows from the number.
 */
export class Own {
  private readonly room: Around;
  private readonly draw: () => number;
  private readonly drawn = new Map<string, Map<string, number>>();

  constructor(room: Around, draw: () => number) {
    this.room = room;
    this.draw = draw;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.drawn.set(seat.id, readOwn(quests.find(({ quest }) => quest === OWN_RECORD)));
  }

  left({ id }: Seat): void {
    this.drawn.delete(id);
  }

  /** A player's number for a puzzle. `puzzle` is saved with them, in small letters and lines: never change one. */
  seedOf(seat: Seat, puzzle: string): number {
    const drawn = this.drawn.get(seat.id) ?? new Map<string, number>();
    const known = drawn.get(puzzle);
    if (known !== undefined) return known;
    const seed = this.draw() >>> 0;
    drawn.set(puzzle, seed);
    this.drawn.set(seat.id, drawn);
    const record = { ...newQuest(OWN_RECORD), count: drawn.size, found: writeOwn(drawn) };
    // Counted, so that of two pages of one player the later cannot draw over the first.
    this.room.write(seat, (store, who) => store.setQuest(who, record, { counted: true }));
    return seed;
  }
}
