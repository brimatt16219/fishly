import { randomUUID } from 'node:crypto';
import { type Filled, isEmpty, keepFilled, takeFilled } from '../db/seas.ts';
import type { Around } from './around.ts';

/** How often a sea writes what it has filled, and looks whether another has left it something. */
export const SEA_WRITES_MS = 30_000;
/**
 * How often it looks for that. A new version of the server opens its first sea
 * while the old one may still be closing, so one look as it opens is not enough.
 */
const LOOKS = 5;

/**
 * Keeps what everybody in a sea has filled together, for the sea that is
 * opened after it (`db/seas.ts`): after a new version of the server, or once
 * the last of them was gone for a moment.
 */
export class SeaKeeping {
  private readonly id = randomUUID();
  private readonly room: Around;
  /** How things stand, and a way to add to them what another sea had. */
  private readonly filled: () => Filled;
  private readonly add: (left: Filled) => void;
  private looks = 0;
  /** Whether there is a row of this sea. Without one, an empty sea has nothing to write. */
  private hasRow = false;

  constructor(room: Around, filled: () => Filled, add: (left: Filled) => void) {
    this.room = room;
    this.filled = filled;
    this.add = add;
  }

  /** As the sea opens, and every `SEA_WRITES_MS` after that. */
  async tend(): Promise<void> {
    const { store } = this.room;
    if (!store) return;
    if (this.looks < LOOKS) {
      this.looks++;
      const left = await takeFilled(store.db);
      if (left) {
        this.looks = LOOKS;
        this.add(left);
      }
    }
    await this.keep(false);
  }

  /** As the sea closes. */
  close(): Promise<void> {
    return this.keep(true);
  }

  private async keep(closed: boolean): Promise<void> {
    const { store } = this.room;
    const now = this.filled();
    const isNothing = isEmpty(now);
    if (!store || (isNothing && !this.hasRow)) return;
    await keepFilled(store.db, this.id, now, closed);
    this.hasRow = !isNothing;
  }
}
